import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractOverlayTextFromCopy,
  getOverlayCanvasSize,
  resolveCanvasSafeImageUrl,
  resolveOverlayTextPosition,
} from './marketingImageOverlay';

test('extractOverlayTextFromCopy removes URLs, hashtags, and markdown noise cleanly', () => {
  const raw = `🚀 ¡Abre tu tienda online hoy!
Recibe pedidos por WhatsApp y organiza tu catálogo.
https://pati-plaza-rd.onrender.com/store/demo
#PaTiPlaza #ComercioLocal`;
  const result = extractOverlayTextFromCopy(raw, 140);
  assert.ok(!result.includes('https://'), 'URLs should be removed');
  assert.ok(!result.includes('#PaTiPlaza'), 'Hashtags should be removed');
  assert.ok(result.includes('¡Abre tu tienda online hoy!'));
});

test('extractOverlayTextFromCopy truncates long copy cleanly on word boundary', () => {
  const longText =
    'Este es un texto promocional bastante largo diseñado para comprobar que la tarjeta de imagen recorte con puntos suspensivos sin cortar palabras a la mitad ni saturar el diseño visual.';
  const result = extractOverlayTextFromCopy(longText, 90);
  assert.ok(result.endsWith('...'));
  assert.ok(result.length <= 93);
});

test('resolveCanvasSafeImageUrl keeps local/data URLs and proxies external domains', () => {
  assert.equal(resolveCanvasSafeImageUrl('/assets/images/demo.jpg', 'https://pati.app'), '/assets/images/demo.jpg');
  assert.equal(resolveCanvasSafeImageUrl('data:image/png;base64,abc', 'https://pati.app'), 'data:image/png;base64,abc');
  assert.equal(
    resolveCanvasSafeImageUrl('https://pati.app/photo.jpg', 'https://pati.app'),
    'https://pati.app/photo.jpg'
  );
  assert.equal(
    resolveCanvasSafeImageUrl('https://cdn.example.com/item.jpg', 'https://pati.app'),
    '/api/proxy-image?url=https%3A%2F%2Fcdn.example.com%2Fitem.jpg'
  );
});

test('getOverlayCanvasSize returns expected dimensions for 1:1, 16:9, and 9:16', () => {
  assert.deepEqual(getOverlayCanvasSize('1:1'), { w: 1080, h: 1080 });
  assert.deepEqual(getOverlayCanvasSize('16:9'), { w: 1600, h: 900 });
  assert.deepEqual(getOverlayCanvasSize('9:16'), { w: 1080, h: 1920 });
});

test('resolveOverlayTextPosition defaults to left and preserves right', () => {
  assert.equal(resolveOverlayTextPosition(undefined), 'left');
  assert.equal(resolveOverlayTextPosition('left'), 'left');
  assert.equal(resolveOverlayTextPosition('right'), 'right');
});
