import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addLayerToDocument,
  alignLayerOnCanvas,
  createBlankDocument,
  createDefaultImageLayer,
  createDefaultShapeLayer,
  createDefaultTextLayer,
  createHistoryStack,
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
  validateUploadFile,
} from './editorEngine';
import { FrameLayer } from '../types/design';

test('undo and redo restore exact immutable document snapshots', () => {
  const initial = createBlankDocument({ name: 'Launch Post', width: 1080, height: 1080 });
  let stack = createHistoryStack(initial);
  assert.equal(stack.present.layers.length, 2);

  const shape = createDefaultShapeLayer(stack.present, 'star', '#7C3AED');
  stack = pushHistory(stack, addLayerToDocument(stack.present, shape));
  assert.equal(stack.present.layers.length, 3);

  stack = undoHistory(stack);
  assert.equal(stack.present.layers.length, 2);
  assert.equal(stack.future.length, 1);

  stack = redoHistory(stack);
  assert.equal(stack.present.layers.length, 3);
  assert.equal(stack.future.length, 0);
});

test('layer reordering handles forward, backward, front, and back accurately', () => {
  let doc = createBlankDocument();
  const s1 = createDefaultShapeLayer(doc, 'circle');
  doc = addLayerToDocument(doc, s1);
  const firstId = doc.layers[0].id;
  const lastId = doc.layers[doc.layers.length - 1].id;

  doc = reorderLayerInDocument(doc, firstId, 'front');
  assert.equal(doc.layers[doc.layers.length - 1].id, firstId);

  doc = reorderLayerInDocument(doc, firstId, 'back');
  assert.equal(doc.layers[0].id, firstId);

  doc = reorderLayerInDocument(doc, lastId, 'backward');
  assert.equal(doc.layers[1].id, lastId);
});

test('duplicate and delete layer update document cleanly', () => {
  let doc = createBlankDocument();
  const targetId = doc.layers[0].id;
  const { doc: withCopy, duplicatedId } = duplicateLayerInDocument(doc, targetId);
  assert.ok(duplicatedId);
  assert.equal(withCopy.layers.length, 3);

  const afterDelete = deleteLayerFromDocument(withCopy, duplicatedId);
  assert.equal(afterDelete.layers.length, 2);
});

test('resizeCanvasDocument scales dimensions and layer coordinates proportionally', () => {
  const doc = createBlankDocument({ width: 1000, height: 1000 });
  const resized = resizeCanvasDocument(doc, 1280, 720, 'YouTube Thumbnail', 'YouTube');
  assert.equal(resized.width, 1280);
  assert.equal(resized.height, 720);
  assert.equal(resized.presetName, 'YouTube Thumbnail');
  assert.equal(resized.layers[0].x, Math.round(doc.layers[0].x * 1.28));
  assert.equal(resized.layers[0].y, Math.round(doc.layers[0].y * 0.72));
});

test('alignLayerOnCanvas centers horizontal and vertical coordinates', () => {
  let doc = createBlankDocument({ width: 1080, height: 1080 });
  const textLayer = createDefaultTextLayer(doc, 'sinhala');
  doc = addLayerToDocument(doc, textLayer);
  doc = alignLayerOnCanvas(doc, textLayer.id, 'centerH');
  const updated = doc.layers.find((l) => l.id === textLayer.id)!;
  assert.equal(updated.x, Math.round((1080 - updated.width) / 2));
});

test('validateUploadFile accepts JPG/PNG/WEBP under 5MB and rejects invalid types or huge sizes', () => {
  assert.equal(validateUploadFile({ type: 'image/png', size: 512000 }).valid, true);
  assert.equal(validateUploadFile({ type: 'image/jpeg', size: 1024 }).valid, true);
  assert.equal(validateUploadFile({ type: 'image/webp', size: 2048 }).valid, true);
  assert.equal(validateUploadFile({ type: 'application/pdf', size: 1000 }).valid, false);
  assert.equal(validateUploadFile({ type: 'image/png', size: 8 * 1024 * 1024 }).valid, false);
});

test('JSON project backup serialization and parsing round-trips cleanly', () => {
  const doc = createBlankDocument({ name: 'Sinhala Avurudu Post' });
  const json = serializeDocumentToJson(doc);
  const parsed = parseDocumentFromJson(json);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.document.name, 'Sinhala Avurudu Post');
    assert.equal(parsed.document.layers.length, doc.layers.length);
  }
  const invalid = parseDocumentFromJson('{"not": "valid"}');
  assert.equal(invalid.ok, false);
});

test('replaceLayerImage replaces image and frame sources in place while preserving layout and undo', () => {
  let doc = createBlankDocument({ width: 1080, height: 1080 });
  const imgLayer = createDefaultImageLayer(doc, '/old-photo.jpg', 'Template Hero Photo');
  imgLayer.x = 540;
  imgLayer.y = 0;
  imgLayer.width = 540;
  imgLayer.height = 1080;
  imgLayer.cropX = 20;
  imgLayer.cropZoom = 1.6;

  const frameLayer: FrameLayer = {
    id: 'frame-avatar',
    name: 'Portrait Frame',
    type: 'frame',
    frameShape: 'circle',
    x: 80,
    y: 80,
    width: 300,
    height: 300,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    src: '/old-frame.jpg',
    placeholderColor: '#E2E8F0',
    borderColor: '#FFFFFF',
    borderWidth: 6,
  };

  doc = addLayerToDocument(addLayerToDocument(doc, imgLayer), frameLayer);
  const slots = getReplaceableImageLayers(doc);
  assert.equal(slots.length, 2);

  let stack = createHistoryStack(doc);
  const nextDoc = replaceLayerImage(stack.present, imgLayer.id, 'data:image/png;base64,NEWPHOTO');
  stack = pushHistory(stack, nextDoc);

  assert.equal(stack.present.layers.length, doc.layers.length);
  const updatedImg = stack.present.layers.find((l) => l.id === imgLayer.id);
  assert.ok(updatedImg && updatedImg.type === 'image');
  assert.equal(updatedImg.src, 'data:image/png;base64,NEWPHOTO');
  assert.equal(updatedImg.x, 540);
  assert.equal(updatedImg.width, 540);
  assert.equal(updatedImg.cropX, 50);
  assert.equal(updatedImg.cropZoom, 1);

  const afterFrameReplace = replaceLayerImage(stack.present, frameLayer.id, 'data:image/png;base64,NEWFRAME');
  const updatedFrame = afterFrameReplace.layers.find((l) => l.id === frameLayer.id);
  assert.ok(updatedFrame && updatedFrame.type === 'frame');
  assert.equal(updatedFrame.src, 'data:image/png;base64,NEWFRAME');
  assert.equal(updatedFrame.frameShape, 'circle');

  const undone = undoHistory(stack);
  const restoredImg = undone.present.layers.find((l) => l.id === imgLayer.id);
  assert.ok(restoredImg && restoredImg.type === 'image');
  assert.equal(restoredImg.src, '/old-photo.jpg');
});
