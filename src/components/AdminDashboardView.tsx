import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Lock, Plus, Shield, Users } from 'lucide-react';
import { SupportReport } from '../types/design';
import { TEMPLATE_CATEGORIES } from '../utils/presets';

interface AdminDashboardViewProps {
  authToken: string | null;
  onAdminAuthenticated: (token: string, user: { id: string; email: string; name: string; role: 'admin'; planTier: 'business'; language: 'en' | 'si' }) => void;
}

interface AdminOverviewResponse {
  metrics: {
    registeredUsers: number;
    savedCloudDesigns: number;
    uploadedAssets: number;
    builtInTemplates: number;
    openReports: number;
  };
  users: Array<{
    id: string;
    email: string;
    name: string;
    role: 'user' | 'admin';
    planTier: 'free' | 'pro' | 'business';
    createdAt: string;
  }>;
  reports: SupportReport[];
  customCategories: string[];
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  authToken,
  onAdminAuthenticated,
}) => {
  const [setupState, setSetupState] = useState<{ needsFirstRunClaim: boolean; envConfigured: boolean } | null>(null);
  const [passcode, setPasscode] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [activeSection, setActiveSection] = useState<'overview' | 'users' | 'categories' | 'reports'>('overview');
  const [newCategory, setNewCategory] = useState('');

  const loadAdminOverview = useCallback(async (token: string) => {
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        setOverview(null);
        return;
      }
      const data = await res.json();
      setOverview(data);
    } catch {
      setOverview(null);
    }
  }, []);

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then(setSetupState)
      .catch(() => setSetupState({ needsFirstRunClaim: true, envConfigured: false }));
  }, []);

  useEffect(() => {
    if (authToken) {
      loadAdminOverview(authToken);
    } else {
      setOverview(null);
    }
  }, [authToken, loadAdminOverview]);

  const handleAdminAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passcode.trim().length < 8) {
      setAuthError('Passcode must be at least 8 characters.');
      return;
    }
    setLoading(true);
    try {
      const endpoint = setupState?.needsFirstRunClaim ? '/api/admin/claim' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode, email: adminEmail || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Admin verification failed.');
      onAdminAuthenticated(data.token, data.user);
      setPasscode('');
      await loadAdminOverview(data.token);
    } catch (err: unknown) {
      setAuthError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUserTier = async (userId: string, planTier: 'free' | 'pro' | 'business') => {
    if (!authToken) return;
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ planTier }),
    });
    if (res.ok) {
      loadAdminOverview(authToken);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !newCategory.trim()) return;
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ name: newCategory.trim() }),
    });
    if (res.ok) {
      setNewCategory('');
      loadAdminOverview(authToken);
    }
  };

  const handleToggleReport = async (id: string) => {
    if (!authToken) return;
    const res = await fetch(`/api/admin/reports/${id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.ok) {
      loadAdminOverview(authToken);
    }
  };

  if (!overview) {
    return (
      <div className="max-w-md mx-auto py-10">
        <div className="rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 p-7 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold">
                {setupState?.needsFirstRunClaim ? 'Claim Administrator Access' : 'Administrator Sign In'}
              </h1>
              <p className="text-xs text-slate-500">
                Server-verified role-based access control
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {setupState?.needsFirstRunClaim
              ? 'No administrator passcode is configured yet. Set a first-run administrator passcode (minimum 8 characters) to initialize and lock admin access.'
              : 'Enter your server-verified administrator passcode to inspect live platform data, users, template categories, and support reports.'}
          </p>

          {authError && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 text-xs text-red-700 dark:text-red-300">
              {authError}
            </div>
          )}

          <form onSubmit={handleAdminAuth} className="space-y-3.5">
            {setupState?.needsFirstRunClaim && (
              <div>
                <label htmlFor="adm-email" className="block text-xs font-medium mb-1">
                  Admin Email
                </label>
                <input
                  id="adm-email"
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  placeholder="admin@postcraft.studio"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
            )}
            <div>
              <label htmlFor="adm-pass" className="block text-xs font-medium mb-1">
                Administrator Passcode
              </label>
              <input
                id="adm-pass"
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-xl"
            >
              {loading
                ? 'Verifying...'
                : setupState?.needsFirstRunClaim
                ? 'Claim & Open Admin Console'
                : 'Verify Admin Access'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-violet-600 dark:text-violet-400 flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5" /> Role-Protected Server Console
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mt-0.5">
            Admin Dashboard
          </h1>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {(
            [
              ['overview', 'Overview'],
              ['users', 'Users & Tiers'],
              ['categories', 'Categories'],
              ['reports', `Reports (${overview.reports.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveSection(id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                activeSection === id
                  ? 'bg-white dark:bg-slate-800 text-violet-700 dark:text-violet-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Real Server Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Registered Users', val: overview.metrics.registeredUsers },
          { label: 'Cloud Designs', val: overview.metrics.savedCloudDesigns },
          { label: 'Uploaded Assets', val: overview.metrics.uploadedAssets },
          { label: 'Active Templates', val: overview.metrics.builtInTemplates },
          { label: 'Open Reports', val: overview.metrics.openReports },
        ].map((m) => (
          <div
            key={m.label}
            className="rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 p-5"
          >
            <p className="text-xs text-slate-500">{m.label}</p>
            <p className="font-display font-mono-tabular text-2xl font-bold mt-1">{m.val}</p>
          </div>
        ))}
      </div>

      {activeSection === 'overview' && (
        <div className="rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 p-6 space-y-3">
          <h2 className="font-display text-base font-bold">Platform Status &amp; Security Posture</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            All figures above reflect actual server state (zero synthetic users or fabricated revenue charts). Admin endpoints verify HMAC Bearer sessions and administrator role server-side on every request.
          </p>
        </div>
      )}

      {activeSection === 'users' && (
        <div className="rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
            <Users className="w-4 h-4 text-violet-500" />
            <h2 className="font-display text-sm font-bold">Registered Accounts &amp; Proposed Plan Tiers</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">User</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Plan Tier (Proposed)</th>
                  <th className="px-4 py-3 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {overview.users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900 dark:text-white">{u.name}</p>
                      <p className="text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-4 py-3 capitalize">{u.role}</td>
                    <td className="px-4 py-3">
                      <select
                        value={u.planTier}
                        onChange={(e) =>
                          handleUpdateUserTier(u.id, e.target.value as 'free' | 'pro' | 'business')
                        }
                        aria-label={`Plan tier for ${u.email}`}
                        className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                      >
                        <option value="free">Free</option>
                        <option value="pro">Pro</option>
                        <option value="business">Business</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 font-mono-tabular text-slate-500">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSection === 'categories' && (
        <div className="rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h2 className="font-display text-base font-bold">
            Template Categories ({TEMPLATE_CATEGORIES.length + overview.customCategories.length})
          </h2>
          <form onSubmit={handleAddCategory} className="flex gap-2 max-w-md">
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="Add custom category..."
              aria-label="New category name"
              className="flex-1 px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-xl inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 text-xs">
            {[...TEMPLATE_CATEGORIES, ...overview.customCategories].map((c) => (
              <div
                key={c}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
              >
                {c}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeSection === 'reports' && (
        <div className="rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h2 className="font-display text-base font-bold">Support &amp; User Reports</h2>
          {overview.reports.length === 0 ? (
            <p className="text-xs text-slate-500">
              No support tickets submitted yet. Users can file tickets from the Help Center.
            </p>
          ) : (
            <div className="space-y-3">
              {overview.reports.map((rep) => (
                <div
                  key={rep.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-slate-500">
                      {rep.userEmail} · {rep.category} · {rep.status.toUpperCase()}
                    </p>
                    <p className="font-semibold text-sm mt-0.5">{rep.subject}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{rep.message}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleReport(rep.id)}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:border-violet-500 inline-flex items-center gap-1 shrink-0"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {rep.status === 'open' ? 'Mark Resolved' : 'Reopen'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
