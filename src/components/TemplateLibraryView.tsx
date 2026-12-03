import React, { useMemo, useState } from 'react';
import { Eye, Heart, Search, X } from 'lucide-react';
import { TemplateCategory, TemplateItem } from '../types/design';
import { TEMPLATE_CATEGORIES } from '../utils/presets';
import { TEMPLATE_LIBRARY, filterTemplates, getCategoryCounts } from '../utils/templates';
import { CanvasPreview } from './CanvasPreview';

interface TemplateLibraryViewProps {
  favoriteTemplateIds: string[];
  onToggleFavorite: (templateId: string) => void;
  onUseTemplate: (template: TemplateItem) => void;
  initialCollection?: 'all' | 'popular' | 'new' | 'favorites' | 'sinhala';
}

export const TemplateLibraryView: React.FC<TemplateLibraryViewProps> = ({
  favoriteTemplateIds,
  onToggleFavorite,
  onUseTemplate,
  initialCollection = 'all',
}) => {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<TemplateCategory | 'All'>('All');
  const [collection, setCollection] = useState<'all' | 'popular' | 'new' | 'favorites' | 'sinhala'>(
    initialCollection
  );
  const [previewTemplate, setPreviewTemplate] = useState<TemplateItem | null>(null);

  const categoryCounts = useMemo(() => getCategoryCounts(TEMPLATE_LIBRARY), []);

  const filtered = useMemo(
    () =>
      filterTemplates(TEMPLATE_LIBRARY, {
        query,
        category: selectedCategory,
        collection,
        favoriteIds: favoriteTemplateIds,
      }),
    [query, selectedCategory, collection, favoriteTemplateIds]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Template Library
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {TEMPLATE_LIBRARY.length} distinct social media layouts across {TEMPLATE_CATEGORIES.length} categories — every layer, color, font, and photo is editable.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search templates, formats, or Sinhala..."
            aria-label="Search templates"
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111319] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-600"
          />
        </div>
      </div>

      {/* Collection Segmented Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
          {[
            { id: 'all', label: `All (${TEMPLATE_LIBRARY.length})` },
            { id: 'popular', label: 'Popular' },
            { id: 'new', label: 'Recently Added' },
            { id: 'sinhala', label: 'Sinhala (සිංහල)' },
            { id: 'favorites', label: `Favorites (${favoriteTemplateIds.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCollection(tab.id as typeof collection)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                collection === tab.id
                  ? 'bg-white dark:bg-slate-800 text-violet-700 dark:text-violet-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <p className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
          Showing {filtered.length} of {TEMPLATE_LIBRARY.length} templates
        </p>
      </div>

      {/* 20-Category Filter Bar */}
      <div className="relative">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 pr-10" role="tablist" aria-label="Template Categories">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'All'
                ? 'bg-violet-600 text-white border-violet-600'
                : 'bg-white dark:bg-[#111319] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-violet-400'
            }`}
          >
            All Categories ({categoryCounts.All})
          </button>
          {TEMPLATE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? 'bg-violet-600 text-white border-violet-600'
                  : 'bg-white dark:bg-[#111319] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-violet-400'
              }`}
            >
              {cat} ({categoryCounts[cat] ?? 0})
            </button>
          ))}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 bottom-2 w-12 bg-gradient-to-l from-[#F8F9FB] dark:from-[#0B0C10] to-transparent"
        />
      </div>

      {/* Template Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111319] p-12 text-center">
          <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
            No templates match your current filters
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Clear your search term or switch back to All Categories to explore all {TEMPLATE_LIBRARY.length} templates.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCategory('All');
              setCollection('all');
            }}
            className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((tpl) => {
            const isFav = favoriteTemplateIds.includes(tpl.id);
            return (
              <div
                key={tpl.id}
                className="group rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col"
              >
                <div className="relative p-4 bg-slate-100/80 dark:bg-slate-900/70 flex items-center justify-center h-56">
                  <CanvasPreview
                    document={tpl.document}
                    maxWidth={220}
                    maxHeight={184}
                    className="rounded-md shadow-sm ring-1 ring-black/5 transition-transform duration-200 group-hover:scale-[1.02]"
                  />
                  <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPreviewTemplate(tpl)}
                      aria-label={`Preview ${tpl.name}`}
                      className="p-1.5 rounded-lg bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 hover:text-violet-600 shadow-sm border border-slate-200/70 dark:border-slate-700"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(tpl.id)}
                      aria-label={isFav ? `Remove ${tpl.name} from favorites` : `Save ${tpl.name} to favorites`}
                      className={`p-1.5 rounded-lg bg-white/90 dark:bg-slate-900/90 shadow-sm border border-slate-200/70 dark:border-slate-700 ${
                        isFav ? 'text-rose-500' : 'text-slate-500 hover:text-rose-500'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
                      {tpl.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate font-mono-tabular">
                      {tpl.category} · {tpl.document.width}×{tpl.document.height}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onUseTemplate(tpl)}
                    className="w-full py-2 px-3 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg transition-colors"
                  >
                    Use Template
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Template Preview Modal */}
      {previewTemplate && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tpl-preview-title"
        >
          <div className="w-full max-w-3xl rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h2 id="tpl-preview-title" className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {previewTemplate.name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                  {previewTemplate.category} · {previewTemplate.platform} · {previewTemplate.document.width}×{previewTemplate.document.height}px
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                aria-label="Close template preview"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-7 p-6 bg-slate-100 dark:bg-slate-900/80 flex items-center justify-center">
                <CanvasPreview
                  document={previewTemplate.document}
                  maxWidth={360}
                  maxHeight={360}
                  className="rounded-lg shadow-md"
                />
              </div>
              <div className="md:col-span-5 p-6 flex flex-col justify-between gap-6">
                <div className="space-y-4 text-sm">
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Template ID</p>
                    <p className="font-mono text-xs text-slate-900 dark:text-white mt-0.5">{previewTemplate.id}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Editable Layers</p>
                    <p className="text-slate-900 dark:text-white mt-0.5 font-mono-tabular">
                      {previewTemplate.document.layers.length} layers (Text, Shapes, Frames &amp; Media)
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Language</p>
                    <p className="text-slate-900 dark:text-white mt-0.5">
                      {previewTemplate.language === 'si' ? 'Sinhala (සිංහල Unicode)' : 'English'}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const chosen = previewTemplate;
                      setPreviewTemplate(null);
                      onUseTemplate(chosen);
                    }}
                    className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-xl transition-colors"
                  >
                    Use Template in Editor
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(previewTemplate.id)}
                    className="w-full py-2.5 px-4 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-violet-400 rounded-xl transition-colors"
                  >
                    {favoriteTemplateIds.includes(previewTemplate.id)
                      ? 'Saved in Favorites'
                      : 'Add to Favorites'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
