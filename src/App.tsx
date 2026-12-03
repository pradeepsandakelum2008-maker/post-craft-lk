import { useCallback, useEffect, useState } from 'react';
import {
  BrandKit,
  DashboardTab,
  DesignDocument,
  LanguageCode,
  TemplateItem,
  UploadedAsset,
  UserProfile,
} from './types/design';
import { CANVAS_PRESETS } from './utils/presets';
import { cloneDocument, createBlankDocument, createDefaultImageLayer, addLayerToDocument } from './utils/editorEngine';
import { buildSmartPostCopy } from './utils/postCopy';
import { LandingPage } from './components/LandingPage';
import { AuthModal } from './components/AuthModal';
import { DashboardLayout } from './components/DashboardLayout';
import { TemplateLibraryView } from './components/TemplateLibraryView';
import { DesignEditor } from './components/DesignEditor';
import { AIPostCreatorView } from './components/AIPostCreatorView';
import {
  BrandKitView,
  CreateDesignView,
  HelpCenterView,
  MyDesignsView,
  OverviewView,
  SettingsView,
  UploadsView,
} from './components/WorkspaceViews';
import { AdminDashboardView } from './components/AdminDashboardView';

type AppView = 'landing' | 'dashboard' | 'editor';

const GUEST_USER: UserProfile = {
  id: 'guest',
  email: 'guest@postcraft.studio',
  name: 'Guest Creator',
  role: 'guest',
  planTier: 'free',
  language: 'en',
};

const DEFAULT_BRAND_KIT: BrandKit = {
  id: 'default-kit',
  brandName: 'PostCraft Studio',
  tagline: 'Create. Design. Share.',
  primaryColor: '#7C3AED',
  secondaryColor: '#0F172A',
  accentColor: '#F59E0B',
  headingFont: 'Plus Jakarta Sans',
  bodyFont: 'DM Sans',
  assets: [],
  updatedAt: new Date().toISOString(),
};

const LOCAL_DESIGNS_KEY = 'postcraft_guest_designs_v1';
const LOCAL_FAVS_KEY = 'postcraft_guest_favs_v1';
const LOCAL_BRAND_KEY = 'postcraft_guest_brand_v1';

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [view, setView] = useState<AppView>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1' ? 'dashboard' : 'landing';
  });
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [language, setLanguage] = useState<LanguageCode>('en');

  // Auth state (session token held strictly in memory, never localStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile>(GUEST_USER);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Workspace data
  const [designs, setDesigns] = useState<DesignDocument[]>(() =>
    readLocalJson<DesignDocument[]>(LOCAL_DESIGNS_KEY, [])
  );
  const [uploads, setUploads] = useState<UploadedAsset[]>([]);
  const [favoriteTemplateIds, setFavoriteTemplateIds] = useState<string[]>(() =>
    readLocalJson<string[]>(LOCAL_FAVS_KEY, [])
  );
  const [brandKit, setBrandKit] = useState<BrandKit>(() =>
    readLocalJson<BrandKit>(LOCAL_BRAND_KEY, DEFAULT_BRAND_KIT)
  );
  const [activeEditorDoc, setActiveEditorDoc] = useState<DesignDocument | null>(null);

  // Sync Tailwind .dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // Persist guest preferences locally; sync to server when authenticated
  useEffect(() => {
    if (user.role === 'guest') {
      try {
        window.localStorage.setItem(LOCAL_DESIGNS_KEY, JSON.stringify(designs));
      } catch {
        // Ignore storage quota overflow for large embedded media
      }
    } else if (authToken) {
      fetch('/api/workspace/designs', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ designs }),
      }).catch(() => {});
    }
  }, [designs, user.role, authToken]);

  useEffect(() => {
    if (user.role === 'guest') {
      try {
        window.localStorage.setItem(LOCAL_FAVS_KEY, JSON.stringify(favoriteTemplateIds));
      } catch {}
    } else if (authToken) {
      fetch('/api/workspace/favorites', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ favorites: favoriteTemplateIds }),
      }).catch(() => {});
    }
  }, [favoriteTemplateIds, user.role, authToken]);

  useEffect(() => {
    if (user.role === 'guest') {
      try {
        window.localStorage.setItem(LOCAL_BRAND_KEY, JSON.stringify(brandKit));
      } catch {}
    } else if (authToken) {
      fetch('/api/workspace/brand-kit', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ brandKit }),
      }).catch(() => {});
    }
  }, [brandKit, user.role, authToken]);

  const handleAuthenticated = async (token: string, profile: UserProfile) => {
    setAuthToken(token);
    setUser(profile);
    setLanguage(profile.language || 'en');
    setView('dashboard');
    try {
      const res = await fetch('/api/workspace', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const ws = await res.json();
        if (Array.isArray(ws.designs) && ws.designs.length > 0) setDesigns(ws.designs);
        if (ws.brandKit) setBrandKit(ws.brandKit);
        if (Array.isArray(ws.uploads)) setUploads(ws.uploads);
        if (Array.isArray(ws.favorites)) setFavoriteTemplateIds(ws.favorites);
      }
    } catch {
      // Keep local workspace state if fetch fails
    }
  };

  const handleSignOut = () => {
    setAuthToken(null);
    setUser(GUEST_USER);
    setActiveTab('overview');
  };

  const openDocumentInEditor = useCallback((doc: DesignDocument) => {
    setActiveEditorDoc(cloneDocument(doc));
    setView('editor');
  }, []);

  const handleUseTemplate = useCallback(
    (template: TemplateItem) => {
      const fresh = cloneDocument(template.document);
      fresh.id = `design-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
      fresh.createdAt = new Date().toISOString();
      fresh.updatedAt = fresh.createdAt;
      if (!fresh.postDescription && (!fresh.hashtags || fresh.hashtags.length === 0)) {
        const smartCopy = buildSmartPostCopy(fresh, template.language);
        fresh.postDescription = smartCopy.description;
        fresh.hashtags = smartCopy.hashtags;
      }
      openDocumentInEditor(fresh);
    },
    [openDocumentInEditor]
  );

  const handleCreateFromPreset = useCallback(
    (presetId: string) => {
      const preset = CANVAS_PRESETS.find((p) => p.id === presetId) ?? CANVAS_PRESETS[0];
      const doc = createBlankDocument({
        name: `Untitled ${preset.name}`,
        presetName: preset.name,
        platform: preset.platform,
        width: preset.width,
        height: preset.height,
      });
      openDocumentInEditor(doc);
    },
    [openDocumentInEditor]
  );

  const handleSaveDocument = useCallback((savedDoc: DesignDocument, versionLabel?: string) => {
    setDesigns((prev) => {
      const exists = prev.find((d) => d.id === savedDoc.id);
      const nextVersions = [...(exists?.versions ?? savedDoc.versions ?? [])];
      if (versionLabel) {
        nextVersions.unshift({
          id: `ver-${Date.now().toString(36)}`,
          label: versionLabel,
          savedAt: new Date().toISOString(),
          snapshot: {
            width: savedDoc.width,
            height: savedDoc.height,
            background: savedDoc.background,
            layers: savedDoc.layers,
          },
        });
      }
      const updatedDoc: DesignDocument = {
        ...cloneDocument(savedDoc),
        updatedAt: new Date().toISOString(),
        versions: nextVersions.slice(0, 12),
      };
      if (exists) {
        return [updatedDoc, ...prev.filter((d) => d.id !== savedDoc.id)];
      }
      return [updatedDoc, ...prev];
    });
  }, []);

  const handleToggleFavoriteTemplate = (templateId: string) => {
    setFavoriteTemplateIds((prev) =>
      prev.includes(templateId) ? prev.filter((id) => id !== templateId) : [...prev, templateId]
    );
  };

  const handleAddUpload = (asset: UploadedAsset) => {
    setUploads((prev) => [asset, ...prev]);
  };

  const handleDeleteUpload = (id: string) => {
    setUploads((prev) => prev.filter((u) => u.id !== id));
  };

  const handleStartDesignWithImage = (asset: UploadedAsset) => {
    let doc = createBlankDocument({ name: asset.name.replace(/\.[^.]+$/, '') });
    const imgLayer = createDefaultImageLayer(doc, asset.dataUrl, asset.name);
    doc = addLayerToDocument(doc, imgLayer);
    openDocumentInEditor(doc);
  };

  const handleUpdateProfileName = (name: string) => {
    setUser((prev) => ({ ...prev, name }));
    if (authToken) {
      fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ name, language }),
      }).catch(() => {});
    }
  };

  return (
    <>
      {view === 'landing' && (
        <LandingPage
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          language={language}
          onChangeLanguage={setLanguage}
          onStartCreating={() => {
            setActiveTab('overview');
            setView('dashboard');
          }}
          onExploreTemplates={() => {
            setActiveTab('templates');
            setView('dashboard');
          }}
          onOpenTemplate={handleUseTemplate}
          onOpenAuth={() => setAuthModalOpen(true)}
        />
      )}

      {view === 'dashboard' && (
        <DashboardLayout
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          user={user}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          language={language}
          onChangeLanguage={setLanguage}
          onBackToLanding={() => setView('landing')}
          onOpenAuth={() => setAuthModalOpen(true)}
          onSignOut={handleSignOut}
          onNewBlankDesign={() => handleCreateFromPreset('ig-square')}
        >
          {activeTab === 'overview' && (
            <OverviewView
              user={user}
              designs={designs}
              uploads={uploads}
              favoriteTemplateIds={favoriteTemplateIds}
              onNavigateTab={setActiveTab}
              onOpenDesign={openDocumentInEditor}
              onCreateFromPreset={handleCreateFromPreset}
              onUseTemplate={handleUseTemplate}
            />
          )}

          {activeTab === 'create' && (
            <CreateDesignView onCreateDocument={openDocumentInEditor} />
          )}

          {activeTab === 'ai-creator' && (
            <AIPostCreatorView
              defaultLanguage={language}
              onOpenConceptInEditor={openDocumentInEditor}
            />
          )}

          {activeTab === 'templates' && (
            <TemplateLibraryView
              favoriteTemplateIds={favoriteTemplateIds}
              onToggleFavorite={handleToggleFavoriteTemplate}
              onUseTemplate={handleUseTemplate}
            />
          )}

          {activeTab === 'favorites' && (
            <TemplateLibraryView
              key="favorites-view"
              initialCollection="favorites"
              favoriteTemplateIds={favoriteTemplateIds}
              onToggleFavorite={handleToggleFavoriteTemplate}
              onUseTemplate={handleUseTemplate}
            />
          )}

          {activeTab === 'my-designs' && (
            <MyDesignsView
              designs={designs}
              onOpenDesign={openDocumentInEditor}
              onRenameDesign={(id, newName) =>
                setDesigns((prev) =>
                  prev.map((d) => (d.id === id ? { ...d, name: newName } : d))
                )
              }
              onDuplicateDesign={(id) =>
                setDesigns((prev) => {
                  const found = prev.find((d) => d.id === id);
                  if (!found) return prev;
                  const copy = cloneDocument(found);
                  copy.id = `design-${Date.now().toString(36)}`;
                  copy.name = `${found.name} (Copy)`;
                  copy.updatedAt = new Date().toISOString();
                  return [copy, ...prev];
                })
              }
              onDeleteDesign={(id) =>
                setDesigns((prev) => prev.filter((d) => d.id !== id))
              }
              onToggleFavoriteDesign={(id) =>
                setDesigns((prev) =>
                  prev.map((d) => (d.id === id ? { ...d, isFavorite: !d.isFavorite } : d))
                )
              }
              onCreateNew={() => handleCreateFromPreset('ig-square')}
            />
          )}

          {activeTab === 'uploads' && (
            <UploadsView
              uploads={uploads}
              onAddUpload={handleAddUpload}
              onDeleteUpload={handleDeleteUpload}
              onStartDesignWithImage={handleStartDesignWithImage}
            />
          )}

          {activeTab === 'brand-kit' && (
            <BrandKitView brandKit={brandKit} onSaveBrandKit={setBrandKit} />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              user={user}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode((d) => !d)}
              language={language}
              onChangeLanguage={setLanguage}
              onUpdateProfileName={handleUpdateProfileName}
              onOpenAuth={() => setAuthModalOpen(true)}
              onSignOut={handleSignOut}
            />
          )}

          {activeTab === 'help' && <HelpCenterView userEmail={user.email} />}

          {activeTab === 'admin' && (
            <AdminDashboardView
              authToken={authToken}
              onAdminAuthenticated={handleAuthenticated}
            />
          )}
        </DashboardLayout>
      )}

      {view === 'editor' && activeEditorDoc && (
        <DesignEditor
          key={activeEditorDoc.id}
          initialDocument={activeEditorDoc}
          uploads={uploads}
          brandKit={brandKit}
          onAddUpload={handleAddUpload}
          onSaveDocument={handleSaveDocument}
          onBackToDashboard={() => {
            setView('dashboard');
            setActiveTab('my-designs');
          }}
        />
      )}

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
        onContinueAsGuest={() => {
          setView('dashboard');
          setActiveTab('overview');
        }}
      />
    </>
  );
}
