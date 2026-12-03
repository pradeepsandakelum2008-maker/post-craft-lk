import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Layers,
  Languages,
  Moon,
  Palette,
  Sliders,
  Sparkles,
  Sun,
  Upload,
} from 'lucide-react';
import { LanguageCode, TemplateItem } from '../types/design';
import { STUDIO_IMAGES, UI_COPY } from '../utils/presets';
import { TEMPLATE_LIBRARY } from '../utils/templates';
import { CanvasPreview } from './CanvasPreview';
import { BannerAd468x60, NativeBannerAd, SmartLinkCard } from './AdPlacements';

interface LandingPageProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  onStartCreating: () => void;
  onExploreTemplates: () => void;
  onOpenTemplate: (template: TemplateItem) => void;
  onOpenAuth: () => void;
}

const FAQ_ITEMS = [
  {
    q: 'Can I use PostCraft Studio without creating an account or paying for AI credits?',
    a: 'Yes. You can enter Guest Demo Mode immediately to edit all 100+ templates, upload your own JPG/PNG/WEBP images, manage layers, and export high-resolution PNG, JPG, and JSON backups with zero paid API dependency.',
  },
  {
    q: 'Does the design editor support Sinhala Unicode typing and typography?',
    a: 'Yes. PostCraft Studio ships with Noto Sans Sinhala and Abhaya Libre pre-loaded across both the live editor canvas and the high-resolution PNG/JPG exporter, along with dedicated Sinhala templates and caption generation.',
  },
  {
    q: 'Which social media dimensions are supported out of the box?',
    a: 'All 11 standard presets are built in: Instagram Square (1080×1080), Instagram Portrait (1080×1350), Instagram Story & TikTok Cover (1080×1920), Facebook Post (1200×630), Facebook Cover (1640×624), YouTube Thumbnail (1280×720), YouTube Channel Art (2560×1440), Pinterest Pin (1000×1500), LinkedIn Post (1200×627), plus any Custom Size.',
  },
  {
    q: 'Are the Pro and Business plans currently charging credit cards?',
    a: 'No. The pricing tiers below represent proposed product plans for PostCraft Studio. No payment gateway is active yet, and all core manual creation tools remain open for testing.',
  },
  {
    q: 'How does the AI Post Creator work when Gemini is configured?',
    a: 'When a server-side Gemini API key is configured, PostCraft Studio generates structured headlines, supporting text, captions, hashtags, color palettes, and layout recommendations that open straight into the visual editor. If no key is configured, manual editing and local sample starters remain available.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Cutting our weekly Instagram and Facebook campaign production from four hours down to thirty minutes changed how our cafe announces weekend menus—especially having clean Sinhala typography alongside English.',
    name: 'Nadeesha Jayawardena',
    role: 'Marketing Lead',
    org: 'Cinnamon & Roast Colombo',
  },
  {
    quote:
      'Having real layer controls, Brand Kit swatches, and 1280×720 YouTube thumbnail presets inside one browser tab replaced two separate desktop tools for our video editors.',
    name: 'Tharindu Bandara',
    role: 'Creative Producer',
    org: 'Northline Media Lab',
  },
  {
    quote:
      'The ability to generate a structured post brief in the morning and then fine-tune every pixel, shadow, and photo crop manually gives our small agency the polish enterprise clients expect.',
    name: 'Elena Lindqvist',
    role: 'Founder',
    org: 'Studio Verve Digital',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  darkMode,
  onToggleDarkMode,
  language,
  onChangeLanguage,
  onStartCreating,
  onExploreTemplates,
  onOpenTemplate,
  onOpenAuth,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const t = UI_COPY[language];

  const featuredTemplates = TEMPLATE_LIBRARY.filter((tpl) => tpl.isPopular).slice(0, 6);

  return (
    <div className="min-h-screen bg-[#FAFAFC] dark:bg-[#0B0C10] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Top Bar — Strict 3-Zone Contract */}
      <header className="sticky top-0 z-40 bg-[#FAFAFC]/90 dark:bg-[#0B0C10]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 flex items-center gap-2.5"
          >
            <span className="w-7 h-7 rounded-lg bg-violet-600 text-white inline-flex items-center justify-center text-sm font-extrabold">
              P
            </span>
            PostCraft Studio
          </a>

          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <a href="#features" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <a href="#templates" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors whitespace-nowrap shrink-0">
              Templates
            </a>
            <a href="#ai-studio" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors whitespace-nowrap shrink-0">
              AI Studio
            </a>
            <a href="#pricing" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors whitespace-nowrap shrink-0">
              Pricing
            </a>
            <a href="#faq" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors whitespace-nowrap shrink-0">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onStartCreating}
              className="px-4 py-2 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
            >
              {t.startCreating}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 pt-14 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-violet-600 dark:text-violet-400 mb-4">
                Social Media Graphic Design Platform · English &amp; සිංහල
              </p>
              <h1
                className="font-display font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.06] mb-6"
                style={{ fontSize: 'clamp(2.5rem, 4.6vw, 4rem)', textWrap: 'balance' }}
              >
                {t.heroHeadline}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl mb-8">
                {t.heroSubtitle} PostCraft Studio is your premier <strong className="font-semibold text-slate-900 dark:text-white">free social media post maker</strong> and <strong className="font-semibold text-slate-900 dark:text-white">AI post generator</strong>. Use our <strong className="font-semibold text-slate-900 dark:text-white">Instagram post maker</strong>, <strong className="font-semibold text-slate-900 dark:text-white">Facebook post creator</strong>, and <strong className="font-semibold text-slate-900 dark:text-white">free graphic design tool</strong> with professional <strong className="font-semibold text-slate-900 dark:text-white">social media templates</strong>.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 mb-10">
                <button
                  type="button"
                  onClick={onStartCreating}
                  className="px-6 py-3 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-xl transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  {t.startCreating}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onExploreTemplates}
                  className="px-6 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-violet-400 dark:hover:border-violet-500 rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  {t.exploreTemplates}
                </button>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="px-4 py-3 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-violet-600 dark:hover:text-violet-400 transition-colors whitespace-nowrap shrink-0"
                >
                  Sign In
                </button>
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-y-1.5 sm:gap-x-3 text-xs text-slate-500 dark:text-slate-400">
                <span>102 editable templates across 20 niches</span>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span>11 social canvas presets</span>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span>High-res PNG, JPG &amp; JSON export</span>
              </div>
            </div>

            {/* Dominant Hero Visual — Studio Photography + Live Editor Frame */}
            <div className="lg:col-span-6 flex">
              <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 min-h-[340px] lg:min-h-[440px]">
                <img
                  src={STUDIO_IMAGES.hero}
                  alt="PostCraft Studio graphic design workspace with social media layouts"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="text-white">
                    <p className="text-xs font-medium text-violet-300 mb-1">
                      Full Canvas Editor · Drag, Resize, Layers, Undo/Redo
                    </p>
                    <p className="font-display text-lg font-bold">
                      Edit every layer manually or start from a Gemini AI concept
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenTemplate(TEMPLATE_LIBRARY[0])}
                    className="px-4 py-2 text-xs font-semibold bg-white text-slate-900 hover:bg-violet-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Open Live Canvas
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Platform Metrics Strip — Full-Width Row Below Hero Split */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            {[
              { value: '102+', label: 'Unique Templates', detail: '20 industries & formats' },
              { value: '11', label: 'Canvas Size Presets', detail: 'IG, FB, YT, TikTok, LinkedIn' },
              { value: 'EN / සිං', label: 'Multilingual Canvas', detail: 'Unicode Sinhala font rendering' },
              { value: '300 DPI', label: 'Crisp Export Engine', detail: 'PNG, Transparent PNG, JPG, JSON' },
            ].map((stat) => (
              <div key={stat.label} className="bg-white dark:bg-[#111319] p-5">
                <p className="font-display font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
                  {stat.value}
                </p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1">
                  {stat.label}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{stat.detail}</p>
              </div>
            ))}
          </div>

          <BannerAd468x60 className="mt-10" />
        </section>

        {/* Feature Highlights — Asymmetric Bento Grid */}
        <section id="features" className="border-t border-slate-200 dark:border-slate-800 py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-2xl mb-12">
              <p className="text-sm font-medium text-violet-600 dark:text-violet-400 mb-2">
                Built For Daily Social Publishing
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white" style={{ textWrap: 'balance' }}>
                Manual precision when you want control. AI acceleration when you want speed.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-7 rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 p-8 flex flex-col justify-between">
                <div>
                  <Sliders className="w-5 h-5 text-violet-600 dark:text-violet-400 mb-4" />
                  <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-2">
                    01. Full Canva-Style Visual Editor
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-lg">
                    Drag, resize, rotate, align, and snap every object on canvas. Edit typography weight, letter spacing, line height, drop shadows, text backgrounds, image crop zoom, flips, and color adjustments without leaving the browser.
                  </p>
                </div>
                <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>40-step Undo / Redo</span>
                  <span aria-hidden="true">·</span>
                  <span>Smart Center Guides</span>
                  <span aria-hidden="true">·</span>
                  <span>Instant Preset Resizing</span>
                </div>
              </div>

              <div className="md:col-span-5 rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 p-8">
                <Layers className="w-5 h-5 text-violet-600 dark:text-violet-400 mb-4" />
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-2">
                  02. Complete Layer Stack
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Rename, lock, hide, duplicate, and reorder layers with Bring Forward, Send Backward, Bring to Front, and Send to Back controls.
                </p>
              </div>

              <div className="md:col-span-4 rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 p-7">
                <Languages className="w-5 h-5 text-violet-600 dark:text-violet-400 mb-4" />
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-2">
                  03. Sinhala &amp; English Ready
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Native Noto Sans Sinhala and Abhaya Libre font rendering on canvas and PNG/JPG exports, plus bilingual UI switching.
                </p>
              </div>

              <div className="md:col-span-4 rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 p-7">
                <Palette className="w-5 h-5 text-violet-600 dark:text-violet-400 mb-4" />
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-2">
                  04. Reusable Brand Kit
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Save your brand logo, primary/secondary swatches, and fonts once, then apply them to any design in one click inside the editor.
                </p>
              </div>

              <div className="md:col-span-4 rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 p-7">
                <Upload className="w-5 h-5 text-violet-600 dark:text-violet-400 mb-4" />
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-2">
                  05. Validated Media Uploads
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Upload JPG, PNG, and WEBP assets with file type and size validation, replace template photos directly, and adjust exposure or contrast.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Live Template Showcase */}
        <section id="templates" className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E1016] py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-sm font-medium text-violet-600 dark:text-violet-400 mb-2">
                  Template Library · 102 Designs Across 20 Categories
                </p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Click any layout to open and edit live
                </h2>
              </div>
              <button
                type="button"
                onClick={onExploreTemplates}
                className="text-sm font-semibold text-violet-600 dark:text-violet-400 hover:text-violet-700 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                Browse all 102 templates
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredTemplates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="group rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col"
                >
                  <div className="p-5 bg-slate-100/70 dark:bg-slate-900/60 flex items-center justify-center min-h-[240px]">
                    <CanvasPreview
                      document={tpl.document}
                      maxWidth={260}
                      maxHeight={210}
                      className="rounded-lg shadow-sm ring-1 ring-black/5 transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="p-5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white truncate">
                        {tpl.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono-tabular">
                        {tpl.category} · {tpl.document.width}×{tpl.document.height}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenTemplate(tpl)}
                      className="px-3.5 py-2 text-xs font-semibold text-violet-700 dark:text-violet-300 bg-violet-50 dark:bg-violet-950/60 hover:bg-violet-600 hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <NativeBannerAd className="mt-10" />
          </div>
        </section>

        {/* How It Works + AI Studio Section */}
        <section id="ai-studio" className="border-t border-slate-200 dark:border-slate-800 py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5">
                <p className="text-sm font-medium text-violet-600 dark:text-violet-400 mb-2">
                  How PostCraft Studio Works
                </p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-6">
                  From idea to exported graphic in three clear steps
                </h2>
                <ol className="space-y-6">
                  {[
                    {
                      step: '01',
                      title: 'Choose a template or generate an AI brief',
                      desc: 'Pick from 102 layouts across 20 industries or enter your topic, audience, platform, and language (English or Sinhala) into the AI Post Creator.',
                    },
                    {
                      step: '02',
                      title: 'Customize every text block, image, and layer',
                      desc: 'Swap photos with your uploads, apply your Brand Kit colors and logo, refine typography, add shapes or icons, and resize across platforms.',
                    },
                    {
                      step: '03',
                      title: 'Export high-resolution graphics and captions',
                      desc: 'Download pixel-accurate PNG, transparent PNG, JPG, or JSON project backups alongside tailored captions and hashtags.',
                    },
                  ].map((item) => (
                    <li key={item.step} className="flex gap-4">
                      <span className="font-mono-tabular text-sm font-bold text-violet-600 dark:text-violet-400 pt-0.5 shrink-0">
                        {item.step}.
                      </span>
                      <div>
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          {item.title}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="lg:col-span-7 rounded-2xl bg-slate-900 dark:bg-[#111319] text-white border border-slate-800 p-8">
                <div className="flex items-center gap-2.5 text-violet-300 text-sm font-medium mb-3">
                  <Sparkles className="w-4 h-4" />
                  <span>Server-Side Gemini AI Post &amp; Caption Studio</span>
                </div>
                <h3 className="font-display text-2xl font-bold mb-3">
                  Generate headlines, captions, hashtags, and color palettes — then edit manually
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed mb-6">
                  All Gemini API calls execute securely on the backend server with zero exposed browser keys. When AI credits aren’t configured, PostCraft Studio clearly tells you and keeps every manual tool and sample layout starter working smoothly.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-7">
                  <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                    <p className="text-xs font-medium text-violet-300 mb-1">AI Post Creator</p>
                    <p className="text-sm text-slate-200">
                      Topic, audience, business name, style, preferred palette, and optional product photo turned into an editable canvas.
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/5 border border-white/10 p-4">
                    <p className="text-xs font-medium text-violet-300 mb-1">Caption &amp; Hashtag Writer</p>
                    <p className="text-sm text-slate-200">
                      Platform-specific copy for Facebook, Instagram, TikTok, LinkedIn, and YouTube in English or Sinhala.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onStartCreating}
                  className="px-5 py-2.5 text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-xl transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  Try AI &amp; Manual Workspace
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials — Adjacent to Capabilities */}
        <section className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E1016] py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-2xl mb-12">
              <p className="text-sm font-medium text-violet-600 dark:text-violet-400 mb-2">
                Creator Workflows
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Built for small businesses, creators, and studios
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((item) => (
                <figure
                  key={item.name}
                  className="rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 p-7 flex flex-col justify-between"
                >
                  <blockquote className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-6">
                    “{item.quote}”
                  </blockquote>
                  <figcaption className="pt-4 border-t border-slate-100 dark:border-slate-800">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{item.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.role} · {item.org}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section — Proposed Product Tiers */}
        <section id="pricing" className="border-t border-slate-200 dark:border-slate-800 py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-2xl mb-4">
              <p className="text-sm font-medium text-violet-600 dark:text-violet-400 mb-2">
                Proposed Product Tiers
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Transparent plans for solo creators and growing teams
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-12">
              Note: These are proposed product tiers for roadmap preview. No live payment billing is currently active; you can explore the studio in Guest or Account mode today.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  tier: 'Free',
                  audience: 'For individual creators getting started',
                  price: '$0',
                  cadence: '/ month (proposed)',
                  highlight: false,
                  features: [
                    'Core starter templates across 20 categories',
                    'Full manual Canva-style design editor',
                    'Up to 10 saved design projects',
                    'Standard PNG, JPG & JSON exports',
                    'English & Sinhala Unicode fonts',
                  ],
                },
                {
                  tier: 'Pro',
                  audience: 'For active brands & social managers',
                  price: '$12',
                  cadence: '/ month (proposed)',
                  highlight: true,
                  features: [
                    'Full 100+ template library & new drops',
                    'Advanced layer controls & transparent PNG export',
                    'Reusable Brand Kit (logo, palette, typography)',
                    'Up to 100 saved projects & version history',
                    'Gemini AI Post & Caption tools (subject to API quota)',
                  ],
                },
                {
                  tier: 'Business',
                  audience: 'For agencies & multi-brand teams',
                  price: '$29',
                  cadence: '/ month (proposed)',
                  highlight: false,
                  features: [
                    'Multiple Brand Kits for client workspaces',
                    'Role-based admin console & governance',
                    'Shared team asset library & project backups',
                    'Priority template category management',
                    'Dedicated AI quota & workflow customization',
                  ],
                },
              ].map((plan) => (
                <div
                  key={plan.tier}
                  className={`rounded-2xl p-7 border flex flex-col justify-between ${
                    plan.highlight
                      ? 'bg-violet-600 text-white border-violet-600'
                      : 'bg-white dark:bg-[#111319] border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white'
                  }`}
                >
                  <div>
                    <p
                      className={`text-xs font-semibold ${
                        plan.highlight ? 'text-violet-200' : 'text-violet-600 dark:text-violet-400'
                      }`}
                    >
                      {plan.audience}
                    </p>
                    <h3 className="font-display text-2xl font-bold mt-2">{plan.tier}</h3>
                    <div className="mt-4 flex items-baseline gap-1.5">
                      <span className="font-display font-mono-tabular text-4xl font-extrabold">
                        {plan.price}
                      </span>
                      <span
                        className={`text-xs ${
                          plan.highlight ? 'text-violet-200' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {plan.cadence}
                      </span>
                    </div>

                    <ul className="mt-6 space-y-3 text-sm">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5">
                          <Check
                            className={`w-4 h-4 mt-0.5 shrink-0 ${
                              plan.highlight ? 'text-violet-200' : 'text-violet-600 dark:text-violet-400'
                            }`}
                          />
                          <span className={plan.highlight ? 'text-violet-50' : 'text-slate-600 dark:text-slate-300'}>
                            {feat}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={onStartCreating}
                    className={`mt-8 w-full py-2.5 px-4 rounded-xl text-sm font-semibold transition-colors ${
                      plan.highlight
                        ? 'bg-white text-violet-700 hover:bg-violet-50'
                        : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-violet-600 dark:hover:bg-violet-400 dark:hover:text-slate-950'
                    }`}
                  >
                    Launch Preview Workspace
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E1016] py-20">
          <div className="max-w-3xl mx-auto px-6">
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-8">
              Frequently Asked Questions
            </h2>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full py-5 flex items-center justify-between gap-4 text-left"
                    >
                      <span className="font-display text-base font-semibold text-slate-900 dark:text-white">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <SmartLinkCard variant="banner" className="mt-10" />
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-slate-900 dark:text-white">PostCraft Studio</span>
            <span aria-hidden="true">·</span>
            <span>© {new Date().getFullYear()} PostCraft Studio</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onChangeLanguage(language === 'en' ? 'si' : 'en')}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:border-violet-400 transition-colors"
              aria-label="Switch interface language"
            >
              {language === 'en' ? 'සිංහල' : 'English'}
            </button>
            <button
              type="button"
              onClick={onToggleDarkMode}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-violet-400 transition-colors"
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
