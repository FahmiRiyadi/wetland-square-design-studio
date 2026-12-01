/* Wetland Square Design Studio — Reactive State Store & History */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'wls.studio.project.v1';
  var MAX_HISTORY = 40;

  var listeners = [];
  var undoStack = [];
  var redoStack = [];
  var clipboardLayer = null;

  var state = {
    project: null,
    activeSlideIndex: 0,
    selectedLayerId: null,
    editingLayerId: null,
    leftTab: 'templates',
    photoFilter: 'All',
    photoSearch: '',
    zoomMode: 'fit',
    zoomScale: 0.45,
    carouselView: false,
    showGrid: false,
    showSafeZone: false,
    snapEnabled: true,
    uploadedPhotos: []
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function subscribe(fn) {
    listeners.push(fn);
    return function () {
      listeners = listeners.filter(function (l) { return l !== fn; });
    };
  }

  function emit(reason) {
    try {
      if (state.project) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          project: state.project,
          activeSlideIndex: state.activeSlideIndex
        }));
      }
    } catch (e) {}
    listeners.forEach(function (fn) {
      try { fn(state, reason || 'update'); } catch (err) { console.error(err); }
    });
  }

  function pushHistory() {
    if (!state.project) return;
    undoStack.push(JSON.stringify({
      project: state.project,
      activeSlideIndex: state.activeSlideIndex,
      selectedLayerId: state.selectedLayerId
    }));
    if (undoStack.length > MAX_HISTORY) undoStack.shift();
    redoStack = [];
  }

  function init() {
    var restored = null;
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) restored = JSON.parse(raw);
    } catch (e) {}

    if (restored && restored.project && Array.isArray(restored.project.slides) && restored.project.slides.length) {
      state.project = restored.project;
      state.activeSlideIndex = Math.min(restored.activeSlideIndex || 0, state.project.slides.length - 1);
    } else {
      state.project = global.WLS_TEMPLATES.TEMPLATES[0].build();
      state.activeSlideIndex = 0;
    }
    emit('init');
  }

  function getActiveSlide() {
    if (!state.project || !state.project.slides.length) return null;
    return state.project.slides[state.activeSlideIndex] || state.project.slides[0];
  }

  function getSelectedLayer() {
    var slide = getActiveSlide();
    if (!slide || !state.selectedLayerId) return null;
    return slide.layers.find(function (l) { return l.id === state.selectedLayerId; }) || null;
  }

  function loadTemplate(templateId) {
    var tpl = global.WLS_TEMPLATES.TEMPLATES.find(function (t) { return t.id === templateId; });
    if (!tpl) return;
    pushHistory();
    state.project = tpl.build();
    state.activeSlideIndex = 0;
    state.selectedLayerId = null;
    state.editingLayerId = null;
    emit('template');
  }

  function newBlank(formatId, program) {
    pushHistory();
    state.project = global.WLS_TEMPLATES.createBlankProject(formatId, program);
    state.activeSlideIndex = 0;
    state.selectedLayerId = null;
    state.editingLayerId = null;
    emit('new-blank');
  }

  function loadProjectData(proj) {
    if (!proj || !Array.isArray(proj.slides) || !proj.slides.length) return false;
    pushHistory();
    state.project = clone(proj);
    state.activeSlideIndex = 0;
    state.selectedLayerId = null;
    state.editingLayerId = null;
    emit('import-json');
    return true;
  }

  function setProjectMeta(patch) {
    pushHistory();
    if (patch.formatId && global.WLS_BRAND.FORMATS[patch.formatId]) {
      var fmt = global.WLS_BRAND.FORMATS[patch.formatId];
      state.project.formatId = fmt.id;
      state.project.width = fmt.width;
      state.project.height = fmt.height;
    }
    if (typeof patch.name === 'string') state.project.name = patch.name;
    if (typeof patch.program === 'string') state.project.program = patch.program;
    emit('project-meta');
  }

  function setActiveSlide(idx) {
    if (!state.project) return;
    var next = Math.max(0, Math.min(idx, state.project.slides.length - 1));
    state.activeSlideIndex = next;
    state.selectedLayerId = null;
    state.editingLayerId = null;
    emit('slide-select');
  }

  function addSlide() {
    pushHistory();
    var active = getActiveSlide();
    var slide = {
      id: global.WLS_TEMPLATES.uid('sld'),
      bgColor: (active && active.bgColor) || '#FEFCEF',
      bgPattern: (active && active.bgPattern) || 'none',
      layers: [
        global.WLS_TEMPLATES.makeLogo({
          src: global.WLS_BRAND.isDarkColor((active && active.bgColor) || '#FEFCEF')
            ? 'assets/brand/logo-primary-white.png'
            : 'assets/brand/logo-primary.png',
          x: 72,
          y: 60,
          width: 118,
          height: 85
        }),
        global.WLS_TEMPLATES.makeText({
          name: 'Slide Headline',
          role: 'headline',
          text: 'NEW SLIDE\n*Title Here*',
          x: 72,
          y: 260,
          width: state.project.width - 144,
          height: 150,
          fontFamily: 'Montserrat',
          fontSize: 56,
          fontWeight: '700',
          lineHeight: 1.12,
          color: global.WLS_BRAND.isDarkColor((active && active.bgColor) || '#FEFCEF') ? '#FEFCEF' : '#262626',
          accentColor: '#EE5631'
        })
      ]
    };
    state.project.slides.splice(state.activeSlideIndex + 1, 0, slide);
    state.activeSlideIndex += 1;
    state.selectedLayerId = null;
    emit('slide-add');
  }

  function duplicateSlide(idx) {
    var targetIdx = typeof idx === 'number' ? idx : state.activeSlideIndex;
    var src = state.project.slides[targetIdx];
    if (!src) return;
    pushHistory();
    var copy = clone(src);
    copy.id = global.WLS_TEMPLATES.uid('sld');
    copy.layers.forEach(function (l) { l.id = global.WLS_TEMPLATES.uid('lyr'); });
    state.project.slides.splice(targetIdx + 1, 0, copy);
    state.activeSlideIndex = targetIdx + 1;
    state.selectedLayerId = null;
    emit('slide-dup');
  }

  function moveSlide(idx, delta) {
    var target = idx + delta;
    if (target < 0 || target >= state.project.slides.length) return;
    pushHistory();
    var item = state.project.slides.splice(idx, 1)[0];
    state.project.slides.splice(target, 0, item);
    state.activeSlideIndex = target;
    emit('slide-move');
  }

  function deleteSlide(idx) {
    if (state.project.slides.length <= 1) return;
    var targetIdx = typeof idx === 'number' ? idx : state.activeSlideIndex;
    pushHistory();
    state.project.slides.splice(targetIdx, 1);
    state.activeSlideIndex = Math.max(0, Math.min(targetIdx, state.project.slides.length - 1));
    state.selectedLayerId = null;
    emit('slide-del');
  }

  function updateSlide(patch, recordHistory) {
    var slide = getActiveSlide();
    if (!slide) return;
    if (recordHistory !== false) pushHistory();
    Object.assign(slide, patch);
    emit('slide-update');
  }

  function selectLayer(layerId) {
    state.selectedLayerId = layerId || null;
    if (state.editingLayerId && state.editingLayerId !== layerId) {
      state.editingLayerId = null;
    }
    emit('layer-select');
  }

  function setEditingLayer(layerId) {
    state.editingLayerId = layerId || null;
    if (layerId) state.selectedLayerId = layerId;
    emit('layer-edit');
  }

  function addLayer(layer) {
    var slide = getActiveSlide();
    if (!slide) return;
    pushHistory();
    var lyr = clone(layer);
    lyr.id = global.WLS_TEMPLATES.uid('lyr');
    if (typeof lyr.x !== 'number') lyr.x = Math.round((state.project.width - (lyr.width || 240)) / 2);
    if (typeof lyr.y !== 'number') lyr.y = Math.round((state.project.height - (lyr.height || 120)) / 2);
    if (typeof lyr.opacity !== 'number') lyr.opacity = 1;
    if (typeof lyr.rotation !== 'number') lyr.rotation = 0;
    if (typeof lyr.locked !== 'boolean') lyr.locked = false;
    if (typeof lyr.visible !== 'boolean') lyr.visible = true;
    slide.layers.push(lyr);
    state.selectedLayerId = lyr.id;
    emit('layer-add');
    return lyr;
  }

  function updateLayer(layerId, patch, recordHistory) {
    var slide = getActiveSlide();
    if (!slide) return;
    var lyr = slide.layers.find(function (l) { return l.id === layerId; });
    if (!lyr) return;
    if (recordHistory) pushHistory();
    Object.assign(lyr, patch);
    emit('layer-update');
  }

  function beginLayerDrag() {
    pushHistory();
  }

  function deleteLayer(layerId) {
    var slide = getActiveSlide();
    if (!slide) return;
    var idx = slide.layers.findIndex(function (l) { return l.id === layerId; });
    if (idx === -1) return;
    pushHistory();
    slide.layers.splice(idx, 1);
    if (state.selectedLayerId === layerId) state.selectedLayerId = null;
    if (state.editingLayerId === layerId) state.editingLayerId = null;
    emit('layer-del');
  }

  function duplicateLayer(layerId) {
    var slide = getActiveSlide();
    if (!slide) return;
    var lyr = slide.layers.find(function (l) { return l.id === layerId; });
    if (!lyr) return;
    pushHistory();
    var copy = clone(lyr);
    copy.id = global.WLS_TEMPLATES.uid('lyr');
    copy.name = (copy.name || 'Layer') + ' Copy';
    copy.x = Math.min(state.project.width - 40, (copy.x || 0) + 28);
    copy.y = Math.min(state.project.height - 40, (copy.y || 0) + 28);
    slide.layers.push(copy);
    state.selectedLayerId = copy.id;
    emit('layer-dup');
  }

  function copySelectedLayer() {
    var lyr = getSelectedLayer();
    if (!lyr) return false;
    clipboardLayer = clone(lyr);
    return true;
  }

  function pasteLayer() {
    if (!clipboardLayer) return null;
    var copy = clone(clipboardLayer);
    copy.x = Math.min(state.project.width - 40, (copy.x || 0) + 24);
    copy.y = Math.min(state.project.height - 40, (copy.y || 0) + 24);
    return addLayer(copy);
  }

  function reorderLayer(layerId, action) {
    var slide = getActiveSlide();
    if (!slide) return;
    var idx = slide.layers.findIndex(function (l) { return l.id === layerId; });
    if (idx === -1) return;
    pushHistory();
    var item = slide.layers.splice(idx, 1)[0];
    if (action === 'front') slide.layers.push(item);
    else if (action === 'back') slide.layers.unshift(item);
    else if (action === 'forward') slide.layers.splice(Math.min(slide.layers.length, idx + 1), 0, item);
    else if (action === 'backward') slide.layers.splice(Math.max(0, idx - 1), 0, item);
    emit('layer-order');
  }

  function alignLayer(layerId, alignment) {
    var slide = getActiveSlide();
    if (!slide || !state.project) return;
    var lyr = slide.layers.find(function (l) { return l.id === layerId; });
    if (!lyr) return;
    pushHistory();
    var W = state.project.width;
    var H = state.project.height;
    var lw = lyr.width || 100;
    var lh = lyr.height || 100;
    var margin = 72;
    if (alignment === 'left') lyr.x = margin;
    else if (alignment === 'center-x') lyr.x = Math.round((W - lw) / 2);
    else if (alignment === 'right') lyr.x = Math.round(W - lw - margin);
    else if (alignment === 'top') lyr.y = margin;
    else if (alignment === 'center-y') lyr.y = Math.round((H - lh) / 2);
    else if (alignment === 'bottom') lyr.y = Math.round(H - lh - margin);
    emit('layer-align');
  }

  function undo() {
    if (!undoStack.length) return false;
    redoStack.push(JSON.stringify({
      project: state.project,
      activeSlideIndex: state.activeSlideIndex,
      selectedLayerId: state.selectedLayerId
    }));
    var prev = JSON.parse(undoStack.pop());
    state.project = prev.project;
    state.activeSlideIndex = prev.activeSlideIndex;
    state.selectedLayerId = prev.selectedLayerId;
    state.editingLayerId = null;
    emit('undo');
    return true;
  }

  function redo() {
    if (!redoStack.length) return false;
    undoStack.push(JSON.stringify({
      project: state.project,
      activeSlideIndex: state.activeSlideIndex,
      selectedLayerId: state.selectedLayerId
    }));
    var next = JSON.parse(redoStack.pop());
    state.project = next.project;
    state.activeSlideIndex = next.activeSlideIndex;
    state.selectedLayerId = next.selectedLayerId;
    state.editingLayerId = null;
    emit('redo');
    return true;
  }

  function canUndo() { return undoStack.length > 0; }
  function canRedo() { return redoStack.length > 0; }

  function setUI(patch) {
    Object.assign(state, patch);
    emit('ui');
  }

  function addUploadedPhoto(item) {
    state.uploadedPhotos.unshift(item);
    emit('upload-photo');
  }

  global.WLS_STORE = {
    state: state,
    init: init,
    subscribe: subscribe,
    getActiveSlide: getActiveSlide,
    getSelectedLayer: getSelectedLayer,
    loadTemplate: loadTemplate,
    newBlank: newBlank,
    loadProjectData: loadProjectData,
    setProjectMeta: setProjectMeta,
    setActiveSlide: setActiveSlide,
    addSlide: addSlide,
    duplicateSlide: duplicateSlide,
    moveSlide: moveSlide,
    deleteSlide: deleteSlide,
    updateSlide: updateSlide,
    selectLayer: selectLayer,
    setEditingLayer: setEditingLayer,
    addLayer: addLayer,
    updateLayer: updateLayer,
    beginLayerDrag: beginLayerDrag,
    deleteLayer: deleteLayer,
    duplicateLayer: duplicateLayer,
    copySelectedLayer: copySelectedLayer,
    pasteLayer: pasteLayer,
    reorderLayer: reorderLayer,
    alignLayer: alignLayer,
    undo: undo,
    redo: redo,
    canUndo: canUndo,
    canRedo: canRedo,
    setUI: setUI,
    addUploadedPhoto: addUploadedPhoto
  };
})(window);
