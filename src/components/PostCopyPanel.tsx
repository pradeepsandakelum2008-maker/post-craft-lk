import React, { useState } from 'react';
import { Check, Copy, Hash, Plus, Sparkles, Wand2, X } from 'lucide-react';
import { DesignDocument, LanguageCode, TextLayer } from '../types/design';
import {
  HASHTAG_PRESET_PACKS,
  addHashtagsToList,
  buildSmartPostCopy,
  formatFullSocialPost,
  parseHashtagInput,
  removeHashtagFromList,
} from '../utils/postCopy';

interface PostCopyPanelProps {
  doc: DesignDocument;
  onChangeDescription: (nextDescription: string) => void;
  onChangeHashtags: (nextHashtags: string[]) => void;
  onNotify: (message: string) => void;
}

export const PostCopyPanel: React.FC<PostCopyPanelProps> = ({
  doc,
  onChangeDescription,
  onChangeHashtags,
  onNotify,
}) => {
  const [tagInput, setTagInput] = useState('');
  const [genLang, setGenLang] = useState<LanguageCode>('en');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const description = doc.postDescription ?? '';
  const hashtags = doc.hashtags ?? [];

  const copyToClipboard = async (text: string, key: string, label: string) => {
    if (!text.trim()) {
      onNotify(`Add a ${label.toLowerCase()} first`);
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      onNotify(`${label} copied to clipboard`);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      onNotify('Copy failed — select and copy text manually');
    }
  };

  const handleAddTags = () => {
    const parsed = parseHashtagInput(tagInput);
    if (parsed.length === 0) return;
    onChangeHashtags(addHashtagsToList(hashtags, parsed));
    setTagInput('');
  };

  const handleAutoFillFromCanvas = () => {
    setAiError(null);
    const smart = buildSmartPostCopy(doc, genLang);
    onChangeDescription(smart.description);
    onChangeHashtags(addHashtagsToList(hashtags, smart.hashtags));
    onNotify('Filled description & hashtags from canvas');
  };

  const handleGenerateWithAI = async () => {
    setAiError(null);
    setAiLoading(true);
    try {
      const headline =
        doc.layers
          .filter((l): l is TextLayer => l.type === 'text' && l.visible && l.text.trim().length > 0)
          .sort((a, b) => b.fontSize - a.fontSize)[0]
          ?.text.trim() || doc.name;

      const res = await fetch('/api/ai/captions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: headline,
          platform: doc.platform === 'Custom' ? 'Instagram' : doc.platform,
          language: genLang,
          tone: 'Professional & Engaging',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'AI generation unavailable.');
      }
      if (Array.isArray(data.captions) && data.captions[0]) {
        onChangeDescription(String(data.captions[0]));
      }
      if (Array.isArray(data.hashtags) && data.hashtags.length > 0) {
        onChangeHashtags(addHashtagsToList(hashtags, data.hashtags.map(String)));
      }
      onNotify('Generated AI description & hashtags');
    } catch (err: unknown) {
      setAiError((err as Error).message || 'Could not reach AI service. Try Auto-Fill From Canvas.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-4" data-testid="post-copy-panel">
      <div>
        <div className="flex items-center justify-between gap-2 mb-1">
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
            <Hash className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
            Description &amp; Hashtags
          </p>
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden text-[10px] font-semibold">
            <button
              type="button"
              onClick={() => setGenLang('en')}
              className={`px-2 py-0.5 ${
                genLang === 'en'
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setGenLang('si')}
              className={`px-2 py-0.5 ${
                genLang === 'si'
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              සිංහල
            </button>
          </div>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          Write or generate the caption and hashtags to publish with this design.
        </p>
      </div>

      {/* Quick Generation Buttons */}
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={handleAutoFillFromCanvas}
          className="py-2 px-2.5 text-[11px] font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:border-violet-400 inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          <Wand2 className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400 shrink-0" />
          <span>Auto-Fill</span>
        </button>
        <button
          type="button"
          onClick={handleGenerateWithAI}
          disabled={aiLoading}
          className="py-2 px-2.5 text-[11px] font-semibold rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span>{aiLoading ? 'Writing...' : 'AI Write'}</span>
        </button>
      </div>

      {aiError && (
        <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-800 dark:text-amber-200">
          {aiError}
        </div>
      )}

      {/* Post Description Field */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="editor-post-description"
            className="text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            Post Description
          </label>
          <span className="text-[10px] font-mono-tabular text-slate-400">
            {description.length} chars
          </span>
        </div>
        <textarea
          id="editor-post-description"
          rows={5}
          value={description}
          onChange={(e) => onChangeDescription(e.target.value)}
          placeholder="Write your Instagram, Facebook, TikTok, or YouTube post description here..."
          className="w-full px-3 py-2 text-xs leading-relaxed rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-600 resize-y"
        />
      </div>

      {/* Hashtags Manager */}
      <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <label
            htmlFor="editor-hashtag-input"
            className="text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            Hashtags ({hashtags.length})
          </label>
          {hashtags.length > 0 && (
            <button
              type="button"
              onClick={() => onChangeHashtags([])}
              className="text-[11px] text-slate-500 hover:text-red-500 transition-colors"
            >
              Clear all
            </button>
          )}
        </div>

        <div className="flex gap-1.5">
          <input
            id="editor-hashtag-input"
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault();
                handleAddTags();
              }
            }}
            placeholder="Add #hashtags..."
            className="flex-1 min-w-0 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-600"
          />
          <button
            type="button"
            onClick={handleAddTags}
            aria-label="Add hashtags"
            className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-violet-600 dark:hover:bg-violet-400 inline-flex items-center gap-1 shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </div>

        {hashtags.length > 0 ? (
          <div className="flex flex-wrap gap-1.5 pt-1" data-testid="editor-hashtag-list">
            {hashtags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300 border border-violet-200/80 dark:border-violet-800/70"
              >
                <span>{tag}</span>
                <button
                  type="button"
                  onClick={() => onChangeHashtags(removeHashtagFromList(hashtags, tag))}
                  aria-label={`Remove ${tag}`}
                  className="text-violet-400 hover:text-red-500 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <p className="text-[11px] text-slate-400 dark:text-slate-500 py-1">
            No hashtags yet. Type tags above or click a quick pack below.
          </p>
        )}

        {/* Quick 1-Click Niche Hashtag Packs */}
        <div className="pt-2">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1.5">
            Quick Hashtag Packs
          </p>
          <div className="flex flex-wrap gap-1.5">
            {HASHTAG_PRESET_PACKS.map((pack) => (
              <button
                key={pack.id}
                type="button"
                onClick={() => {
                  onChangeHashtags(addHashtagsToList(hashtags, pack.tags));
                  onNotify(`Added ${pack.label} hashtags`);
                }}
                className="px-2 py-1 text-[11px] font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:border-violet-400 hover:text-violet-600 dark:hover:text-violet-300 transition-colors"
              >
                + {pack.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Copy Actions */}
      <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() =>
            copyToClipboard(
              formatFullSocialPost(description, hashtags),
              'full',
              'Full post copy'
            )
          }
          className="w-full py-2 px-3 text-xs font-semibold rounded-xl bg-violet-600 hover:bg-violet-700 text-white inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          {copiedKey === 'full' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copiedKey === 'full' ? 'Copied Full Post' : 'Copy Description + Hashtags'}
        </button>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => copyToClipboard(description, 'desc', 'Description')}
            className="py-1.5 px-2 text-[11px] font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:border-violet-400 inline-flex items-center justify-center gap-1"
          >
            {copiedKey === 'desc' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
            Copy Desc
          </button>
          <button
            type="button"
            onClick={() => copyToClipboard(hashtags.join(' '), 'tags', 'Hashtags')}
            className="py-1.5 px-2 text-[11px] font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:border-violet-400 inline-flex items-center justify-center gap-1"
          >
            {copiedKey === 'tags' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
            Copy Tags
          </button>
        </div>
      </div>
    </div>
  );
};
