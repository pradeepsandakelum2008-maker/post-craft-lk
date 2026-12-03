import React from 'react';
import {
  DesignDocument,
  DesignLayer,
  FrameLayer,
  IconLayer,
  ImageLayer,
  ShapeLayer,
  TextLayer,
} from '../types/design';
import { ICON_SVG_PATHS } from '../utils/presets';

interface CanvasPreviewProps {
  document: DesignDocument;
  maxWidth?: number;
  maxHeight?: number;
  className?: string;
}

export function renderShapeSvg(layer: ShapeLayer) {
  const { width: w, height: h, fill, strokeColor, strokeWidth } = layer;
  const stroke = strokeWidth > 0 ? strokeColor || '#0F172A' : 'none';

  switch (layer.variant) {
    case 'circle':
      return (
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-full overflow-visible">
          <ellipse
            cx={w / 2}
            cy={h / 2}
            rx={Math.max(1, w / 2 - strokeWidth / 2)}
            ry={Math.max(1, h / 2 - strokeWidth / 2)}
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
        </svg>
      );
    case 'triangle':
      return (
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-full overflow-visible">
          <polygon
            points={`${w / 2},2 ${w - 2},${h - 2} 2,${h - 2}`}
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
        </svg>
      );
    case 'star': {
      const cx = w / 2;
      const cy = h / 2;
      const outerR = Math.min(w, h) / 2;
      const innerR = outerR * 0.44;
      const pts: string[] = [];
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
      }
      return (
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-full overflow-visible">
          <polygon points={pts.join(' ')} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
        </svg>
      );
    }
    case 'badge': {
      const cx = w / 2;
      const cy = h / 2;
      const outerR = Math.min(w, h) / 2;
      const innerR = outerR * 0.84;
      const pts: string[] = [];
      for (let i = 0; i < 24; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const a = (i * Math.PI) / 12 - Math.PI / 2;
        pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
      }
      return (
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-full overflow-visible">
          <polygon points={pts.join(' ')} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
        </svg>
      );
    }
    case 'polygon': {
      const cx = w / 2;
      const cy = h / 2;
      const pts: string[] = [];
      for (let i = 0; i < 6; i++) {
        const a = (i * 2 * Math.PI) / 6 - Math.PI / 2;
        pts.push(`${(cx + Math.cos(a) * (w / 2)).toFixed(1)},${(cy + Math.sin(a) * (h / 2)).toFixed(1)}`);
      }
      return (
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-full overflow-visible">
          <polygon points={pts.join(' ')} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
        </svg>
      );
    }
    case 'arrow': {
      const shaftH = Math.max(6, h * 0.34);
      const headW = Math.min(w * 0.35, h * 1.1);
      const d = `M 0 ${h / 2 - shaftH / 2} L ${w - headW} ${h / 2 - shaftH / 2} L ${w - headW} 0 L ${w} ${h / 2} L ${w - headW} ${h} L ${w - headW} ${h / 2 + shaftH / 2} L 0 ${h / 2 + shaftH / 2} Z`;
      return (
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-full overflow-visible">
          <path d={d} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
        </svg>
      );
    }
    case 'line':
      return (
        <div className="w-full h-full flex items-center">
          <div
            className="w-full rounded-full"
            style={{
              height: Math.max(3, strokeWidth || 4),
              backgroundColor: fill,
            }}
          />
        </div>
      );
    case 'arch':
      return (
        <div
          className="w-full h-full"
          style={{
            backgroundColor: fill,
            borderTopLeftRadius: w / 2,
            borderTopRightRadius: w / 2,
            border: strokeWidth > 0 ? `${strokeWidth}px solid ${strokeColor || '#0F172A'}` : undefined,
          }}
        />
      );
    case 'rounded-rect':
    case 'rect':
    default:
      return (
        <div
          className="w-full h-full"
          style={{
            backgroundColor: fill,
            backgroundImage: layer.gradient,
            borderRadius: layer.borderRadius || 0,
            border: strokeWidth > 0 ? `${strokeWidth}px solid ${strokeColor || '#0F172A'}` : undefined,
            boxShadow: layer.shadowEnabled ? '0 14px 28px rgba(15,23,42,0.22)' : undefined,
          }}
        />
      );
  }
}

export function renderLayerContent(layer: DesignLayer) {
  if (layer.type === 'shape') {
    return renderShapeSvg(layer);
  }

  if (layer.type === 'image') {
    const img = layer as ImageLayer;
    return (
      <div
        className="w-full h-full overflow-hidden bg-slate-200 dark:bg-slate-800"
        style={{
          borderRadius: img.borderRadius || 0,
          border:
            img.borderWidth && img.borderWidth > 0
              ? `${img.borderWidth}px solid ${img.borderColor || '#FFFFFF'}`
              : undefined,
          boxShadow: img.shadowEnabled ? '0 16px 32px rgba(15,23,42,0.24)' : undefined,
        }}
      >
        <img
          src={img.src}
          alt={img.name}
          referrerPolicy="no-referrer"
          draggable={false}
          className="w-full h-full select-none pointer-events-none"
          style={{
            objectFit: img.objectFit,
            objectPosition: `${img.cropX}% ${img.cropY}%`,
            transform: `scale(${img.cropZoom * (img.flipH ? -1 : 1)}, ${img.cropZoom * (img.flipV ? -1 : 1)})`,
            filter: `brightness(${img.brightness}%) contrast(${img.contrast}%) saturate(${img.saturation}%) grayscale(${img.grayscale}%)`,
          }}
        />
      </div>
    );
  }

  if (layer.type === 'frame') {
    const frame = layer as FrameLayer;
    const borderRadius =
      frame.frameShape === 'circle'
        ? '9999px'
        : frame.frameShape === 'arch'
        ? `${frame.width / 2}px ${frame.width / 2}px 0 0`
        : frame.frameShape === 'polaroid'
        ? '12px'
        : '28px';

    return (
      <div
        className="w-full h-full overflow-hidden flex flex-col"
        style={{
          backgroundColor: frame.placeholderColor,
          borderRadius,
          border: frame.borderWidth > 0 ? `${frame.borderWidth}px solid ${frame.borderColor}` : undefined,
          paddingBottom: frame.frameShape === 'polaroid' ? `${Math.round(frame.height * 0.14)}px` : 0,
        }}
      >
        {frame.src ? (
          <img
            src={frame.src}
            alt={frame.name}
            referrerPolicy="no-referrer"
            draggable={false}
            className="w-full h-full object-cover select-none pointer-events-none"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400 text-2xl font-medium">
            Photo Frame
          </div>
        )}
      </div>
    );
  }

  if (layer.type === 'icon') {
    const ic = layer as IconLayer;
    const def = ICON_SVG_PATHS[ic.icon];
    if (!def) return null;
    const isFilled = ic.icon === 'spark' || ic.icon === 'play' || ic.icon === 'bolt';
    return (
      <svg viewBox={def.viewBox} className="w-full h-full overflow-visible">
        {def.paths.map((d, idx) => (
          <path
            key={idx}
            d={d}
            fill={isFilled ? ic.color : 'none'}
            stroke={isFilled ? 'none' : ic.color}
            strokeWidth={ic.strokeWidth || 2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </svg>
    );
  }

  const txt = layer as TextLayer;
  const textShadow = txt.textShadow?.enabled
    ? `${txt.textShadow.offsetX}px ${txt.textShadow.offsetY}px ${txt.textShadow.blur}px ${txt.textShadow.color}`
    : undefined;

  return (
    <div
      className="w-full h-full flex flex-col justify-start break-words whitespace-pre-wrap select-none"
      style={{
        fontFamily: `"${txt.fontFamily}", "Noto Sans Sinhala", sans-serif`,
        fontSize: `${txt.fontSize}px`,
        fontWeight: txt.fontWeight,
        fontStyle: txt.fontStyle || 'normal',
        color: txt.color,
        textAlign: txt.textAlign,
        letterSpacing: `${txt.letterSpacing}px`,
        lineHeight: txt.lineHeight,
        backgroundColor: txt.backgroundColor || 'transparent',
        padding: txt.backgroundColor ? `${txt.backgroundPadding ?? 14}px` : 0,
        borderRadius: txt.backgroundColor ? `${txt.backgroundRadius ?? 10}px` : 0,
        textTransform: txt.uppercase ? 'uppercase' : 'none',
        textShadow,
      }}
    >
      {txt.text}
    </div>
  );
}

export function getBackgroundStyle(doc: DesignDocument): React.CSSProperties {
  if (doc.background.type === 'transparent') {
    return { backgroundColor: 'transparent' };
  }
  if (doc.background.type === 'gradient') {
    if (doc.background.gradient) {
      return { backgroundImage: doc.background.gradient };
    }
    if (doc.background.gradientStart && doc.background.gradientEnd) {
      return {
        backgroundImage: `linear-gradient(${doc.background.gradientAngle ?? 135}deg, ${doc.background.gradientStart} 0%, ${doc.background.gradientEnd} 100%)`,
      };
    }
  }
  return { backgroundColor: doc.background.color || '#FFFFFF' };
}

export const CanvasPreview: React.FC<CanvasPreviewProps> = ({
  document: doc,
  maxWidth = 280,
  maxHeight = 240,
  className = '',
}) => {
  const scale = Math.min(maxWidth / doc.width, maxHeight / doc.height);
  const displayW = Math.round(doc.width * scale);
  const displayH = Math.round(doc.height * scale);

  return (
    <div
      className={`relative overflow-hidden select-none ${doc.background.type === 'transparent' ? 'checkerboard-bg' : ''} ${className}`}
      style={{ width: displayW, height: displayH }}
    >
      <div
        style={{
          width: doc.width,
          height: doc.height,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          position: 'relative',
          overflow: 'hidden',
          ...getBackgroundStyle(doc),
        }}
      >
        {doc.layers.map((layer) => {
          if (!layer.visible) return null;
          return (
            <div
              key={layer.id}
              style={{
                position: 'absolute',
                left: layer.x,
                top: layer.y,
                width: layer.width,
                height: layer.height,
                opacity: layer.opacity,
                transform: `rotate(${layer.rotation}deg)`,
                transformOrigin: 'center center',
              }}
            >
              {renderLayerContent(layer)}
            </div>
          );
        })}
      </div>
    </div>
  );
};
