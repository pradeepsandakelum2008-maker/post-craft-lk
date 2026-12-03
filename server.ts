import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  generateCaptionsAndHashtags,
  generatePostConcept,
  getAIStatus,
} from './src/server/aiService.ts';
import {
  AuthenticatedRequest,
  addCustomCategory,
  addSupportReport,
  authenticateUser,
  claimFirstRunAdmin,
  consumePasswordReset,
  createPasswordResetToken,
  getAdminOverviewData,
  getAdminSetupState,
  getUserWorkspace,
  registerUser,
  requireAdmin,
  requireAuth,
  resolveReportById,
  saveUserBrandKit,
  saveUserDesigns,
  saveUserFavorites,
  saveUserUploads,
  toPublicUser,
  updateUserByAdmin,
  verifyAdminPasscodeLogin,
} from './src/server/authStore.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '10mb' }));

  // --- SEO Files ---
  app.get('/robots.txt', (req, res) => {
    const host = req.get('host') || 'ais-dev-l5ocgjf5bnpubovgkicnt6-891935132621.asia-northeast1.run.app';
    const proto = req.protocol || 'https';
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        `Sitemap: ${proto}://${host}/sitemap.xml`,
      ].join('\n')
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const host = req.get('host') || 'ais-dev-l5ocgjf5bnpubovgkicnt6-891935132621.asia-northeast1.run.app';
    const proto = req.protocol || 'https';
    const lastMod = new Date().toISOString().split('T')[0];
    res.type('application/xml').send(
      [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        '  <url>',
        `    <loc>${proto}://${host}/</loc>`,
        `    <lastmod>${lastMod}</lastmod>`,
        '    <changefreq>daily</changefreq>',
        '    <priority>1.0</priority>',
        '  </url>',
        '  <url>',
        `    <loc>${proto}://${host}/?autostart=1</loc>`,
        `    <lastmod>${lastMod}</lastmod>`,
        '    <changefreq>weekly</changefreq>',
        '    <priority>0.8</priority>',
        '  </url>',
        '</urlset>',
      ].join('\n')
    );
  });

  // --- Health & AI Status ---
  app.get('/api/ai/status', (_req, res) => {
    res.json(getAIStatus());
  });

  // --- AI Post Concept Generator (Server-Side Gemini) ---
  app.post('/api/ai/post-concept', async (req, res) => {
    try {
      const {
        topic,
        description,
        businessName,
        targetAudience,
        platform,
        designStyle,
        preferredColors,
        language,
        cta,
        imageBase64,
        imageMimeType,
      } = req.body ?? {};

      if (!topic || typeof topic !== 'string' || !topic.trim()) {
        return res.status(400).json({ error: 'Please enter a topic for your post.' });
      }

      const concept = await generatePostConcept({
        topic: topic.trim().slice(0, 300),
        description: typeof description === 'string' ? description.trim().slice(0, 800) : undefined,
        businessName: typeof businessName === 'string' ? businessName.trim().slice(0, 120) : undefined,
        targetAudience: typeof targetAudience === 'string' ? targetAudience.trim().slice(0, 160) : undefined,
        platform: typeof platform === 'string' ? platform : 'Instagram',
        designStyle: typeof designStyle === 'string' ? designStyle : 'Modern Minimalist',
        preferredColors: typeof preferredColors === 'string' ? preferredColors.slice(0, 120) : undefined,
        language: language === 'si' ? 'si' : 'en',
        cta: typeof cta === 'string' ? cta.trim().slice(0, 100) : undefined,
        imageBase64: typeof imageBase64 === 'string' ? imageBase64 : undefined,
        imageMimeType: typeof imageMimeType === 'string' ? imageMimeType : undefined,
      });

      res.json(concept);
    } catch (err: unknown) {
      const error = err as Error & { code?: string; status?: number };
      if (error.code === 'AI_UNCONFIGURED') {
        return res.status(503).json({
          code: 'AI_UNCONFIGURED',
          error:
            'AI features are not currently configured on this server. You can continue designing manually or try a local sample layout.',
        });
      }
      console.error('AI post concept generation failed:', error);
      return res.status(502).json({
        code: 'AI_UPSTREAM_ERROR',
        error: 'Unable to reach Gemini right now. Please try again or continue manually.',
      });
    }
  });

  // --- AI Captions & Hashtags Generator (Server-Side Gemini) ---
  app.post('/api/ai/captions', async (req, res) => {
    try {
      const { topic, platform, language, tone, businessName } = req.body ?? {};
      if (!topic || typeof topic !== 'string' || !topic.trim()) {
        return res.status(400).json({ error: 'Please enter a topic to generate captions.' });
      }
      const result = await generateCaptionsAndHashtags({
        topic: topic.trim().slice(0, 300),
        platform: typeof platform === 'string' ? platform : 'Instagram',
        language: language === 'si' ? 'si' : 'en',
        tone: typeof tone === 'string' ? tone.slice(0, 80) : 'Professional & Engaging',
        businessName: typeof businessName === 'string' ? businessName.trim().slice(0, 120) : undefined,
      });
      res.json(result);
    } catch (err: unknown) {
      const error = err as Error & { code?: string };
      if (error.code === 'AI_UNCONFIGURED') {
        return res.status(503).json({
          code: 'AI_UNCONFIGURED',
          error:
            'AI caption generation requires a configured server API key. You can use a local sample starter template instead.',
        });
      }
      console.error('AI caption generation failed:', error);
      return res.status(502).json({
        code: 'AI_UPSTREAM_ERROR',
        error: 'Caption generator encountered an upstream error. Please try again shortly.',
      });
    }
  });

  // --- Authentication Routes ---
  app.post('/api/auth/signup', (req, res) => {
    const { email, password, name } = req.body ?? {};
    const result = registerUser(String(email ?? ''), String(password ?? ''), String(name ?? ''));
    if (!result.ok) {
      return res.status(400).json({ error: result.error });
    }
    res.status(201).json({ token: result.token, user: toPublicUser(result.user) });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body ?? {};
    const result = authenticateUser(String(email ?? ''), String(password ?? ''));
    if (!result.ok) {
      return res.status(401).json({ error: result.error });
    }
    res.json({ token: result.token, user: toPublicUser(result.user) });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: toPublicUser(req.authUser!) });
  });

  app.patch('/api/auth/profile', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.authUser!;
    const { name, language } = req.body ?? {};
    if (typeof name === 'string' && name.trim()) {
      user.name = name.trim().slice(0, 80);
    }
    if (language === 'en' || language === 'si') {
      user.language = language;
    }
    res.json({ user: toPublicUser(user) });
  });

  app.post('/api/auth/forgot-password', (req, res) => {
    const { email } = req.body ?? {};
    if (!email || typeof email !== 'string') {
      return res.status(400).json({ error: 'Please provide your email address.' });
    }
    const result = createPasswordResetToken(email);
    res.json({
      message: 'If an account matches that email, a one-time reset code has been generated.',
      // Returned in preview mode so password reset can be tested end-to-end without SMTP
      previewResetCode: result.resetCode,
    });
  });

  app.post('/api/auth/reset-password', (req, res) => {
    const { code, newPassword } = req.body ?? {};
    const result = consumePasswordReset(String(code ?? ''), String(newPassword ?? ''));
    if (!result.ok) {
      return res.status(400).json({ error: result.error });
    }
    res.json({ message: 'Password updated successfully. You can now sign in.' });
  });

  // --- Authenticated Workspace Sync Routes ---
  app.get('/api/workspace', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json(getUserWorkspace(req.authUser!.id));
  });

  app.put('/api/workspace/designs', requireAuth, (req: AuthenticatedRequest, res) => {
    const { designs } = req.body ?? {};
    if (!Array.isArray(designs)) {
      return res.status(400).json({ error: 'Designs array required.' });
    }
    saveUserDesigns(req.authUser!.id, designs);
    res.json({ saved: true, count: designs.length });
  });

  app.put('/api/workspace/brand-kit', requireAuth, (req: AuthenticatedRequest, res) => {
    const { brandKit } = req.body ?? {};
    if (!brandKit || typeof brandKit !== 'object') {
      return res.status(400).json({ error: 'Brand kit object required.' });
    }
    saveUserBrandKit(req.authUser!.id, brandKit);
    res.json({ saved: true });
  });

  app.put('/api/workspace/uploads', requireAuth, (req: AuthenticatedRequest, res) => {
    const { uploads } = req.body ?? {};
    if (!Array.isArray(uploads)) {
      return res.status(400).json({ error: 'Uploads array required.' });
    }
    saveUserUploads(req.authUser!.id, uploads);
    res.json({ saved: true });
  });

  app.put('/api/workspace/favorites', requireAuth, (req: AuthenticatedRequest, res) => {
    const { favorites } = req.body ?? {};
    if (!Array.isArray(favorites)) {
      return res.status(400).json({ error: 'Favorites array required.' });
    }
    saveUserFavorites(req.authUser!.id, favorites);
    res.json({ saved: true });
  });

  // --- Support Reports (Public / User submission) ---
  app.post('/api/support/reports', (req, res) => {
    const { userEmail, subject, category, message } = req.body ?? {};
    if (!subject || typeof subject !== 'string' || !message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Subject and message are required.' });
    }
    const validCat = ['bug', 'feature', 'billing', 'abuse', 'support'].includes(category)
      ? category
      : 'support';
    const created = addSupportReport({
      userEmail: typeof userEmail === 'string' && userEmail.trim() ? userEmail.trim().slice(0, 120) : 'guest@postcraft.studio',
      subject: subject.trim().slice(0, 140),
      category: validCat,
      message: message.trim().slice(0, 1000),
    });
    res.status(201).json(created);
  });

  // --- Admin Auth & RBAC Protected Routes ---
  app.get('/api/admin/status', (_req, res) => {
    res.json(getAdminSetupState());
  });

  app.post('/api/admin/claim', (req, res) => {
    const { passcode, email } = req.body ?? {};
    const result = claimFirstRunAdmin(String(passcode ?? ''), typeof email === 'string' ? email : undefined);
    if (!result.ok) {
      return res.status(400).json({ error: result.error });
    }
    res.json({ token: result.token, user: toPublicUser(result.user) });
  });

  app.post('/api/admin/login', (req, res) => {
    const { passcode } = req.body ?? {};
    const result = verifyAdminPasscodeLogin(String(passcode ?? ''));
    if (!result.ok) {
      return res.status(401).json({ error: result.error });
    }
    res.json({ token: result.token, user: toPublicUser(result.user) });
  });

  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    res.json(getAdminOverviewData(102));
  });

  app.patch('/api/admin/users/:id', requireAdmin, (req, res) => {
    const updated = updateUserByAdmin(String(req.params.id), req.body ?? {});
    if (!updated) {
      return res.status(404).json({ error: 'User not found.' });
    }
    res.json({ user: updated });
  });

  app.post('/api/admin/categories', requireAdmin, (req, res) => {
    const { name } = req.body ?? {};
    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'Category name is required.' });
    }
    const categories = addCustomCategory(name);
    res.status(201).json({ categories });
  });

  app.patch('/api/admin/reports/:id', requireAdmin, (req, res) => {
    const updated = resolveReportById(String(req.params.id));
    if (!updated) {
      return res.status(404).json({ error: 'Report not found.' });
    }
    res.json({ report: updated });
  });

  // --- Vite Dev Middleware / Static Production Assets ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PostCraft Studio server running on http://localhost:${PORT}`);
  });
}

startServer();
