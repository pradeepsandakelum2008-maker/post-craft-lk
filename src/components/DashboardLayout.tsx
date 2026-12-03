import React, { useState } from 'react';
import {
  FolderKanban,
  Heart,
  HelpCircle,
  Home,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Palette,
  PlusSquare,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import { DashboardTab, LanguageCode, UserProfile } from '../types/design';
import { UI_COPY } from '../utils/presets';
import { BannerAd468x60, NativeBannerAd, SmartLinkCard } from './AdPlacements';

interface DashboardLayoutProps {
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  user: UserProfile;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  onBackToLanding: () => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
  onNewBlankDesign: () => void;
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  activeTab,
  onSelectTab,
  user,
  darkMode,
  onToggleDarkMode,
  language,
  onChangeLanguage,
  onBackToLanding,
  onOpenAuth,
  onSignOut,
  onNewBlankDesign,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = UI_COPY[language];

  const navItems: Array<{ id: DashboardTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: t.overview, icon: Home },
    { id: 'create', label: t.createDesign, icon: PlusSquare },
    { id: 'ai-creator', label: t.aiCreator, icon: Sparkles },
    { id: 'templates', label: t.templates, icon: LayoutGrid },
    { id: 'my-designs', label: t.myDesigns, icon: FolderKanban },
    { id: 'uploads', label: t.uploads, icon: Upload },
    { id: 'brand-kit', label: t.brandKit, icon: Palette },
    { id: 'favorites', label: t.favorites, icon: Heart },
    { id: 'settings', label: t.settings, icon: Settings },
    { id: 'help', label: t.helpCenter, icon: HelpCircle },
    { id: 'admin', label: t.adminConsole, icon: Shield },
  ];

  const activeLabel = navItems.find((n) => n.id === activeTab)?.label || t.overview;

  const renderNavList = () => (
    <nav aria-label="Dashboard Navigation" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onSelectTab(item.id);
              setMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
              isActive
                ? 'bg-violet-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#FAFAFC] dark:bg-[#0B0C10] text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111319] sticky top-0 h-screen">
        <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToLanding}
            className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5 whitespace-nowrap"
          >
            <span className="w-7 h-7 rounded-lg bg-violet-600 text-white inline-flex items-center justify-center text-xs font-extrabold">
              P
            </span>
            PostCraft Studio
          </button>
        </div>

        {renderNavList()}

        <SmartLinkCard variant="compact" />

        <div className="p-4 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{user.name}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {user.role === 'guest' ? 'Guest Demo Mode' : user.email}
              </p>
            </div>
            {user.role === 'guest' ? (
              <button
                type="button"
                onClick={onOpenAuth}
                aria-label="Sign in"
                className="p-2 rounded-lg text-violet-600 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-950/50"
              >
                <LogIn className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignOut}
                aria-label="Sign out"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white dark:bg-[#111319] h-full flex flex-col border-r border-slate-200 dark:border-slate-800 z-10">
            <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="font-display text-base font-bold text-slate-900 dark:text-white">
                PostCraft Studio
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNavList()}
            <SmartLinkCard variant="compact" />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/90 dark:bg-[#111319]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2 truncate">
              <span className="hidden sm:inline">Workspace</span>
              <span className="hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-display font-semibold text-slate-900 dark:text-white truncate">
                {activeLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onChangeLanguage(language === 'en' ? 'si' : 'en')}
              className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-violet-400 transition-colors whitespace-nowrap"
              aria-label="Toggle interface language"
            >
              {language === 'en' ? 'EN · සිං' : 'සිං · EN'}
            </button>
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-violet-400 transition-colors"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onNewBlankDesign}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              + New Design
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}

          <div className="mt-10 pt-6 border-t border-slate-200/70 dark:border-slate-800/70 space-y-6">
            <BannerAd468x60 />
            <NativeBannerAd />
          </div>
        </main>
      </div>
    </div>
  );
};
