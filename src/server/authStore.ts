import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';
import type { BrandKit, DesignDocument, SupportReport, UploadedAsset } from '../types/design.ts';

export interface StoredUser {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  passwordSalt: string;
  role: 'user' | 'admin';
  planTier: 'free' | 'pro' | 'business';
  language: 'en' | 'si';
  createdAt: string;
}

export interface AuthenticatedRequest extends Request {
  authUser?: StoredUser;
}

const SESSION_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const usersById = new Map<string, StoredUser>();
const usersByEmail = new Map<string, StoredUser>();
const resetTokens = new Map<string, { email: string; expiresAt: number }>();

const designsByUser = new Map<string, DesignDocument[]>();
const brandKitByUser = new Map<string, BrandKit>();
const uploadsByUser = new Map<string, UploadedAsset[]>();
const favoritesByUser = new Map<string, string[]>();
const supportReports: SupportReport[] = [];
const customCategories: string[] = [];

// Admin first-run claim / env passcode state (no hardcoded credentials)
let claimedAdminHash: { hash: string; salt: string } | null = null;

function hashSecret(secret: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, actualSalt, 64).toString('hex');
  return { hash: derived, salt: actualSalt };
}

function verifySecret(secret: string, expectedHash: string, salt: string): boolean {
  const derived = crypto.scryptSync(secret, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function signSessionToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, iat: Date.now(), exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!decoded?.uid || typeof decoded.exp !== 'number' || decoded.exp < Date.now()) {
      return null;
    }
    return String(decoded.uid);
  } catch {
    return null;
  }
}

export function toPublicUser(u: StoredUser) {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    planTier: u.planTier,
    language: u.language,
    createdAt: u.createdAt,
  };
}

export function registerUser(email: string, password: string, name: string): { ok: true; user: StoredUser; token: string } | { ok: false; error: string } {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    return { ok: false, error: 'Please provide a valid email address.' };
  }
  if (!password || password.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters long.' };
  }
  if (usersByEmail.has(normalized)) {
    return { ok: false, error: 'An account with this email already exists.' };
  }
  const { hash, salt } = hashSecret(password);
  const user: StoredUser = {
    id: `usr-${crypto.randomUUID().slice(0, 8)}`,
    email: normalized,
    name: name.trim() || normalized.split('@')[0],
    passwordHash: hash,
    passwordSalt: salt,
    role: 'user',
    planTier: 'free',
    language: 'en',
    createdAt: new Date().toISOString(),
  };
  usersById.set(user.id, user);
  usersByEmail.set(normalized, user);
  return { ok: true, user, token: signSessionToken(user.id) };
}

export function authenticateUser(email: string, password: string): { ok: true; user: StoredUser; token: string } | { ok: false; error: string } {
  const normalized = email.trim().toLowerCase();
  const user = usersByEmail.get(normalized);
  if (!user || !verifySecret(password, user.passwordHash, user.passwordSalt)) {
    return { ok: false, error: 'Invalid email or password.' };
  }
  return { ok: true, user, token: signSessionToken(user.id) };
}

export function createPasswordResetToken(email: string): { ok: boolean; resetCode?: string } {
  const normalized = email.trim().toLowerCase();
  const user = usersByEmail.get(normalized);
  if (!user) {
    return { ok: true };
  }
  const resetCode = crypto.randomBytes(4).toString('hex').toUpperCase();
  resetTokens.set(resetCode, { email: normalized, expiresAt: Date.now() + 15 * 60 * 1000 });
  return { ok: true, resetCode };
}

export function consumePasswordReset(code: string, newPassword: string): { ok: true } | { ok: false; error: string } {
  if (!newPassword || newPassword.length < 8) {
    return { ok: false, error: 'New password must be at least 8 characters long.' };
  }
  const record = resetTokens.get(code.trim().toUpperCase());
  if (!record || record.expiresAt < Date.now()) {
    return { ok: false, error: 'Reset code is invalid or has expired.' };
  }
  const user = usersByEmail.get(record.email);
  if (!user) return { ok: false, error: 'Account not found.' };
  const { hash, salt } = hashSecret(newPassword);
  user.passwordHash = hash;
  user.passwordSalt = salt;
  resetTokens.delete(code.trim().toUpperCase());
  return { ok: true };
}

export function getAdminSetupState() {
  const envConfigured = Boolean(process.env.ADMIN_PASSCODE?.trim());
  return {
    needsFirstRunClaim: !envConfigured && !claimedAdminHash,
    envConfigured,
  };
}

export function claimFirstRunAdmin(passcode: string, email?: string): { ok: true; token: string; user: StoredUser } | { ok: false; error: string } {
  if (process.env.ADMIN_PASSCODE?.trim()) {
    return { ok: false, error: 'Admin passcode is already managed via server environment.' };
  }
  if (claimedAdminHash) {
    return { ok: false, error: 'Admin access has already been claimed. Please sign in.' };
  }
  if (!passcode || passcode.trim().length < 8) {
    return { ok: false, error: 'Choose an admin passcode of at least 8 characters.' };
  }
  claimedAdminHash = hashSecret(passcode.trim());
  const adminEmail = (email?.trim().toLowerCase() || 'admin@postcraft.studio');
  let adminUser = usersByEmail.get(adminEmail);
  if (!adminUser) {
    adminUser = {
      id: `adm-${crypto.randomUUID().slice(0, 8)}`,
      email: adminEmail,
      name: 'Studio Administrator',
      passwordHash: claimedAdminHash.hash,
      passwordSalt: claimedAdminHash.salt,
      role: 'admin',
      planTier: 'business',
      language: 'en',
      createdAt: new Date().toISOString(),
    };
    usersById.set(adminUser.id, adminUser);
    usersByEmail.set(adminEmail, adminUser);
  } else {
    adminUser.role = 'admin';
  }
  return { ok: true, token: signSessionToken(adminUser.id), user: adminUser };
}

export function verifyAdminPasscodeLogin(passcode: string): { ok: true; token: string; user: StoredUser } | { ok: false; error: string } {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  let matched = false;
  if (envPass) {
    const a = Buffer.from(passcode.trim());
    const b = Buffer.from(envPass);
    matched = a.length === b.length && crypto.timingSafeEqual(a, b);
  } else if (claimedAdminHash) {
    matched = verifySecret(passcode.trim(), claimedAdminHash.hash, claimedAdminHash.salt);
  }
  if (!matched) {
    return { ok: false, error: 'Invalid administrator passcode.' };
  }

  let adminUser = Array.from(usersById.values()).find((u) => u.role === 'admin');
  if (!adminUser) {
    const hashed = hashSecret(crypto.randomBytes(16).toString('hex'));
    adminUser = {
      id: `adm-${crypto.randomUUID().slice(0, 8)}`,
      email: 'admin@postcraft.studio',
      name: 'Studio Administrator',
      passwordHash: hashed.hash,
      passwordSalt: hashed.salt,
      role: 'admin',
      planTier: 'business',
      language: 'en',
      createdAt: new Date().toISOString(),
    };
    usersById.set(adminUser.id, adminUser);
    usersByEmail.set(adminUser.email, adminUser);
  }
  return { ok: true, token: signSessionToken(adminUser.id), user: adminUser };
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  const token = header.slice('Bearer '.length).trim();
  const uid = verifySessionToken(token);
  if (!uid) {
    return res.status(401).json({ error: 'Session expired or invalid.' });
  }
  const user = usersById.get(uid);
  if (!user) {
    return res.status(401).json({ error: 'Account not found.' });
  }
  req.authUser = user;
  next();
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    if (req.authUser?.role !== 'admin') {
      return res.status(403).json({ error: 'Administrator privileges required.' });
    }
    next();
  });
}

// Workspace persistence helpers (scoped strictly by authenticated userId)
export function getUserWorkspace(userId: string) {
  return {
    designs: designsByUser.get(userId) ?? [],
    brandKit: brandKitByUser.get(userId) ?? null,
    uploads: uploadsByUser.get(userId) ?? [],
    favorites: favoritesByUser.get(userId) ?? [],
  };
}

export function saveUserDesigns(userId: string, designs: DesignDocument[]) {
  designsByUser.set(userId, designs.slice(0, 100));
}

export function saveUserBrandKit(userId: string, kit: BrandKit) {
  brandKitByUser.set(userId, kit);
}

export function saveUserUploads(userId: string, uploads: UploadedAsset[]) {
  uploadsByUser.set(userId, uploads.slice(0, 60));
}

export function saveUserFavorites(userId: string, favs: string[]) {
  favoritesByUser.set(userId, favs.slice(0, 200));
}

export function addSupportReport(report: Omit<SupportReport, 'id' | 'status' | 'createdAt'>): SupportReport {
  const entry: SupportReport = {
    ...report,
    id: `rep-${crypto.randomUUID().slice(0, 8)}`,
    status: 'open',
    createdAt: new Date().toISOString(),
  };
  supportReports.unshift(entry);
  return entry;
}

export function getAdminOverviewData(templateCount: number) {
  const allUsers = Array.from(usersById.values()).map(toPublicUser);
  let totalDesigns = 0;
  designsByUser.forEach((list) => {
    totalDesigns += list.length;
  });
  let totalUploads = 0;
  uploadsByUser.forEach((list) => {
    totalUploads += list.length;
  });

  return {
    metrics: {
      registeredUsers: allUsers.length,
      savedCloudDesigns: totalDesigns,
      uploadedAssets: totalUploads,
      builtInTemplates: templateCount,
      openReports: supportReports.filter((r) => r.status === 'open').length,
    },
    users: allUsers,
    reports: supportReports,
    customCategories,
  };
}

export function updateUserByAdmin(userId: string, patch: { role?: 'user' | 'admin'; planTier?: 'free' | 'pro' | 'business' }) {
  const u = usersById.get(userId);
  if (!u) return null;
  if (patch.role === 'user' || patch.role === 'admin') u.role = patch.role;
  if (patch.planTier === 'free' || patch.planTier === 'pro' || patch.planTier === 'business') {
    u.planTier = patch.planTier;
  }
  return toPublicUser(u);
}

export function addCustomCategory(name: string) {
  const clean = name.trim();
  if (clean && !customCategories.includes(clean)) {
    customCategories.push(clean);
  }
  return customCategories;
}

export function resolveReportById(id: string) {
  const r = supportReports.find((item) => item.id === id);
  if (!r) return null;
  r.status = r.status === 'open' ? 'resolved' : 'open';
  return r;
}
