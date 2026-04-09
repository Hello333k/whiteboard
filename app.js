(function () {
  'use strict';

  const canvas  = document.getElementById('whiteboard');
  const ctx     = canvas.getContext('2d');
  const wrapper = document.getElementById('canvas-wrapper');

  const btnPen      = document.getElementById('btn-pen');
  const btnEraser   = document.getElementById('btn-eraser');
  const brushSlider = document.getElementById('brush-size');
  const sizeValue   = document.getElementById('size-value');
  const customColor = document.getElementById('custom-color');
  const zoomLevel   = document.getElementById('zoom-level');
  const btnZoomIn   = document.getElementById('btn-zoom-in');
  const btnZoomOut  = document.getElementById('btn-zoom-out');
  const btnZoomReset= document.getElementById('btn-zoom-reset');
  const btnUndo     = document.getElementById('btn-undo');
  const btnRedo     = document.getElementById('btn-redo');
  const btnClear    = document.getElementById('btn-clear');
  const confirmOverlay = document.getElementById('confirm-overlay');
  const confirmOk      = document.getElementById('confirm-ok');
  const confirmCancel  = document.getElementById('confirm-cancel');
  const swatches       = document.querySelectorAll('.color-swatch');

  let currentTool  = 'pen';
  let currentColor = '#1a1a2e';
  let brushSize    = 3;
  let scale        = 1;
  const MIN_SCALE  = 0.25;
  const MAX_SCALE  = 5;
  let offsetX      = 0;
  let offsetY      = 0;
  let drawing      = false;
  let lastX        = 0;
  let lastY        = 0;

  let undoStack = [];
  let redoStack = [];
  const MAX_HISTORY = 40;

  const eraserCursor = document.createElement('div');
  eraserCursor.id = 'eraser-cursor';
  document.body.appendChild(eraserCursor);

  function resizeCanvas() {
    const w = Math.max(4000, window.innerWidth * 2);
    const h = Math.max(4000, window.innerHeight * 2);
    if (canvas.width === w && canvas.height === h) return;

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    canvas.width  = w;
    canvas.height = h;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, w, h);
    ctx.putImageData(imgData, 0, 0);
    applyTransform();
  }

  function applyTransform() {
    canvas.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${scale})`;
  }

  function saveState() {
    if (undoStack.length >= MAX_HISTORY) undoStack.shift();
    undoStack.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    redoStack = [];
  }

  function undo() {
    if (!undoStack.length) return;
    redoStack.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    ctx.putImageData(undoStack.pop(), 0, 0);
  }

  function redo() {
    if (!redoStack.length) return;
    undoStack.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    ctx.putImageData(redoStack.pop(), 0, 0);
  }

  function getCanvasPoint(clientX, clientY) {
    const rect = wrapper.getBoundingClientRect();
    return {
      x: (clientX - rect.left - offsetX) / scale,
      y: (clientY - rect.top  - offsetY) / scale
    };
  }

  function startStroke(x, y) {
    drawing = true;
    saveState();
    lastX = x;
    lastY = y;
  }

  function moveStroke(x, y) {
    if (!drawing) return;
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(x, y);

    if (currentTool === 'eraser') {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = brushSize * 4;
    } else {
      ctx.strokeStyle = currentColor;
      ctx.lineWidth = brushSize;
    }
    ctx.lineCap  = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    lastX = x;
    lastY = y;
  }

  function endStroke() {
    drawing = false;
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button && e.button !== 0) return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e.clientX, e.clientY);
    startStroke(pt.x, pt.y);
  });

  canvas.addEventListener('pointermove', (e) => {
    e.preventDefault();
    const pt = getCanvasPoint(e.clientX, e.clientY);
    moveStroke(pt.x, pt.y);

    if (currentTool === 'eraser') {
      const size = brushSize * 4 * scale;
      eraserCursor.style.width  = size + 'px';
      eraserCursor.style.height = size + 'px';
      eraserCursor.style.left   = (e.clientX - size / 2) + 'px';
      eraserCursor.style.top    = (e.clientY - size / 2) + 'px';
    }
  });

  canvas.addEventListener('pointerup',     endStroke);
  canvas.addEventListener('pointercancel', endStroke);
  canvas.addEventListener('pointerleave',  endStroke);

  wrapper.addEventListener('wheel', (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom(scale + delta, e.clientX, e.clientY);
  }, { passive: false });

  function setZoom(newScale, pivotX, pivotY) {
    newScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, newScale));
    if (pivotX !== undefined && pivotY !== undefined) {
      const rect = wrapper.getBoundingClientRect();
      const wx = pivotX - rect.left;
      const wy = pivotY - rect.top;
      offsetX = wx - (wx - offsetX) * (newScale / scale);
      offsetY = wy - (wy - offsetY) * (newScale / scale);
    }
    scale = newScale;
    zoomLevel.textContent = Math.round(scale * 100) + '%';
    applyTransform();
  }

  let pinchStartDist = null;
  let pinchStartScale = null;

  wrapper.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDist  = Math.hypot(dx, dy);
      pinchStartScale = scale;
    }
  }, { passive: false });

  wrapper.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2 && pinchStartDist) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      setZoom(pinchStartScale * (dist / pinchStartDist), midX, midY);
    }
  }, { passive: false });

  wrapper.addEventListener('touchend', () => {
    pinchStartDist  = null;
    pinchStartScale = null;
  });

  let panning = false;
  let panStartX, panStartY;

  wrapper.addEventListener('mousedown', (e) => {
    if (e.button === 1) {
      e.preventDefault();
      panning   = true;
      panStartX = e.clientX - offsetX;
      panStartY = e.clientY - offsetY;
      wrapper.style.cursor = 'grabbing';
    }
  });

  window.addEventListener('mousemove', (e) => {
    if (!panning) return;
    offsetX = e.clientX - panStartX;
    offsetY = e.clientY - panStartY;
    applyTransform();
  });

  window.addEventListener('mouseup', (e) => {
    if (e.button === 1 && panning) {
      panning = false;
      wrapper.style.cursor = '';
    }
  });

  function selectTool(tool) {
    currentTool = tool;
    btnPen.classList.toggle('active', tool === 'pen');
    btnEraser.classList.toggle('active', tool === 'eraser');
    document.body.classList.toggle('eraser-mode', tool === 'eraser');
  }

  btnPen.addEventListener('click', () => selectTool('pen'));
  btnEraser.addEventListener('click', () => selectTool('eraser'));

  brushSlider.addEventListener('input', () => {
    brushSize = parseInt(brushSlider.value, 10);
    sizeValue.textContent = brushSize;
  });

  swatches.forEach((sw) => {
    sw.addEventListener('click', () => {
      swatches.forEach(s => s.classList.remove('active'));
      sw.classList.add('active');
      currentColor = sw.dataset.color;
      selectTool('pen');
    });
  });

  customColor.addEventListener('input', () => {
    currentColor = customColor.value;
    swatches.forEach(s => s.classList.remove('active'));
    selectTool('pen');
  });

  btnZoomIn.addEventListener('click', () => {
    setZoom(scale + 0.15, window.innerWidth / 2, window.innerHeight / 2);
  });
  btnZoomOut.addEventListener('click', () => {
    setZoom(scale - 0.15, window.innerWidth / 2, window.innerHeight / 2);
  });
  btnZoomReset.addEventListener('click', () => {
    scale   = 1;
    offsetX = 0;
    offsetY = 0;
    zoomLevel.textContent = '100%';
    applyTransform();
  });

  btnUndo.addEventListener('click', undo);
  btnRedo.addEventListener('click', redo);

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
    if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.shiftKey && e.key === 'Z'))) { e.preventDefault(); redo(); }
  });

  btnClear.addEventListener('click', () => {
    confirmOverlay.classList.remove('hidden');
  });

  confirmCancel.addEventListener('click', () => {
    confirmOverlay.classList.add('hidden');
  });

  confirmOk.addEventListener('click', () => {
    confirmOverlay.classList.add('hidden');
    saveState();
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  });

  confirmOverlay.addEventListener('click', (e) => {
    if (e.target === confirmOverlay) confirmOverlay.classList.add('hidden');
  });

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  canvas.addEventListener('touchstart',  (e) => { if (e.touches.length === 1) e.preventDefault(); }, { passive: false });
  canvas.addEventListener('touchmove',   (e) => { if (e.touches.length === 1) e.preventDefault(); }, { passive: false });

})();
