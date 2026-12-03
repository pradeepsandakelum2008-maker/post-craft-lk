import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addHashtagsToList,
  buildSmartPostCopy,
  formatFullSocialPost,
  normalizeHashtag,
  parseHashtagInput,
  removeHashtagFromList,
} from './postCopy';
import { createBlankDocument, createDefaultTextLayer, addLayerToDocument } from './editorEngine';

test('normalizeHashtag and parseHashtagInput handle English, Sinhala, spaces, and duplicates', () => {
  assert.equal(normalizeHashtag('sale!'), '#sale');
  assert.equal(normalizeHashtag('###ColomboDeals'), '#ColomboDeals');
  assert.equal(normalizeHashtag('සිංහල'), '#සිංහල');
  assert.equal(normalizeHashtag('   '), '');

  const parsed = parseHashtagInput('#Sale, promo  #sale #Colombo2026\nසිංහල');
  assert.deepEqual(parsed, ['#Sale', '#promo', '#Colombo2026', '#සිංහල']);
});

test('addHashtagsToList and removeHashtagFromList maintain deduplicated order', () => {
  const added = addHashtagsToList(['#Design', '#Brand'], ['brand', '#Marketing', '#NewLaunch']);
  assert.deepEqual(added, ['#Design', '#Brand', '#Marketing', '#NewLaunch']);

  const removed = removeHashtagFromList(added, '#brand');
  assert.deepEqual(removed, ['#Design', '#Marketing', '#NewLaunch']);
});

test('formatFullSocialPost joins description and hashtags cleanly', () => {
  assert.equal(
    formatFullSocialPost('Big weekend launch!', ['#Launch', '#Sale']),
    'Big weekend launch!\n\n#Launch #Sale'
  );
  assert.equal(formatFullSocialPost('', ['#OnlyTag']), '#OnlyTag');
  assert.equal(formatFullSocialPost('Only description', []), 'Only description');
});

test('buildSmartPostCopy extracts canvas headline and generates English and Sinhala copy', () => {
  let doc = createBlankDocument({ name: 'Artisan Burger Launch', platform: 'Instagram' });
  doc = addLayerToDocument(doc, createDefaultTextLayer(doc, 'heading'));
  const copyEn = buildSmartPostCopy(doc, 'en');
  assert.ok(copyEn.description.length > 10);
  assert.ok(copyEn.hashtags.includes('#Instagram'));
  assert.ok(copyEn.hashtags.includes('#PostCraftStudio'));

  const copySi = buildSmartPostCopy(doc, 'si');
  assert.ok(copySi.hashtags.includes('#SriLanka'));
  assert.ok(copySi.hashtags.includes('#SinhalaPost'));
});
