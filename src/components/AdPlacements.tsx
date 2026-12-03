import React, { useEffect, useMemo, useRef } from 'react';
import { ExternalLink, Sparkles } from 'lucide-react';
import { AD_CONFIG, buildBannerIframeSrcDoc } from '../utils/adConfig';

interface BannerAdProps {
  className?: string;
}

export const BannerAd468x60: React.FC<BannerAdProps> = ({ className = '' }) => {
  const srcDoc = useMemo(() => buildBannerIframeSrcDoc(AD_CONFIG.banner), []);

  return (
    <aside
      aria-label="Sponsored Banner"
      data-testid="banner-ad-468x60"
      className={`w-full flex flex-col items-center justify-center ${className}`}
    >
      <div className="w-full max-w-[504px] rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-[#111319]/80 px-3 py-2 flex flex-col items-center">
        <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
          Sponsored
        </span>
        <div className="w-full overflow-x-auto flex justify-center">
          <iframe
            title="Sponsored 468x60 Banner"
            srcDoc={srcDoc}
            width={AD_CONFIG.banner.width}
            height={AD_CONFIG.banner.height}
            scrolling="no"
            loading="lazy"
            className="border-0 block shrink-0 rounded"
            style={{ width: `${AD_CONFIG.banner.width}px`, height: `${AD_CONFIG.banner.height}px` }}
          />
        </div>
      </div>
    </aside>
  );
};

interface NativeBannerAdProps {
  className?: string;
}

export const NativeBannerAd: React.FC<NativeBannerAdProps> = ({ className = '' }) => {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let script: HTMLScriptElement | null = null;
    try {
      const existing = host.querySelector<HTMLScriptElement>('script[data-native-ad="true"]');
      if (existing) {
        existing.remove();
      }

      script = document.createElement('script');
      script.async = true;
      script.setAttribute('fetchpriority', 'high');
      script.setAttribute('data-cfasync', 'false');
      script.setAttribute('data-native-ad', 'true');
      script.src = AD_CONFIG.nativeBannerSrc;
      script.onerror = () => script?.remove();
      host.prepend(script);
    } catch {
      // Ignore third-party script errors
    }

    return () => {
      script?.remove();
    };
  }, []);

  return (
    <aside
      aria-label="Sponsored Content"
      data-testid="native-banner-ad"
      className={`w-full overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-[#111319]/80 p-4 sm:p-5 ${className}`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Recommended · Sponsored
        </span>
      </div>
      <div ref={hostRef} className="w-full min-h-[64px]">
        <div id={AD_CONFIG.nativeContainerId} />
      </div>
    </aside>
  );
};

interface SmartLinkCardProps {
  variant?: 'compact' | 'banner';
  className?: string;
}

export const SmartLinkCard: React.FC<SmartLinkCardProps> = ({
  variant = 'compact',
  className = '',
}) => {
  if (variant === 'banner') {
    return (
      <aside
        aria-label="Featured Partner Offer"
        data-testid="smart-link-banner"
        className={`rounded-2xl border border-violet-200/70 dark:border-violet-900/50 bg-violet-50/70 dark:bg-violet-950/25 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${className}`}
      >
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-violet-600/15 text-violet-700 dark:text-violet-300 inline-flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
              Sponsored Partner Offer
            </p>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              Explore curated partner tools and creator deals — helps keep PostCraft Studio free.
            </p>
          </div>
        </div>
        <a
          href={AD_CONFIG.smartLinkUrl}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="px-4 py-2 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
        >
          Visit Partner Offer
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </aside>
    );
  }

  return (
    <div className={`px-3 pb-3 ${className}`}>
      <a
        href={AD_CONFIG.smartLinkUrl}
        target="_blank"
        rel="noopener noreferrer sponsored"
        data-testid="smart-link-sidebar"
        className="block rounded-xl border border-violet-200/80 dark:border-violet-900/50 bg-violet-50/70 dark:bg-violet-950/30 hover:border-violet-400 dark:hover:border-violet-600 p-3 transition-colors group"
      >
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
            Sponsored Deal
          </span>
          <ExternalLink className="w-3 h-3 text-violet-500 group-hover:translate-x-0.5 transition-transform" />
        </div>
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 leading-snug">
          Featured Creator Offers
        </p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
          Discover partner deals &amp; support free templates
        </p>
      </a>
    </div>
  );
};
