export interface BannerAdConfig {
  key: string;
  format: 'iframe';
  width: number;
  height: number;
  scriptSrc: string;
}

export interface AdNetworkConfig {
  popunderSrc: string;
  socialBarSrc: string;
  nativeBannerSrc: string;
  nativeContainerId: string;
  smartLinkUrl: string;
  banner: BannerAdConfig;
}

export const AD_CONFIG: AdNetworkConfig = {
  popunderSrc: 'https://accountut.com/1/95841eb02c4bfe81a50ab0c9fdda0fe4',
  socialBarSrc: 'https://bellnewyork.org/14/18a4f889f893eb279a1efdd7f9ffb05b',
  nativeBannerSrc: 'https://bellnewyork.org/21/5a2a6771aba7a1b6e0f32ed328de8be2',
  nativeContainerId: 'container-5a2a6771aba7a1b6e0f32ed328de8be2',
  smartLinkUrl: 'https://ardance.org/4/c473a8830f41f3b241c9e456df320fc5',
  banner: {
    key: '4531dc5f1538e5aef97aef84dbc540fa',
    format: 'iframe',
    height: 60,
    width: 468,
    scriptSrc: 'https://bellnewyork.org/22/4531dc5f1538e5aef97aef84dbc540fa',
  },
};

/**
 * Generates an isolated HTML document for the 468x60 banner iframe so
 * synchronous atOptions + document.write ad scripts execute reliably inside a React SPA.
 */
export function buildBannerIframeSrcDoc(banner: BannerAdConfig = AD_CONFIG.banner): string {
  return [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8" />',
    '<style>html,body{margin:0;padding:0;overflow:hidden;background:transparent;display:flex;align-items:center;justify-content:center;width:100%;height:100%;}</style>',
    '</head>',
    '<body>',
    '<script>',
    '  atOptions = {',
    `    'key' : '${banner.key}',`,
    `    'format' : '${banner.format}',`,
    `    'height' : ${banner.height},`,
    `    'width' : ${banner.width},`,
    "    'params' : {}",
    '  };',
    '</script>',
    `<script data-cfasync="false" src="${banner.scriptSrc}"></script>`,
    '</body>',
    '</html>',
  ].join('\n');
}

export function isValidHttpsUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const BANNER_IFRAME_SANDBOX =
  'allow-scripts allow-popups allow-popups-to-escape-sandbox';

/**
 * Popunder and social-bar scripts can hijack clicks or redirect embedded preview iframes.
 * Only load them asynchronously when running as a standalone top-level page.
 */
export function canLoadTopLevelAdScripts(
  win: { self: unknown; top: unknown } | null | undefined = typeof window !== 'undefined'
    ? window
    : undefined
): boolean {
  if (!win) return false;
  try {
    return win.self === win.top;
  } catch {
    // Cross-origin access error means the app is inside an embedded iframe.
    return false;
  }
}

export function validateAdConfig(config: AdNetworkConfig = AD_CONFIG): boolean {
  return (
    isValidHttpsUrl(config.popunderSrc) &&
    isValidHttpsUrl(config.socialBarSrc) &&
    isValidHttpsUrl(config.nativeBannerSrc) &&
    isValidHttpsUrl(config.smartLinkUrl) &&
    isValidHttpsUrl(config.banner.scriptSrc) &&
    config.nativeContainerId.startsWith('container-') &&
    config.banner.key.length > 0 &&
    config.banner.width > 0 &&
    config.banner.height > 0
  );
}
