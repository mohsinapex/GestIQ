const DEFAULT_MAPPINGS = [
  { gesture: 'Index finger raised', action: 'Move virtual cursor', enabled: true },
  { gesture: 'Thumb + index pinch', action: 'Left click', enabled: true },
  { gesture: 'Two fingers raised', action: 'Scroll', enabled: true },
  { gesture: 'Closed fist', action: 'Drag and drop', enabled: true },
  { gesture: 'Open palm', action: 'Pause controls', enabled: true },
  { gesture: 'Thumbs up', action: 'Confirm action', enabled: true },
  { gesture: 'OK sign', action: 'Select', enabled: true },
  { gesture: 'Hand wave', action: 'Switch modes', enabled: true },
];

const pages = {
  dashboard: 'Dashboard',
  hand: 'Hand Tracking',
  mouse: 'Virtual Mouse',
  face: 'Face Tracking',
};

let gestureControlEnabled = false;
let landmarksEnabled = true;
let faceEnabled = true;
let controlMode = 'mouse';
let laserEnabled = false;
let mouseSensitivity = 1;
let mouseSmoothing = 0.55;
let cooldown = 700;
let lastGestureAt = 0;
let cursor = { x: innerWidth / 2, y: innerHeight / 2 };
let isPinching = false;
let isDragging = false;
let lastScrollY = null;
let lastGestureId = '';
let brushColor = document.getElementById('brush-color')?.value || '#4fdcff';
let brushSize = Number(document.getElementById('brush-size')?.value || 6);
let eraser = false;
let undoStack = [];
let redoStack = [];
let shapeTool = 'auto';
let shapeStart = null;
let shapePreview = null;
let strokePoints = [];
let dragTarget = null;
let hoveredTarget = null;
let lastModeSwitch = 0;

const cursorEl = document.getElementById('virtual-cursor');
const gestureHistory = document.getElementById('gesture-history');
const historyItems = [];

function updateToggle(button, enabled, enabledLabel, disabledLabel) {
  if (!button) return;
  button.setAttribute('aria-checked', String(enabled));
  button.classList.toggle('active', enabled);
  const label = button.closest('.toggle-row')?.querySelector('.toggle-label');
  if (label) label.textContent = enabled ? enabledLabel : disabledLabel;
}

function syncControlToggles() {
  updateToggle(
    document.getElementById('gesture-toggle'),
    gestureControlEnabled,
    'Disable Gesture Controls',
    'Enable Gesture Controls'
  );
  updateToggle(
    document.getElementById('drawing-toggle'),
    controlMode === 'draw',
    'Disable Air Drawing',
    'Enable Air Drawing'
  );
}

function setGestureControl(enabled) {
  gestureControlEnabled = enabled;
  window.gestIQControls?.setGestureControl(enabled);
  syncControlToggles();
}

function setControlMode(mode) {
  if (controlMode === 'draw' && mode !== 'draw') finishAirStroke();
  controlMode = mode;
  window.gestIQControls?.setControlMode(mode);
  document.getElementById('drawing-canvas')?.classList.toggle('drawing-active', mode === 'draw');
  syncControlToggles();
}

window.addEventListener('gestiq:gesture-control', event => {
  gestureControlEnabled = event.detail;
  syncControlToggles();
});

window.addEventListener('gestiq:control-mode', event => {
  const mode = event.detail;
  if (controlMode === 'draw' && mode !== 'draw') finishAirStroke();
  controlMode = mode;
  document.getElementById('drawing-canvas')?.classList.toggle('drawing-active', mode === 'draw');
  syncControlToggles();
});

function openView(name) {
  document.querySelectorAll('.page-view').forEach(view => view.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
  document.getElementById(`view-${name}`)?.classList.add('active');
  document.querySelector(`.nav-item[data-view="${name}"]`)?.classList.add('active');
  document.querySelector('.brand')?.classList.toggle('active', name === 'dashboard');
  document.getElementById('page-title').textContent = pages[name] || name;
  document.body.dataset.view = name;
  if (name === 'drawing') resizeDrawingCanvas();
}

document.querySelectorAll('[data-view]').forEach(button => {
  button.addEventListener('click', () => {
    if (button.dataset.view !== 'dashboard') setControlMode('mouse');
    openView(button.dataset.view);
  });
});

document.getElementById('gesture-toggle')?.addEventListener('click', event => {
  setGestureControl(!gestureControlEnabled);
});

document.getElementById('overlay-toggle')?.addEventListener('click', event => {
  landmarksEnabled = !landmarksEnabled;
  window.gestIQControls?.setLandmarks(landmarksEnabled);
  event.currentTarget.textContent = landmarksEnabled ? 'Hide landmarks' : 'Show landmarks';
});

document.getElementById('drawing-toggle')?.addEventListener('click', () => {
  setControlMode(controlMode === 'draw' ? 'mouse' : 'draw');
});

document.getElementById('mode-toggle')?.addEventListener('click', event => {
  setControlMode(controlMode === 'mouse' ? 'draw' : 'mouse');
  event.currentTarget.textContent = controlMode === 'mouse' ? 'Mouse mode' : 'Drawing mode';
  openView(controlMode === 'draw' ? 'drawing' : 'dashboard');
});

document.getElementById('mouse-enable')?.addEventListener('click', () => {
  setGestureControl(true);
  setControlMode('mouse');
  openView('dashboard');
});

document.getElementById('mouse-sensitivity')?.addEventListener('input', event => {
  mouseSensitivity = Number(event.target.value) / 10;
});
document.getElementById('mouse-smoothing')?.addEventListener('input', event => {
  mouseSmoothing = Number(event.target.value) / 20;
});
document.getElementById('gesture-cooldown')?.addEventListener('input', event => {
  cooldown = Number(event.target.value);
});
document.getElementById('mirror-preview')?.addEventListener('change', event => {
  document.getElementById('view')?.style.setProperty('transform', event.target.checked ? 'scaleX(1)' : 'none');
});
document.getElementById('reduce-motion')?.addEventListener('change', event => {
  document.documentElement.classList.toggle('reduce-motion', event.target.checked);
});

document.getElementById('face-toggle')?.addEventListener('click', event => {
  faceEnabled = !faceEnabled;
  window.gestIQControls?.setFaceTracking(faceEnabled);
  event.currentTarget.textContent = faceEnabled ? 'Disable face tracking' : 'Enable face tracking';
});

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function recordGesture(label) {
  if (!label || label === lastGestureId) return;
  lastGestureId = label;
  historyItems.unshift({ label, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
  historyItems.splice(8);
  if (!gestureHistory) return;
  gestureHistory.innerHTML = historyItems.map(item =>
    `<div class="history-item"><span>${item.label}</span><time>${item.time}</time></div>`
  ).join('');
}

function setCursorPosition(x, y) {
  cursor.x += (x - cursor.x) * mouseSmoothing;
  cursor.y += (y - cursor.y) * mouseSmoothing;
  cursorEl?.style.setProperty('left', `${cursor.x}px`);
  cursorEl?.style.setProperty('top', `${cursor.y}px`);
  cursorEl?.classList.add('active');

  const target = document.elementFromPoint(cursor.x, cursor.y);
  if (target && target !== hoveredTarget) {
    hoveredTarget?.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }));
    target.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
    hoveredTarget = target;
  }
}

function dispatchVirtualClick() {
  const target = document.elementFromPoint(cursor.x, cursor.y);
  if (!target) return;
  target.dispatchEvent(new MouseEvent('click', { bubbles: true, view: window }));
  target.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, view: window }));
  target.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, view: window }));
}

function processVirtualMouse() {
  if (!gestureControlEnabled || controlMode !== 'mouse') return;
  const hand = window.gestIQHands?.find(h => h.fingerStates?.index);
  if (!hand) {
    cursorEl?.classList.remove('active');
    isPinching = false;
    isDragging = false;
    return;
  }

  const index = hand.landmarks[8];
  const thumb = hand.landmarks[4];
  const targetX = (1 - index.x) * innerWidth;
  const targetY = index.y * innerHeight;
  setCursorPosition(
    cursor.x + (targetX - cursor.x) * mouseSensitivity,
    cursor.y + (targetY - cursor.y) * mouseSensitivity
  );

  const pinch = dist(index, thumb) < 0.055;
  if (pinch && !isPinching) {
    const now = performance.now();
    if (now - lastGestureAt > cooldown) {
      cursorEl?.classList.add('clicking');
      dispatchVirtualClick();
      recordGesture('Pinch · left click');
      lastGestureAt = now;
    }
  } else if (!pinch) {
    cursorEl?.classList.remove('clicking');
  }
  isPinching = pinch;

  const states = hand.fingerStates || {};
  const allClosed = !states.thumb && !states.index && !states.middle && !states.ring && !states.pinky;
  const allOpen = states.thumb && states.index && states.middle && states.ring && states.pinky;

  if (allClosed) {
    if (!dragTarget) dragTarget = document.elementFromPoint(cursor.x, cursor.y);
    isDragging = true;
  } else if (isDragging) {
    dragTarget?.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: cursor.x, clientY: cursor.y }));
    dragTarget = null;
    isDragging = false;
  }

  if (allOpen) {
    const now = performance.now();
    if (now - lastGestureAt > cooldown) {
      gestureControlEnabled = false;
      window.gestIQControls?.setGestureControl(false);
      recordGesture('Open palm · controls paused');
      lastGestureAt = now;
      setTimeout(() => {
        gestureControlEnabled = true;
        window.gestIQControls?.setGestureControl(true);
      }, 900);
    }
  }

  if (hand.signal?.id === 'wave') {
    const now = performance.now();
    if (now - lastModeSwitch > cooldown * 2) {
      const names = Object.keys(pages);
      const current = names.findIndex(name => document.getElementById(`view-${name}`)?.classList.contains('active'));
      const next = names[(current + 1) % names.length];
      openView(next);
      recordGesture('Wave · switched page');
      lastModeSwitch = now;
    }
  }

  if (states.thumb && !states.index && !states.middle && !states.ring && !states.pinky) {
    const now = performance.now();
    if (now - lastGestureAt > cooldown) {
      dispatchVirtualClick();
      recordGesture('Thumbs up · confirm');
      lastGestureAt = now;
    }
  }

  if (states.index && states.middle && !states.ring && !states.pinky) {
    const scroll = targetY - (lastScrollY ?? targetY);
    if (Math.abs(scroll) > 3) {
      window.scrollBy({ top: scroll * 5, behavior: 'smooth' });
      lastScrollY = targetY;
    }
  } else {
    lastScrollY = null;
  }

  if (states.thumb && states.index && states.middle && states.ring && states.pinky) {
    recordGesture('Open palm · controls paused');
  } else if (states.thumb && !states.index && !states.middle && !states.ring && !states.pinky) {
    recordGesture('Thumbs up · confirmed');
  } else if (hand.signal?.id) {
    recordGesture(hand.signal.label);
  }
}

const drawingCanvas = document.getElementById('drawing-canvas');
const drawingCtx = drawingCanvas?.getContext('2d');

function resizeDrawingCanvas() {
  if (!drawingCanvas) return;
  const snapshot = drawingCanvas.width ? drawingCanvas.toDataURL() : null;
  const rect = drawingCanvas.getBoundingClientRect();
  drawingCanvas.width = Math.max(300, Math.round(rect.width));
  drawingCanvas.height = Math.max(180, Math.round(rect.height));
  if (snapshot) {
    const image = new Image();
    image.onload = () => drawingCtx.drawImage(image, 0, 0, drawingCanvas.width, drawingCanvas.height);
    image.src = snapshot;
  }
}

function saveDrawingSnapshot() {
  if (!drawingCanvas) return;
  undoStack.push(drawingCanvas.toDataURL());
  if (undoStack.length > 25) undoStack.shift();
  redoStack = [];
}

function restoreDrawingSnapshot(src) {
  if (!drawingCanvas) return;
  const image = new Image();
  image.onload = () => {
    drawingCtx.clearRect(0, 0, drawingCanvas.width, drawingCanvas.height);
    drawingCtx.drawImage(image, 0, 0, drawingCanvas.width, drawingCanvas.height);
  };
  image.src = src;
}

document.getElementById('brush-color')?.addEventListener('input', event => {
  brushColor = event.target.value;
  eraser = false;
});
document.getElementById('brush-size')?.addEventListener('input', event => {
  brushSize = Number(event.target.value);
});
document.getElementById('shape-tool')?.addEventListener('change', event => {
  shapeTool = event.target.value;
  shapeStart = null;
  shapePreview = null;
});
document.getElementById('eraser-btn')?.addEventListener('click', event => {
  eraser = !eraser;
  event.currentTarget.textContent = eraser ? 'Drawing pen' : 'Eraser';
});
document.getElementById('clear-drawing')?.addEventListener('click', () => {
  saveDrawingSnapshot();
  drawingCtx?.clearRect(0, 0, drawingCanvas.width, drawingCanvas.height);
});
document.getElementById('undo-btn')?.addEventListener('click', () => {
  if (!undoStack.length) return;
  redoStack.push(drawingCanvas.toDataURL());
  restoreDrawingSnapshot(undoStack.pop());
});
document.getElementById('redo-btn')?.addEventListener('click', () => {
  if (!redoStack.length) return;
  undoStack.push(drawingCanvas.toDataURL());
  restoreDrawingSnapshot(redoStack.pop());
});
document.getElementById('export-drawing')?.addEventListener('click', () => {
  if (!drawingCanvas) return;
  const link = document.createElement('a');
  link.download = 'gestiq-drawing.png';
  link.href = drawingCanvas.toDataURL('image/png');
  link.click();
});

let pointerDrawing = false;

function drawPointerLine(from, to) {
  if (!drawingCtx || !from || !to) return;
  drawingCtx.save();
  drawingCtx.lineCap = 'round';
  drawingCtx.lineJoin = 'round';
  drawingCtx.lineWidth = brushSize;
  if (eraser) {
    drawingCtx.globalCompositeOperation = 'destination-out';
  } else {
    drawingCtx.globalCompositeOperation = 'source-over';
    drawingCtx.strokeStyle = brushColor;
  }
  drawingCtx.beginPath();
  drawingCtx.moveTo(from.x, from.y);
  drawingCtx.lineTo(to.x, to.y);
  drawingCtx.stroke();
  drawingCtx.restore();
}

function drawShape(ctx, start, end, preview = false) {
  if (!ctx || !start || !end) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = brushSize;
  ctx.strokeStyle = eraser ? 'rgba(0,0,0,0)' : brushColor;
  ctx.fillStyle = preview ? 'rgba(241,240,244,0.04)' : 'rgba(241,240,244,0.08)';
  ctx.globalCompositeOperation = eraser ? 'destination-out' : 'source-over';
  ctx.setLineDash(preview ? [8, 6] : []);

  if (shapeTool === 'line') {
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
  } else if (shapeTool === 'rectangle') {
    ctx.beginPath();
    ctx.rect(start.x, start.y, end.x - start.x, end.y - start.y);
    ctx.stroke();
  } else if (shapeTool === 'ellipse') {
    const cx = (start.x + end.x) / 2;
    const cy = (start.y + end.y) / 2;
    const rx = Math.abs(end.x - start.x) / 2;
    const ry = Math.abs(end.y - start.y) / 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (shapeTool === 'triangle') {
    ctx.beginPath();
    ctx.moveTo((start.x + end.x) / 2, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.lineTo(start.x, end.y);
    ctx.closePath();
    ctx.stroke();
  } else if (shapeTool === 'arrow') {
    const angle = Math.atan2(end.y - start.y, end.x - start.x);
    const head = Math.max(12, brushSize * 3);
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.moveTo(end.x - head * Math.cos(angle - Math.PI / 6), end.y - head * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(end.x, end.y);
    ctx.lineTo(end.x - head * Math.cos(angle + Math.PI / 6), end.y - head * Math.sin(angle + Math.PI / 6));
    ctx.stroke();
  }
  ctx.restore();
}

function recognizerDistance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function recognizeStroke(points) {
  if (points.length < 8) return 'freehand';
  const xs = points.map(p => p.x);
  const ys = points.map(p => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const width = maxX - minX;
  const height = maxY - minY;
  if (Math.max(width, height) < 18) return 'freehand';

  const start = points[0];
  const end = points[points.length - 1];
  const span = recognizerDistance(start, end);
  let pathLength = 0;
  for (let i = 1; i < points.length; i++) pathLength += recognizerDistance(points[i - 1], points[i]);

  if (span / Math.max(pathLength, 1) > 0.92) return 'line';

  const closure = recognizerDistance(start, end);
  const isClosed = closure < Math.max(width, height) * 0.22;
  if (!isClosed) {
    const dx = Math.abs(end.x - start.x);
    const dy = Math.abs(end.y - start.y);
    if (dx > width * 0.55 && dy > height * 0.55) return 'arrow';
  }

  if (isClosed) {
    const aspect = width / Math.max(height, 1);
    const area = width * height;
    let inBounds = 0;
    for (const p of points) {
      if (p.x >= minX - 3 && p.x <= maxX + 3 && p.y >= minY - 3 && p.y <= maxY + 3) inBounds++;
    }
    const cornerHits = [
      points.some(p => p.x < minX + width * 0.22 && p.y < minY + height * 0.22),
      points.some(p => p.x > maxX - width * 0.22 && p.y < minY + height * 0.22),
      points.some(p => p.x > maxX - width * 0.22 && p.y > maxY - height * 0.22),
      points.some(p => p.x < minX + width * 0.22 && p.y > maxY - height * 0.22),
    ].filter(Boolean).length;

    if (cornerHits >= 3 && aspect > 0.45 && aspect < 2.2) return 'rectangle';
    if (area > 0 && pathLength / (Math.PI * (width + height) / 2) > 0.75) return 'ellipse';

    const topCount = points.filter(p => p.y < minY + height * 0.22).length;
    const leftCount = points.filter(p => p.x < minX + width * 0.22).length;
    const rightCount = points.filter(p => p.x > maxX - width * 0.22).length;
    if (topCount > 2 && leftCount > 2 && rightCount > 2) return 'triangle';
  }

  return 'freehand';
}

function commitRecognizedShape(points) {
  if (shapeTool === 'freehand') return;
  if (points.length < 2) return;
  const start = { x: Math.min(...points.map(p => p.x)), y: Math.min(...points.map(p => p.y)) };
  const end = { x: Math.max(...points.map(p => p.x)), y: Math.max(...points.map(p => p.y)) };
  const recognized = recognizeStroke(points);

  drawingCtx.save();
  drawingCtx.lineCap = 'round';
  drawingCtx.lineJoin = 'round';
  drawingCtx.lineWidth = brushSize;
  drawingCtx.strokeStyle = brushColor;
  drawingCtx.beginPath();
  if (recognized === 'freehand') {
    drawingCtx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) drawingCtx.lineTo(points[i].x, points[i].y);
  } else if (recognized === 'line') {
    drawingCtx.moveTo(points[0].x, points[0].y);
    drawingCtx.lineTo(points[points.length - 1].x, points[points.length - 1].y);
  } else if (recognized === 'rectangle') {
    drawingCtx.rect(start.x, start.y, end.x - start.x, end.y - start.y);
  } else if (recognized === 'ellipse') {
    drawingCtx.ellipse((start.x + end.x) / 2, (start.y + end.y) / 2, (end.x - start.x) / 2, (end.y - start.y) / 2, 0, 0, Math.PI * 2);
  } else if (recognized === 'triangle') {
    drawingCtx.moveTo((start.x + end.x) / 2, start.y);
    drawingCtx.lineTo(end.x, end.y);
    drawingCtx.lineTo(start.x, end.y);
    drawingCtx.closePath();
  } else if (recognized === 'arrow') {
    const from = points[0];
    const to = points[points.length - 1];
    const angle = Math.atan2(to.y - from.y, to.x - from.x);
    const head = Math.max(12, brushSize * 3);
    drawingCtx.moveTo(from.x, from.y);
    drawingCtx.lineTo(to.x, to.y);
    drawingCtx.moveTo(to.x - head * Math.cos(angle - Math.PI / 6), to.y - head * Math.sin(angle - Math.PI / 6));
    drawingCtx.lineTo(to.x, to.y);
    drawingCtx.lineTo(to.x - head * Math.cos(angle + Math.PI / 6), to.y - head * Math.sin(angle + Math.PI / 6));
  }
  drawingCtx.stroke();
  drawingCtx.restore();
  recordGesture(recognized === 'freehand' ? 'Air freehand' : `Recognized ${recognized}`);
}

function canvasPoint(event) {
  const rect = drawingCanvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (drawingCanvas.width / rect.width),
    y: (event.clientY - rect.top) * (drawingCanvas.height / rect.height),
  };
}

function startCanvasStroke(event) {
  if (!pointerDrawing) saveDrawingSnapshot();
  pointerDrawing = true;
  const point = canvasPoint(event);
  lastDrawPoint = point;
  strokePoints = [point];
  if (shapeTool !== 'freehand') {
    shapeStart = point;
    shapePreview = point;
  }
}

function moveCanvasStroke(event) {
  if (!pointerDrawing) return;
  const point = canvasPoint(event);
  strokePoints.push(point);
  if (shapeTool !== 'freehand' && shapeStart) {
    const snapshot = undoStack[undoStack.length - 1];
    if (snapshot) {
      const image = new Image();
      image.onload = () => {
        drawingCtx.clearRect(0, 0, drawingCanvas.width, drawingCanvas.height);
        drawingCtx.drawImage(image, 0, 0, drawingCanvas.width, drawingCanvas.height);
        drawShape(drawingCtx, shapeStart, point, true);
      };
      image.src = snapshot;
    } else {
      drawShape(drawingCtx, shapeStart, point, true);
    }
    shapePreview = point;
    return;
  }
  if (!lastDrawPoint) {
    lastDrawPoint = point;
    return;
  }
  drawPointerLine(lastDrawPoint, point);
  lastDrawPoint = point;
}

function endCanvasStroke() {
  if (pointerDrawing && shapeTool === 'auto' && strokePoints.length >= 8) {
    drawingCtx.clearRect(0, 0, drawingCanvas.width, drawingCanvas.height);
    const snapshot = undoStack[undoStack.length - 1];
    if (snapshot) {
      const image = new Image();
      image.onload = () => {
        drawingCtx.drawImage(image, 0, 0, drawingCanvas.width, drawingCanvas.height);
        commitRecognizedShape(strokePoints);
      };
      image.src = snapshot;
    } else {
      commitRecognizedShape(strokePoints);
    }
  }
  if (pointerDrawing && shapeTool !== 'freehand' && shapeStart && shapePreview) {
    drawShape(drawingCtx, shapeStart, shapePreview, false);
  }
  pointerDrawing = false;
  lastDrawPoint = null;
  shapeStart = null;
  shapePreview = null;
}

if (drawingCanvas) {
  drawingCanvas.onpointerdown = startCanvasStroke;
  drawingCanvas.onpointermove = moveCanvasStroke;
  drawingCanvas.onpointerup = endCanvasStroke;
  drawingCanvas.onpointerleave = event => {
    if (event.buttons === 0) endCanvasStroke();
  };
  drawingCanvas.onmousedown = startCanvasStroke;
  drawingCanvas.onmousemove = moveCanvasStroke;
  drawingCanvas.onmouseup = endCanvasStroke;
  drawingCanvas.onmouseleave = endCanvasStroke;
}

let drawingPointer = null;
let lastDrawPoint = null;
let airStrokePoints = [];
let airPreviewImage = null;
let airStrokeId = 0;

function isDrawingPinched(hand) {
  const landmarks = hand.landmarks;
  const palmWidth = dist(landmarks[5], landmarks[17]);
  if (!palmWidth) return false;
  return dist(landmarks[4], landmarks[8]) < palmWidth * (drawingPointer ? 0.32 : 0.24);
}

function renderAirPreview() {
  if (!drawingPointer || !drawingCtx) return;
  if (airPreviewImage && !airPreviewImage.complete) return;

  drawingCtx.clearRect(0, 0, drawingCanvas.width, drawingCanvas.height);
  if (airPreviewImage?.naturalWidth) {
    drawingCtx.drawImage(airPreviewImage, 0, 0, drawingCanvas.width, drawingCanvas.height);
  }

  if (shapeTool === 'auto') {
    drawingCtx.save();
    drawingCtx.lineCap = 'round';
    drawingCtx.lineJoin = 'round';
    drawingCtx.lineWidth = brushSize;
    drawingCtx.strokeStyle = brushColor;
    drawingCtx.beginPath();
    airStrokePoints.forEach((point, index) => {
      if (index === 0) drawingCtx.moveTo(point.x, point.y);
      else drawingCtx.lineTo(point.x, point.y);
    });
    drawingCtx.stroke();
    drawingCtx.restore();
  } else if (shapeTool !== 'freehand' && shapeStart && shapePreview) {
    drawShape(drawingCtx, shapeStart, shapePreview, true);
  }
}

function finishAirStroke() {
  const wasDrawing = Boolean(drawingPointer);
  const points = airStrokePoints.slice();
  const background = airPreviewImage;
  const strokeId = airStrokeId;
  drawingPointer = null;
  lastDrawPoint = null;
  airStrokePoints = [];
  airPreviewImage = null;
  shapeStart = null;
  shapePreview = null;

  if (!wasDrawing || shapeTool === 'freehand') return;

  const finalize = () => {
    if (strokeId !== airStrokeId) return;
    drawingCtx.clearRect(0, 0, drawingCanvas.width, drawingCanvas.height);
    if (background?.naturalWidth) {
      drawingCtx.drawImage(background, 0, 0, drawingCanvas.width, drawingCanvas.height);
    }
    commitRecognizedShape(points);
  };

  if (background && !background.complete) background.addEventListener('load', finalize, { once: true });
  else finalize();
}

function processAirDrawing() {
  if (controlMode !== 'draw' || !drawingCanvas) return;
  const hands = window.gestIQHands || [];
  const hand = hands.find(isDrawingPinched) || hands[0];
  if (!hand) {
    finishAirStroke();
    return;
  }

  const point = hand.landmarks[8];
  const rect = drawingCanvas.getBoundingClientRect();
  const screenX = (1 - point.x) * innerWidth;
  const screenY = point.y * innerHeight;
  const x = (screenX - rect.left) * (drawingCanvas.width / rect.width);
  const y = (screenY - rect.top) * (drawingCanvas.height / rect.height);
  if (x < 0 || y < 0 || x > drawingCanvas.width || y > drawingCanvas.height) {
    finishAirStroke();
    return;
  }

  if (document.elementFromPoint(screenX, screenY)?.closest('.camera-toolbar')) {
    finishAirStroke();
    return;
  }

  setCursorPosition(screenX, screenY);
  if (!isDrawingPinched(hand)) {
    finishAirStroke();
    return;
  }

  if (!drawingPointer) {
    saveDrawingSnapshot();
    drawingPointer = { x, y };
    airStrokePoints = [{ x, y }];
    airStrokeId++;
    const snapshot = undoStack[undoStack.length - 1];
    if (shapeTool !== 'freehand' && snapshot) {
      airPreviewImage = new Image();
      const currentStrokeId = airStrokeId;
      airPreviewImage.onload = () => {
        if (currentStrokeId === airStrokeId) renderAirPreview();
      };
      airPreviewImage.src = snapshot;
    }
    if (shapeTool !== 'freehand') {
      shapeStart = { x, y };
      shapePreview = { x, y };
    }
  } else if (dist(drawingPointer, { x, y }) > 2) {
    airStrokePoints.push({ x, y });
  }

  if (shapeTool !== 'freehand') {
    shapePreview = { x, y };
    renderAirPreview();
    drawingPointer = { x, y };
    recordGesture(`Air ${shapeTool}`);
    return;
  }

  drawingCtx.save();
  drawingCtx.lineCap = 'round';
  drawingCtx.lineJoin = 'round';
  drawingCtx.lineWidth = brushSize;
  if (eraser) {
    drawingCtx.globalCompositeOperation = 'destination-out';
  } else {
    drawingCtx.globalCompositeOperation = 'source-over';
    drawingCtx.strokeStyle = brushColor;
  }
  drawingCtx.beginPath();
  if (lastDrawPoint) drawingCtx.moveTo(lastDrawPoint.x, lastDrawPoint.y);
  else drawingCtx.moveTo(x, y);
  drawingCtx.lineTo(x, y);
  drawingCtx.stroke();
  drawingCtx.restore();
  lastDrawPoint = { x, y };
  drawingPointer = { x, y };
  recordGesture('Air draw');
}

const slides = [
  { title: 'Gesture control, reimagined', body: 'Move naturally. Interact instantly.' },
  { title: 'Hands become your interface', body: 'Index to point. Pinch to select.' },
  { title: 'Create without limits', body: 'Draw in the air with smooth, persistent strokes.' },
  { title: 'Privacy stays local', body: 'Webcam frames are processed in your browser.' },
];
let slideIndex = 0;

function showSlide() {
  const slide = slides[slideIndex];
  document.getElementById('slide-count').textContent = `${slideIndex + 1} / ${slides.length}`;
  document.getElementById('slide-title').textContent = slide.title;
  document.getElementById('slide-body').textContent = slide.body;
}

document.getElementById('prev-slide')?.addEventListener('click', () => {
  slideIndex = (slideIndex - 1 + slides.length) % slides.length;
  showSlide();
});
document.getElementById('next-slide')?.addEventListener('click', () => {
  slideIndex = (slideIndex + 1) % slides.length;
  showSlide();
});
document.getElementById('laser-toggle')?.addEventListener('click', event => {
  laserEnabled = !laserEnabled;
  event.currentTarget.textContent = `Laser pointer: ${laserEnabled ? 'On' : 'Off'}`;
});

function processPresentation() {
  if (!gestureControlEnabled) return;
  const hand = window.gestIQHands?.find(h => h.fingerStates?.index);
  if (!hand) return;
  const point = hand.landmarks[8];
  setCursorPosition((1 - point.x) * innerWidth, point.y * innerHeight);
  cursorEl?.classList.add('laser');
  if (hand.signal?.id === 'wave') {
    const now = performance.now();
    if (now - lastGestureAt > cooldown) {
      slideIndex = (slideIndex + 1) % slides.length;
      showSlide();
      recordGesture('Wave · next slide');
      lastGestureAt = now;
    }
  }
}

function renderMappings() {
  const container = document.getElementById('mapping-list');
  if (!container) return;
  let mappings = DEFAULT_MAPPINGS;
  try {
    mappings = JSON.parse(localStorage.getItem('gestiq-mappings')) || DEFAULT_MAPPINGS;
  } catch (_) {}
  container.innerHTML = mappings.map((item, index) => `
    <div class="mapping-row">
      <strong>${item.gesture}</strong>
      <select data-mapping-index="${index}">
        ${[...new Set(['Move virtual cursor','Left click','Scroll','Drag and drop','Pause controls','Confirm action','Select','Switch modes'])].map(action =>
          `<option${action === item.action ? ' selected' : ''}>${action}</option>`
        ).join('')}
      </select>
      <input type="checkbox" data-enabled-index="${index}" ${item.enabled !== false ? 'checked' : ''} aria-label="Enable ${item.gesture}" />
    </div>
  `).join('');
  container.querySelectorAll('select').forEach(select => {
    select.addEventListener('change', () => {
      mappings[Number(select.dataset.mappingIndex)].action = select.value;
      localStorage.setItem('gestiq-mappings', JSON.stringify(mappings));
    });
  });
  container.querySelectorAll('input[type="checkbox"]').forEach(input => {
    input.addEventListener('change', () => {
      mappings[Number(input.dataset.enabledIndex)].enabled = input.checked;
      localStorage.setItem('gestiq-mappings', JSON.stringify(mappings));
    });
  });
}

document.getElementById('reset-mapping')?.addEventListener('click', () => {
  localStorage.removeItem('gestiq-mappings');
  renderMappings();
});

function loop() {
  processVirtualMouse();
  processAirDrawing();
  processPresentation();
  requestAnimationFrame(loop);
}

window.addEventListener('resize', resizeDrawingCanvas);
renderMappings();
resizeDrawingCanvas();
syncControlToggles();
loop();
