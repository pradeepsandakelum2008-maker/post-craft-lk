import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignHorizontalJustifyCenter,
  AlignHorizontalJustifyEnd,
  AlignHorizontalJustifyStart,
  AlignLeft,
  AlignRight,
  AlignVerticalJustifyCenter,
  AlignVerticalJustifyEnd,
  AlignVerticalJustifyStart,
  ArrowDown,
  ArrowDownToLine,
  ArrowLeft,
  ArrowUp,
  ArrowUpToLine,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  FlipHorizontal,
  FlipVertical,
  Hash,
  Image as ImageIcon,
  ImagePlus,
  Layers,
  LayoutGrid,
  Lock,
  Maximize2,
  Palette,
  Redo2,
  RefreshCw,
  RotateCcw,
  Save,
  Share2,
  Shapes,
  Sliders,
  Trash2,
  Type as TypeIcon,
  Undo2,
  Unlock,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  BrandKit,
  DesignDocument,
  DesignLayer,
  FrameLayer,
  IconLayer,
  IconVariant,
  ImageLayer,
  ShapeLayer,
  ShapeVariant,
  TextLayer,
  UploadedAsset,
} from '../types/design';
import {
  CANVAS_PRESETS,
  FONT_OPTIONS,
  GRADIENT_PRESETS,
  ICON_SVG_PATHS,
  SOLID_SWATCHES,
  STUDIO_IMAGES,
} from '../utils/presets';
import {
  CanvasAlignment,
  HistoryStack,
  addLayerToDocument,
  alignLayerOnCanvas,
  cloneDocument,
  createDefaultIconLayer,
  createDefaultImageLayer,
  createDefaultShapeLayer,
  createDefaultTextLayer,
  createHistoryStack,
  createLayerId,
  deleteLayerFromDocument,
  duplicateLayerInDocument,
  getReplaceableImageLayers,
  parseDocumentFromJson,
  pushHistory,
  redoHistory,
  reorderLayerInDocument,
  replaceLayerImage,
  resizeCanvasDocument,
  serializeDocumentToJson,
  undoHistory,
  updateLayerInDocument,
  validateUploadFile,
} from '../utils/editorEngine';
import { exportDesignToDataUrl, triggerFileDownload } from '../utils/canvasExporter';
import { TEMPLATE_LIBRARY } from '../utils/templates';
import { buildSmartPostCopy, formatFullSocialPost } from '../utils/postCopy';
import { CanvasPreview, getBackgroundStyle, renderLayerContent } from './CanvasPreview';
import { PostCopyPanel } from './PostCopyPanel';

interface DesignEditorProps {
  initialDocument: DesignDocument;
  uploads: UploadedAsset[];
  brandKit: BrandKit;
  onAddUpload: (asset: UploadedAsset) => void;
  onSaveDocument: (doc: DesignDocument, versionLabel?: string) => void;
  onBackToDashboard: () => void;
}

type LeftToolTab = 'templates' | 'uploads' | 'text' | 'elements' | 'backgrounds' | 'layers' | 'brand' | 'copy';

export const DesignEditor: React.FC<DesignEditorProps> = ({
  initialDocument,
  uploads,
  brandKit,
  onAddUpload,
  onSaveDocument,
  onBackToDashboard,
}) => {
  const [history, setHistory] = useState<HistoryStack>(() => createHistoryStack(initialDocument));
  const doc = history.present;

  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(
    initialDocument.layers[initialDocument.layers.length - 1]?.id ?? null
  );
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [leftTab, setLeftTab] = useState<LeftToolTab>('elements');
  const [mobilePanel, setMobilePanel] = useState<'none' | 'left' | 'right'>('none');
  const [zoom, setZoom] = useState<number>(0.48);
  const [snapGuides, setSnapGuides] = useState<{ v: boolean; h: boolean }>({ v: false, h: false });
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<'png' | 'jpeg' | 'json'>('png');
  const [exportTransparent, setExportTransparent] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [resizeModalOpen, setResizeModalOpen] = useState(false);
  const [customW, setCustomW] = useState(doc.width);
  const [customH, setCustomH] = useState(doc.height);

  const [renamingLayerId, setRenamingLayerId] = useState<string | null>(null);
  const [renamingDraft, setRenamingDraft] = useState('');

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const addNewFileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceFileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceTargetIdRef = useRef<string | null>(null);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);
  const autoSaveTimerRef = useRef<number | null>(null);

  // Drag / resize pointer session state
  const dragStateRef = useRef<{
    mode: 'move' | 'resize';
    handle?: 'nw' | 'ne' | 'sw' | 'se';
    layerId: string;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
    baseDoc: DesignDocument;
  } | null>(null);

  const selectedLayer = useMemo(
    () => doc.layers.find((l) => l.id === selectedLayerId) ?? null,
    [doc.layers, selectedLayerId]
  );

  const replaceableImageLayers = useMemo(() => getReplaceableImageLayers(doc), [doc]);

  const studioPhotoGallery = useMemo(
    () => [
      { id: 'hero', label: 'Studio Workspace', src: STUDIO_IMAGES.hero },
      { id: 'food', label: 'Artisan Food', src: STUDIO_IMAGES.food },
      { id: 'fashion', label: 'Fashion Editorial', src: STUDIO_IMAGES.fashion },
      { id: 'tech', label: 'Tech Audio', src: STUDIO_IMAGES.tech },
      { id: 'travel', label: 'Coastal Travel', src: STUDIO_IMAGES.travel },
      { id: 'fitness', label: 'Fitness Studio', src: STUDIO_IMAGES.fitness },
    ],
    []
  );

  const flashStatus = useCallback((msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  const commitDoc = useCallback((nextDoc: DesignDocument) => {
    setHistory((prev) => pushHistory(prev, nextDoc));
  }, []);

  const updatePresentLive = useCallback((nextDoc: DesignDocument) => {
    setHistory((prev) => ({ ...prev, present: nextDoc }));
  }, []);

  // Auto-fit zoom on mount and when canvas dimensions change
  const fitCanvasToViewport = useCallback(
    (targetW = doc.width, targetH = doc.height) => {
      const container = viewportRef.current;
      if (!container) return;
      const availW = Math.max(260, container.clientWidth - 72);
      const availH = Math.max(260, container.clientHeight - 72);
      const nextZoom = Math.min(availW / targetW, availH / targetH, 1);
      setZoom(Number(Math.max(0.18, nextZoom).toFixed(2)));
    },
    [doc.width, doc.height]
  );

  useEffect(() => {
    fitCanvasToViewport();
    const onResize = () => fitCanvasToViewport();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [fitCanvasToViewport]);

  // Auto-save to workspace after 2.5s of inactivity
  useEffect(() => {
    if (autoSaveTimerRef.current) window.clearTimeout(autoSaveTimerRef.current);
    autoSaveTimerRef.current = window.setTimeout(() => {
      onSaveDocument(doc);
    }, 2500);
    return () => {
      if (autoSaveTimerRef.current) window.clearTimeout(autoSaveTimerRef.current);
    };
  }, [doc, onSaveDocument]);

  // Keyboard shortcuts: Undo, Redo, Delete, Arrow nudge
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || editingTextId) {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          setHistory((prev) => redoHistory(prev));
        } else {
          setHistory((prev) => undoHistory(prev));
        }
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        onSaveDocument(doc, 'Manual Save');
        flashStatus('Design saved');
        return;
      }

      if (!selectedLayerId) return;
      const active = doc.layers.find((l) => l.id === selectedLayerId);
      if (!active || active.locked) return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        commitDoc(deleteLayerFromDocument(doc, selectedLayerId));
        setSelectedLayerId(null);
      } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 2;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        commitDoc(
          updateLayerInDocument(doc, selectedLayerId, {
            x: Math.round(active.x + dx),
            y: Math.round(active.y + dy),
          })
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [doc, selectedLayerId, editingTextId, commitDoc, onSaveDocument, flashStatus]);

  // Global pointer move / up for smooth drag & resize
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const drag = dragStateRef.current;
      if (!drag) return;

      const dx = (e.clientX - drag.startClientX) / zoom;
      const dy = (e.clientY - drag.startClientY) / zoom;

      if (drag.mode === 'move') {
        let nextX = Math.round(drag.origX + dx);
        let nextY = Math.round(drag.origY + dy);

        // Snap to horizontal / vertical canvas center within 12px threshold
        const centerX = Math.round((drag.baseDoc.width - drag.origW) / 2);
        const centerY = Math.round((drag.baseDoc.height - drag.origH) / 2);
        const snapV = Math.abs(nextX - centerX) <= 12;
        const snapH = Math.abs(nextY - centerY) <= 12;
        if (snapV) nextX = centerX;
        if (snapH) nextY = centerY;
        setSnapGuides({ v: snapV, h: snapH });

        updatePresentLive(
          updateLayerInDocument(drag.baseDoc, drag.layerId, { x: nextX, y: nextY })
        );
      } else if (drag.mode === 'resize' && drag.handle) {
        let nextX = drag.origX;
        let nextY = drag.origY;
        let nextW = drag.origW;
        let nextH = drag.origH;

        if (drag.handle.includes('e')) {
          nextW = Math.max(36, Math.round(drag.origW + dx));
        }
        if (drag.handle.includes('s')) {
          nextH = Math.max(24, Math.round(drag.origH + dy));
        }
        if (drag.handle.includes('w')) {
          const clampedW = Math.max(36, Math.round(drag.origW - dx));
          nextX = Math.round(drag.origX + (drag.origW - clampedW));
          nextW = clampedW;
        }
        if (drag.handle.includes('n')) {
          const clampedH = Math.max(24, Math.round(drag.origH - dy));
          nextY = Math.round(drag.origY + (drag.origH - clampedH));
          nextH = clampedH;
        }

        updatePresentLive(
          updateLayerInDocument(drag.baseDoc, drag.layerId, {
            x: nextX,
            y: nextY,
            width: nextW,
            height: nextH,
          })
        );
      }
    };

    const onPointerUp = () => {
      const drag = dragStateRef.current;
      if (!drag) return;
      dragStateRef.current = null;
      setSnapGuides({ v: false, h: false });
      setHistory((prev) => {
        const past = [...prev.past, cloneDocument(drag.baseDoc)];
        return { past: past.slice(-40), present: prev.present, future: [] };
      });
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [zoom, updatePresentLive]);

  const startLayerDrag = (e: React.PointerEvent, layer: DesignLayer) => {
    if (layer.locked || editingTextId === layer.id) return;
    e.stopPropagation();
    setSelectedLayerId(layer.id);
    dragStateRef.current = {
      mode: 'move',
      layerId: layer.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: layer.x,
      origY: layer.y,
      origW: layer.width,
      origH: layer.height,
      baseDoc: cloneDocument(doc),
    };
  };

  const startLayerResize = (
    e: React.PointerEvent,
    layer: DesignLayer,
    handle: 'nw' | 'ne' | 'sw' | 'se'
  ) => {
    if (layer.locked) return;
    e.stopPropagation();
    dragStateRef.current = {
      mode: 'resize',
      handle,
      layerId: layer.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: layer.x,
      origY: layer.y,
      origW: layer.width,
      origH: layer.height,
      baseDoc: cloneDocument(doc),
    };
  };

  const handlePatchSelected = (patch: Partial<DesignLayer>) => {
    if (!selectedLayerId) return;
    commitDoc(updateLayerInDocument(doc, selectedLayerId, patch));
  };

  const handleAddText = (preset: 'heading' | 'subheading' | 'paragraph' | 'sinhala') => {
    const isDarkBg =
      doc.background.type !== 'transparent' &&
      ['#0F172A', '#18181B', '#0B1120', '#4C1D95', '#7F1D1D', '#09090B'].includes(
        doc.background.color.toUpperCase()
      );
    const layer = createDefaultTextLayer(doc, preset, isDarkBg ? '#FFFFFF' : '#0F172A');
    commitDoc(addLayerToDocument(doc, layer));
    setSelectedLayerId(layer.id);
    flashStatus(`Added ${layer.name}`);
  };

  const handleAddShape = (variant: ShapeVariant) => {
    const layer = createDefaultShapeLayer(doc, variant, brandKit.primaryColor || '#7C3AED');
    commitDoc(addLayerToDocument(doc, layer));
    setSelectedLayerId(layer.id);
    flashStatus(`Added ${layer.name}`);
  };

  const handleAddIcon = (icon: IconVariant) => {
    const layer = createDefaultIconLayer(doc, icon, brandKit.primaryColor || '#7C3AED');
    commitDoc(addLayerToDocument(doc, layer));
    setSelectedLayerId(layer.id);
    flashStatus(`Added ${layer.name}`);
  };

  const handleAddFrame = (frameShape: FrameLayer['frameShape']) => {
    const size = Math.round(Math.min(doc.width, doc.height) * 0.4);
    const layer: FrameLayer = {
      id: createLayerId('frame'),
      name: `${frameShape.charAt(0).toUpperCase()}${frameShape.slice(1)} Frame`,
      type: 'frame',
      frameShape,
      x: Math.round((doc.width - size) / 2),
      y: Math.round((doc.height - size) / 2),
      width: size,
      height: frameShape === 'polaroid' ? Math.round(size * 1.15) : size,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      placeholderColor: '#E2E8F0',
      borderColor: '#FFFFFF',
      borderWidth: 6,
    };
    commitDoc(addLayerToDocument(doc, layer));
    setSelectedLayerId(layer.id);
    flashStatus(`Added ${layer.name}`);
  };

  const openReplaceFilePicker = useCallback((layerId: string) => {
    replaceTargetIdRef.current = layerId;
    setSelectedLayerId(layerId);
    replaceFileInputRef.current?.click();
  }, []);

  const handleReplaceLayerWithSrc = useCallback(
    (targetLayerId: string, nextSrc: string, label?: string) => {
      const target = doc.layers.find((l) => l.id === targetLayerId);
      if (!target || (target.type !== 'image' && target.type !== 'frame')) return;
      commitDoc(replaceLayerImage(doc, targetLayerId, nextSrc));
      setSelectedLayerId(targetLayerId);
      flashStatus(`Replaced "${label || target.name}"`);
    },
    [doc, commitDoc, flashStatus]
  );

  const handleReplaceLayerWithFile = useCallback(
    (file: File | undefined, targetLayerId: string | null) => {
      if (!file) return;
      setUploadError(null);
      const check = validateUploadFile(file);
      if (!check.valid) {
        setUploadError(check.error || 'Invalid file.');
        flashStatus(check.error || 'Invalid image file');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || '');
        const asset: UploadedAsset = {
          id: `up-${Date.now().toString(36)}`,
          name: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          dataUrl,
          uploadedAt: new Date().toISOString(),
        };
        onAddUpload(asset);

        const target = targetLayerId
          ? doc.layers.find(
              (l) => l.id === targetLayerId && (l.type === 'image' || l.type === 'frame')
            )
          : null;

        if (target) {
          commitDoc(replaceLayerImage(doc, target.id, dataUrl));
          setSelectedLayerId(target.id);
          flashStatus(`Replaced "${target.name}"`);
        } else {
          const imgLayer = createDefaultImageLayer(doc, dataUrl, file.name.replace(/\.[^.]+$/, ''));
          commitDoc(addLayerToDocument(doc, imgLayer));
          setSelectedLayerId(imgLayer.id);
          flashStatus('Image uploaded & added to canvas');
        }
      };
      reader.readAsDataURL(file);
    },
    [doc, commitDoc, onAddUpload, flashStatus]
  );

  const handleFileUpload = (file: File | undefined, forceAddNew = false) => {
    const targetId =
      !forceAddNew &&
      selectedLayer &&
      (selectedLayer.type === 'image' || selectedLayer.type === 'frame')
        ? selectedLayer.id
        : null;
    handleReplaceLayerWithFile(file, targetId);
  };

  const handleUseUploadedAsset = (asset: UploadedAsset) => {
    if (selectedLayer && (selectedLayer.type === 'image' || selectedLayer.type === 'frame')) {
      handleReplaceLayerWithSrc(selectedLayer.id, asset.dataUrl, selectedLayer.name);
    } else {
      const imgLayer = createDefaultImageLayer(doc, asset.dataUrl, asset.name);
      commitDoc(addLayerToDocument(doc, imgLayer));
      setSelectedLayerId(imgLayer.id);
      flashStatus('Added image to canvas');
    }
  };

  const handleApplyBrandColors = () => {
    const nextLayers = doc.layers.map((layer) => {
      if (layer.type === 'shape' && layer.fill !== 'transparent') {
        return { ...layer, fill: brandKit.primaryColor };
      }
      if (layer.type === 'text' && layer.backgroundColor) {
        return { ...layer, backgroundColor: brandKit.primaryColor };
      }
      return layer;
    });
    commitDoc({ ...doc, layers: nextLayers });
    flashStatus('Applied Brand Kit primary color');
  };

  const handleApplyBrandFonts = () => {
    const nextLayers = doc.layers.map((layer, idx) => {
      if (layer.type !== 'text') return layer;
      return {
        ...layer,
        fontFamily: layer.fontSize >= 44 || idx === 0 ? brandKit.headingFont : brandKit.bodyFont,
      };
    });
    commitDoc({ ...doc, layers: nextLayers });
    flashStatus('Applied Brand Kit typography');
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const safeName = (doc.name || 'postcraft-design')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      if (exportFormat === 'json') {
        const json = serializeDocumentToJson(doc);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        triggerFileDownload(url, `${safeName}.postcraft.json`);
        URL.revokeObjectURL(url);
        flashStatus('JSON backup downloaded');
      } else {
        const dataUrl = await exportDesignToDataUrl(doc, exportFormat, {
          transparentBackground: exportFormat === 'png' && exportTransparent,
        });
        triggerFileDownload(dataUrl, `${safeName}.${exportFormat === 'jpeg' ? 'jpg' : 'png'}`);
        flashStatus(`Exported ${doc.width}×${doc.height} ${exportFormat.toUpperCase()}`);
      }
      setExportModalOpen(false);
    } catch (err) {
      console.error('Export failed:', err);
      flashStatus('Export failed — check images and try again');
    } finally {
      setExporting(false);
    }
  };

  const handleImportJson = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseDocumentFromJson(String(reader.result || ''));
      if (!parsed.ok) {
        flashStatus(parsed.error);
        return;
      }
      commitDoc(parsed.document);
      setSelectedLayerId(parsed.document.layers[0]?.id ?? null);
      flashStatus('Imported JSON design backup');
    };
    reader.readAsText(file);
  };

  const handleShareCopy = async () => {
    const fullPost = formatFullSocialPost(doc.postDescription ?? '', doc.hashtags ?? []);
    const payload =
      fullPost ||
      `PostCraft Studio Design: ${doc.name} (${doc.width}×${doc.height}px, ${doc.layers.length} layers)`;
    try {
      await navigator.clipboard.writeText(payload);
      flashStatus(fullPost ? 'Description & hashtags copied to clipboard' : 'Design summary copied to clipboard');
    } catch {
      flashStatus('Design ready to share via JSON or PNG export');
    }
  };

  const leftNavTabs: Array<{
    id: LeftToolTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'templates', label: 'Templates', icon: LayoutGrid },
    { id: 'uploads', label: 'Uploads', icon: Upload },
    { id: 'text', label: 'Text', icon: TypeIcon },
    { id: 'elements', label: 'Elements', icon: Shapes },
    { id: 'backgrounds', label: 'BG', icon: ImageIcon },
    { id: 'layers', label: 'Layers', icon: Layers },
    { id: 'brand', label: 'Brand', icon: Palette },
    { id: 'copy', label: 'Tags', icon: Hash },
  ];

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-slate-100 dark:bg-[#0B0C10] text-slate-900 dark:text-slate-100">
      {/* Permanently mounted hidden input for direct template image/frame replacement */}
      <input
        ref={replaceFileInputRef}
        data-testid="replace-image-input"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const targetId = replaceTargetIdRef.current;
          replaceTargetIdRef.current = null;
          handleReplaceLayerWithFile(e.target.files?.[0], targetId);
          e.target.value = '';
        }}
      />

      {/* TOP EDITOR TOOLBAR */}
      <header className="h-14 shrink-0 bg-white dark:bg-[#111319] border-b border-slate-200 dark:border-slate-800 px-3 sm:px-4 flex items-center justify-between gap-2 z-30">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              onSaveDocument(doc);
              onBackToDashboard();
            }}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:border-violet-400 flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Dashboard</span>
          </button>

          <input
            type="text"
            value={doc.name}
            onChange={(e) => updatePresentLive({ ...doc, name: e.target.value })}
            onBlur={() => onSaveDocument(doc)}
            aria-label="Design Name"
            className="w-28 sm:w-48 px-2.5 py-1 text-sm font-display font-semibold bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 rounded-lg border border-transparent focus:border-violet-500 focus:outline-none truncate"
          />

          <div className="hidden md:flex items-center gap-1 border-l border-slate-200 dark:border-slate-800 pl-3">
            <button
              type="button"
              onClick={() => setHistory((prev) => undoHistory(prev))}
              disabled={history.past.length === 0}
              aria-label="Undo"
              title="Undo (Ctrl+Z)"
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setHistory((prev) => redoHistory(prev))}
              disabled={history.future.length === 0}
              aria-label="Redo"
              title="Redo (Ctrl+Shift+Z)"
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35"
            >
              <Redo2 className="w-4 h-4" />
            </button>
          </div>

          {selectedLayer && (selectedLayer.type === 'image' || selectedLayer.type === 'frame') ? (
            <button
              type="button"
              onClick={() => openReplaceFilePicker(selectedLayer.id)}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-300 dark:border-violet-700 hover:bg-violet-100 dark:hover:bg-violet-900/60 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <ImagePlus className="w-3.5 h-3.5" />
              <span>Replace Image</span>
            </button>
          ) : replaceableImageLayers.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                if (replaceableImageLayers.length === 1) {
                  setSelectedLayerId(replaceableImageLayers[0].id);
                  openReplaceFilePicker(replaceableImageLayers[0].id);
                } else {
                  setLeftTab('uploads');
                  setMobilePanel('left');
                }
              }}
              className="hidden sm:inline-flex px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:border-violet-400 text-slate-700 dark:text-slate-200 items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <ImagePlus className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
              <span>
                {replaceableImageLayers.length === 1
                  ? 'Replace Template Photo'
                  : `Template Photos (${replaceableImageLayers.length})`}
              </span>
            </button>
          ) : null}
        </div>

        {/* Center Zoom + Resize Controls */}
        <div className="hidden lg:flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 rounded-lg p-1 border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.18, Number((z - 0.1).toFixed(2))))}
              aria-label="Zoom Out"
              className="p-1 rounded hover:bg-white dark:hover:bg-slate-800"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-mono-tabular px-2 min-w-[48px] text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2, Number((z + 0.1).toFixed(2))))}
              aria-label="Zoom In"
              className="p-1 rounded hover:bg-white dark:hover:bg-slate-800"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => fitCanvasToViewport()}
              aria-label="Fit Canvas"
              title="Fit to screen"
              className="p-1 rounded hover:bg-white dark:hover:bg-slate-800"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setCustomW(doc.width);
              setCustomH(doc.height);
              setResizeModalOpen(true);
            }}
            className="px-2.5 py-1.5 text-xs font-mono-tabular font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:border-violet-400 whitespace-nowrap"
          >
            Resize · {doc.width}×{doc.height}
          </button>
        </div>

        {/* Right Actions: Save, Share, Export */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {statusMessage && (
            <span className="hidden xl:inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 mr-1">
              <Check className="w-3.5 h-3.5" />
              {statusMessage}
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              onSaveDocument(doc, `Saved ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
              flashStatus('Saved & version snapshot stored');
            }}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:border-violet-400 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Save className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Save</span>
          </button>
          <button
            type="button"
            onClick={handleShareCopy}
            aria-label="Share Design"
            className="p-1.5 sm:px-2.5 sm:py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:border-violet-400 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Share</span>
          </button>
          <button
            type="button"
            onClick={() => setExportModalOpen(true)}
            className="px-3 py-1.5 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Download
          </button>
        </div>
      </header>

      {/* MAIN WORKSPACE BODY */}
      <div className="flex-1 min-h-0 flex relative overflow-hidden">
        {/* LEFT TOOL RAIL + PANEL */}
        <aside
          className={`${
            mobilePanel === 'left' ? 'flex fixed inset-y-14 left-0 z-40 shadow-2xl' : 'hidden lg:flex'
          } bg-white dark:bg-[#111319] border-r border-slate-200 dark:border-slate-800 shrink-0`}
        >
          {/* Vertical Icon Rail */}
          <div className="w-16 border-r border-slate-200 dark:border-slate-800 py-2 flex flex-col items-center gap-1">
            {leftNavTabs.map((tab) => {
              const Icon = tab.icon;
              const active = leftTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLeftTab(tab.id)}
                  className={`w-13 py-2 rounded-xl flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
                    active
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Drawer Content */}
          <div className="w-64 sm:w-72 h-full overflow-y-auto p-4 space-y-4">
            {/* TEMPLATES TAB */}
            {leftTab === 'templates' && (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Switch Template ({TEMPLATE_LIBRARY.length} available)
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {TEMPLATE_LIBRARY.slice(0, 24).map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        const fresh = cloneDocument(tpl.document);
                        fresh.id = doc.id;
                        const smartCopy = buildSmartPostCopy(fresh, tpl.language);
                        fresh.postDescription = smartCopy.description;
                        fresh.hashtags = smartCopy.hashtags;
                        commitDoc(fresh);
                        setSelectedLayerId(fresh.layers[fresh.layers.length - 1]?.id ?? null);
                        fitCanvasToViewport(fresh.width, fresh.height);
                        flashStatus(`Loaded "${tpl.name}"`);
                      }}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-2 bg-slate-50 dark:bg-slate-900 hover:border-violet-500 transition-colors text-left"
                    >
                      <div className="flex items-center justify-center h-24 overflow-hidden">
                        <CanvasPreview document={tpl.document} maxWidth={100} maxHeight={92} className="rounded" />
                      </div>
                      <p className="text-[11px] font-medium text-slate-800 dark:text-slate-200 truncate mt-1.5">
                        {tpl.name}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* UPLOADS TAB */}
            {leftTab === 'uploads' && (
              <div className="space-y-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    handleFileUpload(e.target.files?.[0], false);
                    e.target.value = '';
                  }}
                />
                <input
                  ref={addNewFileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    handleFileUpload(e.target.files?.[0], true);
                    e.target.value = '';
                  }}
                />

                {/* Template Photo Slots Quick-Swap */}
                {replaceableImageLayers.length > 0 && (
                  <div className="space-y-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Template Photos ({replaceableImageLayers.length})
                      </p>
                      <span className="text-[10px] text-slate-400">1-click replace</span>
                    </div>
                    <div className="space-y-2">
                      {replaceableImageLayers.map((imgLayer) => {
                        const isTarget = selectedLayerId === imgLayer.id;
                        return (
                          <div
                            key={imgLayer.id}
                            className={`flex items-center gap-2.5 p-2 rounded-xl border transition-colors ${
                              isTarget
                                ? 'border-violet-500 bg-violet-50/70 dark:bg-violet-950/30'
                                : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedLayerId(imgLayer.id)}
                              className="w-10 h-10 rounded-lg overflow-hidden bg-slate-200 dark:bg-slate-800 shrink-0 border border-slate-200 dark:border-slate-700"
                              title={`Select ${imgLayer.name}`}
                            >
                              {imgLayer.src ? (
                                <img
                                  src={imgLayer.src}
                                  alt={imgLayer.name}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="w-full h-full flex items-center justify-center text-[10px] text-slate-400">
                                  Empty
                                </span>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => setSelectedLayerId(imgLayer.id)}
                              className="flex-1 min-w-0 text-left"
                            >
                              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                                {imgLayer.name}
                              </p>
                              <p className="text-[10px] text-slate-500 capitalize">
                                {imgLayer.type === 'frame' ? `${imgLayer.frameShape} frame` : 'Template image'}
                              </p>
                            </button>
                            <button
                              type="button"
                              onClick={() => openReplaceFilePicker(imgLayer.id)}
                              aria-label={`Replace ${imgLayer.name}`}
                              className="px-2.5 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-[11px] font-semibold shrink-0"
                            >
                              Replace
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-3 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold flex items-center justify-center gap-2"
                  >
                    <Upload className="w-4 h-4 shrink-0" />
                    <span className="truncate">
                      {selectedLayer && (selectedLayer.type === 'image' || selectedLayer.type === 'frame')
                        ? `Upload & Replace "${selectedLayer.name}"`
                        : 'Upload JPG, PNG or WEBP'}
                    </span>
                  </button>

                  {selectedLayer && (selectedLayer.type === 'image' || selectedLayer.type === 'frame') && (
                    <button
                      type="button"
                      onClick={() => addNewFileInputRef.current?.click()}
                      className="w-full py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-violet-400 text-xs font-medium text-slate-700 dark:text-slate-200"
                    >
                      + Upload as New Image Layer
                    </button>
                  )}
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Max 5 MB per file (JPG, PNG, WEBP). Click any uploaded or studio photo below to{' '}
                  {selectedLayer && (selectedLayer.type === 'image' || selectedLayer.type === 'frame')
                    ? `replace "${selectedLayer.name}".`
                    : 'insert it onto the canvas.'}
                </p>

                {uploadError && (
                  <p className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/50 text-xs text-red-600 dark:text-red-300">
                    {uploadError}
                  </p>
                )}

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    My Uploaded Images ({uploads.length})
                  </p>
                  {uploads.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-5 text-center text-xs text-slate-500">
                      No uploaded images yet. Upload from your device above.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2.5">
                      {uploads.map((asset) => (
                        <button
                          key={asset.id}
                          type="button"
                          onClick={() => handleUseUploadedAsset(asset)}
                          className="group relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 aspect-square hover:border-violet-500"
                        >
                          <img
                            src={asset.dataUrl}
                            alt={asset.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute inset-x-0 bottom-0 py-1 bg-slate-950/75 text-[10px] font-semibold text-white opacity-0 group-hover:opacity-100 transition-opacity">
                            {selectedLayer && (selectedLayer.type === 'image' || selectedLayer.type === 'frame')
                              ? 'Replace Photo'
                              : 'Add to Canvas'}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Built-in Studio Photos */}
                <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Studio Stock Photos
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {studioPhotoGallery.map((photo) => (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => {
                          if (selectedLayer && (selectedLayer.type === 'image' || selectedLayer.type === 'frame')) {
                            handleReplaceLayerWithSrc(selectedLayer.id, photo.src, selectedLayer.name);
                          } else {
                            const imgLayer = createDefaultImageLayer(doc, photo.src, photo.label);
                            commitDoc(addLayerToDocument(doc, imgLayer));
                            setSelectedLayerId(imgLayer.id);
                            flashStatus(`Added ${photo.label}`);
                          }
                        }}
                        title={photo.label}
                        aria-label={`Use studio photo ${photo.label}`}
                        className="group relative aspect-square rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 hover:border-violet-500"
                      >
                        <img
                          src={photo.src}
                          alt={photo.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TEXT TAB */}
            {leftTab === 'text' && (
              <div className="space-y-3">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Add Text Blocks
                </p>
                <button
                  type="button"
                  onClick={() => handleAddText('heading')}
                  className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-violet-500 text-left bg-slate-50 dark:bg-slate-900"
                >
                  <span className="font-display text-lg font-extrabold block">Add a Heading</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAddText('subheading')}
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-violet-500 text-left bg-slate-50 dark:bg-slate-900"
                >
                  <span className="font-display text-sm font-semibold block">Add a Subheading</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAddText('paragraph')}
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-violet-500 text-left bg-slate-50 dark:bg-slate-900"
                >
                  <span className="text-xs text-slate-600 dark:text-slate-300 block">
                    Add a body paragraph block
                  </span>
                </button>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <p className="text-xs font-semibold text-violet-600 dark:text-violet-400">
                    Sinhala Unicode (සිංහල)
                  </p>
                  <button
                    type="button"
                    onClick={() => handleAddText('sinhala')}
                    className="w-full p-3 rounded-xl border border-violet-200 dark:border-violet-900 bg-violet-50/70 dark:bg-violet-950/30 hover:border-violet-500 text-left"
                    style={{ fontFamily: '"Noto Sans Sinhala", sans-serif' }}
                  >
                    <span className="text-sm font-bold block">සිංහල ශීර්ෂ පාඨයක් එක් කරන්න</span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Noto Sans Sinhala · Ready to edit
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* ELEMENTS TAB */}
            {leftTab === 'elements' && (
              <div className="space-y-5">
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2.5">
                    Shapes &amp; Geometric Elements
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        ['rect', 'Rect'],
                        ['rounded-rect', 'Rounded'],
                        ['circle', 'Circle'],
                        ['triangle', 'Triangle'],
                        ['star', 'Star'],
                        ['polygon', 'Hexagon'],
                        ['arrow', 'Arrow'],
                        ['line', 'Line'],
                        ['badge', 'Burst'],
                        ['arch', 'Arch'],
                      ] as Array<[ShapeVariant, string]>
                    ).map(([variant, label]) => (
                      <button
                        key={variant}
                        type="button"
                        onClick={() => handleAddShape(variant)}
                        className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-violet-500 bg-slate-50 dark:bg-slate-900 text-[11px] font-medium text-center"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2.5">
                    Icons &amp; Stickers
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {(Object.keys(ICON_SVG_PATHS) as IconVariant[]).map((iconKey) => (
                      <button
                        key={iconKey}
                        type="button"
                        onClick={() => handleAddIcon(iconKey)}
                        title={ICON_SVG_PATHS[iconKey].label}
                        aria-label={`Add ${ICON_SVG_PATHS[iconKey].label} icon`}
                        className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-violet-500 bg-slate-50 dark:bg-slate-900 flex items-center justify-center"
                      >
                        <svg viewBox="0 0 24 24" className="w-5 h-5 text-violet-600 dark:text-violet-400">
                          {ICON_SVG_PATHS[iconKey].paths.map((d, i) => (
                            <path
                              key={i}
                              d={d}
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          ))}
                        </svg>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2.5">
                    Photo Frames
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {(['circle', 'arch', 'rounded', 'polaroid'] as FrameLayer['frameShape'][]).map((shape) => (
                      <button
                        key={shape}
                        type="button"
                        onClick={() => handleAddFrame(shape)}
                        className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-violet-500 bg-slate-50 dark:bg-slate-900 text-xs font-medium capitalize"
                      >
                        {shape} Frame
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* BACKGROUNDS TAB */}
            {leftTab === 'backgrounds' && (
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                    Transparent Canvas (PNG)
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      commitDoc({
                        ...doc,
                        background: { type: 'transparent', color: 'transparent' },
                      })
                    }
                    className={`w-full py-2.5 px-3 rounded-xl border text-xs font-semibold checkerboard-bg ${
                      doc.background.type === 'transparent'
                        ? 'border-violet-600 ring-2 ring-violet-500/30'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    Transparent Background
                  </button>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                    Solid Colors
                  </p>
                  <div className="grid grid-cols-5 gap-2">
                    {SOLID_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() =>
                          commitDoc({ ...doc, background: { type: 'solid', color: hex } })
                        }
                        aria-label={`Set background color ${hex}`}
                        className="w-full aspect-square rounded-lg border border-slate-300 dark:border-slate-700"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                    Curated Gradients
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {GRADIENT_PRESETS.map((g) => (
                      <button
                        key={g.name}
                        type="button"
                        onClick={() =>
                          commitDoc({
                            ...doc,
                            background: {
                              type: 'gradient',
                              color: g.start,
                              gradientStart: g.start,
                              gradientEnd: g.end,
                              gradientAngle: g.angle,
                              gradient: g.css,
                            },
                          })
                        }
                        className="h-12 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-white shadow-inner flex items-end p-2"
                        style={{ backgroundImage: g.css }}
                      >
                        <span className="drop-shadow">{g.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* LAYERS TAB */}
            {leftTab === 'layers' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Layer Stack ({doc.layers.length})
                  </p>
                  <span className="text-[10px] text-slate-400">Top = Front</span>
                </div>

                {doc.layers.length === 0 ? (
                  <p className="text-xs text-slate-500 py-6 text-center">
                    Canvas has no layers. Add text, shapes, or photos.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {[...doc.layers].reverse().map((layer) => {
                      const isSel = layer.id === selectedLayerId;
                      return (
                        <div
                          key={layer.id}
                          className={`rounded-xl border p-2 transition-colors ${
                            isSel
                              ? 'border-violet-500 bg-violet-50/70 dark:bg-violet-950/30'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1.5">
                            {renamingLayerId === layer.id ? (
                              <input
                                type="text"
                                value={renamingDraft}
                                autoFocus
                                onChange={(e) => setRenamingDraft(e.target.value)}
                                onBlur={() => {
                                  if (renamingDraft.trim()) {
                                    commitDoc(
                                      updateLayerInDocument(doc, layer.id, {
                                        name: renamingDraft.trim(),
                                      })
                                    );
                                  }
                                  setRenamingLayerId(null);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    (e.target as HTMLInputElement).blur();
                                  }
                                }}
                                className="flex-1 text-xs px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-violet-500"
                              />
                            ) : (
                              <button
                                type="button"
                                onClick={() => setSelectedLayerId(layer.id)}
                                onDoubleClick={() => {
                                  setRenamingLayerId(layer.id);
                                  setRenamingDraft(layer.name);
                                }}
                                className="flex-1 text-left text-xs font-medium truncate"
                                title="Click to select, double-click to rename"
                              >
                                {layer.name}
                              </button>
                            )}

                            <div className="flex items-center gap-0.5 shrink-0">
                              {(layer.type === 'image' || layer.type === 'frame') && (
                                <button
                                  type="button"
                                  onClick={() => openReplaceFilePicker(layer.id)}
                                  aria-label={`Replace image for ${layer.name}`}
                                  title="Replace image"
                                  className="p-1 rounded hover:bg-violet-100 dark:hover:bg-violet-900/50 text-violet-600 dark:text-violet-400"
                                >
                                  <RefreshCw className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  commitDoc(
                                    updateLayerInDocument(doc, layer.id, { visible: !layer.visible })
                                  )
                                }
                                aria-label={layer.visible ? `Hide ${layer.name}` : `Show ${layer.name}`}
                                className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
                              >
                                {layer.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  commitDoc(
                                    updateLayerInDocument(doc, layer.id, { locked: !layer.locked })
                                  )
                                }
                                aria-label={layer.locked ? `Unlock ${layer.name}` : `Lock ${layer.name}`}
                                className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
                              >
                                {layer.locked ? <Lock className="w-3.5 h-3.5 text-amber-500" /> : <Unlock className="w-3.5 h-3.5" />}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  commitDoc(deleteLayerFromDocument(doc, layer.id));
                                  if (selectedLayerId === layer.id) setSelectedLayerId(null);
                                }}
                                aria-label={`Delete ${layer.name}`}
                                className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-950 text-slate-500 hover:text-red-600"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {isSel && (
                            <div className="mt-2 pt-2 border-t border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between gap-1">
                              <button
                                type="button"
                                onClick={() => commitDoc(reorderLayerInDocument(doc, layer.id, 'front'))}
                                title="Bring to Front"
                                aria-label="Bring to Front"
                                className="p-1 rounded hover:bg-white dark:hover:bg-slate-800"
                              >
                                <ArrowUpToLine className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => commitDoc(reorderLayerInDocument(doc, layer.id, 'forward'))}
                                title="Bring Forward"
                                aria-label="Bring Forward"
                                className="p-1 rounded hover:bg-white dark:hover:bg-slate-800"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => commitDoc(reorderLayerInDocument(doc, layer.id, 'backward'))}
                                title="Send Backward"
                                aria-label="Send Backward"
                                className="p-1 rounded hover:bg-white dark:hover:bg-slate-800"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => commitDoc(reorderLayerInDocument(doc, layer.id, 'back'))}
                                title="Send to Back"
                                aria-label="Send to Back"
                                className="p-1 rounded hover:bg-white dark:hover:bg-slate-800"
                              >
                                <ArrowDownToLine className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const { doc: next, duplicatedId } = duplicateLayerInDocument(doc, layer.id);
                                  commitDoc(next);
                                  if (duplicatedId) setSelectedLayerId(duplicatedId);
                                }}
                                title="Duplicate Layer"
                                aria-label="Duplicate Layer"
                                className="p-1 rounded hover:bg-white dark:hover:bg-slate-800"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* BRAND KIT TAB */}
            {leftTab === 'brand' && (
              <div className="space-y-4">
                <div>
                  <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {brandKit.brandName}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{brandKit.tagline}</p>
                </div>

                {brandKit.logoDataUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      const logoLayer = createDefaultImageLayer(doc, brandKit.logoDataUrl!, `${brandKit.brandName} Logo`);
                      logoLayer.width = Math.round(doc.width * 0.22);
                      logoLayer.height = Math.round(doc.width * 0.22);
                      logoLayer.objectFit = 'contain';
                      commitDoc(addLayerToDocument(doc, logoLayer));
                      setSelectedLayerId(logoLayer.id);
                      flashStatus('Added Brand Logo');
                    }}
                    className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-3 hover:border-violet-500"
                  >
                    <img
                      src={brandKit.logoDataUrl}
                      alt={brandKit.brandName}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 object-contain rounded"
                    />
                    <span className="text-xs font-semibold">Insert Brand Logo</span>
                  </button>
                )}

                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                    Brand Swatches
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      ['Primary', brandKit.primaryColor],
                      ['Secondary', brandKit.secondaryColor],
                      ['Accent', brandKit.accentColor],
                    ].map(([label, hex]) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => {
                          if (!selectedLayer) {
                            commitDoc({ ...doc, background: { type: 'solid', color: hex } });
                          } else if (selectedLayer.type === 'text') {
                            handlePatchSelected({ color: hex } as Partial<TextLayer>);
                          } else if (selectedLayer.type === 'shape') {
                            handlePatchSelected({ fill: hex } as Partial<ShapeLayer>);
                          } else if (selectedLayer.type === 'icon') {
                            handlePatchSelected({ color: hex } as Partial<IconLayer>);
                          }
                        }}
                        className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-center"
                      >
                        <div className="h-7 rounded-md mb-1" style={{ backgroundColor: hex }} />
                        <span className="text-[10px] font-medium block">{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={handleApplyBrandColors}
                    className="w-full py-2 px-3 text-xs font-semibold rounded-xl bg-violet-600 text-white hover:bg-violet-700"
                  >
                    Apply Brand Colors to Accents
                  </button>
                  <button
                    type="button"
                    onClick={handleApplyBrandFonts}
                    className="w-full py-2 px-3 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:border-violet-400"
                  >
                    Apply Brand Fonts ({brandKit.headingFont})
                  </button>
                </div>
              </div>
            )}

            {/* POST DESCRIPTION & HASHTAGS TAB */}
            {leftTab === 'copy' && (
              <PostCopyPanel
                doc={doc}
                onChangeDescription={(nextDescription) =>
                  updatePresentLive({ ...doc, postDescription: nextDescription })
                }
                onChangeHashtags={(nextHashtags) =>
                  commitDoc({ ...doc, hashtags: nextHashtags })
                }
                onNotify={flashStatus}
              />
            )}
          </div>
        </aside>

        {/* CENTER INTERACTIVE CANVAS STAGE */}
        <div
          ref={viewportRef}
          onClick={() => {
            setSelectedLayerId(null);
            setEditingTextId(null);
          }}
          data-testid="editor-canvas-stage"
          className="flex-1 min-w-0 overflow-auto flex items-center justify-center p-6 sm:p-10 bg-slate-200/70 dark:bg-[#07080B] relative"
        >
          <div
            style={{
              width: Math.round(doc.width * zoom),
              height: Math.round(doc.height * zoom),
              position: 'relative',
              flexShrink: 0,
            }}
            className={`shadow-2xl ring-1 ring-black/15 ${
              doc.background.type === 'transparent' ? 'checkerboard-bg' : ''
            }`}
          >
            {/* Actual scaled artboard */}
            <div
              data-testid="editor-artboard"
              style={{
                width: doc.width,
                height: doc.height,
                transform: `scale(${zoom})`,
                transformOrigin: 'top left',
                position: 'relative',
                overflow: 'hidden',
                ...getBackgroundStyle(doc),
              }}
            >
              {/* Smart center snap guides */}
              {snapGuides.v && (
                <div
                  className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[2px] bg-violet-500 pointer-events-none z-50"
                />
              )}
              {snapGuides.h && (
                <div
                  className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-violet-500 pointer-events-none z-50"
                />
              )}

              {doc.layers.map((layer) => {
                if (!layer.visible) return null;
                const isSelected = layer.id === selectedLayerId;
                const isEditingText = editingTextId === layer.id && layer.type === 'text';

                return (
                  <div
                    key={layer.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedLayerId(layer.id);
                    }}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      if (layer.locked) return;
                      if (layer.type === 'text') {
                        setEditingTextId(layer.id);
                      } else if (layer.type === 'image' || layer.type === 'frame') {
                        openReplaceFilePicker(layer.id);
                      }
                    }}
                    onDragOver={(e) => {
                      if (!layer.locked && (layer.type === 'image' || layer.type === 'frame')) {
                        e.preventDefault();
                      }
                    }}
                    onDrop={(e) => {
                      if (!layer.locked && (layer.type === 'image' || layer.type === 'frame')) {
                        e.preventDefault();
                        e.stopPropagation();
                        const droppedFile = e.dataTransfer.files?.[0];
                        if (droppedFile) {
                          handleReplaceLayerWithFile(droppedFile, layer.id);
                        }
                      }
                    }}
                    onPointerDown={(e) => startLayerDrag(e, layer)}
                    title={
                      !layer.locked && (layer.type === 'image' || layer.type === 'frame')
                        ? 'Double-click or drop an image file to replace'
                        : undefined
                    }
                    style={{
                      position: 'absolute',
                      left: layer.x,
                      top: layer.y,
                      width: layer.width,
                      height: layer.height,
                      opacity: layer.opacity,
                      transform: `rotate(${layer.rotation}deg)`,
                      transformOrigin: 'center center',
                      cursor: layer.locked ? 'not-allowed' : isEditingText ? 'text' : 'move',
                      outline: isSelected ? `${Math.max(2, 3 / zoom)}px solid #7C3AED` : 'none',
                      outlineOffset: '1px',
                    }}
                  >
                    {isEditingText ? (
                      <textarea
                        autoFocus
                        value={(layer as TextLayer).text}
                        onChange={(e) =>
                          updatePresentLive(
                            updateLayerInDocument(doc, layer.id, {
                              text: e.target.value,
                            } as Partial<TextLayer>)
                          )
                        }
                        onBlur={() => setEditingTextId(null)}
                        onClick={(e) => e.stopPropagation()}
                        onPointerDown={(e) => e.stopPropagation()}
                        className="w-full h-full bg-transparent resize-none focus:outline-none"
                        style={{
                          fontFamily: `"${(layer as TextLayer).fontFamily}", "Noto Sans Sinhala", sans-serif`,
                          fontSize: `${(layer as TextLayer).fontSize}px`,
                          fontWeight: (layer as TextLayer).fontWeight,
                          color: (layer as TextLayer).color,
                          textAlign: (layer as TextLayer).textAlign,
                          lineHeight: (layer as TextLayer).lineHeight,
                          letterSpacing: `${(layer as TextLayer).letterSpacing}px`,
                        }}
                      />
                    ) : (
                      renderLayerContent(layer)
                    )}

                    {/* Corner Resize Handles */}
                    {isSelected && !layer.locked && !isEditingText && (
                      <>
                        {(['nw', 'ne', 'sw', 'se'] as const).map((corner) => {
                          const handleSize = Math.max(14, Math.round(14 / zoom));
                          const posStyle: React.CSSProperties = {
                            width: handleSize,
                            height: handleSize,
                            position: 'absolute',
                            top: corner.startsWith('n') ? -handleSize / 2 : undefined,
                            bottom: corner.startsWith('s') ? -handleSize / 2 : undefined,
                            left: corner.endsWith('w') ? -handleSize / 2 : undefined,
                            right: corner.endsWith('e') ? -handleSize / 2 : undefined,
                            cursor: `${corner}-resize`,
                          };
                          return (
                            <div
                              key={corner}
                              onPointerDown={(e) => startLayerResize(e, layer, corner)}
                              style={posStyle}
                              className="rounded-full bg-white border-2 border-violet-600 shadow"
                            />
                          );
                        })}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT PROPERTIES INSPECTOR */}
        <aside
          className={`${
            mobilePanel === 'right' ? 'flex fixed inset-y-14 right-0 z-40 shadow-2xl' : 'hidden xl:flex'
          } w-72 sm:w-80 shrink-0 flex-col bg-white dark:bg-[#111319] border-l border-slate-200 dark:border-slate-800 overflow-y-auto p-4 space-y-5`}
        >
          {!selectedLayer ? (
            <div className="space-y-4">
              <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Canvas Properties
              </h2>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-400 block">Width</span>
                  <span className="font-mono-tabular font-semibold">{doc.width} px</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <span className="text-slate-400 block">Height</span>
                  <span className="font-mono-tabular font-semibold">{doc.height} px</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCustomW(doc.width);
                  setCustomH(doc.height);
                  setResizeModalOpen(true);
                }}
                className="w-full py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-violet-400 text-xs font-semibold"
              >
                Change Canvas Preset
              </button>

              {replaceableImageLayers.length > 0 && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      Template Images ({replaceableImageLayers.length})
                    </p>
                  </div>
                  <div className="space-y-2">
                    {replaceableImageLayers.map((imgLayer) => (
                      <div
                        key={imgLayer.id}
                        className="flex items-center gap-2.5 p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedLayerId(imgLayer.id)}
                          className="w-10 h-10 rounded-lg overflow-hidden bg-slate-200 dark:bg-slate-800 shrink-0"
                        >
                          {imgLayer.src ? (
                            <img
                              src={imgLayer.src}
                              alt={imgLayer.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="w-full h-full flex items-center justify-center text-[10px] text-slate-400">
                              Frame
                            </span>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedLayerId(imgLayer.id)}
                          className="flex-1 min-w-0 text-left"
                        >
                          <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                            {imgLayer.name}
                          </p>
                          <p className="text-[10px] text-slate-500">Click to select</p>
                        </button>
                        <button
                          type="button"
                          onClick={() => openReplaceFilePicker(imgLayer.id)}
                          aria-label={`Replace ${imgLayer.name}`}
                          className="px-2.5 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-[11px] font-semibold shrink-0"
                        >
                          Replace
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <p className="text-xs font-semibold text-slate-500">Project Backup</p>
                <input
                  ref={jsonInputRef}
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={(e) => {
                    handleImportJson(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => jsonInputRef.current?.click()}
                  className="w-full py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-violet-400 text-xs font-medium"
                >
                  Import JSON Backup
                </button>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pt-2">
                Select any element on the canvas to edit position, size, rotation, opacity, typography, borders, shadows, or double-click any photo to replace it.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Layer Title & Quick Actions */}
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-violet-600 dark:text-violet-400 uppercase tracking-wide">
                    {selectedLayer.type}
                  </p>
                  <p className="font-display text-sm font-bold truncate">{selectedLayer.name}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      const { doc: next, duplicatedId } = duplicateLayerInDocument(doc, selectedLayer.id);
                      commitDoc(next);
                      if (duplicatedId) setSelectedLayerId(duplicatedId);
                    }}
                    aria-label="Duplicate selected layer"
                    className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      commitDoc(deleteLayerFromDocument(doc, selectedLayer.id));
                      setSelectedLayerId(null);
                    }}
                    aria-label="Delete selected layer"
                    className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950 text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Alignment to Canvas */}
              <div>
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-2">
                  Align To Canvas
                </p>
                <div className="grid grid-cols-6 gap-1">
                  {(
                    [
                      ['left', AlignHorizontalJustifyStart, 'Align Left'],
                      ['centerH', AlignHorizontalJustifyCenter, 'Center Horizontally'],
                      ['right', AlignHorizontalJustifyEnd, 'Align Right'],
                      ['top', AlignVerticalJustifyStart, 'Align Top'],
                      ['centerV', AlignVerticalJustifyCenter, 'Center Vertically'],
                      ['bottom', AlignVerticalJustifyEnd, 'Align Bottom'],
                    ] as Array<[CanvasAlignment, React.ComponentType<{ className?: string }>, string]>
                  ).map(([alignKey, Icon, label]) => (
                    <button
                      key={alignKey}
                      type="button"
                      onClick={() => commitDoc(alignLayerOnCanvas(doc, selectedLayer.id, alignKey))}
                      aria-label={label}
                      title={label}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-violet-500 flex items-center justify-center"
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Transform: X, Y, W, H, Rotation, Opacity */}
              <div className="space-y-3">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Position &amp; Transform
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      ['X', 'x'],
                      ['Y', 'y'],
                      ['W', 'width'],
                      ['H', 'height'],
                    ] as const
                  ).map(([lbl, field]) => (
                    <label key={field} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                      <span className="text-[11px] font-mono text-slate-400">{lbl}</span>
                      <input
                        type="number"
                        value={Math.round(selectedLayer[field])}
                        onChange={(e) =>
                          handlePatchSelected({ [field]: Number(e.target.value) || 0 })
                        }
                        className="w-full bg-transparent text-xs font-mono-tabular focus:outline-none"
                      />
                    </label>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                      <span>Rotation</span>
                      <span className="font-mono-tabular">{selectedLayer.rotation}°</span>
                    </div>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      value={selectedLayer.rotation}
                      onChange={(e) => handlePatchSelected({ rotation: Number(e.target.value) })}
                      className="w-full accent-violet-600"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                      <span>Opacity</span>
                      <span className="font-mono-tabular">{Math.round(selectedLayer.opacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(selectedLayer.opacity * 100)}
                      onChange={(e) =>
                        handlePatchSelected({ opacity: Number(e.target.value) / 100 })
                      }
                      className="w-full accent-violet-600"
                    />
                  </div>
                </div>
              </div>

              {/* TEXT PROPERTIES */}
              {selectedLayer.type === 'text' && (
                <div className="space-y-3.5 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Typography
                  </p>
                  <textarea
                    rows={3}
                    value={selectedLayer.text}
                    onChange={(e) =>
                      handlePatchSelected({ text: e.target.value } as Partial<TextLayer>)
                    }
                    aria-label="Edit text content"
                    className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-600"
                  />

                  <select
                    value={selectedLayer.fontFamily}
                    onChange={(e) =>
                      handlePatchSelected({ fontFamily: e.target.value } as Partial<TextLayer>)
                    }
                    aria-label="Font Family"
                    className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f.family} value={f.family}>
                        {f.name} {f.supportsSinhala ? '(සිංහල)' : ''}
                      </option>
                    ))}
                  </select>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="block">
                      <span className="text-[11px] text-slate-500">Size (px)</span>
                      <input
                        type="number"
                        min={10}
                        max={260}
                        value={selectedLayer.fontSize}
                        onChange={(e) =>
                          handlePatchSelected({
                            fontSize: Math.max(10, Number(e.target.value) || 24),
                          } as Partial<TextLayer>)
                        }
                        className="mt-1 w-full px-2.5 py-1.5 text-xs font-mono-tabular rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] text-slate-500">Weight</span>
                      <select
                        value={selectedLayer.fontWeight}
                        onChange={(e) =>
                          handlePatchSelected({
                            fontWeight: Number(e.target.value),
                          } as Partial<TextLayer>)
                        }
                        className="mt-1 w-full px-2 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                      >
                        <option value={400}>Regular (400)</option>
                        <option value={500}>Medium (500)</option>
                        <option value={600}>SemiBold (600)</option>
                        <option value={700}>Bold (700)</option>
                        <option value={800}>ExtraBold (800)</option>
                      </select>
                    </label>
                  </div>

                  {/* Color & Alignment */}
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex items-center gap-2 text-xs">
                      <input
                        type="color"
                        value={selectedLayer.color}
                        onChange={(e) =>
                          handlePatchSelected({ color: e.target.value } as Partial<TextLayer>)
                        }
                        className="w-7 h-7 rounded cursor-pointer border border-slate-300"
                      />
                      <span>Text Color</span>
                    </label>

                    <div className="flex items-center gap-1">
                      {(
                        [
                          ['left', AlignLeft],
                          ['center', AlignCenter],
                          ['right', AlignRight],
                        ] as const
                      ).map(([al, Icon]) => (
                        <button
                          key={al}
                          type="button"
                          onClick={() =>
                            handlePatchSelected({ textAlign: al } as Partial<TextLayer>)
                          }
                          aria-label={`Align text ${al}`}
                          className={`p-1.5 rounded-lg border ${
                            selectedLayer.textAlign === al
                              ? 'border-violet-600 bg-violet-50 dark:bg-violet-950 text-violet-600'
                              : 'border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Spacing & Line Height */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="text-[11px] text-slate-500">Letter Spacing ({selectedLayer.letterSpacing}px)</span>
                      <input
                        type="range"
                        min={-3}
                        max={12}
                        step={0.5}
                        value={selectedLayer.letterSpacing}
                        onChange={(e) =>
                          handlePatchSelected({
                            letterSpacing: Number(e.target.value),
                          } as Partial<TextLayer>)
                        }
                        className="w-full accent-violet-600"
                      />
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-500">Line Height ({selectedLayer.lineHeight})</span>
                      <input
                        type="range"
                        min={0.9}
                        max={2.2}
                        step={0.05}
                        value={selectedLayer.lineHeight}
                        onChange={(e) =>
                          handlePatchSelected({
                            lineHeight: Number(e.target.value),
                          } as Partial<TextLayer>)
                        }
                        className="w-full accent-violet-600"
                      />
                    </div>
                  </div>

                  {/* Text Background & Shadow */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <label className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={Boolean(selectedLayer.backgroundColor)}
                        onChange={(e) =>
                          handlePatchSelected({
                            backgroundColor: e.target.checked ? '#7C3AED' : undefined,
                          } as Partial<TextLayer>)
                        }
                        className="accent-violet-600"
                      />
                      <span>Text BG</span>
                    </label>
                    {selectedLayer.backgroundColor && (
                      <input
                        type="color"
                        value={selectedLayer.backgroundColor}
                        onChange={(e) =>
                          handlePatchSelected({
                            backgroundColor: e.target.value,
                          } as Partial<TextLayer>)
                        }
                        className="w-7 h-7 rounded cursor-pointer"
                      />
                    )}
                    <label className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={Boolean(selectedLayer.textShadow?.enabled)}
                        onChange={(e) =>
                          handlePatchSelected({
                            textShadow: {
                              enabled: e.target.checked,
                              color: 'rgba(0,0,0,0.45)',
                              blur: 10,
                              offsetX: 0,
                              offsetY: 4,
                            },
                          } as Partial<TextLayer>)
                        }
                        className="accent-violet-600"
                      />
                      <span>Shadow</span>
                    </label>
                  </div>
                </div>
              )}

              {/* SHAPE / ICON PROPERTIES */}
              {(selectedLayer.type === 'shape' || selectedLayer.type === 'icon') && (
                <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Appearance
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs">Fill / Color</span>
                    <input
                      type="color"
                      value={
                        selectedLayer.type === 'shape'
                          ? selectedLayer.fill === 'transparent'
                            ? '#7C3AED'
                            : selectedLayer.fill
                          : selectedLayer.color
                      }
                      onChange={(e) =>
                        selectedLayer.type === 'shape'
                          ? handlePatchSelected({ fill: e.target.value } as Partial<ShapeLayer>)
                          : handlePatchSelected({ color: e.target.value } as Partial<IconLayer>)
                      }
                      className="w-8 h-8 rounded cursor-pointer"
                    />
                  </div>
                  {selectedLayer.type === 'shape' && (
                    <>
                      <div className="grid grid-cols-2 gap-2">
                        <label className="block text-[11px] text-slate-500">
                          Border Width
                          <input
                            type="number"
                            min={0}
                            max={24}
                            value={selectedLayer.strokeWidth}
                            onChange={(e) =>
                              handlePatchSelected({
                                strokeWidth: Math.max(0, Number(e.target.value) || 0),
                                strokeColor: selectedLayer.strokeColor || '#0F172A',
                              } as Partial<ShapeLayer>)
                            }
                            className="mt-1 w-full px-2 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                          />
                        </label>
                        <label className="block text-[11px] text-slate-500">
                          Corner Radius
                          <input
                            type="number"
                            min={0}
                            max={200}
                            value={selectedLayer.borderRadius}
                            onChange={(e) =>
                              handlePatchSelected({
                                borderRadius: Math.max(0, Number(e.target.value) || 0),
                              } as Partial<ShapeLayer>)
                            }
                            className="mt-1 w-full px-2 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                          />
                        </label>
                      </div>
                      <label className="flex items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={Boolean(selectedLayer.shadowEnabled)}
                          onChange={(e) =>
                            handlePatchSelected({
                              shadowEnabled: e.target.checked,
                            } as Partial<ShapeLayer>)
                          }
                          className="accent-violet-600"
                        />
                        <span>Drop Shadow</span>
                      </label>
                    </>
                  )}
                </div>
              )}

              {/* IMAGE PROPERTIES */}
              {selectedLayer.type === 'image' && (
                <div className="space-y-3.5 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Replace Template Photo
                  </p>

                  {/* Current Photo Preview + Direct Upload Replace */}
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={selectedLayer.src}
                        alt={selectedLayer.name}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                          {selectedLayer.name}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          Double-click photo on canvas or upload below
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openReplaceFilePicker(selectedLayer.id)}
                      className="w-full py-2 px-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      Replace Image (Upload)
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setLeftTab('uploads');
                        setMobilePanel('left');
                      }}
                      className="w-full py-1.5 px-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-violet-400 text-[11px] font-semibold"
                    >
                      Choose From My Uploads ({uploads.length})
                    </button>
                  </div>

                  {/* Quick Studio Photo Swap */}
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
                      Quick Swap Studio Photos
                    </p>
                    <div className="grid grid-cols-6 gap-1.5">
                      {studioPhotoGallery.map((photo) => (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() =>
                            handleReplaceLayerWithSrc(selectedLayer.id, photo.src, selectedLayer.name)
                          }
                          title={`Swap with ${photo.label}`}
                          aria-label={`Swap photo with ${photo.label}`}
                          className={`aspect-square rounded-md overflow-hidden border transition-all ${
                            selectedLayer.src === photo.src
                              ? 'border-violet-600 ring-2 ring-violet-500/40'
                              : 'border-slate-200 dark:border-slate-700 hover:border-violet-400'
                          }`}
                        >
                          <img
                            src={photo.src}
                            alt={photo.label}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 pt-1">
                    Crop, Fit &amp; Adjustments
                  </p>

                  {/* Fit Mode */}
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        ['cover', 'Fill Slot (Cover)'],
                        ['contain', 'Show Full (Fit)'],
                      ] as const
                    ).map(([fitMode, label]) => (
                      <button
                        key={fitMode}
                        type="button"
                        onClick={() =>
                          handlePatchSelected({ objectFit: fitMode } as Partial<ImageLayer>)
                        }
                        className={`py-1.5 px-2 text-[11px] font-medium rounded-lg border transition-colors ${
                          selectedLayer.objectFit === fitMode
                            ? 'border-violet-600 bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300'
                            : 'border-slate-200 dark:border-slate-700 hover:border-violet-400'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handlePatchSelected({ flipH: !selectedLayer.flipH } as Partial<ImageLayer>)
                      }
                      className="py-1.5 px-2.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-1.5 hover:border-violet-400"
                    >
                      <FlipHorizontal className="w-3.5 h-3.5" />
                      Flip H
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handlePatchSelected({ flipV: !selectedLayer.flipV } as Partial<ImageLayer>)
                      }
                      className="py-1.5 px-2.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-1.5 hover:border-violet-400"
                    >
                      <FlipVertical className="w-3.5 h-3.5" />
                      Flip V
                    </button>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>Crop Zoom</span>
                      <span className="font-mono-tabular">{selectedLayer.cropZoom.toFixed(2)}×</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={2.4}
                      step={0.05}
                      value={selectedLayer.cropZoom}
                      onChange={(e) =>
                        handlePatchSelected({ cropZoom: Number(e.target.value) } as Partial<ImageLayer>)
                      }
                      className="w-full accent-violet-600"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>Focus X</span>
                        <span className="font-mono-tabular">{Math.round(selectedLayer.cropX)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={selectedLayer.cropX}
                        onChange={(e) =>
                          handlePatchSelected({ cropX: Number(e.target.value) } as Partial<ImageLayer>)
                        }
                        className="w-full accent-violet-600"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] text-slate-500">
                        <span>Focus Y</span>
                        <span className="font-mono-tabular">{Math.round(selectedLayer.cropY)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={selectedLayer.cropY}
                        onChange={(e) =>
                          handlePatchSelected({ cropY: Number(e.target.value) } as Partial<ImageLayer>)
                        }
                        className="w-full accent-violet-600"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>Corner Radius</span>
                      <span className="font-mono-tabular">{selectedLayer.borderRadius || 0}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={200}
                      value={selectedLayer.borderRadius || 0}
                      onChange={(e) =>
                        handlePatchSelected({ borderRadius: Number(e.target.value) } as Partial<ImageLayer>)
                      }
                      className="w-full accent-violet-600"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>Brightness</span>
                      <span className="font-mono-tabular">{selectedLayer.brightness}%</span>
                    </div>
                    <input
                      type="range"
                      min={50}
                      max={150}
                      value={selectedLayer.brightness}
                      onChange={(e) =>
                        handlePatchSelected({ brightness: Number(e.target.value) } as Partial<ImageLayer>)
                      }
                      className="w-full accent-violet-600"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>Contrast</span>
                      <span className="font-mono-tabular">{selectedLayer.contrast}%</span>
                    </div>
                    <input
                      type="range"
                      min={50}
                      max={150}
                      value={selectedLayer.contrast}
                      onChange={(e) =>
                        handlePatchSelected({ contrast: Number(e.target.value) } as Partial<ImageLayer>)
                      }
                      className="w-full accent-violet-600"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>Saturation</span>
                      <span className="font-mono-tabular">{selectedLayer.saturation}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={180}
                      value={selectedLayer.saturation}
                      onChange={(e) =>
                        handlePatchSelected({ saturation: Number(e.target.value) } as Partial<ImageLayer>)
                      }
                      className="w-full accent-violet-600"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handlePatchSelected({
                        cropX: 50,
                        cropY: 50,
                        cropZoom: 1,
                        flipH: false,
                        flipV: false,
                        brightness: 100,
                        contrast: 100,
                        saturation: 100,
                        grayscale: 0,
                      } as Partial<ImageLayer>)
                    }
                    className="w-full py-1.5 px-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-violet-400 text-[11px] font-medium flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset Photo Adjustments
                  </button>
                </div>
              )}

              {/* FRAME LAYER PROPERTIES */}
              {selectedLayer.type === 'frame' && (
                <div className="space-y-3.5 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Photo Frame Controls
                  </p>

                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shrink-0 flex items-center justify-center">
                        {selectedLayer.src ? (
                          <img
                            src={selectedLayer.src}
                            alt={selectedLayer.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ImageIcon className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                          {selectedLayer.name}
                        </p>
                        <p className="text-[10px] text-slate-500 capitalize">
                          {selectedLayer.frameShape} photo frame
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openReplaceFilePicker(selectedLayer.id)}
                      className="w-full py-2 px-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                      {selectedLayer.src ? 'Replace Frame Photo (Upload)' : 'Upload Photo Into Frame'}
                    </button>

                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setLeftTab('uploads');
                          setMobilePanel('left');
                        }}
                        className="py-1.5 px-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-violet-400 text-[11px] font-semibold"
                      >
                        From Uploads ({uploads.length})
                      </button>
                      {selectedLayer.src ? (
                        <button
                          type="button"
                          onClick={() =>
                            handlePatchSelected({ src: undefined } as Partial<FrameLayer>)
                          }
                          className="py-1.5 px-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-red-400 text-[11px] font-medium text-red-600 dark:text-red-400"
                        >
                          Remove Photo
                        </button>
                      ) : (
                        <span className="py-1.5 px-2 text-[10px] text-slate-400 flex items-center justify-center">
                          Empty slot
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Quick Studio Photo Swap */}
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
                      Quick Swap Studio Photos
                    </p>
                    <div className="grid grid-cols-6 gap-1.5">
                      {studioPhotoGallery.map((photo) => (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() =>
                            handleReplaceLayerWithSrc(selectedLayer.id, photo.src, selectedLayer.name)
                          }
                          title={`Swap with ${photo.label}`}
                          aria-label={`Swap frame photo with ${photo.label}`}
                          className={`aspect-square rounded-md overflow-hidden border transition-all ${
                            selectedLayer.src === photo.src
                              ? 'border-violet-600 ring-2 ring-violet-500/40'
                              : 'border-slate-200 dark:border-slate-700 hover:border-violet-400'
                          }`}
                        >
                          <img
                            src={photo.src}
                            alt={photo.label}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Frame Shape */}
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
                      Frame Shape
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(['circle', 'arch', 'rounded', 'polaroid'] as FrameLayer['frameShape'][]).map(
                        (shape) => (
                          <button
                            key={shape}
                            type="button"
                            onClick={() =>
                              handlePatchSelected({ frameShape: shape } as Partial<FrameLayer>)
                            }
                            className={`py-1.5 px-2 text-xs font-medium rounded-lg border capitalize ${
                              selectedLayer.frameShape === shape
                                ? 'border-violet-600 bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300'
                                : 'border-slate-200 dark:border-slate-700 hover:border-violet-400'
                            }`}
                          >
                            {shape}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  {/* Frame Border */}
                  <div className="grid grid-cols-2 gap-2 items-end">
                    <label className="block text-[11px] text-slate-500">
                      Border Width
                      <input
                        type="number"
                        min={0}
                        max={24}
                        value={selectedLayer.borderWidth}
                        onChange={(e) =>
                          handlePatchSelected({
                            borderWidth: Math.max(0, Number(e.target.value) || 0),
                          } as Partial<FrameLayer>)
                        }
                        className="mt-1 w-full px-2 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                      />
                    </label>
                    <label className="flex items-center gap-2 text-xs pb-1">
                      <input
                        type="color"
                        value={selectedLayer.borderColor || '#FFFFFF'}
                        onChange={(e) =>
                          handlePatchSelected({ borderColor: e.target.value } as Partial<FrameLayer>)
                        }
                        className="w-7 h-7 rounded cursor-pointer border border-slate-300"
                      />
                      <span>Border</span>
                    </label>
                  </div>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>

      {/* MOBILE BOTTOM BAR */}
      <div className="lg:hidden h-12 shrink-0 bg-white dark:bg-[#111319] border-t border-slate-200 dark:border-slate-800 px-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setMobilePanel((p) => (p === 'left' ? 'none' : 'left'))}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
            mobilePanel === 'left' ? 'bg-violet-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
          }`}
        >
          <Shapes className="w-3.5 h-3.5" />
          Tools
        </button>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setHistory((prev) => undoHistory(prev))}
            disabled={history.past.length === 0}
            aria-label="Undo"
            className="p-1.5 rounded-lg disabled:opacity-35"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setHistory((prev) => redoHistory(prev))}
            disabled={history.future.length === 0}
            aria-label="Redo"
            className="p-1.5 rounded-lg disabled:opacity-35"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => setMobilePanel((p) => (p === 'right' ? 'none' : 'right'))}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
            mobilePanel === 'right' ? 'bg-violet-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          Properties
        </button>
      </div>

      {/* EXPORT MODAL */}
      {exportModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="export-modal-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2 id="export-modal-title" className="font-display text-base font-bold">
                Export Design
              </h2>
              <button
                type="button"
                onClick={() => setExportModalOpen(false)}
                aria-label="Close export modal"
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="text-xs text-slate-500 font-mono-tabular">
                Resolution: {doc.width} × {doc.height} px · {doc.presetName}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ['png', 'PNG', 'Crisp lossless'],
                    ['jpeg', 'JPG', 'Smaller photo'],
                    ['json', 'JSON', 'Project backup'],
                  ] as const
                ).map(([fmt, title, sub]) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setExportFormat(fmt)}
                    className={`p-3 rounded-xl border text-left transition-colors ${
                      exportFormat === fmt
                        ? 'border-violet-600 bg-violet-50 dark:bg-violet-950/40'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <p className="font-display text-sm font-bold">{title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{sub}</p>
                  </button>
                ))}
              </div>

              {exportFormat === 'png' && (
                <label className="flex items-center gap-2.5 text-xs">
                  <input
                    type="checkbox"
                    checked={exportTransparent}
                    onChange={(e) => setExportTransparent(e.target.checked)}
                    className="accent-violet-600"
                  />
                  <span>Transparent background (omit canvas fill)</span>
                </label>
              )}

              <button
                type="button"
                disabled={exporting}
                onClick={handleExport}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 disabled:opacity-60 rounded-xl"
              >
                {exporting ? 'Rendering high-res export...' : `Download ${exportFormat.toUpperCase()}`}
              </button>

              {/* Ready-to-Copy Description & Hashtags Box */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5" data-testid="export-post-copy">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <Hash className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
                    Post Description &amp; Hashtags
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setExportModalOpen(false);
                      setLeftTab('copy');
                      setMobilePanel('left');
                    }}
                    className="text-[11px] font-semibold text-violet-600 dark:text-violet-400 hover:underline"
                  >
                    Edit Copy
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-2 max-h-36 overflow-y-auto">
                  {doc.postDescription ? (
                    <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                      {doc.postDescription}
                    </p>
                  ) : (
                    <p className="text-slate-400 italic">No description added yet.</p>
                  )}
                  {doc.hashtags && doc.hashtags.length > 0 && (
                    <p className="text-violet-600 dark:text-violet-400 font-medium break-words">
                      {doc.hashtags.join(' ')}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleShareCopy}
                  className="w-full py-2 px-3 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:border-violet-400 inline-flex items-center justify-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy Description &amp; Hashtags
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RESIZE MODAL */}
      {resizeModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="resize-modal-title"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#111319] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2 id="resize-modal-title" className="font-display text-base font-bold">
                Resize Canvas Preset
              </h2>
              <button
                type="button"
                onClick={() => setResizeModalOpen(false)}
                aria-label="Close resize modal"
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-2">
                {CANVAS_PRESETS.filter((p) => p.id !== 'custom').map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      const resized = resizeCanvasDocument(
                        doc,
                        preset.width,
                        preset.height,
                        preset.name,
                        preset.platform
                      );
                      commitDoc(resized);
                      fitCanvasToViewport(resized.width, resized.height);
                      setResizeModalOpen(false);
                      flashStatus(`Resized to ${preset.name}`);
                    }}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-violet-500 text-left"
                  >
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">{preset.name}</p>
                    <p className="text-[11px] font-mono-tabular text-slate-500 mt-0.5">
                      {preset.width} × {preset.height} · {preset.aspectLabel}
                    </p>
                  </button>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                <p className="text-xs font-semibold mb-2">Custom Dimensions (px)</p>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={200}
                    max={4096}
                    value={customW}
                    onChange={(e) => setCustomW(Number(e.target.value) || 1080)}
                    aria-label="Custom width"
                    className="w-full px-3 py-2 text-xs font-mono-tabular rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                  />
                  <span className="text-xs text-slate-400">×</span>
                  <input
                    type="number"
                    min={200}
                    max={4096}
                    value={customH}
                    onChange={(e) => setCustomH(Number(e.target.value) || 1080)}
                    aria-label="Custom height"
                    className="w-full px-3 py-2 text-xs font-mono-tabular rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const resized = resizeCanvasDocument(doc, customW, customH, 'Custom Size', 'Custom');
                      commitDoc(resized);
                      fitCanvasToViewport(resized.width, resized.height);
                      setResizeModalOpen(false);
                      flashStatus(`Resized to ${resized.width}×${resized.height}`);
                    }}
                    className="px-4 py-2 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg whitespace-nowrap"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
