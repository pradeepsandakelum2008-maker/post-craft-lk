import {
  CanvasBackground,
  DesignDocument,
  DesignLayer,
  FrameLayer,
  IconLayer,
  IconVariant,
  ImageLayer,
  PlatformType,
  ShapeLayer,
  ShapeVariant,
  TextLayer,
} from '../types/design';

export interface HistoryStack {
  past: DesignDocument[];
  present: DesignDocument;
  future: DesignDocument[];
}

export const MAX_HISTORY_STEPS = 40;
export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export function createLayerId(prefix = 'layer'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function cloneDocument(doc: DesignDocument): DesignDocument {
  return JSON.parse(JSON.stringify(doc)) as DesignDocument;
}

export function createBlankDocument(options?: {
  name?: string;
  presetName?: string;
  platform?: PlatformType | 'Custom';
  width?: number;
  height?: number;
  background?: CanvasBackground;
}): DesignDocument {
  const now = new Date().toISOString();
  const width = options?.width ?? 1080;
  const height = options?.height ?? 1080;

  return {
    id: `design-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name: options?.name ?? 'Untitled Post',
    presetName: options?.presetName ?? 'Instagram Square',
    platform: options?.platform ?? 'Instagram',
    width,
    height,
    background: options?.background ?? {
      type: 'solid',
      color: '#FFFFFF',
    },
    layers: [
      {
        id: createLayerId('text'),
        name: 'Main Heading',
        type: 'text',
        x: Math.round(width * 0.1),
        y: Math.round(height * 0.36),
        width: Math.round(width * 0.8),
        height: Math.round(height * 0.18),
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        text: 'Start Crafting Your Story',
        fontFamily: 'Plus Jakarta Sans',
        fontSize: Math.round(Math.min(width, height) * 0.068),
        fontWeight: 700,
        color: '#0F172A',
        textAlign: 'center',
        letterSpacing: -1,
        lineHeight: 1.15,
      },
      {
        id: createLayerId('text'),
        name: 'Subtitle',
        type: 'text',
        x: Math.round(width * 0.15),
        y: Math.round(height * 0.54),
        width: Math.round(width * 0.7),
        height: Math.round(height * 0.1),
        rotation: 0,
        opacity: 0.85,
        visible: true,
        locked: false,
        text: 'Double-click any text to edit, or drop shapes & photos from the left studio panel.',
        fontFamily: 'DM Sans',
        fontSize: Math.round(Math.min(width, height) * 0.028),
        fontWeight: 400,
        color: '#475569',
        textAlign: 'center',
        letterSpacing: 0,
        lineHeight: 1.45,
      },
    ],
    createdAt: now,
    updatedAt: now,
    versions: [],
  };
}

export function createHistoryStack(initial: DesignDocument): HistoryStack {
  return {
    past: [],
    present: cloneDocument(initial),
    future: [],
  };
}

export function pushHistory(stack: HistoryStack, nextDoc: DesignDocument): HistoryStack {
  const past = [...stack.past, cloneDocument(stack.present)];
  if (past.length > MAX_HISTORY_STEPS) {
    past.shift();
  }
  return {
    past,
    present: {
      ...cloneDocument(nextDoc),
      updatedAt: new Date().toISOString(),
    },
    future: [],
  };
}

export function undoHistory(stack: HistoryStack): HistoryStack {
  if (stack.past.length === 0) return stack;
  const previous = stack.past[stack.past.length - 1];
  const newPast = stack.past.slice(0, -1);
  return {
    past: newPast,
    present: cloneDocument(previous),
    future: [cloneDocument(stack.present), ...stack.future],
  };
}

export function redoHistory(stack: HistoryStack): HistoryStack {
  if (stack.future.length === 0) return stack;
  const next = stack.future[0];
  const newFuture = stack.future.slice(1);
  return {
    past: [...stack.past, cloneDocument(stack.present)],
    present: cloneDocument(next),
    future: newFuture,
  };
}

export function addLayerToDocument(doc: DesignDocument, layer: DesignLayer): DesignDocument {
  return {
    ...doc,
    layers: [...doc.layers, layer],
    updatedAt: new Date().toISOString(),
  };
}

export function updateLayerInDocument(
  doc: DesignDocument,
  layerId: string,
  patch: Partial<DesignLayer>
): DesignDocument {
  return {
    ...doc,
    layers: doc.layers.map((layer) =>
      layer.id === layerId ? ({ ...layer, ...patch } as DesignLayer) : layer
    ),
    updatedAt: new Date().toISOString(),
  };
}

export function getReplaceableImageLayers(doc: DesignDocument): Array<ImageLayer | FrameLayer> {
  return doc.layers.filter(
    (layer): layer is ImageLayer | FrameLayer => layer.type === 'image' || layer.type === 'frame'
  );
}

export function replaceLayerImage(
  doc: DesignDocument,
  layerId: string,
  nextSrc: string
): DesignDocument {
  const target = doc.layers.find((layer) => layer.id === layerId);
  if (!target || (target.type !== 'image' && target.type !== 'frame')) {
    return doc;
  }

  return {
    ...doc,
    layers: doc.layers.map((layer) => {
      if (layer.id !== layerId) return layer;
      if (layer.type === 'image') {
        return {
          ...layer,
          src: nextSrc,
          cropX: 50,
          cropY: 50,
          cropZoom: 1,
        };
      }
      if (layer.type === 'frame') {
        return {
          ...layer,
          src: nextSrc,
        };
      }
      return layer;
    }),
    updatedAt: new Date().toISOString(),
  };
}

export function deleteLayerFromDocument(doc: DesignDocument, layerId: string): DesignDocument {
  return {
    ...doc,
    layers: doc.layers.filter((l) => l.id !== layerId),
    updatedAt: new Date().toISOString(),
  };
}

export function duplicateLayerInDocument(
  doc: DesignDocument,
  layerId: string
): { doc: DesignDocument; duplicatedId: string | null } {
  const index = doc.layers.findIndex((l) => l.id === layerId);
  if (index === -1) return { doc, duplicatedId: null };
  const source = doc.layers[index];
  const copy: DesignLayer = {
    ...(JSON.parse(JSON.stringify(source)) as DesignLayer),
    id: createLayerId(source.type),
    name: `${source.name} Copy`,
    x: Math.round(source.x + 28),
    y: Math.round(source.y + 28),
    locked: false,
  };
  const nextLayers = [...doc.layers];
  nextLayers.splice(index + 1, 0, copy);
  return {
    doc: {
      ...doc,
      layers: nextLayers,
      updatedAt: new Date().toISOString(),
    },
    duplicatedId: copy.id,
  };
}

export type LayerOrderAction = 'forward' | 'backward' | 'front' | 'back';

export function reorderLayerInDocument(
  doc: DesignDocument,
  layerId: string,
  action: LayerOrderAction
): DesignDocument {
  const index = doc.layers.findIndex((l) => l.id === layerId);
  if (index === -1) return doc;
  const next = [...doc.layers];
  const [item] = next.splice(index, 1);

  if (action === 'forward') {
    const target = Math.min(next.length, index + 1);
    next.splice(target, 0, item);
  } else if (action === 'backward') {
    const target = Math.max(0, index - 1);
    next.splice(target, 0, item);
  } else if (action === 'front') {
    next.push(item);
  } else if (action === 'back') {
    next.unshift(item);
  }

  return {
    ...doc,
    layers: next,
    updatedAt: new Date().toISOString(),
  };
}

export function resizeCanvasDocument(
  doc: DesignDocument,
  newWidth: number,
  newHeight: number,
  presetName?: string,
  platform?: PlatformType | 'Custom'
): DesignDocument {
  const safeW = Math.max(200, Math.min(4096, Math.round(newWidth)));
  const safeH = Math.max(200, Math.min(4096, Math.round(newHeight)));
  const scaleX = safeW / doc.width;
  const scaleY = safeH / doc.height;
  const fontScale = Math.min(scaleX, scaleY);

  const scaledLayers: DesignLayer[] = doc.layers.map((layer) => {
    const base = {
      ...layer,
      x: Math.round(layer.x * scaleX),
      y: Math.round(layer.y * scaleY),
      width: Math.max(20, Math.round(layer.width * scaleX)),
      height: Math.max(12, Math.round(layer.height * scaleY)),
    };
    if (base.type === 'text') {
      return {
        ...base,
        fontSize: Math.max(12, Math.round(base.fontSize * fontScale)),
      };
    }
    return base;
  });

  return {
    ...doc,
    width: safeW,
    height: safeH,
    presetName: presetName ?? doc.presetName,
    platform: platform ?? doc.platform,
    layers: scaledLayers,
    updatedAt: new Date().toISOString(),
  };
}

export type CanvasAlignment = 'left' | 'centerH' | 'right' | 'top' | 'centerV' | 'bottom';

export function alignLayerOnCanvas(
  doc: DesignDocument,
  layerId: string,
  alignment: CanvasAlignment
): DesignDocument {
  const layer = doc.layers.find((l) => l.id === layerId);
  if (!layer || layer.locked) return doc;

  const patch: Partial<DesignLayer> = {};
  switch (alignment) {
    case 'left':
      patch.x = 40;
      break;
    case 'centerH':
      patch.x = Math.round((doc.width - layer.width) / 2);
      break;
    case 'right':
      patch.x = Math.round(doc.width - layer.width - 40);
      break;
    case 'top':
      patch.y = 40;
      break;
    case 'centerV':
      patch.y = Math.round((doc.height - layer.height) / 2);
      break;
    case 'bottom':
      patch.y = Math.round(doc.height - layer.height - 40);
      break;
  }

  return updateLayerInDocument(doc, layerId, patch);
}

export function createDefaultTextLayer(
  doc: DesignDocument,
  preset: 'heading' | 'subheading' | 'paragraph' | 'sinhala',
  color = '#0F172A'
): TextLayer {
  const baseUnit = Math.min(doc.width, doc.height);
  if (preset === 'heading') {
    return {
      id: createLayerId('heading'),
      name: 'Heading',
      type: 'text',
      x: Math.round(doc.width * 0.12),
      y: Math.round(doc.height * 0.25),
      width: Math.round(doc.width * 0.76),
      height: Math.round(baseUnit * 0.14),
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      text: 'Add a Bold Heading',
      fontFamily: 'Plus Jakarta Sans',
      fontSize: Math.round(baseUnit * 0.072),
      fontWeight: 700,
      color,
      textAlign: 'center',
      letterSpacing: -1,
      lineHeight: 1.15,
    };
  }
  if (preset === 'subheading') {
    return {
      id: createLayerId('subheading'),
      name: 'Subheading',
      type: 'text',
      x: Math.round(doc.width * 0.15),
      y: Math.round(doc.height * 0.42),
      width: Math.round(doc.width * 0.7),
      height: Math.round(baseUnit * 0.1),
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      text: 'Supporting subheading line',
      fontFamily: 'DM Sans',
      fontSize: Math.round(baseUnit * 0.042),
      fontWeight: 600,
      color,
      textAlign: 'center',
      letterSpacing: 0,
      lineHeight: 1.3,
    };
  }
  if (preset === 'sinhala') {
    return {
      id: createLayerId('sinhala-text'),
      name: 'Sinhala Text',
      type: 'text',
      x: Math.round(doc.width * 0.1),
      y: Math.round(doc.height * 0.36),
      width: Math.round(doc.width * 0.8),
      height: Math.round(baseUnit * 0.16),
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      text: 'විශේෂ දීමනාව අදම ලබාගන්න!',
      fontFamily: 'Noto Sans Sinhala',
      fontSize: Math.round(baseUnit * 0.056),
      fontWeight: 700,
      color,
      textAlign: 'center',
      letterSpacing: 0,
      lineHeight: 1.35,
    };
  }
  return {
    id: createLayerId('paragraph'),
    name: 'Paragraph',
    type: 'text',
    x: Math.round(doc.width * 0.15),
    y: Math.round(doc.height * 0.56),
    width: Math.round(doc.width * 0.7),
    height: Math.round(baseUnit * 0.14),
    rotation: 0,
    opacity: 0.9,
    visible: true,
    locked: false,
    text: 'Write a clear, engaging message with key product details, dates, or a strong call to action.',
    fontFamily: 'DM Sans',
    fontSize: Math.round(baseUnit * 0.028),
    fontWeight: 400,
    color,
    textAlign: 'left',
    letterSpacing: 0,
    lineHeight: 1.5,
  };
}

export function createDefaultShapeLayer(
  doc: DesignDocument,
  variant: ShapeVariant,
  fill = '#7C3AED'
): ShapeLayer {
  const size = Math.round(Math.min(doc.width, doc.height) * 0.24);
  const isLine = variant === 'line' || variant === 'arrow';
  return {
    id: createLayerId('shape'),
    name: `${variant.charAt(0).toUpperCase()}${variant.slice(1)} Shape`,
    type: 'shape',
    variant,
    x: Math.round((doc.width - (isLine ? size * 1.5 : size)) / 2),
    y: Math.round((doc.height - (isLine ? 24 : size)) / 2),
    width: isLine ? Math.round(size * 1.5) : size,
    height: isLine ? 24 : size,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    fill,
    strokeColor: '#0F172A',
    strokeWidth: 0,
    borderRadius: variant === 'rounded-rect' ? 28 : 0,
  };
}

export function createDefaultIconLayer(
  doc: DesignDocument,
  icon: IconVariant,
  color = '#7C3AED'
): IconLayer {
  const size = Math.round(Math.min(doc.width, doc.height) * 0.14);
  return {
    id: createLayerId('icon'),
    name: `${icon.charAt(0).toUpperCase()}${icon.slice(1)} Icon`,
    type: 'icon',
    icon,
    x: Math.round((doc.width - size) / 2),
    y: Math.round((doc.height - size) / 2),
    width: size,
    height: size,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    color,
    strokeWidth: 2,
  };
}

export function createDefaultImageLayer(doc: DesignDocument, src: string, name = 'Uploaded Image'): ImageLayer {
  const w = Math.round(doc.width * 0.48);
  const h = Math.round(doc.height * 0.48);
  return {
    id: createLayerId('image'),
    name,
    type: 'image',
    src,
    x: Math.round((doc.width - w) / 2),
    y: Math.round((doc.height - h) / 2),
    width: w,
    height: h,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    objectFit: 'cover',
    borderRadius: 16,
    borderColor: '#FFFFFF',
    borderWidth: 0,
    flipH: false,
    flipV: false,
    cropX: 50,
    cropY: 50,
    cropZoom: 1,
    brightness: 100,
    contrast: 100,
    saturation: 100,
    grayscale: 0,
  };
}

export function validateUploadFile(file: { type: string; size: number; name?: string }): {
  valid: boolean;
  error?: string;
} {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])) {
    return {
      valid: false,
      error: 'Unsupported format. Please upload a JPG, PNG, or WEBP image.',
    };
  }
  if (file.size <= 0) {
    return {
      valid: false,
      error: 'File appears to be empty.',
    };
  }
  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return {
      valid: false,
      error: 'File exceeds the 5 MB limit. Please compress or choose a smaller image.',
    };
  }
  return { valid: true };
}

export function serializeDocumentToJson(doc: DesignDocument): string {
  return JSON.stringify(
    {
      schema: 'postcraft-studio-design/v1',
      exportedAt: new Date().toISOString(),
      document: doc,
    },
    null,
    2
  );
}

export function parseDocumentFromJson(raw: string): { ok: true; document: DesignDocument } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(raw);
    const candidate = parsed?.document ?? parsed;
    if (
      !candidate ||
      typeof candidate !== 'object' ||
      typeof candidate.width !== 'number' ||
      typeof candidate.height !== 'number' ||
      !Array.isArray(candidate.layers)
    ) {
      return { ok: false, error: 'Invalid PostCraft Studio JSON project format.' };
    }
    const now = new Date().toISOString();
    return {
      ok: true,
      document: {
        ...candidate,
        id: candidate.id || `imported-${Date.now().toString(36)}`,
        name: candidate.name || 'Imported Design',
        presetName: candidate.presetName || 'Custom Size',
        platform: candidate.platform || 'Custom',
        background: candidate.background || { type: 'solid', color: '#FFFFFF' },
        createdAt: candidate.createdAt || now,
        updatedAt: now,
      },
    };
  } catch {
    return { ok: false, error: 'Unable to parse JSON file. Ensure it is valid JSON.' };
  }
}
