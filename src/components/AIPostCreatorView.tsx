import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  Hash,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  AICaptionResult,
  AIPostConcept,
  DesignDocument,
  LanguageCode,
  PlatformType,
} from '../types/design';
import { buildDocumentFromAIConcept } from '../utils/templates';
import { validateUploadFile } from '../utils/editorEngine';

interface AIPostCreatorViewProps {
  defaultLanguage: LanguageCode;
  onOpenConceptInEditor: (doc: DesignDocument) => void;
}

const PLATFORMS: PlatformType[] = [
  'Instagram',
  'Facebook',
  'TikTok',
  'YouTube',
  'LinkedIn',
  'WhatsApp',
  'Pinterest',
];

const DESIGN_STYLES = [
  'Modern Minimalist',
  'Bold Promotional',
  'Luxury Editorial',
  'Tech Dark Studio',
  'Warm Culinary',
  'Festive & Cultural',
];

function createLocalSampleConcept(
  topic: string,
  platform: PlatformType,
  language: LanguageCode,
  businessName: string,
  cta: string
): AIPostConcept {
  if (language === 'si') {
    return {
      source: 'sample',
      headline: topic.trim() ? `${topic.trim().slice(0, 36)}` : 'විශේෂ ප්‍රවර්ධන සතිය',
      supportingText: `${businessName || 'අපගේ ආයතනය'} වෙතින් ඔබ වෙනුවෙන්ම සැකසූ නවතම නිෂ්පාදන සහ විශේෂ දීමනා අදම ලබාගන්න.`,
      caption: `${topic || 'අපගේ නවතම සේවාව'} දැන් විවෘතයි! වැඩි විස්තර සඳහා අප හා සම්බන්ධ වන්න. ${cta || 'අදම අමතන්න.'}`,
      hashtags: ['#SriLanka', '#ColomboBusiness', '#SinhalaDesign', '#PostCraftStudio', '#SpecialOffer'],
      designConcept: 'High-contrast festive card with centered Noto Sans Sinhala headline and warm accent callout.',
      suggestedLayout: 'Sinhala Centered Card',
      suggestedColors: ['#7C3AED', '#F59E0B', '#1E1B4B'],
      suggestedImagePlacement: 'Optional product highlight centered above headline or clean typographic backdrop',
      ctaText: cta || 'අදම අමතන්න',
      platform,
      language,
    };
  }

  return {
    source: 'sample',
    headline: topic.trim() ? topic.trim().slice(0, 44) : 'Fresh Seasonal Launch',
    supportingText: `${businessName || 'Your Brand'} brings crisp quality and tailored offers built for ${platform}.`,
    caption: `Introducing ${topic || 'our latest release'} from ${businessName || 'our studio'}. Designed to stand out and deliver value every day. ${cta || 'Tap the link in bio to explore.'}`,
    hashtags: ['#SocialMediaDesign', '#BrandLaunch', `#${platform}Post`, '#CreativeStudio', '#DesignTips'],
    designConcept: 'Asymmetric split layout pairing a bold Plus Jakarta Sans headline on the left with hero photography on the right.',
    suggestedLayout: 'Split Editorial Grid',
    suggestedColors: ['#7C3AED', '#F59E0B', '#0F172A'],
    suggestedImagePlacement: 'Right 50% vertical bleed or top 45% rounded feature frame',
    ctaText: cta || 'Explore Now',
    platform,
    language,
  };
}

function createLocalSampleCaptions(topic: string, platform: string, language: LanguageCode): AICaptionResult {
  if (language === 'si') {
    return {
      source: 'sample',
      platform,
      language,
      captions: [
        `${topic || 'අපගේ නවතම හඳුන්වාදීම'} — ගුණාත්මක බව සහ විශ්වාසය එකම තැනකින්. අදම අත්විඳින්න!`,
        `ඔබ බලා සිටි විශේෂ අවස්ථාව දැන් උදා වී ඇත. ${topic || 'විශේෂ දීමනාව'} පිළිබඳ වැඩි විස්තර සඳහා අපට පණිවිඩයක් එවන්න.`,
        `වෙනස අත්විඳින්න — ${topic || 'නව නිර්මාණය'} දැන් ඔබ අතටම. සීමිත කාලයක් සඳහා පමණයි.`,
      ],
      hashtags: ['#SriLanka', '#SinhalaPost', '#LankaBusiness', '#CreativeLK', '#SocialMediaLK'],
    };
  }
  return {
    source: 'sample',
    platform,
    language,
    captions: [
      `Spotlight on ${topic || 'our latest launch'}. Built with precision, shared for people who care about the details.`,
      `Ready to level up your week? Here is how ${topic || 'this release'} simplifies your workflow from day one.`,
      `Behind the scenes of ${topic || 'today’s feature'}. Tell us what you’d love to see next in the comments.`,
    ],
    hashtags: [`#${platform.replace(/\s+/g, '')}`, '#ContentCreation', '#DigitalMarketing', '#BrandStory', '#CreatorEconomy'],
  };
}

export const AIPostCreatorView: React.FC<AIPostCreatorViewProps> = ({
  defaultLanguage,
  onOpenConceptInEditor,
}) => {
  const [activeMode, setActiveMode] = useState<'post' | 'captions'>('post');
  const [aiStatus, setAiStatus] = useState<{ configured: boolean; provider: string; model: string } | null>(null);

  // Post Creator Form State
  const [topic, setTopic] = useState('');
  const [description, setDescription] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [platform, setPlatform] = useState<PlatformType>('Instagram');
  const [designStyle, setDesignStyle] = useState(DESIGN_STYLES[0]);
  const [preferredColors, setPreferredColors] = useState('Violet, Slate, Warm Amber');
  const [language, setLanguage] = useState<LanguageCode>(defaultLanguage);
  const [cta, setCta] = useState('');
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [uploadedMime, setUploadedMime] = useState<string | null>(null);

  const [postError, setPostError] = useState<string | null>(null);
  const [postLoading, setPostLoading] = useState(false);
  const [concept, setConcept] = useState<AIPostConcept | null>(null);

  // Caption Generator Form State
  const [capTopic, setCapTopic] = useState('');
  const [capPlatform, setCapPlatform] = useState('Instagram Caption');
  const [capLang, setCapLang] = useState<LanguageCode>(defaultLanguage);
  const [capTone, setCapTone] = useState('Professional & Engaging');
  const [capLoading, setCapLoading] = useState(false);
  const [capError, setCapError] = useState<string | null>(null);
  const [captionResult, setCaptionResult] = useState<AICaptionResult | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/ai/status')
      .then((r) => r.json())
      .then((data) => setAiStatus(data))
      .catch(() => setAiStatus({ configured: false, provider: 'Google Gemini', model: 'gemini-4-hydrogen' }));
  }, []);

  const copyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleImagePick = (file: File | undefined) => {
    if (!file) return;
    const check = validateUploadFile(file);
    if (!check.valid) {
      setPostError(check.error || 'Invalid image file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedPreview(String(reader.result || ''));
      setUploadedMime(file.type);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateConcept = async (e: React.FormEvent) => {
    e.preventDefault();
    setPostError(null);
    if (!topic.trim()) {
      setPostError('Please enter a post topic before generating.');
      return;
    }

    setPostLoading(true);
    try {
      const base64 = uploadedPreview?.includes(',') ? uploadedPreview.split(',')[1] : undefined;
      const res = await fetch('/api/ai/post-concept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          description,
          businessName,
          targetAudience,
          platform,
          designStyle,
          preferredColors,
          language,
          cta,
          imageBase64: base64,
          imageMimeType: uploadedMime || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'AI generation is currently unavailable.');
      }
      setConcept(data);
    } catch (err: unknown) {
      setPostError((err as Error).message);
    } finally {
      setPostLoading(false);
    }
  };

  const handleGenerateCaptions = async (e: React.FormEvent) => {
    e.preventDefault();
    setCapError(null);
    if (!capTopic.trim()) {
      setCapError('Please enter a topic for your captions and hashtags.');
      return;
    }

    setCapLoading(true);
    try {
      const res = await fetch('/api/ai/captions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: capTopic,
          platform: capPlatform,
          language: capLang,
          tone: capTone,
          businessName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Caption generator is currently unavailable.');
      }
      setCaptionResult(data);
    } catch (err: unknown) {
      setCapError((err as Error).message);
    } finally {
      setCapLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            AI Post &amp; Caption Studio
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Generate structured post concepts, Sinhala &amp; English captions, and hashtags — then refine every pixel in the manual editor.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => setActiveMode('post')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
              activeMode === 'post'
                ? 'bg-white dark:bg-slate-800 text-violet-700 dark:text-violet-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            AI Post Creator
          </button>
          <button
            type="button"
            onClick={() => setActiveMode('captions')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
              activeMode === 'captions'
                ? 'bg-white dark:bg-slate-800 text-violet-700 dark:text-violet-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Hash className="w-3.5 h-3.5" />
            Captions &amp; Hashtags
          </button>
        </div>
      </div>

      {/* Honest AI Service Availability Banner */}
      {aiStatus && !aiStatus.configured && (
        <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-4 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Server AI Key Not Configured</p>
            <p className="mt-0.5 text-amber-800 dark:text-amber-300/90">
              Live Gemini generation requires a server-side GEMINI_API_KEY secret. All manual design tools remain 100% usable, and you can click “Load Manual Sample Starter” below to test concept-to-canvas editing without faking AI responses.
            </p>
          </div>
        </div>
      )}

      {activeMode === 'post' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Input Brief Form */}
          <form
            onSubmit={handleGenerateConcept}
            className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 p-6 space-y-4"
          >
            <h2 className="font-display text-base font-bold">Campaign Brief</h2>

            {postError && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
                {postError}
              </div>
            )}

            <div>
              <label htmlFor="ai-topic" className="block text-xs font-medium mb-1">
                Topic *
              </label>
              <input
                id="ai-topic"
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Weekend Iced Coffee & Pastry Launch"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-600"
              />
            </div>

            <div>
              <label htmlFor="ai-desc" className="block text-xs font-medium mb-1">
                Post Description
              </label>
              <textarea
                id="ai-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Key offer details, dates, pricing, or story angle..."
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="ai-biz" className="block text-xs font-medium mb-1">
                  Business Name
                </label>
                <input
                  id="ai-biz"
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Cinnamon & Roast"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
              <div>
                <label htmlFor="ai-audience" className="block text-xs font-medium mb-1">
                  Target Audience
                </label>
                <input
                  id="ai-audience"
                  type="text"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  placeholder="Young professionals, coffee lovers"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-4">
                <label htmlFor="ai-platform" className="block text-xs font-medium mb-1">
                  Platform
                </label>
                <select
                  id="ai-platform"
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value as PlatformType)}
                  className="w-full px-2.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                >
                  {PLATFORMS.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-5">
                <label htmlFor="ai-style" className="block text-xs font-medium mb-1">
                  Design Style
                </label>
                <select
                  id="ai-style"
                  value={designStyle}
                  onChange={(e) => setDesignStyle(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                >
                  {DESIGN_STYLES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-3">
                <label htmlFor="ai-lang" className="block text-xs font-medium mb-1">
                  Language
                </label>
                <select
                  id="ai-lang"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                  className="w-full px-2.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                >
                  <option value="en">English</option>
                  <option value="si">සිංහල</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="ai-colors" className="block text-xs font-medium mb-1">
                  Preferred Colors
                </label>
                <input
                  id="ai-colors"
                  type="text"
                  value={preferredColors}
                  onChange={(e) => setPreferredColors(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
              <div>
                <label htmlFor="ai-cta" className="block text-xs font-medium mb-1">
                  Call To Action
                </label>
                <input
                  id="ai-cta"
                  type="text"
                  value={cta}
                  onChange={(e) => setCta(e.target.value)}
                  placeholder="Order Today / Reserve Now"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5">
                Optional Reference / Product Image
              </label>
              <label className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 hover:border-violet-500 cursor-pointer text-xs text-slate-600 dark:text-slate-400">
                <span className="flex items-center gap-2">
                  <Upload className="w-4 h-4 text-violet-500" />
                  {uploadedPreview ? 'Image attached (click to change)' : 'Upload JPG, PNG or WEBP'}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => handleImagePick(e.target.files?.[0])}
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="submit"
                disabled={postLoading}
                className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 disabled:opacity-60 rounded-xl transition-colors"
              >
                {postLoading ? 'Generating with Gemini...' : 'Generate AI Concept'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPostError(null);
                  setConcept(createLocalSampleConcept(topic, platform, language, businessName, cta));
                }}
                className="py-2.5 px-4 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-violet-400 rounded-xl"
              >
                Load Manual Sample Starter
              </button>
            </div>
          </form>

          {/* Concept Output Panel */}
          <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 p-6">
            {!concept ? (
              <div className="py-16 text-center space-y-2">
                <Sparkles className="w-8 h-8 text-violet-500 mx-auto" />
                <h2 className="font-display text-base font-bold">
                  Your structured post concept appears here
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  Fill out the brief and run Gemini AI, or load a manual sample starter to preview layout direction, palette swatches, copy, and launch directly into the canvas editor.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                  <div>
                    <p className="text-xs font-semibold text-violet-600 dark:text-violet-400">
                      {concept.source === 'gemini' ? 'Generated by Gemini AI' : 'Local Manual Sample Starter (Non-AI)'}
                    </p>
                    <h2 className="font-display text-lg font-bold mt-0.5">{concept.headline}</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenConceptInEditor(
                        buildDocumentFromAIConcept(concept, {
                          businessName,
                          uploadedImage: uploadedPreview || undefined,
                        })
                      )
                    }
                    className="px-4 py-2 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-xl inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    Open in Editor
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">Supporting Copy</p>
                    <p className="text-slate-800 dark:text-slate-200 mt-0.5">{concept.supportingText}</p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-slate-500">Social Caption</p>
                      <button
                        type="button"
                        onClick={() => copyText(`${concept.caption}\n\n${concept.hashtags.join(' ')}`, 'concept-cap')}
                        className="text-xs text-violet-600 dark:text-violet-400 inline-flex items-center gap-1"
                      >
                        {copiedId === 'concept-cap' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedId === 'concept-cap' ? 'Copied' : 'Copy Caption'}
                      </button>
                    </div>
                    <p className="mt-1 p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs leading-relaxed">
                      {concept.caption}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-500">Hashtags</p>
                    <p className="text-xs text-violet-600 dark:text-violet-400 mt-1">
                      {concept.hashtags.join('  ')}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <div>
                      <p className="text-xs font-semibold text-slate-500">Design Concept &amp; Layout</p>
                      <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">
                        {concept.suggestedLayout} — {concept.designConcept}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500">Image Placement</p>
                      <p className="text-xs text-slate-700 dark:text-slate-300 mt-1">
                        {concept.suggestedImagePlacement}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-2">Suggested Palette</p>
                    <div className="flex items-center gap-3">
                      {concept.suggestedColors.map((hex, i) => (
                        <div key={i} className="flex items-center gap-1.5">
                          <span
                            className="w-6 h-6 rounded-md border border-slate-300 dark:border-slate-700"
                            style={{ backgroundColor: hex }}
                          />
                          <span className="text-xs font-mono">{hex}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* CAPTION & HASHTAG GENERATOR */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleGenerateCaptions}
            className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 p-6 space-y-4"
          >
            <h2 className="font-display text-base font-bold">Caption &amp; Hashtag Brief</h2>
            {capError && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 text-xs text-red-700 dark:text-red-300">
                {capError}
              </div>
            )}

            <div>
              <label htmlFor="cap-topic" className="block text-xs font-medium mb-1">
                Topic or Offer *
              </label>
              <input
                id="cap-topic"
                type="text"
                value={capTopic}
                onChange={(e) => setCapTopic(e.target.value)}
                placeholder="e.g. Avurudu Mega Clearance Sale"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              />
            </div>

            <div>
              <label htmlFor="cap-platform" className="block text-xs font-medium mb-1">
                Generator Type
              </label>
              <select
                id="cap-platform"
                value={capPlatform}
                onChange={(e) => setCapPlatform(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              >
                <option>Instagram Caption</option>
                <option>Facebook Caption</option>
                <option>TikTok Caption</option>
                <option>LinkedIn Post</option>
                <option>YouTube Description</option>
                <option>Hashtag Pack</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="cap-lang" className="block text-xs font-medium mb-1">
                  Language
                </label>
                <select
                  id="cap-lang"
                  value={capLang}
                  onChange={(e) => setCapLang(e.target.value as LanguageCode)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                >
                  <option value="en">English</option>
                  <option value="si">Sinhala (සිංහල)</option>
                </select>
              </div>
              <div>
                <label htmlFor="cap-tone" className="block text-xs font-medium mb-1">
                  Tone
                </label>
                <select
                  id="cap-tone"
                  value={capTone}
                  onChange={(e) => setCapTone(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                >
                  <option>Professional &amp; Engaging</option>
                  <option>Warm &amp; Conversational</option>
                  <option>Urgent Promotional</option>
                  <option>Minimalist Editorial</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="submit"
                disabled={capLoading}
                className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 disabled:opacity-60 rounded-xl"
              >
                {capLoading ? 'Writing...' : 'Generate Captions'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCapError(null);
                  setCaptionResult(createLocalSampleCaptions(capTopic, capPlatform, capLang));
                }}
                className="py-2.5 px-3 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:border-violet-400"
              >
                Sample Starter
              </button>
            </div>
          </form>

          <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            {!captionResult ? (
              <div className="py-16 text-center text-xs text-slate-500">
                Enter a topic and generate platform-ready captions and hashtags in English or Sinhala.
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-violet-600 dark:text-violet-400">
                    {captionResult.source === 'gemini'
                      ? `Gemini AI · ${captionResult.platform}`
                      : `Manual Sample Starter · ${captionResult.platform}`}
                  </p>
                </div>
                <div className="space-y-3">
                  {captionResult.captions.map((cap, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4"
                    >
                      <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                        {cap}
                      </p>
                      <button
                        type="button"
                        onClick={() => copyText(cap, `cap-${idx}`)}
                        aria-label={`Copy caption ${idx + 1}`}
                        className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-violet-500 shrink-0"
                      >
                        {copiedId === `cap-${idx}` ? (
                          <Check className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-semibold text-slate-500">Suggested Hashtags</p>
                    <button
                      type="button"
                      onClick={() => copyText(captionResult.hashtags.join(' '), 'hashtags-all')}
                      className="text-xs text-violet-600 dark:text-violet-400 inline-flex items-center gap-1"
                    >
                      {copiedId === 'hashtags-all' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedId === 'hashtags-all' ? 'Copied All' : 'Copy Hashtags'}
                    </button>
                  </div>
                  <p className="text-xs text-violet-700 dark:text-violet-300 leading-relaxed">
                    {captionResult.hashtags.join('  ')}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
