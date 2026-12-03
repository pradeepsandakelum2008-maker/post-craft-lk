import { DesignDocument, LanguageCode, TextLayer } from '../types/design';

export interface HashtagPack {
  id: string;
  label: string;
  tags: string[];
}

export const HASHTAG_PRESET_PACKS: HashtagPack[] = [
  {
    id: 'business',
    label: 'Business',
    tags: ['#SmallBusiness', '#BrandGrowth', '#MarketingTips', '#DigitalBrand', '#Entrepreneur'],
  },
  {
    id: 'promo',
    label: 'Sale & Promo',
    tags: ['#SpecialOffer', '#LimitedTime', '#FlashSale', '#ShopNow', '#MegaDeal'],
  },
  {
    id: 'food',
    label: 'Food & Cafe',
    tags: ['#FoodLovers', '#FreshDaily', '#CafeVibes', '#FoodieFinds', '#ChefSpecial'],
  },
  {
    id: 'tech',
    label: 'Tech & SaaS',
    tags: ['#TechLaunch', '#ProductUpdate', '#SaaS', '#Innovation', '#FutureOfWork'],
  },
  {
    id: 'srilanka',
    label: 'Sri Lanka',
    tags: ['#SriLanka', '#Colombo', '#LankaBusiness', '#SriLankaDeals', '#CreativeLK'],
  },
  {
    id: 'viral',
    label: 'Social Reach',
    tags: ['#TrendingNow', '#ExplorePage', '#ContentCreator', '#SocialMediaPost', '#ViralPost'],
  },
];

/**
 * Normalizes a single hashtag token (preserves Unicode letters like Sinhala, removes punctuation).
 */
export function normalizeHashtag(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/^#+/, '')
    .replace(/[^\p{L}\p{N}\p{M}_]/gu, '');
  return cleaned ? `#${cleaned}` : '';
}

/**
 * Parses comma-, space-, or newline-separated hashtag text into deduplicated normalized tags.
 */
export function parseHashtagInput(raw: string): string[] {
  if (!raw.trim()) return [];
  const tokens = raw.split(/[\s,;#]+/);
  const seen = new Set<string>();
  const result: string[] = [];

  for (const token of tokens) {
    const tag = normalizeHashtag(token);
    if (!tag) continue;
    const key = tag.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(tag);
    }
  }
  return result;
}

export function addHashtagsToList(existing: string[], incoming: string[]): string[] {
  const seen = new Set(existing.map((t) => t.toLowerCase()));
  const next = [...existing];
  for (const raw of incoming) {
    const tag = normalizeHashtag(raw);
    if (!tag) continue;
    const key = tag.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      next.push(tag);
    }
  }
  return next;
}

export function removeHashtagFromList(existing: string[], tagToRemove: string): string[] {
  const target = tagToRemove.toLowerCase();
  return existing.filter((t) => t.toLowerCase() !== target);
}

export function formatFullSocialPost(description: string, hashtags: string[]): string {
  const cleanDesc = description.trim();
  const cleanTags = hashtags.map(normalizeHashtag).filter(Boolean).join(' ');
  if (cleanDesc && cleanTags) {
    return `${cleanDesc}\n\n${cleanTags}`;
  }
  return cleanDesc || cleanTags;
}

/**
 * Builds a ready-to-edit social post description and hashtag set directly from the canvas layers.
 */
export function buildSmartPostCopy(
  doc: DesignDocument,
  language?: LanguageCode
): { description: string; hashtags: string[] } {
  const textLayers = doc.layers.filter(
    (l): l is TextLayer => l.type === 'text' && l.visible && l.text.trim().length > 0
  );

  // Sort by font size descending so the headline comes first
  const byProminence = [...textLayers].sort((a, b) => b.fontSize - a.fontSize);
  const headline = byProminence[0]?.text.replace(/\s+/g, ' ').trim() || doc.name;
  const subtext = byProminence[1]?.text.replace(/\s+/g, ' ').trim() || '';
  const cta = byProminence[2]?.text.replace(/\s+/g, ' ').trim() || '';

  const hasSinhala =
    language === 'si' ||
    /[\u0D80-\u0DFF]/.test(`${doc.name} ${headline} ${subtext}`);

  const platformTag =
    doc.platform && doc.platform !== 'Custom'
      ? `#${doc.platform.replace(/\s+/g, '')}`
      : '#SocialMedia';

  const keywordTags = doc.name
    .split(/[^a-zA-Z0-9\u0D80-\u0DFF]+/)
    .filter((w) => w.length >= 4)
    .slice(0, 2)
    .map((w) => normalizeHashtag(w))
    .filter(Boolean);

  if (hasSinhala) {
    const parts = [
      headline,
      subtext && subtext !== headline ? subtext : 'විශේෂ තොරතුරු සහ නවතම දීමනා සඳහා අප හා එක්වන්න.',
      cta && cta !== subtext && cta !== headline ? `👉 ${cta}` : '👉 වැඩි විස්තර සඳහා අදම පණිවිඩයක් එවන්න.',
    ].filter(Boolean);

    return {
      description: parts.join('\n\n'),
      hashtags: addHashtagsToList(
        [platformTag, '#SriLanka', '#SinhalaPost', '#LankaBusiness', '#PostCraftStudio'],
        keywordTags
      ),
    };
  }

  const parts = [
    headline,
    subtext && subtext !== headline
      ? subtext
      : `Crafted for ${doc.platform === 'Custom' ? 'social media' : doc.platform} — designed to capture attention and drive engagement.`,
    cta && cta !== subtext && cta !== headline ? `👉 ${cta}` : '👉 Save this post & share it with your audience.',
  ].filter(Boolean);

  return {
    description: parts.join('\n\n'),
    hashtags: addHashtagsToList(
      [platformTag, '#SocialMediaDesign', '#ContentCreation', '#DigitalMarketing', '#PostCraftStudio'],
      keywordTags
    ),
  };
}
