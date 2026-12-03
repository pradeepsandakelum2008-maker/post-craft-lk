import test from 'node:test';
import assert from 'node:assert/strict';
import { TEMPLATE_CATEGORIES } from './presets';
import {
  TEMPLATE_LIBRARY,
  buildDocumentFromAIConcept,
  filterTemplates,
  getCategoryCounts,
} from './templates';

test('template library provides at least 100 unique templates across all 20 categories', () => {
  assert.ok(TEMPLATE_LIBRARY.length >= 100, `Expected >= 100 templates, got ${TEMPLATE_LIBRARY.length}`);

  const uniqueIds = new Set(TEMPLATE_LIBRARY.map((t) => t.id));
  assert.equal(uniqueIds.size, TEMPLATE_LIBRARY.length, 'Every template must have a unique ID');

  const counts = getCategoryCounts(TEMPLATE_LIBRARY);
  for (const category of TEMPLATE_CATEGORIES) {
    assert.ok((counts[category] ?? 0) >= 5, `Category "${category}" should have at least 5 templates`);
  }

  const archetypes = new Set(TEMPLATE_LIBRARY.map((t) => t.layoutArchetype));
  assert.ok(archetypes.size >= 12, `Expected >= 12 distinct layout archetypes, got ${archetypes.size}`);
});

test('template filtering handles search, categories, sinhala, and favorites accurately', () => {
  const food = filterTemplates(TEMPLATE_LIBRARY, { category: 'Food & Restaurant' });
  assert.ok(food.length >= 5);
  assert.ok(food.every((t) => t.category === 'Food & Restaurant'));

  const sinhala = filterTemplates(TEMPLATE_LIBRARY, { collection: 'sinhala' });
  assert.ok(sinhala.length >= 6, 'Should include Sinhala templates');
  assert.ok(sinhala.every((t) => t.language === 'si'));

  const favSample = [TEMPLATE_LIBRARY[0].id, TEMPLATE_LIBRARY[10].id];
  const favs = filterTemplates(TEMPLATE_LIBRARY, { collection: 'favorites', favoriteIds: favSample });
  assert.equal(favs.length, 2);

  const search = filterTemplates(TEMPLATE_LIBRARY, { query: 'youtube' });
  assert.ok(search.length >= 5);
});

test('buildDocumentFromAIConcept turns structured AI output into an editable canvas document', () => {
  const doc = buildDocumentFromAIConcept(
    {
      source: 'gemini',
      headline: 'Colombo Coffee Week',
      supportingText: 'Fresh single-origin pour-overs every morning.',
      caption: 'Come taste our new seasonal roast!',
      hashtags: ['#Coffee', '#Colombo'],
      designConcept: 'Warm editorial split',
      suggestedLayout: 'Split Editorial',
      suggestedColors: ['#7C3AED', '#F59E0B', '#0F172A'],
      suggestedImagePlacement: 'Right 50% full height',
      ctaText: 'Visit Cafe',
      platform: 'Instagram',
      language: 'en',
    },
    { businessName: 'Kopi Craft' }
  );

  assert.equal(doc.width, 1080);
  assert.equal(doc.height, 1080);
  assert.ok(doc.layers.length >= 4);
});
