export type PlatformType =
  | 'Instagram'
  | 'Facebook'
  | 'TikTok'
  | 'YouTube'
  | 'LinkedIn'
  | 'WhatsApp'
  | 'Pinterest';

export type LanguageCode = 'en' | 'si';

export type TemplateCategory =
  | 'Business Promotions'
  | 'Product Advertisements'
  | 'Food & Restaurant'
  | 'Technology'
  | 'Education'
  | 'Motivation & Quotes'
  | 'Fashion & Beauty'
  | 'Travel & Tourism'
  | 'Events & Invitations'
  | 'Discounts & Sales'
  | 'Gaming'
  | 'Real Estate'
  | 'Fitness & Sports'
  | 'YouTube Thumbnails'
  | 'Instagram Stories'
  | 'Facebook Promotions'
  | 'Special Occasions'
  | 'Personal Branding'
  | 'Digital Services'
  | 'Entertainment';

export interface CanvasPreset {
  id: string;
  name: string;
  platform: PlatformType | 'Custom';
  width: number;
  height: number;
  aspectLabel: string;
}

export type LayerType = 'text' | 'image' | 'shape' | 'icon' | 'frame';

export type ShapeVariant =
  | 'rect'
  | 'rounded-rect'
  | 'circle'
  | 'triangle'
  | 'star'
  | 'polygon'
  | 'arrow'
  | 'line'
  | 'badge'
  | 'arch';

export type IconVariant =
  | 'spark'
  | 'bolt'
  | 'heart'
  | 'award'
  | 'check'
  | 'play'
  | 'pin'
  | 'tag'
  | 'crown'
  | 'fire'
  | 'globe'
  | 'megaphone';

export interface BaseLayer {
  id: string;
  name: string;
  type: LayerType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  visible: boolean;
  locked: boolean;
}

export interface TextLayer extends BaseLayer {
  type: 'text';
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  fontStyle?: 'normal' | 'italic';
  color: string;
  textAlign: 'left' | 'center' | 'right';
  letterSpacing: number;
  lineHeight: number;
  backgroundColor?: string;
  backgroundPadding?: number;
  backgroundRadius?: number;
  textShadow?: {
    enabled: boolean;
    color: string;
    blur: number;
    offsetX: number;
    offsetY: number;
  };
  uppercase?: boolean;
}

export interface ImageLayer extends BaseLayer {
  type: 'image';
  src: string;
  objectFit: 'cover' | 'contain';
  borderRadius: number;
  borderColor?: string;
  borderWidth?: number;
  flipH: boolean;
  flipV: boolean;
  cropX: number; // 0..100 focal point X
  cropY: number; // 0..100 focal point Y
  cropZoom: number; // 1..2.5
  brightness: number; // 50..150
  contrast: number; // 50..150
  saturation: number; // 0..200
  grayscale: number; // 0..100
  shadowEnabled?: boolean;
}

export interface ShapeLayer extends BaseLayer {
  type: 'shape';
  variant: ShapeVariant;
  fill: string;
  gradient?: string;
  strokeColor?: string;
  strokeWidth: number;
  borderRadius: number;
  shadowEnabled?: boolean;
}

export interface IconLayer extends BaseLayer {
  type: 'icon';
  icon: IconVariant;
  color: string;
  strokeWidth: number;
}

export interface FrameLayer extends BaseLayer {
  type: 'frame';
  frameShape: 'circle' | 'arch' | 'rounded' | 'polaroid';
  src?: string;
  placeholderColor: string;
  borderColor: string;
  borderWidth: number;
  caption?: string;
}

export type DesignLayer =
  | TextLayer
  | ImageLayer
  | ShapeLayer
  | IconLayer
  | FrameLayer;

export interface CanvasBackground {
  type: 'solid' | 'gradient' | 'transparent';
  color: string;
  gradient?: string;
  gradientStart?: string;
  gradientEnd?: string;
  gradientAngle?: number;
}

export interface DesignDocument {
  id: string;
  name: string;
  presetName: string;
  platform: PlatformType | 'Custom';
  width: number;
  height: number;
  background: CanvasBackground;
  layers: DesignLayer[];
  updatedAt: string;
  createdAt: string;
  isFavorite?: boolean;
  templateId?: string;
  postDescription?: string;
  hashtags?: string[];
  versions?: Array<{
    id: string;
    label: string;
    savedAt: string;
    snapshot: {
      width: number;
      height: number;
      background: CanvasBackground;
      layers: DesignLayer[];
    };
  }>;
}

export interface TemplateItem {
  id: string;
  name: string;
  category: TemplateCategory;
  platform: PlatformType;
  language: LanguageCode;
  isPopular: boolean;
  isNew: boolean;
  tags: string[];
  layoutArchetype: string;
  document: DesignDocument;
}

export interface UploadedAsset {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl: string;
  uploadedAt: string;
}

export interface BrandKit {
  id: string;
  brandName: string;
  tagline: string;
  logoDataUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  headingFont: string;
  bodyFont: string;
  assets: UploadedAsset[];
  updatedAt: string;
}

export interface AIPostConcept {
  source: 'gemini' | 'sample';
  headline: string;
  supportingText: string;
  caption: string;
  hashtags: string[];
  designConcept: string;
  suggestedLayout: string;
  suggestedColors: string[];
  suggestedImagePlacement: string;
  ctaText: string;
  platform: PlatformType;
  language: LanguageCode;
}

export interface AICaptionResult {
  source: 'gemini' | 'sample';
  platform: string;
  language: LanguageCode;
  captions: string[];
  hashtags: string[];
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin' | 'guest';
  planTier: 'free' | 'pro' | 'business';
  language: LanguageCode;
}

export interface SupportReport {
  id: string;
  userEmail: string;
  subject: string;
  category: 'bug' | 'feature' | 'billing' | 'abuse' | 'support';
  message: string;
  status: 'open' | 'resolved';
  createdAt: string;
}

export type DashboardTab =
  | 'overview'
  | 'create'
  | 'ai-creator'
  | 'templates'
  | 'my-designs'
  | 'uploads'
  | 'brand-kit'
  | 'favorites'
  | 'settings'
  | 'help'
  | 'admin';
