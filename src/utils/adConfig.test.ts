import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AD_CONFIG,
  BANNER_IFRAME_SANDBOX,
  buildBannerIframeSrcDoc,
  canLoadTopLevelAdScripts,
  validateAdConfig,
} from './adConfig';

test('AD_CONFIG matches all five provided ad network endpoints and IDs', () => {
  assert.equal(validateAdConfig(AD_CONFIG), true);
  assert.equal(AD_CONFIG.popunderSrc, 'https://accountut.com/1/95841eb02c4bfe81a50ab0c9fdda0fe4');
  assert.equal(AD_CONFIG.nativeBannerSrc, 'https://bellnewyork.org/21/5a2a6771aba7a1b6e0f32ed328de8be2');
  assert.equal(AD_CONFIG.nativeContainerId, 'container-5a2a6771aba7a1b6e0f32ed328de8be2');
  assert.equal(AD_CONFIG.socialBarSrc, 'https://bellnewyork.org/14/18a4f889f893eb279a1efdd7f9ffb05b');
  assert.equal(AD_CONFIG.smartLinkUrl, 'https://ardance.org/4/c473a8830f41f3b241c9e456df320fc5');
  assert.equal(AD_CONFIG.banner.key, '4531dc5f1538e5aef97aef84dbc540fa');
  assert.equal(AD_CONFIG.banner.width, 468);
  assert.equal(AD_CONFIG.banner.height, 60);
  assert.equal(AD_CONFIG.banner.scriptSrc, 'https://bellnewyork.org/22/4531dc5f1538e5aef97aef84dbc540fa');
});

test('buildBannerIframeSrcDoc embeds exact atOptions and invoke script tag', () => {
  const html = buildBannerIframeSrcDoc(AD_CONFIG.banner);
  assert.match(html, /'key'\s*:\s*'4531dc5f1538e5aef97aef84dbc540fa'/);
  assert.match(html, /'format'\s*:\s*'iframe'/);
  assert.match(html, /'height'\s*:\s*60/);
  assert.match(html, /'width'\s*:\s*468/);
  assert.ok(
    html.includes(
      '<script data-cfasync="false" src="https://bellnewyork.org/22/4531dc5f1538e5aef97aef84dbc540fa"></script>'
    )
  );
});

test('banner sandbox prevents parent frame escape and top-level guard skips embedded iframes', () => {
  assert.equal(BANNER_IFRAME_SANDBOX.includes('allow-same-origin'), false);
  assert.equal(BANNER_IFRAME_SANDBOX.includes('allow-top-navigation'), false);
  assert.equal(BANNER_IFRAME_SANDBOX.includes('allow-scripts'), true);

  const standalone = {};
  assert.equal(canLoadTopLevelAdScripts({ self: standalone, top: standalone }), true);
  assert.equal(canLoadTopLevelAdScripts({ self: {}, top: {} }), false);
  const crossOrigin = {
    self: {},
    get top(): unknown {
      throw new Error('SecurityError');
    },
  };
  assert.equal(canLoadTopLevelAdScripts(crossOrigin), false);
});
