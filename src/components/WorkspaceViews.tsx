import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  Copy,
  Edit3,
  Heart,
  Palette,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  BrandKit,
  DashboardTab,
  DesignDocument,
  LanguageCode,
  TemplateItem,
  UploadedAsset,
  UserProfile,
} from '../types/design';
import { CANVAS_PRESETS, FONT_OPTIONS } from '../utils/presets';
import { TEMPLATE_LIBRARY } from '../utils/templates';
import { createBlankDocument, validateUploadFile } from '../utils/editorEngine';
import { CanvasPreview } from './CanvasPreview';

/* ============================================================================
   1. DASHBOARD OVERVIEW VIEW
   ============================================================================ */
interface OverviewViewProps {
  user: UserProfile;
  designs: DesignDocument[];
  uploads: UploadedAsset[];
  favoriteTemplateIds: string[];
  onNavigateTab: (tab: DashboardTab) => void;
  onOpenDesign: (doc: DesignDocument) => void;
  onCreateFromPreset: (presetId: string) => void;
  onUseTemplate: (template: TemplateItem) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  user,
  designs,
  uploads,
  favoriteTemplateIds,
  onNavigateTab,
  onOpenDesign,
  onCreateFromPreset,
  onUseTemplate,
}) => {
  const popularTemplates = useMemo(
    () => TEMPLATE_LIBRARY.filter((t) => t.isPopular).slice(0, 4),
    []
  );

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-700 text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-medium text-violet-200 mb-1">
            Welcome back, {user.name}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            What would you like to design today?
          </h1>
          <p className="text-sm text-violet-100 mt-1.5 max-w-xl">
            Start from a blank social preset, pick one of 102 editable templates, or generate an AI-assisted campaign concept.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onCreateFromPreset('ig-square')}
            className="px-4 py-2.5 text-sm font-semibold bg-white text-violet-700 hover:bg-violet-50 rounded-xl transition-colors inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            New Blank Design
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('ai-creator')}
            className="px-4 py-2.5 text-sm font-semibold bg-violet-500/40 hover:bg-violet-500/60 border border-white/25 text-white rounded-xl transition-colors inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" />
            AI Post Creator
          </button>
        </div>
      </div>

      {/* Real Workspace Statistics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Saved Designs', value: String(designs.length), action: () => onNavigateTab('my-designs') },
          { label: 'Available Templates', value: String(TEMPLATE_LIBRARY.length), action: () => onNavigateTab('templates') },
          { label: 'Uploaded Assets', value: String(uploads.length), action: () => onNavigateTab('uploads') },
          { label: 'Saved Favorites', value: String(favoriteTemplateIds.length), action: () => onNavigateTab('favorites') },
        ].map((stat) => (
          <button
            key={stat.label}
            type="button"
            onClick={stat.action}
            className="text-left rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 hover:border-violet-400 p-5 transition-colors"
          >
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
            <p className="font-display font-mono-tabular text-3xl font-bold text-slate-900 dark:text-white mt-1.5">
              {stat.value}
            </p>
          </button>
        ))}
      </div>

      {/* Quick Size Shortcuts */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg font-bold">Quick Start Presets</h2>
          <button
            type="button"
            onClick={() => onNavigateTab('create')}
            className="text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline"
          >
            All 11 Presets
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {CANVAS_PRESETS.slice(0, 5).map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onCreateFromPreset(preset.id)}
              className="p-4 rounded-xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 hover:border-violet-500 text-left transition-colors"
            >
              <p className="text-xs font-semibold text-slate-900 dark:text-white">{preset.name}</p>
              <p className="text-[11px] font-mono-tabular text-slate-500 mt-1">
                {preset.width} × {preset.height}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Projects */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg font-bold">Recent Projects</h2>
          <button
            type="button"
            onClick={() => onNavigateTab('my-designs')}
            className="text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline inline-flex items-center gap-1"
          >
            Manage Projects <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {designs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111319] p-10 text-center">
            <p className="font-display text-sm font-semibold">No saved designs yet</p>
            <p className="text-xs text-slate-500 mt-1">
              Start a blank canvas or pick a template below — projects auto-save as you work.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {designs.slice(0, 4).map((doc) => (
              <div
                key={doc.id}
                className="rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col"
              >
                <div className="p-4 bg-slate-100/80 dark:bg-slate-900/70 flex items-center justify-center h-44">
                  <CanvasPreview document={doc} maxWidth={180} maxHeight={150} className="rounded shadow-sm" />
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{doc.name}</p>
                    <p className="text-[11px] font-mono-tabular text-slate-500">
                      {doc.width}×{doc.height}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenDesign(doc)}
                    className="px-3 py-1.5 text-xs font-semibold text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/60 hover:bg-violet-600 hover:text-white rounded-lg transition-colors shrink-0"
                  >
                    Open
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Popular Templates Strip */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-lg font-bold">Popular Templates</h2>
          <button
            type="button"
            onClick={() => onNavigateTab('templates')}
            className="text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline inline-flex items-center gap-1"
          >
            Browse All {TEMPLATE_LIBRARY.length} <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {popularTemplates.map((tpl) => (
            <div
              key={tpl.id}
              className="rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col"
            >
              <div className="p-4 bg-slate-100/80 dark:bg-slate-900/70 flex items-center justify-center h-44">
                <CanvasPreview document={tpl.document} maxWidth={180} maxHeight={150} className="rounded shadow-sm" />
              </div>
              <div className="p-4 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{tpl.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">{tpl.category}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onUseTemplate(tpl)}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg shrink-0"
                >
                  Use
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   2. CREATE DESIGN (CANVAS SIZE PRESETS) VIEW
   ============================================================================ */
interface CreateDesignViewProps {
  onCreateDocument: (doc: DesignDocument) => void;
}

export const CreateDesignView: React.FC<CreateDesignViewProps> = ({ onCreateDocument }) => {
  const [customName, setCustomName] = useState('Custom Social Graphic');
  const [customW, setCustomW] = useState(1080);
  const [customH, setCustomH] = useState(1080);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">Create New Design</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Choose a platform-verified canvas preset or specify custom pixel dimensions.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {CANVAS_PRESETS.filter((p) => p.id !== 'custom').map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() =>
              onCreateDocument(
                createBlankDocument({
                  name: `New ${preset.name}`,
                  presetName: preset.name,
                  platform: preset.platform,
                  width: preset.width,
                  height: preset.height,
                })
              )
            }
            className="p-5 rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 hover:border-violet-500 text-left transition-colors flex flex-col justify-between gap-4"
          >
            <div>
              <p className="text-xs font-medium text-violet-600 dark:text-violet-400">{preset.platform}</p>
              <h2 className="font-display text-base font-bold mt-1">{preset.name}</h2>
            </div>
            <div className="flex items-center justify-between text-xs font-mono-tabular text-slate-500 pt-3 border-t border-slate-100 dark:border-slate-800">
              <span>
                {preset.width} × {preset.height} px
              </span>
              <span>{preset.aspectLabel}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Custom Size Builder */}
      <div className="rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 p-6 max-w-2xl space-y-4">
        <h2 className="font-display text-base font-bold">Custom Size Canvas</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="custom-design-name" className="block text-xs font-medium mb-1">
              Project Name
            </label>
            <input
              id="custom-design-name"
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
            />
          </div>
          <div>
            <label htmlFor="custom-design-w" className="block text-xs font-medium mb-1">
              Width (px)
            </label>
            <input
              id="custom-design-w"
              type="number"
              min={200}
              max={4096}
              value={customW}
              onChange={(e) => setCustomW(Number(e.target.value) || 1080)}
              className="w-full px-3 py-2 text-sm font-mono-tabular rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
            />
          </div>
          <div>
            <label htmlFor="custom-design-h" className="block text-xs font-medium mb-1">
              Height (px)
            </label>
            <input
              id="custom-design-h"
              type="number"
              min={200}
              max={4096}
              value={customH}
              onChange={(e) => setCustomH(Number(e.target.value) || 1080)}
              className="w-full px-3 py-2 text-sm font-mono-tabular rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={() =>
            onCreateDocument(
              createBlankDocument({
                name: customName.trim() || 'Custom Design',
                presetName: 'Custom Size',
                platform: 'Custom',
                width: Math.max(200, Math.min(4096, customW)),
                height: Math.max(200, Math.min(4096, customH)),
              })
            )
          }
          className="px-5 py-2.5 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-xl"
        >
          Create Custom Canvas
        </button>
      </div>
    </div>
  );
};

/* ============================================================================
   3. MY DESIGNS PROJECT MANAGEMENT VIEW
   ============================================================================ */
interface MyDesignsViewProps {
  designs: DesignDocument[];
  onOpenDesign: (doc: DesignDocument) => void;
  onRenameDesign: (id: string, newName: string) => void;
  onDuplicateDesign: (id: string) => void;
  onDeleteDesign: (id: string) => void;
  onToggleFavoriteDesign: (id: string) => void;
  onCreateNew: () => void;
}

export const MyDesignsView: React.FC<MyDesignsViewProps> = ({
  designs,
  onOpenDesign,
  onRenameDesign,
  onDuplicateDesign,
  onDeleteDesign,
  onToggleFavoriteDesign,
  onCreateNew,
}) => {
  const [search, setSearch] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return designs.filter((d) => {
      if (onlyFavorites && !d.isFavorite) return false;
      if (q && !`${d.name} ${d.presetName} ${d.platform}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [designs, search, onlyFavorites]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">My Designs</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Search, rename, duplicate, favorite, or reopen saved design projects and version snapshots.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search my designs..."
              aria-label="Search my designs"
              className="pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111319]"
            />
          </div>
          <button
            type="button"
            onClick={() => setOnlyFavorites((v) => !v)}
            className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-colors ${
              onlyFavorites
                ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111319]'
            }`}
          >
            Favorites
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111319] p-12 text-center">
          <p className="font-display text-base font-semibold">No designs found</p>
          <p className="text-xs text-slate-500 mt-1">
            Create your first design or clear your filter to view saved projects.
          </p>
          <button
            type="button"
            onClick={onCreateNew}
            className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg"
          >
            Create New Design
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((doc) => (
            <div
              key={doc.id}
              className="rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col"
            >
              <div className="relative p-4 bg-slate-100/80 dark:bg-slate-900/70 flex items-center justify-center h-48">
                <CanvasPreview document={doc} maxWidth={200} maxHeight={164} className="rounded shadow-sm" />
                <button
                  type="button"
                  onClick={() => onToggleFavoriteDesign(doc.id)}
                  aria-label={doc.isFavorite ? `Unfavorite ${doc.name}` : `Favorite ${doc.name}`}
                  className={`absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-white/90 dark:bg-slate-900/90 shadow-sm ${
                    doc.isFavorite ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${doc.isFavorite ? 'fill-current' : ''}`} />
                </button>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  {editingId === doc.id ? (
                    <input
                      type="text"
                      value={draftName}
                      autoFocus
                      onChange={(e) => setDraftName(e.target.value)}
                      onBlur={() => {
                        if (draftName.trim()) onRenameDesign(doc.id, draftName.trim());
                        setEditingId(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                      }}
                      className="w-full px-2 py-1 text-xs rounded border border-violet-500 bg-white dark:bg-slate-900"
                    />
                  ) : (
                    <h3 className="font-display text-sm font-bold truncate">{doc.name}</h3>
                  )}
                  <p className="text-[11px] font-mono-tabular text-slate-500 mt-1 flex items-center gap-1.5">
                    <span>{doc.width}×{doc.height}</span>
                    <span aria-hidden="true">·</span>
                    <Clock className="w-3 h-3 inline" />
                    <span>{new Date(doc.updatedAt).toLocaleDateString()}</span>
                  </p>
                  {doc.versions && doc.versions.length > 0 && (
                    <p className="text-[11px] text-violet-600 dark:text-violet-400 mt-1">
                      {doc.versions.length} saved version{doc.versions.length > 1 ? 's' : ''}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onOpenDesign(doc)}
                    className="flex-1 py-2 px-3 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg"
                  >
                    Open
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(doc.id);
                      setDraftName(doc.name);
                    }}
                    aria-label={`Rename ${doc.name}`}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-violet-400"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateDesign(doc.id)}
                    aria-label={`Duplicate ${doc.name}`}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-violet-400"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteDesign(doc.id)}
                    aria-label={`Delete ${doc.name}`}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-red-400 text-red-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   4. UPLOADS LIBRARY VIEW
   ============================================================================ */
interface UploadsViewProps {
  uploads: UploadedAsset[];
  onAddUpload: (asset: UploadedAsset) => void;
  onDeleteUpload: (id: string) => void;
  onStartDesignWithImage: (asset: UploadedAsset) => void;
}

export const UploadsView: React.FC<UploadsViewProps> = ({
  uploads,
  onAddUpload,
  onDeleteUpload,
  onStartDesignWithImage,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    setError(null);
    Array.from(files).forEach((file) => {
      const check = validateUploadFile(file);
      if (!check.valid) {
        setError(check.error || 'Unsupported file.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        onAddUpload({
          id: `up-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
          name: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          dataUrl: String(reader.result || ''),
          uploadedAt: new Date().toISOString(),
        });
      };
      reader.readAsDataURL(file);
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">Media Uploads</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Upload JPG, PNG, or WEBP photography (up to 5 MB each) for reuse across all designs.
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="px-4 py-2.5 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-xl inline-flex items-center gap-2 whitespace-nowrap"
        >
          <Upload className="w-4 h-4" />
          Upload Images
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {uploads.length === 0 ? (
        <div
          onClick={() => inputRef.current?.click()}
          className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111319] p-14 text-center cursor-pointer hover:border-violet-500 transition-colors"
        >
          <Upload className="w-8 h-8 text-violet-500 mx-auto mb-3" />
          <p className="font-display text-base font-semibold">Click to upload JPG, PNG, or WEBP</p>
          <p className="text-xs text-slate-500 mt-1">Validated client-side and available inside the Design Editor.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {uploads.map((asset) => (
            <div
              key={asset.id}
              className="rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col"
            >
              <div className="aspect-square bg-slate-100 dark:bg-slate-900 overflow-hidden">
                <img
                  src={asset.dataUrl}
                  alt={asset.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3.5 space-y-2.5">
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{asset.name}</p>
                  <p className="text-[11px] font-mono-tabular text-slate-500">
                    {(asset.sizeBytes / 1024).toFixed(0)} KB
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onStartDesignWithImage(asset)}
                    className="flex-1 py-1.5 px-2.5 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg"
                  >
                    Use in Design
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteUpload(asset.id)}
                    aria-label={`Delete ${asset.name}`}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-red-500 hover:border-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   5. BRAND KIT VIEW
   ============================================================================ */
interface BrandKitViewProps {
  brandKit: BrandKit;
  onSaveBrandKit: (kit: BrandKit) => void;
}

export const BrandKitView: React.FC<BrandKitViewProps> = ({ brandKit, onSaveBrandKit }) => {
  const [draft, setDraft] = useState<BrandKit>(brandKit);
  const [savedToast, setSavedToast] = useState(false);

  const handleLogoUpload = (file: File | undefined) => {
    if (!file) return;
    const check = validateUploadFile(file);
    if (!check.valid) return;
    const reader = new FileReader();
    reader.onload = () => {
      setDraft((prev) => ({ ...prev, logoDataUrl: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveBrandKit({ ...draft, updatedAt: new Date().toISOString() });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">Brand Kit</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Save your logo, colors, and typography once — reuse them inside the Design Editor with one click.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="bk-name" className="block text-xs font-medium mb-1">
              Brand Name
            </label>
            <input
              id="bk-name"
              type="text"
              value={draft.brandName}
              onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
            />
          </div>
          <div>
            <label htmlFor="bk-tagline" className="block text-xs font-medium mb-1">
              Brand Tagline
            </label>
            <input
              id="bk-tagline"
              type="text"
              value={draft.tagline}
              onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
            />
          </div>
        </div>

        {/* Logo */}
        <div>
          <p className="text-xs font-medium mb-2">Brand Logo</p>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 flex items-center justify-center overflow-hidden">
              {draft.logoDataUrl ? (
                <img
                  src={draft.logoDataUrl}
                  alt={draft.brandName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain p-1"
                />
              ) : (
                <Palette className="w-6 h-6 text-slate-400" />
              )}
            </div>
            <label className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:border-violet-500 cursor-pointer">
              Upload Logo (PNG/JPG/WEBP)
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => handleLogoUpload(e.target.files?.[0])}
              />
            </label>
          </div>
        </div>

        {/* Brand Colors */}
        <div>
          <p className="text-xs font-medium mb-2">Brand Colors</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {(
              [
                ['Primary Color', 'primaryColor'],
                ['Secondary Color', 'secondaryColor'],
                ['Accent Color', 'accentColor'],
              ] as const
            ).map(([label, key]) => (
              <label
                key={key}
                className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
              >
                <input
                  type="color"
                  value={draft[key]}
                  onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
                  className="w-9 h-9 rounded-lg cursor-pointer"
                />
                <div>
                  <span className="text-xs font-semibold block">{label}</span>
                  <span className="text-[11px] font-mono text-slate-500">{draft[key]}</span>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Brand Fonts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="bk-hfont" className="block text-xs font-medium mb-1">
              Heading Font
            </label>
            <select
              id="bk-hfont"
              value={draft.headingFont}
              onChange={(e) => setDraft({ ...draft, headingFont: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.family} value={f.family}>
                  {f.name} {f.supportsSinhala ? '(සිංහල)' : ''}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="bk-bfont" className="block text-xs font-medium mb-1">
              Body Font
            </label>
            <select
              id="bk-bfont"
              value={draft.bodyFont}
              onChange={(e) => setDraft({ ...draft, bodyFont: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.family} value={f.family}>
                  {f.name} {f.supportsSinhala ? '(සිංහල)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-xl"
          >
            Save Brand Kit
          </button>
          {savedToast && (
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
              <Check className="w-4 h-4" /> Saved and synced to Editor
            </span>
          )}
        </div>
      </form>
    </div>
  );
};

/* ============================================================================
   6. SETTINGS VIEW
   ============================================================================ */
interface SettingsViewProps {
  user: UserProfile;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  onUpdateProfileName: (name: string) => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  user,
  darkMode,
  onToggleDarkMode,
  language,
  onChangeLanguage,
  onUpdateProfileName,
  onOpenAuth,
  onSignOut,
}) => {
  const [nameDraft, setNameDraft] = useState(user.name);
  const [saved, setSaved] = useState(false);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Manage your profile, appearance, language preferences, and account access.
        </p>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <h2 className="font-display text-base font-bold">Profile &amp; Account</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="set-name" className="block text-xs font-medium mb-1">
              Display Name
            </label>
            <input
              id="set-name"
              type="text"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Account Status</label>
            <div className="px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300">
              {user.role === 'guest' ? 'Guest Demo Workspace' : `${user.email} (${user.role})`}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (nameDraft.trim()) {
                onUpdateProfileName(nameDraft.trim());
                setSaved(true);
                window.setTimeout(() => setSaved(false), 1800);
              }
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-xl"
          >
            Save Profile
          </button>
          {user.role === 'guest' ? (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:border-violet-400"
            >
              Sign In / Create Account
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignOut}
              className="px-4 py-2 text-xs font-semibold rounded-xl border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400"
            >
              Sign Out
            </button>
          )}
          {saved && <span className="text-xs text-emerald-600 font-medium">Profile updated</span>}
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <h2 className="font-display text-base font-bold">Appearance &amp; Language</h2>
        <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
          <div>
            <p className="text-sm font-medium">Dark Mode</p>
            <p className="text-xs text-slate-500">Switch between crisp light studio and obsidian dark mode</p>
          </div>
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:border-violet-400"
          >
            {darkMode ? 'Dark Active' : 'Light Active'}
          </button>
        </div>

        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm font-medium">Interface Language</p>
            <p className="text-xs text-slate-500">Multilingual UI architecture supporting English and Sinhala</p>
          </div>
          <select
            value={language}
            onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
            aria-label="Interface Language"
            className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
          >
            <option value="en">English</option>
            <option value="si">Sinhala (සිංහල)</option>
          </select>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   7. HELP CENTER & SUPPORT TICKET VIEW
   ============================================================================ */
interface HelpCenterViewProps {
  userEmail: string;
}

export const HelpCenterView: React.FC<HelpCenterViewProps> = ({ userEmail }) => {
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<'support' | 'bug' | 'feature' | 'billing'>('support');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!subject.trim() || !message.trim()) {
      setFeedback('Please enter both a subject and message.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/support/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userEmail, subject, category, message }),
      });
      if (!res.ok) throw new Error('Unable to send report.');
      setSubject('');
      setMessage('');
      setFeedback('Support message received. Administrators can review it in the Admin Console.');
    } catch {
      setFeedback('Failed to submit support ticket. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">Help Center</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Editor keyboard shortcuts, Sinhala Unicode guide, and direct support ticket submission.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 p-6 space-y-3">
          <h2 className="font-display text-base font-bold">Editor Shortcuts</h2>
          <dl className="space-y-2 text-xs">
            {[
              ['Ctrl / Cmd + Z', 'Undo last edit'],
              ['Ctrl / Cmd + Shift + Z', 'Redo edit'],
              ['Ctrl / Cmd + S', 'Save & create version snapshot'],
              ['Double-click text', 'Edit text inline on canvas'],
              ['Arrow keys / Shift + Arrow', 'Nudge selected layer 2px / 10px'],
              ['Delete / Backspace', 'Remove selected unlocked layer'],
            ].map(([key, desc]) => (
              <div key={key} className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <dt className="font-mono font-semibold text-violet-600 dark:text-violet-400">{key}</dt>
                <dd className="text-slate-600 dark:text-slate-300">{desc}</dd>
              </div>
            ))}
          </dl>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 p-6 space-y-3.5"
        >
          <h2 className="font-display text-base font-bold">Contact Support / File Report</h2>
          {feedback && (
            <p className="p-2.5 rounded-lg bg-violet-50 dark:bg-violet-950/40 text-xs text-violet-700 dark:text-violet-300">
              {feedback}
            </p>
          )}
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
            aria-label="Support subject"
            className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as typeof category)}
            aria-label="Support category"
            className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
          >
            <option value="support">General Support</option>
            <option value="bug">Bug Report</option>
            <option value="feature">Feature Request</option>
            <option value="billing">Plans &amp; Pricing</option>
          </select>
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe how we can help..."
            aria-label="Support message"
            className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-xl"
          >
            {submitting ? 'Submitting...' : 'Submit Support Request'}
          </button>
        </form>
      </div>
    </div>
  );
};
