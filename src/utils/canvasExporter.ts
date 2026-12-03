import { DesignDocument, DesignLayer, FrameLayer, IconLayer, ImageLayer, ShapeLayer, TextLayer } from '../types/design';
import { ICON_SVG_PATHS } from './presets';

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawStarPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, spikes: number, outerR: number, innerR: number) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
}

function drawPolygonPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, sides: number, rx: number, ry: number) {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const angle = (i * 2 * Math.PI) / sides - Math.PI / 2;
    const px = cx + Math.cos(angle) * rx;
    const py = cy + Math.sin(angle) * ry;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawShapeLayer(ctx: CanvasRenderingContext2D, layer: ShapeLayer) {
  const { width: w, height: h } = layer;
  if (layer.shadowEnabled) {
    ctx.shadowColor = 'rgba(15, 23, 42, 0.28)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 10;
  }

  ctx.fillStyle = layer.fill;

  switch (layer.variant) {
    case 'circle': {
      ctx.beginPath();
      ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'triangle': {
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'star': {
      drawStarPath(ctx, w / 2, h / 2, 5, Math.min(w, h) / 2, Math.min(w, h) * 0.22);
      ctx.fill();
      break;
    }
    case 'polygon': {
      drawPolygonPath(ctx, w / 2, h / 2, 6, w / 2, h / 2);
      ctx.fill();
      break;
    }
    case 'badge': {
      drawStarPath(ctx, w / 2, h / 2, 12, Math.min(w, h) / 2, Math.min(w, h) * 0.42);
      ctx.fill();
      break;
    }
    case 'arch': {
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, w / 2);
      ctx.arc(w / 2, w / 2, w / 2, Math.PI, 0, false);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'line': {
      ctx.fillRect(0, h / 2 - Math.max(3, layer.strokeWidth || 4) / 2, w, Math.max(3, layer.strokeWidth || 4));
      return;
    }
    case 'arrow': {
      const shaftH = Math.max(6, h * 0.34);
      const headW = Math.min(w * 0.35, h * 1.1);
      ctx.beginPath();
      ctx.moveTo(0, h / 2 - shaftH / 2);
      ctx.lineTo(w - headW, h / 2 - shaftH / 2);
      ctx.lineTo(w - headW, 0);
      ctx.lineTo(w, h / 2);
      ctx.lineTo(w - headW, h);
      ctx.lineTo(w - headW, h / 2 + shaftH / 2);
      ctx.lineTo(0, h / 2 + shaftH / 2);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'rounded-rect':
    case 'rect':
    default: {
      drawRoundedRectPath(ctx, 0, 0, w, h, layer.borderRadius || 0);
      ctx.fill();
      break;
    }
  }

  if (layer.strokeWidth > 0 && layer.strokeColor) {
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = layer.strokeColor;
    ctx.lineWidth = layer.strokeWidth;
    ctx.stroke();
  }
}

async function drawImageLayer(ctx: CanvasRenderingContext2D, layer: ImageLayer) {
  const { width: w, height: h } = layer;
  try {
    const img = await loadImageElement(layer.src);
    ctx.save();
    drawRoundedRectPath(ctx, 0, 0, w, h, layer.borderRadius || 0);
    ctx.clip();

    ctx.filter = `brightness(${layer.brightness}%) contrast(${layer.contrast}%) saturate(${layer.saturation}%) grayscale(${layer.grayscale}%)`;

    ctx.translate(w / 2, h / 2);
    ctx.scale(layer.flipH ? -1 : 1, layer.flipV ? -1 : 1);
    ctx.translate(-w / 2, -h / 2);

    const imgRatio = img.width / img.height;
    const boxRatio = w / h;
    let drawW = w;
    let drawH = h;

    if (layer.objectFit === 'cover') {
      if (imgRatio > boxRatio) {
        drawH = h * layer.cropZoom;
        drawW = drawH * imgRatio;
      } else {
        drawW = w * layer.cropZoom;
        drawH = drawW / imgRatio;
      }
    } else {
      if (imgRatio > boxRatio) {
        drawW = w * layer.cropZoom;
        drawH = drawW / imgRatio;
      } else {
        drawH = h * layer.cropZoom;
        drawW = drawH * imgRatio;
      }
    }

    const offsetX = ((w - drawW) * (layer.cropX ?? 50)) / 100;
    const offsetY = ((h - drawH) * (layer.cropY ?? 50)) / 100;
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    ctx.restore();

    if (layer.borderWidth && layer.borderWidth > 0 && layer.borderColor) {
      drawRoundedRectPath(ctx, 0, 0, w, h, layer.borderRadius || 0);
      ctx.strokeStyle = layer.borderColor;
      ctx.lineWidth = layer.borderWidth;
      ctx.stroke();
    }
  } catch {
    drawRoundedRectPath(ctx, 0, 0, w, h, layer.borderRadius || 0);
    ctx.fillStyle = '#E2E8F0';
    ctx.fill();
  }
}

async function drawFrameLayer(ctx: CanvasRenderingContext2D, layer: FrameLayer) {
  const { width: w, height: h } = layer;
  ctx.save();
  if (layer.frameShape === 'circle') {
    ctx.beginPath();
    ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.closePath();
  } else if (layer.frameShape === 'arch') {
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, w / 2);
    ctx.arc(w / 2, w / 2, w / 2, Math.PI, 0, false);
    ctx.lineTo(w, h);
    ctx.closePath();
  } else {
    drawRoundedRectPath(ctx, 0, 0, w, h, layer.frameShape === 'polaroid' ? 12 : 28);
  }

  ctx.fillStyle = layer.placeholderColor;
  ctx.fill();
  ctx.clip();

  if (layer.src) {
    try {
      const img = await loadImageElement(layer.src);
      const padBottom = layer.frameShape === 'polaroid' ? h * 0.16 : 0;
      const targetH = h - padBottom;
      const imgRatio = img.width / img.height;
      const boxRatio = w / targetH;
      let drawW = w;
      let drawH = targetH;
      if (imgRatio > boxRatio) {
        drawW = targetH * imgRatio;
      } else {
        drawH = w / imgRatio;
      }
      ctx.drawImage(img, (w - drawW) / 2, (targetH - drawH) / 2, drawW, drawH);
    } catch {
      // Keep placeholder fill
    }
  }
  ctx.restore();

  if (layer.borderWidth > 0) {
    if (layer.frameShape === 'circle') {
      ctx.beginPath();
      ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    } else if (layer.frameShape === 'arch') {
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, w / 2);
      ctx.arc(w / 2, w / 2, w / 2, Math.PI, 0, false);
      ctx.lineTo(w, h);
      ctx.closePath();
    } else {
      drawRoundedRectPath(ctx, 0, 0, w, h, layer.frameShape === 'polaroid' ? 12 : 28);
    }
    ctx.strokeStyle = layer.borderColor;
    ctx.lineWidth = layer.borderWidth;
    ctx.stroke();
  }
}

function drawIconLayer(ctx: CanvasRenderingContext2D, layer: IconLayer) {
  const def = ICON_SVG_PATHS[layer.icon];
  if (!def) return;
  ctx.save();
  const scaleX = layer.width / 24;
  const scaleY = layer.height / 24;
  ctx.scale(scaleX, scaleY);
  ctx.strokeStyle = layer.color;
  ctx.fillStyle = layer.color;
  ctx.lineWidth = layer.strokeWidth || 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const d of def.paths) {
    const path = new Path2D(d);
    if (layer.icon === 'spark' || layer.icon === 'play' || layer.icon === 'bolt') {
      ctx.fill(path);
    } else {
      ctx.stroke(path);
    }
  }
  ctx.restore();
}

function drawTextLayer(ctx: CanvasRenderingContext2D, layer: TextLayer) {
  const { width: w, height: h } = layer;
  const pad = layer.backgroundPadding ?? (layer.backgroundColor ? 16 : 0);

  if (layer.backgroundColor) {
    drawRoundedRectPath(ctx, 0, 0, w, h, layer.backgroundRadius ?? 12);
    ctx.fillStyle = layer.backgroundColor;
    ctx.fill();
  }

  const content = layer.uppercase ? layer.text.toUpperCase() : layer.text;
  const fontStyle = layer.fontStyle === 'italic' ? 'italic ' : '';
  ctx.font = `${fontStyle}${layer.fontWeight} ${layer.fontSize}px "${layer.fontFamily}", "Noto Sans Sinhala", sans-serif`;
  ctx.fillStyle = layer.color;
  ctx.textBaseline = 'top';

  if (layer.textShadow?.enabled) {
    ctx.shadowColor = layer.textShadow.color;
    ctx.shadowBlur = layer.textShadow.blur;
    ctx.shadowOffsetX = layer.textShadow.offsetX;
    ctx.shadowOffsetY = layer.textShadow.offsetY;
  }

  const maxLineWidth = Math.max(20, w - pad * 2);
  const paragraphs = content.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(' ');
    let currentLine = '';
    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxLineWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    lines.push(currentLine);
  }

  const lineHeightPx = layer.fontSize * (layer.lineHeight || 1.25);
  let y = pad;

  for (const line of lines) {
    const lineWidth = ctx.measureText(line).width;
    let x = pad;
    if (layer.textAlign === 'center') {
      x = (w - lineWidth) / 2;
    } else if (layer.textAlign === 'right') {
      x = w - pad - lineWidth;
    }
    ctx.fillText(line, x, y);
    y += lineHeightPx;
  }
}

export async function renderDocumentToCanvas(
  doc: DesignDocument,
  options?: { transparentBackground?: boolean }
): Promise<HTMLCanvasElement> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed if fonts API is unavailable
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = doc.width;
  canvas.height = doc.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not initialize 2D export canvas');

  const transparent = Boolean(options?.transparentBackground || doc.background.type === 'transparent');

  if (!transparent) {
    if (doc.background.type === 'gradient' && doc.background.gradientStart && doc.background.gradientEnd) {
      const rad = ((doc.background.gradientAngle ?? 135) * Math.PI) / 180;
      const cx = doc.width / 2;
      const cy = doc.height / 2;
      const r = Math.hypot(doc.width, doc.height) / 2;
      const grad = ctx.createLinearGradient(
        cx - Math.cos(rad) * r,
        cy - Math.sin(rad) * r,
        cx + Math.cos(rad) * r,
        cy + Math.sin(rad) * r
      );
      grad.addColorStop(0, doc.background.gradientStart);
      grad.addColorStop(1, doc.background.gradientEnd);
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = doc.background.color || '#FFFFFF';
    }
    ctx.fillRect(0, 0, doc.width, doc.height);
  }

  for (const layer of doc.layers) {
    if (!layer.visible) continue;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, layer.opacity));
    ctx.translate(layer.x + layer.width / 2, layer.y + layer.height / 2);
    ctx.rotate((layer.rotation * Math.PI) / 180);
    ctx.translate(-layer.width / 2, -layer.height / 2);

    if (layer.type === 'shape') {
      drawShapeLayer(ctx, layer);
    } else if (layer.type === 'image') {
      await drawImageLayer(ctx, layer);
    } else if (layer.type === 'frame') {
      await drawFrameLayer(ctx, layer);
    } else if (layer.type === 'icon') {
      drawIconLayer(ctx, layer);
    } else if (layer.type === 'text') {
      drawTextLayer(ctx, layer);
    }

    ctx.restore();
  }

  return canvas;
}

export async function exportDesignToDataUrl(
  doc: DesignDocument,
  format: 'png' | 'jpeg',
  options?: { transparentBackground?: boolean; quality?: number }
): Promise<string> {
  const canvas = await renderDocumentToCanvas(doc, {
    transparentBackground: format === 'png' && Boolean(options?.transparentBackground),
  });
  const mime = format === 'png' ? 'image/png' : 'image/jpeg';
  return canvas.toDataURL(mime, options?.quality ?? 0.94);
}

export function triggerFileDownload(dataUrlOrBlobUrl: string, filename: string) {
  const a = document.createElement('a');
  a.href = dataUrlOrBlobUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
