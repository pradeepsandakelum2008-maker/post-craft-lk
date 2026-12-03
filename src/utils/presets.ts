import { CanvasPreset, IconVariant, LanguageCode, TemplateCategory } from '../types/design';

export const STUDIO_IMAGES = {
  hero: '/src/assets/images/hero_studio_showcase_1795635856062.jpg',
  food: '/src/assets/images/template_food_artisan_1795635857069.jpg',
  fashion: '/src/assets/images/template_fashion_editorial_1795635858217.jpg',
  tech: '/src/assets/images/template_tech_product_1795635859427.jpg',
  travel: '/src/assets/images/template_travel_coastal_1795635860075.jpg',
  fitness: '/src/assets/images/template_fitness_studio_1795635861012.jpg',
} as const;

export const CANVAS_PRESETS: CanvasPreset[] = [
  { id: 'ig-square', name: 'Instagram Square', platform: 'Instagram', width: 1080, height: 1080, aspectLabel: '1:1' },
  { id: 'ig-portrait', name: 'Instagram Portrait', platform: 'Instagram', width: 1080, height: 1350, aspectLabel: '4:5' },
  { id: 'ig-story', name: 'Instagram Story', platform: 'Instagram', width: 1080, height: 1920, aspectLabel: '9:16' },
  { id: 'fb-post', name: 'Facebook Post', platform: 'Facebook', width: 1200, height: 630, aspectLabel: '1.91:1' },
  { id: 'fb-cover', name: 'Facebook Cover', platform: 'Facebook', width: 1640, height: 624, aspectLabel: '2.63:1' },
  { id: 'yt-thumb', name: 'YouTube Thumbnail', platform: 'YouTube', width: 1280, height: 720, aspectLabel: '16:9' },
  { id: 'yt-art', name: 'YouTube Channel Art', platform: 'YouTube', width: 2560, height: 1440, aspectLabel: '16:9' },
  { id: 'pin-pin', name: 'Pinterest Pin', platform: 'Pinterest', width: 1000, height: 1500, aspectLabel: '2:3' },
  { id: 'li-post', name: 'LinkedIn Post', platform: 'LinkedIn', width: 1200, height: 627, aspectLabel: '1.91:1' },
  { id: 'tt-cover', name: 'TikTok Cover', platform: 'TikTok', width: 1080, height: 1920, aspectLabel: '9:16' },
  { id: 'custom', name: 'Custom Size', platform: 'Custom', width: 1080, height: 1080, aspectLabel: 'Custom' },
];

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  'Business Promotions',
  'Product Advertisements',
  'Food & Restaurant',
  'Technology',
  'Education',
  'Motivation & Quotes',
  'Fashion & Beauty',
  'Travel & Tourism',
  'Events & Invitations',
  'Discounts & Sales',
  'Gaming',
  'Real Estate',
  'Fitness & Sports',
  'YouTube Thumbnails',
  'Instagram Stories',
  'Facebook Promotions',
  'Special Occasions',
  'Personal Branding',
  'Digital Services',
  'Entertainment',
];

export interface FontOption {
  name: string;
  family: string;
  category: 'Display' | 'Sans' | 'Serif' | 'Condensed' | 'Sinhala' | 'Monospace';
  supportsSinhala?: boolean;
}

export const FONT_OPTIONS: FontOption[] = [
  { name: 'Plus Jakarta Sans', family: 'Plus Jakarta Sans', category: 'Display' },
  { name: 'DM Sans', family: 'DM Sans', category: 'Sans' },
  { name: 'Playfair Display', family: 'Playfair Display', category: 'Serif' },
  { name: 'Oswald', family: 'Oswald', category: 'Condensed' },
  { name: 'Noto Sans Sinhala', family: 'Noto Sans Sinhala', category: 'Sinhala', supportsSinhala: true },
  { name: 'Abhaya Libre', family: 'Abhaya Libre', category: 'Sinhala', supportsSinhala: true },
  { name: 'JetBrains Mono', family: 'JetBrains Mono', category: 'Monospace' },
  { name: 'Georgia', family: 'Georgia', category: 'Serif' },
];

export const GRADIENT_PRESETS: Array<{
  name: string;
  start: string;
  end: string;
  angle: number;
  css: string;
}> = [
  { name: 'Studio Violet', start: '#4C1D95', end: '#7C3AED', angle: 135, css: 'linear-gradient(135deg, #4C1D95 0%, #7C3AED 100%)' },
  { name: 'Midnight Plum', start: '#0F172A', end: '#3B0764', angle: 145, css: 'linear-gradient(145deg, #0F172A 0%, #3B0764 100%)' },
  { name: 'Obsidian Slate', start: '#09090B', end: '#1E293B', angle: 135, css: 'linear-gradient(135deg, #09090B 0%, #1E293B 100%)' },
  { name: 'Sunset Amber', start: '#9A3412', end: '#EA580C', angle: 135, css: 'linear-gradient(135deg, #9A3412 0%, #EA580C 100%)' },
  { name: 'Coastal Teal', start: '#0F766E', end: '#0369A1', angle: 135, css: 'linear-gradient(135deg, #0F766E 0%, #0369A1 100%)' },
  { name: 'Soft Lavender', start: '#F5F3FF', end: '#DDD6FE', angle: 135, css: 'linear-gradient(135deg, #F5F3FF 0%, #DDD6FE 100%)' },
  { name: 'Warm Sand', start: '#FAF5EE', end: '#E7DDD0', angle: 160, css: 'linear-gradient(160deg, #FAF5EE 0%, #E7DDD0 100%)' },
  { name: 'Crimson Studio', start: '#7F1D1D', end: '#BE123C', angle: 135, css: 'linear-gradient(135deg, #7F1D1D 0%, #BE123C 100%)' },
  { name: 'Emerald Deep', start: '#064E3B', end: '#047857', angle: 135, css: 'linear-gradient(135deg, #064E3B 0%, #047857 100%)' },
  { name: 'Royal Indigo', start: '#1E1B4B', end: '#4338CA', angle: 135, css: 'linear-gradient(135deg, #1E1B4B 0%, #4338CA 100%)' },
];

export const SOLID_SWATCHES = [
  '#FFFFFF', '#F8FAFC', '#F3F4F6', '#FAF5FF', '#FEF3C7', '#ECFDF5',
  '#0F172A', '#18181B', '#1E1B4B', '#4C1D95', '#7C3AED', '#6D28D9',
  '#2563EB', '#0284C7', '#0D9488', '#059669', '#D97706', '#EA580C',
  '#DC2626', '#BE123C',
];

export const ICON_SVG_PATHS: Record<IconVariant, { label: string; viewBox: string; paths: string[] }> = {
  spark: {
    label: 'Starburst',
    viewBox: '0 0 24 24',
    paths: ['M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z'],
  },
  bolt: {
    label: 'Lightning',
    viewBox: '0 0 24 24',
    paths: ['M13 2L3 14H12L11 22L21 10H12L13 2Z'],
  },
  heart: {
    label: 'Heart',
    viewBox: '0 0 24 24',
    paths: ['M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z'],
  },
  award: {
    label: 'Award',
    viewBox: '0 0 24 24',
    paths: ['M12 15a7 7 0 1 0 0-14 7 7 0 0 0 0 14z', 'M8.21 13.89L7 23l5-3 5 3-1.21-9.12'],
  },
  check: {
    label: 'Checkmark',
    viewBox: '0 0 24 24',
    paths: ['M20 6L9 17l-5-5'],
  },
  play: {
    label: 'Play',
    viewBox: '0 0 24 24',
    paths: ['M5 3l14 9-14 9V3z'],
  },
  pin: {
    label: 'Location Pin',
    viewBox: '0 0 24 24',
    paths: ['M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z', 'M12 10m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0'],
  },
  tag: {
    label: 'Price Tag',
    viewBox: '0 0 24 24',
    paths: ['M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z', 'M7 7h.01'],
  },
  crown: {
    label: 'Crown',
    viewBox: '0 0 24 24',
    paths: ['M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14'],
  },
  fire: {
    label: 'Flame',
    viewBox: '0 0 24 24',
    paths: ['M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z'],
  },
  globe: {
    label: 'Globe',
    viewBox: '0 0 24 24',
    paths: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z', 'M2 12h20', 'M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z'],
  },
  megaphone: {
    label: 'Megaphone',
    viewBox: '0 0 24 24',
    paths: ['M3 11l18-5v12L3 14v-3z', 'M11.6 16.8a3 3 0 1 1-5.8-1.6'],
  },
};

export const UI_COPY: Record<LanguageCode, Record<string, string>> = {
  en: {
    overview: 'Overview',
    createDesign: 'Create Design',
    aiCreator: 'AI Post Creator',
    templates: 'Templates',
    myDesigns: 'My Designs',
    uploads: 'Uploads',
    brandKit: 'Brand Kit',
    favorites: 'Favorites',
    settings: 'Settings',
    helpCenter: 'Help Center',
    adminConsole: 'Admin Console',
    startCreating: 'Start Creating',
    exploreTemplates: 'Explore Templates',
    heroHeadline: 'Create. Design. Share.',
    heroSubtitle:
      'Design publication-ready posts for Instagram, Facebook, TikTok, YouTube, and LinkedIn. Combine 100+ studio layouts, Sinhala and English typography, and AI concepts in one canvas.',
    newBlankDesign: 'New Blank Design',
    openEditor: 'Open Editor',
    useTemplate: 'Use Template',
  },
  si: {
    overview: 'දළ විශ්ලේෂණය',
    createDesign: 'නව නිර්මාණයක්',
    aiCreator: 'AI පෝස්ට් නිර්මාපකය',
    templates: 'ටෙම්ප්ලේට්',
    myDesigns: 'මගේ නිර්මාණ',
    uploads: 'උඩුගත කිරීම්',
    brandKit: 'බ්‍රෑන්ඩ් කිට්',
    favorites: 'ප්‍රියතම',
    settings: 'සැකසුම්',
    helpCenter: 'උදව් මධ්‍යස්ථානය',
    adminConsole: 'පරිපාලක පුවරුව',
    startCreating: 'නිර්මාණය අරඹන්න',
    exploreTemplates: 'ටෙම්ප්ලේට් බලන්න',
    heroHeadline: 'Create. Design. Share.',
    heroSubtitle:
      'Instagram, Facebook, TikTok, YouTube සහ LinkedIn සඳහා වෘත්තීය සමාජ මාධ්‍ය නිර්මාණ පහසුවෙන් සාදන්න. සිංහල සහ ඉංග්‍රීසි ෆොන්ට්, ටෙම්ප්ලේට් 100+ සහ AI සහාය එකම තැනකින්.',
    newBlankDesign: 'නව හිස් නිර්මාණයක්',
    openEditor: 'සංස්කාරකය විවෘත කරන්න',
    useTemplate: 'ටෙම්ප්ලේට් භාවිතා කරන්න',
  },
};
