/* =====================================================
   Bé Tập Tô Màu - Main Engine (Pure ES5)
   Optimized for early iPad mini Safari (iOS 9 - 15)
   ===================================================== */

(function () {
  'use strict';

  var BASE_W = window.CANVAS_BASE_W || 760;
  var BASE_H = window.CANVAS_BASE_H || 570;
  var TEMPLATES = window.COLORING_TEMPLATES || [];

  var COLORS = [
    { name: 'Đỏ tươi', hex: '#F04E45' },
    { name: 'Cam', hex: '#FF8C32' },
    { name: 'Vàng nắng', hex: '#FFD633' },
    { name: 'Xanh cốm', hex: '#8DD63E' },
    { name: 'Xanh lá', hex: '#2EB85C' },
    { name: 'Xanh trời', hex: '#54C6EB' },
    { name: 'Xanh dương', hex: '#2E7CF6' },
    { name: 'Tím', hex: '#8B5CF6' },
    { name: 'Hồng', hex: '#FF70A6' },
    { name: 'Màu da', hex: '#FFD0B0' },
    { name: 'Nâu', hex: '#9B643D' },
    { name: 'Đen', hex: '#342A24' }
  ];

  var STORAGE_PREFIX = 'beTapTo_v1_';
  var MAX_STROKES_PER_PIC = 240;

  /* ---------- State ---------- */
  var state = {
    templateIndex: 0,
    colorIndex: 0,
    brushSize: 22,
    tool: 'brush', // 'brush' or 'eraser'
    soundOn: true,
    strokes: [],
    completedMap: {},
    isDrawing: false,
    activeTouchId: null,
    currentStroke: null,
    lastPt: null,
    lastMid: null,
    audioCtx: null,
    saveTimer: null,
    celebrateTimer: null,
    debugEnabled: window.location.search.indexOf('debug=1') !== -1
  };

  /* ---------- DOM References ---------- */
  var boardWrap = document.getElementById('boardWrap');
  var paperFrame = document.getElementById('paperFrame');
  var drawCanvas = document.getElementById('drawCanvas');
  var outlineCanvas = document.getElementById('outlineCanvas');
  var celebrateCanvas = document.getElementById('celebrateCanvas');
  var sampleThumb = document.getElementById('sampleThumb');
  var sampleLarge = document.getElementById('sampleLarge');
  var paletteGrid = document.getElementById('paletteGrid');
  var templateTitle = document.getElementById('templateTitle');
  var btnGallery = document.getElementById('btnGallery');
  var btnSound = document.getElementById('btnSound');
  var soundIcon = document.getElementById('soundIcon');
  var btnUndo = document.getElementById('btnUndo');
  var btnClear = document.getElementById('btnClear');
  var btnDone = document.getElementById('btnDone');
  var btnBrush = document.getElementById('btnBrush');
  var btnEraser = document.getElementById('btnEraser');
  var btnSave = document.getElementById('btnSave');
  var sampleCard = document.getElementById('sampleCard');

  var galleryModal = document.getElementById('galleryModal');
  var galleryGrid = document.getElementById('galleryGrid');
  var btnCloseGallery = document.getElementById('btnCloseGallery');

  var sampleModal = document.getElementById('sampleModal');
  var sampleModalTitle = document.getElementById('sampleModalTitle');
  var btnCloseSample = document.getElementById('btnCloseSample');
  var btnSampleOk = document.getElementById('btnSampleOk');

  var clearModal = document.getElementById('clearModal');
  var btnCancelClear = document.getElementById('btnCancelClear');
  var btnConfirmClear = document.getElementById('btnConfirmClear');

  var saveModal = document.getElementById('saveModal');
  var saveModalTitle = document.getElementById('saveModalTitle');
  var savePreviewWrap = document.getElementById('savePreviewWrap');
  var saveTip = document.getElementById('saveTip');
  var exportImage = document.getElementById('exportImage');
  var btnDownloadImg = document.getElementById('btnDownloadImg');
  var btnCloseSave = document.getElementById('btnCloseSave');
  var btnSaveOk = document.getElementById('btnSaveOk');
  var currentExportDataUrl = '';
  var currentExportFilename = 'be-tap-to.png';

  var doneModal = document.getElementById('doneModal');
  var donePreviewImg = document.getElementById('donePreviewImg');
  var btnKeepPainting = document.getElementById('btnKeepPainting');
  var btnNextPicture = document.getElementById('btnNextPicture');

  var splashScreen = document.getElementById('splashScreen');
  var btnStartGame = document.getElementById('btnStartGame');

  var debugLogEl = document.getElementById('debugLog');

  var drawCtx = drawCanvas.getContext('2d');
  var outlineCtx = outlineCanvas.getContext('2d');
  var celebrateCtx = celebrateCanvas.getContext('2d');

  var brushButtons = document.querySelectorAll('.brush-btn');
  var dpr = 1;

  /* ---------- Debug helper (?debug=1) ---------- */
  function logDebug(msg) {
    if (!state.debugEnabled || !debugLogEl) {
      return;
    }
    debugLogEl.className = 'debug-log';
    var line = document.createElement('div');
    line.appendChild(document.createTextNode(String(msg)));
    debugLogEl.appendChild(line);
    debugLogEl.scrollTop = debugLogEl.scrollHeight;
  }

  if (state.debugEnabled) {
    window.onerror = function (message, source, lineNo) {
      logDebug('ERR: ' + message + ' @ ' + lineNo);
    };
  }

  /* ---------- Feature Detection (Passive Events safe for iOS 9) ---------- */
  var supportsPassive = false;
  try {
    var testOpts = Object.defineProperty({}, 'passive', {
      get: function () {
        supportsPassive = true;
        return false;
      }
    });
    window.addEventListener('testPassive', null, testOpts);
    window.removeEventListener('testPassive', null, testOpts);
  } catch (e) {
    supportsPassive = false;
  }

  function addNonPassiveListener(el, evt, fn) {
    if (supportsPassive) {
      el.addEventListener(evt, fn, { passive: false });
    } else {
      el.addEventListener(evt, fn, false);
    }
  }

  /* ---------- Safe localStorage helpers ---------- */
  function storageGet(key) {
    try {
      return window.localStorage.getItem(STORAGE_PREFIX + key);
    } catch (e) {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      window.localStorage.setItem(STORAGE_PREFIX + key, value);
    } catch (e) {
      logDebug('Storage skip: ' + e.message);
    }
  }

  function loadCompletedMap() {
    var raw = storageGet('completed');
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          state.completedMap = parsed;
        }
      } catch (e) {
        state.completedMap = {};
      }
    }
  }

  function saveCompletedMap() {
    storageSet('completed', JSON.stringify(state.completedMap));
  }

  function loadStrokes(tplId) {
    var raw = storageGet('tpl_' + tplId);
    if (!raw) {
      return [];
    }
    try {
      var arr = JSON.parse(raw);
      return (arr && arr.length) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function scheduleSaveStrokes() {
    if (state.saveTimer) {
      clearTimeout(state.saveTimer);
    }
    state.saveTimer = setTimeout(function () {
      var tpl = TEMPLATES[state.templateIndex];
      if (tpl) {
        storageSet('tpl_' + tpl.id, JSON.stringify(state.strokes));
      }
    }, 280);
  }

  function saveStrokesNow() {
    if (state.saveTimer) {
      clearTimeout(state.saveTimer);
      state.saveTimer = null;
    }
    var tpl = TEMPLATES[state.templateIndex];
    if (tpl) {
      storageSet('tpl_' + tpl.id, JSON.stringify(state.strokes));
    }
  }

  /* ---------- Gentle Web Audio SFX ---------- */
  function ensureAudio() {
    if (!state.soundOn) {
      return null;
    }
    if (!state.audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) {
        return null;
      }
      try {
        state.audioCtx = new AC();
      } catch (e) {
        return null;
      }
    }
    if (state.audioCtx && state.audioCtx.state === 'suspended') {
      try {
        state.audioCtx.resume();
      } catch (e2) {}
    }
    return state.audioCtx;
  }

  function playTone(freqStart, freqEnd, duration, type, volume, delay) {
    var ctx = ensureAudio();
    if (!ctx) {
      return;
    }
    try {
      var now = ctx.currentTime + (delay || 0);
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd && freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume || 0.08, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (e) {}
  }

  function sfxPop() {
    playTone(460, 680, 0.09, 'sine', 0.07, 0);
  }

  function sfxUndo() {
    playTone(420, 260, 0.11, 'triangle', 0.06, 0);
  }

  function sfxSwitch() {
    playTone(392, 523, 0.12, 'sine', 0.06, 0);
  }

  function sfxCheer() {
    playTone(523.25, 523.25, 0.14, 'triangle', 0.09, 0.0);
    playTone(659.25, 659.25, 0.14, 'triangle', 0.09, 0.1);
    playTone(783.99, 783.99, 0.16, 'triangle', 0.09, 0.2);
    playTone(1046.5, 1046.5, 0.36, 'sine', 0.1, 0.32);
  }

  /* ---------- Canvas Setup & Layout ---------- */
  function setupCanvasBuffer(canvas, ctx, w, h, ratio) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function initCanvasResolution() {
    var rawDpr = window.devicePixelRatio || 1;
    // Cap DPR at 1.5 to keep memory light on iPad mini 2/3/4 while staying crisp
    dpr = rawDpr > 1.5 ? 1.5 : rawDpr;
    if (dpr < 1) {
      dpr = 1;
    }
    setupCanvasBuffer(drawCanvas, drawCtx, BASE_W, BASE_H, dpr);
    setupCanvasBuffer(outlineCanvas, outlineCtx, BASE_W, BASE_H, dpr);
    setupCanvasBuffer(celebrateCanvas, celebrateCtx, BASE_W, BASE_H, dpr);
    renderOutline();
    redrawAllStrokes();
  }

  function fitPaperFrame() {
    var rect = boardWrap.getBoundingClientRect();
    var availW = Math.max(240, rect.width);
    var availH = Math.max(180, rect.height);
    var ratio = BASE_W / BASE_H;
    var w = availW;
    var h = w / ratio;
    if (h > availH) {
      h = availH;
      w = h * ratio;
    }
    paperFrame.style.width = Math.floor(w) + 'px';
    paperFrame.style.height = Math.floor(h) + 'px';
  }

  /* ---------- Drawing Helpers ---------- */
  function drawTemplateScaled(canvas, tpl, filled) {
    if (!canvas || !tpl) {
      return;
    }
    var ctx = canvas.getContext('2d');
    var cw = canvas.width;
    var ch = canvas.height;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    if (filled) {
      ctx.fillStyle = '#FFFDF8';
      ctx.fillRect(0, 0, cw, ch);
    }
    ctx.scale(cw / BASE_W, ch / BASE_H);
    tpl.draw(ctx, filled);
    ctx.restore();
  }

  function renderOutline() {
    var tpl = TEMPLATES[state.templateIndex];
    if (!tpl) {
      return;
    }
    outlineCtx.save();
    outlineCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    outlineCtx.clearRect(0, 0, BASE_W, BASE_H);
    tpl.draw(outlineCtx, false);
    outlineCtx.restore();
  }

  function renderSampleThumb() {
    var tpl = TEMPLATES[state.templateIndex];
    if (!tpl) {
      return;
    }
    drawTemplateScaled(sampleThumb, tpl, true);
    drawTemplateScaled(sampleLarge, tpl, true);
    sampleModalTitle.innerHTML = 'Hình mẫu: ' + tpl.name;
  }

  var PAPER_COLOR = '#FFFDF8';

  function applyStrokeStyle(ctx, tool, colorIdx, size) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = size;
    ctx.globalCompositeOperation = 'source-over';
    if (tool === 'eraser' || tool === 'e') {
      ctx.strokeStyle = PAPER_COLOR;
      ctx.fillStyle = PAPER_COLOR;
    } else {
      var col = (COLORS[colorIdx] && COLORS[colorIdx].hex) ? COLORS[colorIdx].hex : '#F04E45';
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
    }
  }

  function drawStrokeObject(ctx, stroke) {
    var pts = stroke.p;
    if (!pts || pts.length < 2) {
      return;
    }
    ctx.save();
    applyStrokeStyle(ctx, stroke.t, stroke.c, stroke.s);

    if (pts.length === 2) {
      ctx.beginPath();
      ctx.arc(pts[0], pts[1], stroke.s / 2, 0, Math.PI * 2, false);
      ctx.fill();
      ctx.restore();
      return;
    }

    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);

    if (pts.length === 4) {
      ctx.lineTo(pts[2], pts[3]);
      ctx.stroke();
      ctx.restore();
      return;
    }

    var i, mx, my;
    for (i = 2; i < pts.length - 2; i += 2) {
      mx = (pts[i] + pts[i + 2]) / 2;
      my = (pts[i + 1] + pts[i + 3]) / 2;
      ctx.quadraticCurveTo(pts[i], pts[i + 1], mx, my);
    }
    var lastIdx = pts.length - 2;
    ctx.lineTo(pts[lastIdx], pts[lastIdx + 1]);
    ctx.stroke();
    ctx.restore();
  }

  function redrawAllStrokes() {
    drawCtx.save();
    drawCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawCtx.globalCompositeOperation = 'source-over';
    drawCtx.clearRect(0, 0, BASE_W, BASE_H);
    drawCtx.restore();

    var i;
    for (i = 0; i < state.strokes.length; i++) {
      drawStrokeObject(drawCtx, state.strokes[i]);
    }
    updateUndoState();
  }

  function updateUndoState() {
    if (state.strokes.length > 0) {
      btnUndo.className = 'icon-round-btn';
    } else {
      btnUndo.className = 'icon-round-btn disabled';
    }
  }

  /* ---------- Pointer / Touch Coordinate Mapping ---------- */
  function getCanvasPoint(clientX, clientY) {
    var rect = drawCanvas.getBoundingClientRect();
    var x = (clientX - rect.left) * (BASE_W / rect.width);
    var y = (clientY - rect.top) * (BASE_H / rect.height);
    if (x < 0) { x = 0; }
    if (y < 0) { y = 0; }
    if (x > BASE_W) { x = BASE_W; }
    if (y > BASE_H) { y = BASE_H; }
    return {
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10
    };
  }

  function beginStroke(pt) {
    ensureAudio();
    state.isDrawing = true;
    var size = state.tool === 'eraser' ? Math.round(state.brushSize * 1.25) : state.brushSize;
    state.currentStroke = {
      t: state.tool === 'eraser' ? 'e' : 'b',
      c: state.colorIndex,
      s: size,
      p: [pt.x, pt.y]
    };
    state.lastPt = pt;
    state.lastMid = pt;

    drawCtx.save();
    applyStrokeStyle(drawCtx, state.currentStroke.t, state.currentStroke.c, state.currentStroke.s);
    drawCtx.beginPath();
    drawCtx.arc(pt.x, pt.y, state.currentStroke.s / 2, 0, Math.PI * 2, false);
    drawCtx.fill();
    drawCtx.restore();
  }

  function extendStroke(pt) {
    if (!state.isDrawing || !state.currentStroke || !state.lastPt) {
      return;
    }
    var dx = pt.x - state.lastPt.x;
    var dy = pt.y - state.lastPt.y;
    // Skip tiny jitter to keep stroke arrays light for old Safari
    if ((dx * dx + dy * dy) < 3.5) {
      return;
    }

    var midX = (state.lastPt.x + pt.x) / 2;
    var midY = (state.lastPt.y + pt.y) / 2;

    drawCtx.save();
    applyStrokeStyle(drawCtx, state.currentStroke.t, state.currentStroke.c, state.currentStroke.s);
    drawCtx.beginPath();
    drawCtx.moveTo(state.lastMid.x, state.lastMid.y);
    drawCtx.quadraticCurveTo(state.lastPt.x, state.lastPt.y, midX, midY);
    drawCtx.stroke();
    drawCtx.restore();

    state.currentStroke.p.push(pt.x, pt.y);
    state.lastPt = pt;
    state.lastMid = { x: midX, y: midY };
  }

  function endStroke() {
    if (!state.isDrawing || !state.currentStroke) {
      state.isDrawing = false;
      state.activeTouchId = null;
      return;
    }
    state.strokes.push(state.currentStroke);
    if (state.strokes.length > MAX_STROKES_PER_PIC) {
      state.strokes.shift();
    }
    state.isDrawing = false;
    state.activeTouchId = null;
    state.currentStroke = null;
    state.lastPt = null;
    state.lastMid = null;
    updateUndoState();
    scheduleSaveStrokes();
  }

  /* ---------- Event Listeners for Drawing ---------- */
  function bindDrawingEvents() {
    addNonPassiveListener(drawCanvas, 'touchstart', function (e) {
      e.preventDefault();
      if (state.isDrawing) {
        return;
      }
      var touch = e.changedTouches[0];
      if (!touch) {
        return;
      }
      state.activeTouchId = touch.identifier;
      beginStroke(getCanvasPoint(touch.clientX, touch.clientY));
    });

    addNonPassiveListener(drawCanvas, 'touchmove', function (e) {
      e.preventDefault();
      if (!state.isDrawing || state.activeTouchId === null) {
        return;
      }
      var i, touch;
      for (i = 0; i < e.changedTouches.length; i++) {
        touch = e.changedTouches[i];
        if (touch.identifier === state.activeTouchId) {
          extendStroke(getCanvasPoint(touch.clientX, touch.clientY));
          break;
        }
      }
    });

    addNonPassiveListener(drawCanvas, 'touchend', function (e) {
      e.preventDefault();
      var i, touch;
      for (i = 0; i < e.changedTouches.length; i++) {
        touch = e.changedTouches[i];
        if (touch.identifier === state.activeTouchId) {
          endStroke();
          break;
        }
      }
    });

    addNonPassiveListener(drawCanvas, 'touchcancel', function () {
      endStroke();
    });

    // Mouse fallback (for testing on desktop browsers)
    drawCanvas.addEventListener('mousedown', function (e) {
      if (e.button !== 0) {
        return;
      }
      beginStroke(getCanvasPoint(e.clientX, e.clientY));
    });

    window.addEventListener('mousemove', function (e) {
      if (!state.isDrawing || state.activeTouchId !== null) {
        return;
      }
      extendStroke(getCanvasPoint(e.clientX, e.clientY));
    });

    window.addEventListener('mouseup', function () {
      if (state.isDrawing && state.activeTouchId === null) {
        endStroke();
      }
    });

    // Block rubber-band scrolling outside scrollable modals
    addNonPassiveListener(paperFrame, 'touchmove', function (e) {
      e.preventDefault();
    });
  }

  /* ---------- UI Builders & Controls ---------- */
  function buildPalette() {
    paletteGrid.innerHTML = '';
    var i, btn;
    for (i = 0; i < COLORS.length; i++) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch-btn' + (i === state.colorIndex ? ' active' : '');
      btn.style.backgroundColor = COLORS[i].hex;
      btn.setAttribute('data-index', String(i));
      btn.setAttribute('aria-label', COLORS[i].name);
      btn.title = COLORS[i].name;
      btn.addEventListener('click', onSelectSwatch);
      paletteGrid.appendChild(btn);
    }
  }

  function onSelectSwatch(e) {
    var idx = parseInt(e.currentTarget.getAttribute('data-index'), 10);
    if (isNaN(idx)) {
      return;
    }
    state.colorIndex = idx;
    state.tool = 'brush';
    updatePaletteUI();
    updateToolModeUI();
    sfxPop();
  }

  function updatePaletteUI() {
    var buttons = paletteGrid.querySelectorAll('.swatch-btn');
    var i;
    for (i = 0; i < buttons.length; i++) {
      if (i === state.colorIndex && state.tool === 'brush') {
        buttons[i].className = 'swatch-btn active';
      } else {
        buttons[i].className = 'swatch-btn';
      }
    }
    var dotColor = COLORS[state.colorIndex].hex;
    var dots = document.querySelectorAll('.brush-dot');
    for (i = 0; i < dots.length; i++) {
      dots[i].style.backgroundColor = (state.tool === 'eraser') ? '#F49FB4' : dotColor;
    }
  }

  function updateToolModeUI() {
    if (state.tool === 'eraser') {
      btnBrush.className = 'mode-btn';
      btnEraser.className = 'mode-btn active';
    } else {
      btnBrush.className = 'mode-btn active';
      btnEraser.className = 'mode-btn';
    }
    updatePaletteUI();
  }

  function updateBrushSizeUI() {
    var i, sz;
    for (i = 0; i < brushButtons.length; i++) {
      sz = parseInt(brushButtons[i].getAttribute('data-size'), 10);
      brushButtons[i].className = (sz === state.brushSize) ? 'brush-btn active' : 'brush-btn';
    }
  }

  function buildGallery() {
    galleryGrid.innerHTML = '';
    var i, tpl, card, cv, nameEl, starEl;
    for (i = 0; i < TEMPLATES.length; i++) {
      tpl = TEMPLATES[i];
      card = document.createElement('button');
      card.type = 'button';
      card.className = 'tpl-card' + (i === state.templateIndex ? ' active' : '');
      card.setAttribute('data-index', String(i));

      if (state.completedMap[tpl.id]) {
        starEl = document.createElement('span');
        starEl.className = 'tpl-star-badge';
        card.appendChild(starEl);
      }

      cv = document.createElement('canvas');
      cv.width = 240;
      cv.height = 180;
      drawTemplateScaled(cv, tpl, true);
      card.appendChild(cv);

      nameEl = document.createElement('div');
      nameEl.className = 'tpl-card-name';
      nameEl.appendChild(document.createTextNode(tpl.name));
      card.appendChild(nameEl);

      card.addEventListener('click', onSelectTemplate);
      galleryGrid.appendChild(card);
    }
  }

  function onSelectTemplate(e) {
    var idx = parseInt(e.currentTarget.getAttribute('data-index'), 10);
    if (isNaN(idx)) {
      return;
    }
    hideModal(galleryModal);
    if (idx !== state.templateIndex) {
      saveStrokesNow();
      loadTemplate(idx);
      sfxSwitch();
    }
  }

  function loadTemplate(index) {
    if (index < 0 || index >= TEMPLATES.length) {
      index = 0;
    }
    state.templateIndex = index;
    var tpl = TEMPLATES[index];
    storageSet('lastTemplate', tpl.id);
    templateTitle.innerHTML = tpl.name;
    state.strokes = loadStrokes(tpl.id);
    renderOutline();
    renderSampleThumb();
    redrawAllStrokes();
  }

  /* ---------- Export Composite PNG ---------- */
  function composeExportDataUrl() {
    var tmp = document.createElement('canvas');
    tmp.width = BASE_W;
    tmp.height = BASE_H;
    var tctx = tmp.getContext('2d');
    tctx.fillStyle = '#FFFDF8';
    tctx.fillRect(0, 0, BASE_W, BASE_H);
    tctx.drawImage(drawCanvas, 0, 0, BASE_W, BASE_H);
    tctx.drawImage(outlineCanvas, 0, 0, BASE_W, BASE_H);
    return tmp.toDataURL('image/png');
  }

  /* ---------- Lightweight Star Celebration ---------- */
  function runCelebration() {
    if (state.celebrateTimer) {
      clearTimeout(state.celebrateTimer);
      state.celebrateTimer = null;
    }
    var colors = ['#FFD43B', '#FF70A6', '#54C6EB', '#4ED077', '#FF9E44'];
    var particles = [];
    var i;
    for (i = 0; i < 18; i++) {
      particles.push({
        x: BASE_W * 0.5 + (Math.random() - 0.5) * 180,
        y: BASE_H * 0.45 + (Math.random() - 0.5) * 90,
        vx: (Math.random() - 0.5) * 11,
        vy: -5 - Math.random() * 8,
        r: 9 + Math.random() * 11,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.2,
        color: colors[i % colors.length]
      });
    }

    var frame = 0;
    function drawTinyStar(cx, cy, r, rot, col) {
      var j, a, rr;
      celebrateCtx.save();
      celebrateCtx.translate(cx, cy);
      celebrateCtx.rotate(rot);
      celebrateCtx.beginPath();
      for (j = 0; j < 10; j++) {
        rr = (j % 2 === 0) ? r : r * 0.45;
        a = -Math.PI / 2 + j * Math.PI / 5;
        if (j === 0) {
          celebrateCtx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        } else {
          celebrateCtx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
      }
      celebrateCtx.closePath();
      celebrateCtx.fillStyle = col;
      celebrateCtx.fill();
      celebrateCtx.restore();
    }

    function tick() {
      frame++;
      celebrateCtx.save();
      celebrateCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      celebrateCtx.clearRect(0, 0, BASE_W, BASE_H);
      var k, p;
      for (k = 0; k < particles.length; k++) {
        p = particles[k];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.35;
        p.rot += p.vr;
        drawTinyStar(p.x, p.y, p.r, p.rot, p.color);
      }
      celebrateCtx.restore();
      if (frame < 42) {
        state.celebrateTimer = setTimeout(tick, 24);
      } else {
        celebrateCtx.save();
        celebrateCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        celebrateCtx.clearRect(0, 0, BASE_W, BASE_H);
        celebrateCtx.restore();
      }
    }
    tick();
  }

  /* ---------- Modals ---------- */
  function showModal(el) {
    el.className = 'modal-backdrop';
  }

  function hideModal(el) {
    el.className = 'modal-backdrop hidden';
  }

  /* ---------- Wire Controls ---------- */
  function bindUIEvents() {
    var i;
    for (i = 0; i < brushButtons.length; i++) {
      brushButtons[i].addEventListener('click', function (e) {
        var sz = parseInt(e.currentTarget.getAttribute('data-size'), 10);
        if (!isNaN(sz)) {
          state.brushSize = sz;
          updateBrushSizeUI();
          sfxPop();
        }
      });
    }

    btnBrush.addEventListener('click', function () {
      state.tool = 'brush';
      updateToolModeUI();
      sfxPop();
    });

    btnEraser.addEventListener('click', function () {
      state.tool = 'eraser';
      updateToolModeUI();
      sfxPop();
    });

    btnUndo.addEventListener('click', function () {
      if (state.strokes.length === 0) {
        return;
      }
      state.strokes.pop();
      redrawAllStrokes();
      scheduleSaveStrokes();
      sfxUndo();
    });

    btnSound.addEventListener('click', function () {
      state.soundOn = !state.soundOn;
      soundIcon.className = 'btn-icon ' + (state.soundOn ? 'icon-sound-on' : 'icon-sound-off');
      storageSet('soundOn', state.soundOn ? '1' : '0');
      if (state.soundOn) {
        sfxPop();
      }
    });

    btnGallery.addEventListener('click', function () {
      buildGallery();
      showModal(galleryModal);
      sfxPop();
    });
    btnCloseGallery.addEventListener('click', function () {
      hideModal(galleryModal);
    });

    sampleCard.addEventListener('click', function () {
      renderSampleThumb();
      showModal(sampleModal);
      sfxPop();
    });
    btnCloseSample.addEventListener('click', function () {
      hideModal(sampleModal);
    });
    btnSampleOk.addEventListener('click', function () {
      hideModal(sampleModal);
    });

    btnClear.addEventListener('click', function () {
      showModal(clearModal);
      sfxPop();
    });
    btnCancelClear.addEventListener('click', function () {
      hideModal(clearModal);
    });
    btnConfirmClear.addEventListener('click', function () {
      state.strokes = [];
      redrawAllStrokes();
      saveStrokesNow();
      hideModal(clearModal);
      sfxUndo();
    });

    function isIOSDevice() {
      var ua = navigator.userAgent || '';
      if (/iPad|iPhone|iPod/.test(ua)) {
        return true;
      }
      if (navigator.platform === 'MacIntel' && navigator.maxTouchPoints && navigator.maxTouchPoints > 1) {
        return true;
      }
      return false;
    }

    function dataUrlToBlob(dataUrl) {
      var parts = dataUrl.split(',');
      var mimeMatch = parts[0].match(/:(.*?);/);
      var mime = mimeMatch ? mimeMatch[1] : 'image/png';
      var bin = window.atob(parts[1]);
      var len = bin.length;
      var bytes = new Uint8Array(len);
      var k;
      for (k = 0; k < len; k++) {
        bytes[k] = bin.charCodeAt(k);
      }
      return new Blob([bytes], { type: mime });
    }

    function triggerBlobDownload(dataUrl, filename) {
      var url = dataUrl;
      var revoke = false;
      try {
        if (window.Blob && window.Uint8Array && window.atob && window.URL && window.URL.createObjectURL) {
          var blob = dataUrlToBlob(dataUrl);
          url = window.URL.createObjectURL(blob);
          revoke = true;
        }
      } catch (e) {
        url = dataUrl;
        revoke = false;
      }

      var a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.setAttribute('download', filename);
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      if (revoke) {
        setTimeout(function () {
          try {
            window.URL.revokeObjectURL(url);
          } catch (e2) {}
        }, 1500);
      }
    }

    btnSave.addEventListener('click', function () {
      var tpl = TEMPLATES[state.templateIndex];
      currentExportDataUrl = composeExportDataUrl();
      currentExportFilename = 'be-tap-to-' + tpl.id + '.png';
      exportImage.src = currentExportDataUrl;
      saveModalTitle.innerHTML = 'Tác phẩm: ' + tpl.name;
      if (savePreviewWrap) {
        savePreviewWrap.className = 'save-preview-wrap';
      }
      if (isIOSDevice()) {
        if (saveTip) {
          saveTip.innerHTML = 'Trên iPad: <b>nhấn giữ vào bức tranh</b> khoảng 1–2 giây rồi chọn <b>Lưu hình ảnh</b>.';
        }
        if (btnDownloadImg) {
          btnDownloadImg.innerHTML = 'Cách lưu vào iPad';
        }
      } else {
        if (saveTip) {
          saveTip.innerHTML = 'Bấm <b>Tải về máy</b> để lưu ảnh PNG, hoặc nhấn giữ vào ảnh để lưu.';
        }
        if (btnDownloadImg) {
          btnDownloadImg.innerHTML = 'Tải về máy';
        }
      }
      showModal(saveModal);
      sfxPop();
    });

    if (btnDownloadImg) {
      btnDownloadImg.addEventListener('click', function () {
        if (!currentExportDataUrl) {
          return;
        }
        sfxPop();
        if (isIOSDevice()) {
          // Try native iOS 15+ Share Sheet with file when supported
          try {
            if (navigator.share && navigator.canShare && typeof window.File === 'function') {
              var shareBlob = dataUrlToBlob(currentExportDataUrl);
              var shareFile = new File([shareBlob], currentExportFilename, { type: 'image/png' });
              if (navigator.canShare({ files: [shareFile] })) {
                navigator.share({
                  files: [shareFile],
                  title: 'Bé Tập Tô Màu'
                });
                return;
              }
            }
          } catch (e) {}

          // iPad mini 1-3 (iOS 9-14): highlight image & guide long-press Save Image
          if (savePreviewWrap) {
            savePreviewWrap.className = 'save-preview-wrap save-preview-highlight';
          }
          if (saveTip) {
            saveTip.innerHTML = '<b>Bước 1:</b> Nhấn giữ ngón tay lên bức tranh trong khung xanh 1–2 giây.<br><b>Bước 2:</b> Chọn <b>Lưu hình ảnh</b> (Save Image) để lưu về Ảnh!';
          }
          return;
        }

        // Desktop / Android / Chrome: real Blob download
        try {
          triggerBlobDownload(currentExportDataUrl, currentExportFilename);
          if (saveTip) {
            saveTip.innerHTML = 'Đã tải ảnh <b>' + currentExportFilename + '</b> về máy!';
          }
        } catch (err) {
          logDebug('Download err: ' + err.message);
          if (saveTip) {
            saveTip.innerHTML = 'Hãy nhấn chuột phải (hoặc nhấn giữ) vào ảnh để lưu nhé!';
          }
        }
      });
    }

    btnCloseSave.addEventListener('click', function () {
      hideModal(saveModal);
    });
    btnSaveOk.addEventListener('click', function () {
      hideModal(saveModal);
    });

    btnDone.addEventListener('click', function () {
      var tpl = TEMPLATES[state.templateIndex];
      state.completedMap[tpl.id] = true;
      saveCompletedMap();
      saveStrokesNow();
      donePreviewImg.src = composeExportDataUrl();
      sfxCheer();
      runCelebration();
      showModal(doneModal);
    });
    btnKeepPainting.addEventListener('click', function () {
      hideModal(doneModal);
    });
    btnNextPicture.addEventListener('click', function () {
      hideModal(doneModal);
      var nextIdx = (state.templateIndex + 1) % TEMPLATES.length;
      loadTemplate(nextIdx);
      sfxSwitch();
    });

    // Close modals when tapping backdrop directly
    var backdrops = [galleryModal, sampleModal, clearModal, saveModal, doneModal];
    for (i = 0; i < backdrops.length; i++) {
      backdrops[i].addEventListener('click', function (e) {
        if (e.target === e.currentTarget) {
          hideModal(e.currentTarget);
        }
      });
    }

    if (btnStartGame && splashScreen) {
      btnStartGame.addEventListener('click', function () {
        ensureAudio();
        sfxCheer();
        splashScreen.className = 'splash-screen splash-hiding';
        setTimeout(function () {
          splashScreen.className = 'splash-screen hidden';
          fitPaperFrame();
        }, 260);
      });
    }

    var resizeTimer = null;
    window.addEventListener('resize', function () {
      if (resizeTimer) {
        clearTimeout(resizeTimer);
      }
      resizeTimer = setTimeout(fitPaperFrame, 80);
    });
    window.addEventListener('orientationchange', function () {
      setTimeout(fitPaperFrame, 180);
    });
  }

  /* ---------- Offline Cache Registration ---------- */
  function registerOfflineSupport() {
    // Legacy AppCache update hook for iPad mini 1 (iOS 9.3.x)
    if (window.applicationCache) {
      try {
        window.applicationCache.addEventListener('updateready', function () {
          try {
            if (window.applicationCache.status === window.applicationCache.UPDATEREADY) {
              window.applicationCache.swapCache();
              logDebug('AppCache updated');
            }
          } catch (e) {}
        }, false);
      } catch (e2) {}
    }

    // Service Worker for iPad mini 2/3/4 (iOS 11.3+) & modern browsers
    if (navigator.serviceWorker && typeof navigator.serviceWorker.register === 'function') {
      try {
        navigator.serviceWorker.register('sw.js');
      } catch (e3) {}
    }
  }

  /* ---------- Init ---------- */
  function init() {
    if (!TEMPLATES.length) {
      logDebug('No templates found');
      return;
    }

    var savedSound = storageGet('soundOn');
    if (savedSound === '0') {
      state.soundOn = false;
      soundIcon.className = 'btn-icon icon-sound-off';
    }

    loadCompletedMap();
    buildPalette();
    updateBrushSizeUI();
    updateToolModeUI();
    bindDrawingEvents();
    bindUIEvents();
    fitPaperFrame();
    initCanvasResolution();

    var lastTplId = storageGet('lastTemplate');
    var startIndex = 0;
    if (lastTplId) {
      var i;
      for (i = 0; i < TEMPLATES.length; i++) {
        if (TEMPLATES[i].id === lastTplId) {
          startIndex = i;
          break;
        }
      }
    }
    loadTemplate(startIndex);
    registerOfflineSupport();
    logDebug('Ready! dpr=' + dpr + ', tpl=' + TEMPLATES[startIndex].id + ', count=' + TEMPLATES.length);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}());
