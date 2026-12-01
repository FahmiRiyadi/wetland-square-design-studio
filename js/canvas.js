/* Wetland Square Design Studio — Interactive Stage Canvas, Direct Manipulation & Filmstrip */
(function (global) {
  'use strict';

  var SAFE_MARGIN = 72;
  var SNAP_THRESHOLD = 10;
  var MIN_LAYER_W = 20;
  var MIN_LAYER_H = 16;

  var stageEl = null;
  var filmstripEl = null;
  var resizeObserver = null;
  var initialized = false;

  var isInteracting = false;
  var activeGuides = { x: null, y: null };
  var activeRotateAngle = null;
  var editingTextarea = null;
  var editHistoryCommitted = false;

  function getProject() {
    return global.WLS_STORE && global.WLS_STORE.state.project;
  }

  function getState() {
    return global.WLS_STORE && global.WLS_STORE.state;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function rgbaString(hex, alpha) {
    var clean = String(hex || '#000000').replace('#', '');
    if (clean.length === 3) {
      clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    }
    var r = parseInt(clean.slice(0, 2), 16) || 0;
    var g = parseInt(clean.slice(2, 4), 16) || 0;
    var b = parseInt(clean.slice(4, 6), 16) || 0;
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  function getMaskRadii(maskId, w, h) {
    var minDim = Math.min(w, h);
    var archR = Math.round(w / 2);
    var qR = Math.round(minDim * 0.42);
    var raw;
    switch (maskId) {
      case 'rounded': raw = [28, 28, 28, 28]; break;
      case 'arch': raw = [archR, archR, 18, 18]; break;
      case 'quarter-tl': raw = [qR, 18, 18, 18]; break;
      case 'quarter-tr': raw = [18, qR, 18, 18]; break;
      case 'quarter-bl': raw = [18, 18, 18, qR]; break;
      case 'quarter-br': raw = [18, 18, qR, 18]; break;
      case 'circle':
      case 'pill': raw = [minDim / 2, minDim / 2, minDim / 2, minDim / 2]; break;
      default: raw = [0, 0, 0, 0];
    }
    return raw.map(function (r) {
      return Math.max(0, Math.min(r || 0, w / 2, h / 2));
    });
  }

  function mapFontFamily(name) {
    if (name === 'Montserrat') return "'Montserrat', sans-serif";
    if (name === 'Times New Roman') return "'Times New Roman', Georgia, serif";
    if (name === 'Georgia') return "Georgia, 'Times New Roman', serif";
    return "'Open Sans', sans-serif";
  }

  function applySlideBackground(el, slide) {
    var bgColor = (slide && slide.bgColor) || '#FEFCEF';
    var pattern = (slide && slide.bgPattern) || 'none';
    el.style.backgroundColor = bgColor;

    var isDark = global.WLS_BRAND && global.WLS_BRAND.isDarkColor(bgColor);
    if (pattern === 'dots') {
      var dotColor = isDark ? 'rgba(254, 252, 239, 0.08)' : 'rgba(38, 38, 38, 0.06)';
      el.style.backgroundImage = 'radial-gradient(circle, ' + dotColor + ' 2px, transparent 2px)';
      el.style.backgroundSize = '36px 36px';
      el.style.backgroundPosition = '0 0';
    } else if (pattern === 'grid') {
      var gridColor = isDark ? 'rgba(254, 252, 239, 0.06)' : 'rgba(38, 38, 38, 0.05)';
      el.style.backgroundImage =
        'linear-gradient(to right, ' + gridColor + ' 1px, transparent 1px), ' +
        'linear-gradient(to bottom, ' + gridColor + ' 1px, transparent 1px)';
      el.style.backgroundSize = '60px 60px';
      el.style.backgroundPosition = '0 0';
    } else {
      el.style.backgroundImage = 'none';
      el.style.backgroundSize = '';
      el.style.backgroundPosition = '';
    }
  }

  function appendStyledText(container, layer) {
    var lines = (global.WLS_EXPORTER && global.WLS_EXPORTER.parseStyledSegments)
      ? global.WLS_EXPORTER.parseStyledSegments(layer.text)
      : [[{ text: String(layer.text || ''), accent: false }]];

    lines.forEach(function (parts, li) {
      parts.forEach(function (part) {
        if (part.accent) {
          var span = document.createElement('span');
          span.className = 'text-accent-span';
          span.style.fontFamily = "'Times New Roman', Georgia, serif";
          span.style.fontStyle = 'italic';
          span.style.fontWeight = '400';
          span.style.color = layer.accentColor || '#EE5631';
          span.textContent = part.text;
          container.appendChild(span);
        } else {
          container.appendChild(document.createTextNode(part.text));
        }
      });
      if (li < lines.length - 1) {
        container.appendChild(document.createTextNode('\n'));
      }
    });
  }

  function applyTextStyles(el, layer) {
    var hasBox = (layer.bgColor && layer.bgColor !== 'transparent') ||
      (layer.borderWidth > 0 && layer.borderColor && layer.borderColor !== 'transparent');

    el.style.backgroundColor = (layer.bgColor && layer.bgColor !== 'transparent') ? layer.bgColor : 'transparent';
    el.style.borderRadius = (layer.borderRadius || 0) + 'px';
    if (layer.borderWidth > 0 && layer.borderColor && layer.borderColor !== 'transparent') {
      el.style.border = layer.borderWidth + 'px solid ' + layer.borderColor;
    } else {
      el.style.border = 'none';
    }

    var padY = layer.paddingY || 0;
    var padX = layer.paddingX || 0;
    el.style.padding = padY + 'px ' + padX + 'px';
    el.style.display = hasBox ? 'flex' : 'block';
    if (hasBox) {
      el.style.flexDirection = 'column';
      el.style.justifyContent = 'center';
    }

    el.style.fontFamily = mapFontFamily(layer.fontFamily);
    el.style.fontSize = (layer.fontSize || 32) + 'px';
    el.style.fontWeight = layer.fontWeight || '400';
    el.style.fontStyle = layer.fontStyle || 'normal';
    el.style.lineHeight = String(layer.lineHeight || 1.35);
    el.style.letterSpacing = (layer.letterSpacing || 0) + 'px';
    el.style.textAlign = layer.align || 'left';
    el.style.color = layer.color || '#262626';
  }

  function buildLayerNode(layer, opts) {
    var interactive = opts && opts.interactive;
    var state = getState();
    var isSelected = interactive && state.selectedLayerId === layer.id;
    var isEditing = interactive && state.editingLayerId === layer.id;

    var node = document.createElement('div');
    node.className = 'layer-node';
    if (isSelected) node.classList.add('is-selected');
    if (layer.locked) node.classList.add('is-locked');
    if (isEditing) node.classList.add('is-editing');

    node.dataset.layerId = layer.id;
    node.dataset.layerType = layer.type;

    node.style.position = 'absolute';
    node.style.left = (layer.x || 0) + 'px';
    node.style.top = (layer.y || 0) + 'px';
    node.style.width = (layer.width || 100) + 'px';
    node.style.height = (layer.height || 100) + 'px';
    node.style.opacity = typeof layer.opacity === 'number' ? String(layer.opacity) : '1';
    node.style.transform = layer.rotation ? 'rotate(' + layer.rotation + 'deg)' : '';
    node.style.transformOrigin = 'center center';
    node.style.boxSizing = 'border-box';
    node.style.userSelect = isEditing ? 'text' : 'none';

    if (interactive) {
      node.style.cursor = layer.locked ? 'not-allowed' : (isEditing ? 'text' : 'move');
    } else {
      node.style.pointerEvents = 'none';
    }

    if (layer.type === 'shape') {
      node.style.backgroundColor = (layer.fillColor && layer.fillColor !== 'transparent')
        ? layer.fillColor
        : 'transparent';
      node.style.borderRadius = (layer.borderRadius || 0) + 'px';
      if (layer.strokeWidth > 0 && layer.strokeColor && layer.strokeColor !== 'transparent') {
        node.style.border = layer.strokeWidth + 'px solid ' + layer.strokeColor;
      }
    } else if (layer.type === 'scrim') {
      var color = layer.color || '#000000';
      if (layer.direction === 'to-bottom') {
        var maxOpB = layer.maxOpacity != null ? layer.maxOpacity : 0.6;
        node.style.background = 'linear-gradient(to bottom, ' + rgbaString(color, maxOpB) + ' 0%, ' + rgbaString(color, 0) + ' 100%)';
      } else {
        var maxOpT = layer.maxOpacity != null ? layer.maxOpacity : 0.72;
        node.style.background = 'linear-gradient(to top, ' + rgbaString(color, maxOpT) + ' 0%, ' + rgbaString(color, 0) + ' 100%)';
      }
    } else if (layer.type === 'image' && layer.src) {
      var clip = document.createElement('div');
      clip.className = 'layer-image-clip';
      clip.style.width = '100%';
      clip.style.height = '100%';
      clip.style.overflow = 'hidden';
      clip.style.pointerEvents = 'none';

      var radii = getMaskRadii(layer.mask || 'none', layer.width || 100, layer.height || 100);
      clip.style.borderRadius = radii.map(function (r) { return r + 'px'; }).join(' ');

      var img = document.createElement('img');
      img.src = layer.src;
      img.alt = layer.name || '';
      img.draggable = false;
      img.style.width = '100%';
      img.style.height = '100%';
      img.style.display = 'block';
      img.style.pointerEvents = 'none';

      if (layer.fit === 'contain') {
        img.style.objectFit = 'contain';
      } else {
        var px = layer.photoX != null ? layer.photoX : 50;
        var py = layer.photoY != null ? layer.photoY : 50;
        var zoom = layer.photoZoom || 1;
        img.style.objectFit = 'cover';
        img.style.objectPosition = px + '% ' + py + '%';
        img.style.transform = zoom !== 1 ? 'scale(' + zoom + ')' : '';
        img.style.transformOrigin = px + '% ' + py + '%';
      }

      if (layer.assetRole === 'photo') {
        var b = layer.brightness != null ? layer.brightness : 100;
        var c = layer.contrast != null ? layer.contrast : 100;
        var sat = layer.saturate != null ? layer.saturate : 100;
        var warm = layer.warmth != null ? layer.warmth : 0;
        img.style.filter = 'brightness(' + b + '%) contrast(' + c + '%) saturate(' + sat + '%) sepia(' + Math.max(0, warm) + '%)';
      }

      clip.appendChild(img);
      node.appendChild(clip);
    } else if (layer.type === 'text') {
      applyTextStyles(node, layer);

      if (isEditing) {
        var ta = document.createElement('textarea');
        ta.className = 'layer-text-editor';
        ta.dataset.layerId = layer.id;
        ta.value = layer.text || '';
        ta.style.width = '100%';
        ta.style.height = '100%';
        ta.style.margin = '0';
        ta.style.padding = '0';
        ta.style.border = 'none';
        ta.style.outline = 'none';
        ta.style.resize = 'none';
        ta.style.background = 'transparent';
        ta.style.fontFamily = 'inherit';
        ta.style.fontSize = 'inherit';
        ta.style.fontWeight = 'inherit';
        ta.style.fontStyle = 'inherit';
        ta.style.lineHeight = 'inherit';
        ta.style.letterSpacing = 'inherit';
        ta.style.textAlign = 'inherit';
        ta.style.color = 'inherit';
        ta.style.overflow = 'hidden';

        editHistoryCommitted = false;
        ta.addEventListener('pointerdown', function (e) {
          e.stopPropagation();
        });
        ta.addEventListener('keydown', function (e) {
          e.stopPropagation();
          if (e.key === 'Escape' || ((e.ctrlKey || e.metaKey) && e.key === 'Enter')) {
            e.preventDefault();
            ta.blur();
          }
        });
        ta.addEventListener('input', function () {
          if (!editHistoryCommitted) {
            editHistoryCommitted = true;
            global.WLS_STORE.beginLayerDrag();
          }
          global.WLS_STORE.updateLayer(layer.id, { text: ta.value }, false);
        });
        ta.addEventListener('blur', function () {
          editingTextarea = null;
          if (global.WLS_STORE.state.editingLayerId === layer.id) {
            global.WLS_STORE.setEditingLayer(null);
          }
        });

        editingTextarea = ta;
        node.appendChild(ta);
        setTimeout(function () {
          if (editingTextarea === ta && document.body.contains(ta)) {
            ta.focus();
            ta.setSelectionRange(ta.value.length, ta.value.length);
          }
        }, 0);
      } else {
        var textInner = document.createElement('div');
        textInner.className = 'layer-text-content';
        textInner.style.whiteSpace = 'pre-wrap';
        textInner.style.wordBreak = 'break-word';
        textInner.style.width = '100%';
        textInner.style.pointerEvents = 'none';
        appendStyledText(textInner, layer);
        node.appendChild(textInner);
      }
    }

    if (interactive) {
      node.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        var st = getState();
        if (st.editingLayerId === layer.id) return;
        e.stopPropagation();
        if (st.editingLayerId && st.editingLayerId !== layer.id) {
          global.WLS_STORE.setEditingLayer(null);
        }
        if (st.selectedLayerId !== layer.id) {
          global.WLS_STORE.selectLayer(layer.id);
        }
        if (!layer.locked) {
          startMoveDrag(e, layer.id);
        }
      });

      node.addEventListener('dblclick', function (e) {
        e.stopPropagation();
        if (layer.type === 'text' && !layer.locked) {
          global.WLS_STORE.setEditingLayer(layer.id);
        }
      });
    }

    return node;
  }

  function getArtboardScale() {
    var state = getState();
    return (state && state.zoomScale) || 0.45;
  }

  function computeMoveSnap(x, y, w, h, W, H, snapEnabled) {
    if (!snapEnabled) {
      return { x: Math.round(x), y: Math.round(y), guideX: null, guideY: null };
    }

    var targetsX = [W / 2, SAFE_MARGIN, W - SAFE_MARGIN, 0, W];
    var targetsY = [H / 2, SAFE_MARGIN, H - SAFE_MARGIN, 0, H];

    var edgesX = [
      { val: x, offset: 0 },
      { val: x + w / 2, offset: w / 2 },
      { val: x + w, offset: w }
    ];
    var edgesY = [
      { val: y, offset: 0 },
      { val: y + h / 2, offset: h / 2 },
      { val: y + h, offset: h }
    ];

    var bestDx = SNAP_THRESHOLD + 1;
    var snapX = x;
    var guideX = null;

    edgesX.forEach(function (edge) {
      targetsX.forEach(function (t) {
        var diff = t - edge.val;
        if (Math.abs(diff) < Math.abs(bestDx)) {
          bestDx = diff;
          snapX = t - edge.offset;
          guideX = t;
        }
      });
    });
    if (Math.abs(bestDx) > SNAP_THRESHOLD) {
      snapX = x;
      guideX = null;
    }

    var bestDy = SNAP_THRESHOLD + 1;
    var snapY = y;
    var guideY = null;

    edgesY.forEach(function (edge) {
      targetsY.forEach(function (t) {
        var diff = t - edge.val;
        if (Math.abs(diff) < Math.abs(bestDy)) {
          bestDy = diff;
          snapY = t - edge.offset;
          guideY = t;
        }
      });
    });
    if (Math.abs(bestDy) > SNAP_THRESHOLD) {
      snapY = y;
      guideY = null;
    }

    return {
      x: Math.round(snapX),
      y: Math.round(snapY),
      guideX: guideX,
      guideY: guideY
    };
  }

  function findLayerById(layerId) {
    var slide = global.WLS_STORE && global.WLS_STORE.getActiveSlide();
    if (!slide) return null;
    return slide.layers.find(function (l) { return l.id === layerId; }) || null;
  }

  function syncActiveLayerDOM(layerId) {
    if (!stageEl) return;
    var layer = findLayerById(layerId);
    if (!layer) return;

    var node = stageEl.querySelector('.layer-node[data-layer-id="' + layerId + '"]');
    if (node) {
      node.style.left = layer.x + 'px';
      node.style.top = layer.y + 'px';
      node.style.width = layer.width + 'px';
      node.style.height = layer.height + 'px';
      node.style.transform = layer.rotation ? 'rotate(' + layer.rotation + 'deg)' : '';
      if (layer.type === 'image') {
        var clip = node.querySelector('.layer-image-clip');
        if (clip) {
          var radii = getMaskRadii(layer.mask || 'none', layer.width, layer.height);
          clip.style.borderRadius = radii.map(function (r) { return r + 'px'; }).join(' ');
        }
      }
    }

    var selBox = stageEl.querySelector('.selection-box[data-layer-id="' + layerId + '"]');
    if (selBox) {
      selBox.style.left = layer.x + 'px';
      selBox.style.top = layer.y + 'px';
      selBox.style.width = layer.width + 'px';
      selBox.style.height = layer.height + 'px';
      selBox.style.transform = layer.rotation ? 'rotate(' + layer.rotation + 'deg)' : '';
      var badge = selBox.querySelector('.rotate-angle-badge');
      if (badge) {
        if (activeRotateAngle !== null) {
          badge.style.display = 'block';
          badge.textContent = Math.round(activeRotateAngle) + '°';
        } else {
          badge.style.display = 'none';
        }
      }
    }

    syncSnapGuidesDOM();
  }

  function syncSnapGuidesDOM() {
    if (!stageEl) return;
    var overlay = stageEl.querySelector('.artboard-overlay-layer');
    if (!overlay) return;
    var project = getProject();
    var W = (project && project.width) || 1080;
    var H = (project && project.height) || 1350;

    var oldGuides = overlay.querySelectorAll('.snap-guide-x, .snap-guide-y');
    for (var i = 0; i < oldGuides.length; i++) {
      oldGuides[i].remove();
    }

    var inv = 1 / Math.max(0.2, getArtboardScale());
    if (activeGuides.x !== null) {
      var gx = document.createElement('div');
      gx.className = 'snap-guide-x';
      gx.style.position = 'absolute';
      gx.style.left = activeGuides.x + 'px';
      gx.style.top = '0';
      gx.style.width = Math.max(1, inv) + 'px';
      gx.style.height = H + 'px';
      gx.style.pointerEvents = 'none';
      overlay.appendChild(gx);
    }
    if (activeGuides.y !== null) {
      var gy = document.createElement('div');
      gy.className = 'snap-guide-y';
      gy.style.position = 'absolute';
      gy.style.top = activeGuides.y + 'px';
      gy.style.left = '0';
      gy.style.width = W + 'px';
      gy.style.height = Math.max(1, inv) + 'px';
      gy.style.pointerEvents = 'none';
      overlay.appendChild(gy);
    }
  }

  function startMoveDrag(e, layerId) {
    var layer = findLayerById(layerId);
    if (!layer || layer.locked) return;

    var scale = getArtboardScale();
    var startClientX = e.clientX;
    var startClientY = e.clientY;
    var origX = layer.x || 0;
    var origY = layer.y || 0;
    var origW = layer.width || 100;
    var origH = layer.height || 100;
    var historyStarted = false;
    var lastX = origX;
    var lastY = origY;

    function onMove(ev) {
      var dx = (ev.clientX - startClientX) / scale;
      var dy = (ev.clientY - startClientY) / scale;
      if (!historyStarted && Math.hypot(ev.clientX - startClientX, ev.clientY - startClientY) < 2) {
        return;
      }
      if (!historyStarted) {
        historyStarted = true;
        isInteracting = true;
        global.WLS_STORE.beginLayerDrag();
      }
      var project = getProject();
      var W = (project && project.width) || 1080;
      var H = (project && project.height) || 1350;
      var st = getState();
      var snapped = computeMoveSnap(origX + dx, origY + dy, origW, origH, W, H, st.snapEnabled && !ev.altKey);
      lastX = snapped.x;
      lastY = snapped.y;
      activeGuides.x = snapped.guideX;
      activeGuides.y = snapped.guideY;
      global.WLS_STORE.updateLayer(layerId, { x: lastX, y: lastY }, false);
      syncActiveLayerDOM(layerId);
    }

    function onUp() {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (isInteracting) {
        isInteracting = false;
        activeGuides.x = null;
        activeGuides.y = null;
        global.WLS_STORE.updateLayer(layerId, { x: lastX, y: lastY }, false);
        render();
      }
    }

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  function startResizeDrag(e, layerId, handle) {
    e.stopPropagation();
    var layer = findLayerById(layerId);
    if (!layer || layer.locked) return;

    var scale = getArtboardScale();
    var startClientX = e.clientX;
    var startClientY = e.clientY;
    var orig = {
      x: layer.x || 0,
      y: layer.y || 0,
      width: layer.width || 100,
      height: layer.height || 100,
      rotation: layer.rotation || 0
    };
    var rad = (orig.rotation * Math.PI) / 180;
    var cos = Math.cos(rad);
    var sin = Math.sin(rad);
    var cx0 = orig.x + orig.width / 2;
    var cy0 = orig.y + orig.height / 2;

    var hasW = handle.indexOf('w') !== -1;
    var hasE = handle.indexOf('e') !== -1;
    var hasN = handle.indexOf('n') !== -1;
    var hasS = handle.indexOf('s') !== -1;
    var isCorner = (hasW || hasE) && (hasN || hasS);
    var aspect = orig.width / Math.max(1, orig.height);

    var historyStarted = false;
    var lastPatch = { x: orig.x, y: orig.y, width: orig.width, height: orig.height };

    function onMove(ev) {
      if (!historyStarted && Math.hypot(ev.clientX - startClientX, ev.clientY - startClientY) < 2) {
        return;
      }
      if (!historyStarted) {
        historyStarted = true;
        isInteracting = true;
        global.WLS_STORE.beginLayerDrag();
      }

      var dx = (ev.clientX - startClientX) / scale;
      var dy = (ev.clientY - startClientY) / scale;
      var ldx = dx * cos + dy * sin;
      var ldy = -dx * sin + dy * cos;

      var newW = orig.width + (hasE ? ldx : 0) - (hasW ? ldx : 0);
      var newH = orig.height + (hasS ? ldy : 0) - (hasN ? ldy : 0);

      newW = Math.max(MIN_LAYER_W, newW);
      newH = Math.max(MIN_LAYER_H, newH);

      var keepAspect = isCorner && (layer.type === 'image' || ev.shiftKey);
      if (keepAspect) {
        var scaleW = newW / Math.max(1, orig.width);
        var scaleH = newH / Math.max(1, orig.height);
        if (Math.abs(scaleW - 1) >= Math.abs(scaleH - 1)) {
          newH = Math.max(MIN_LAYER_H, newW / aspect);
        } else {
          newW = Math.max(MIN_LAYER_W, newH * aspect);
        }
      }

      // Snap axis-aligned edges when unrotated and not aspect-locked
      var st = getState();
      var project = getProject();
      var W = (project && project.width) || 1080;
      var H = (project && project.height) || 1350;
      activeGuides.x = null;
      activeGuides.y = null;

      if (st.snapEnabled && !ev.altKey && !orig.rotation && !keepAspect) {
        var targetsX = [W / 2, SAFE_MARGIN, W - SAFE_MARGIN, 0, W];
        var targetsY = [H / 2, SAFE_MARGIN, H - SAFE_MARGIN, 0, H];
        if (hasE) {
          var rightEdge = orig.x + newW;
          for (var i = 0; i < targetsX.length; i++) {
            if (Math.abs(targetsX[i] - rightEdge) <= SNAP_THRESHOLD) {
              newW = Math.max(MIN_LAYER_W, targetsX[i] - orig.x);
              activeGuides.x = targetsX[i];
              break;
            }
          }
        } else if (hasW) {
          var leftEdge = orig.x + (orig.width - newW);
          for (var j = 0; j < targetsX.length; j++) {
            if (Math.abs(targetsX[j] - leftEdge) <= SNAP_THRESHOLD) {
              newW = Math.max(MIN_LAYER_W, orig.x + orig.width - targetsX[j]);
              activeGuides.x = targetsX[j];
              break;
            }
          }
        }
        if (hasS) {
          var bottomEdge = orig.y + newH;
          for (var k = 0; k < targetsY.length; k++) {
            if (Math.abs(targetsY[k] - bottomEdge) <= SNAP_THRESHOLD) {
              newH = Math.max(MIN_LAYER_H, targetsY[k] - orig.y);
              activeGuides.y = targetsY[k];
              break;
            }
          }
        } else if (hasN) {
          var topEdge = orig.y + (orig.height - newH);
          for (var m = 0; m < targetsY.length; m++) {
            if (Math.abs(targetsY[m] - topEdge) <= SNAP_THRESHOLD) {
              newH = Math.max(MIN_LAYER_H, orig.y + orig.height - targetsY[m]);
              activeGuides.y = targetsY[m];
              break;
            }
          }
        }
      }

      var dW = newW - orig.width;
      var dH = newH - orig.height;
      var localShiftX = (hasE ? dW / 2 : 0) - (hasW ? dW / 2 : 0);
      var localShiftY = (hasS ? dH / 2 : 0) - (hasN ? dH / 2 : 0);

      var newCx = cx0 + localShiftX * cos - localShiftY * sin;
      var newCy = cy0 + localShiftX * sin + localShiftY * cos;

      lastPatch = {
        x: Math.round(newCx - newW / 2),
        y: Math.round(newCy - newH / 2),
        width: Math.round(newW),
        height: Math.round(newH)
      };

      global.WLS_STORE.updateLayer(layerId, lastPatch, false);
      syncActiveLayerDOM(layerId);
    }

    function onUp() {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (isInteracting) {
        isInteracting = false;
        activeGuides.x = null;
        activeGuides.y = null;
        global.WLS_STORE.updateLayer(layerId, lastPatch, false);
        render();
      }
    }

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  function startRotateDrag(e, layerId) {
    e.stopPropagation();
    var layer = findLayerById(layerId);
    if (!layer || layer.locked) return;

    var artboard = stageEl && stageEl.querySelector('.slide-artboard.is-active-artboard');
    if (!artboard) artboard = stageEl && stageEl.querySelector('.slide-artboard');
    if (!artboard) return;

    var scale = getArtboardScale();
    var rect = artboard.getBoundingClientRect();
    var cx = (layer.x || 0) + (layer.width || 100) / 2;
    var cy = (layer.y || 0) + (layer.height || 100) / 2;
    var historyStarted = false;
    var lastAngle = layer.rotation || 0;

    function onMove(ev) {
      if (!historyStarted) {
        historyStarted = true;
        isInteracting = true;
        global.WLS_STORE.beginLayerDrag();
      }
      var px = (ev.clientX - rect.left) / scale;
      var py = (ev.clientY - rect.top) / scale;
      var angle = Math.atan2(px - cx, -(py - cy)) * (180 / Math.PI);
      if (ev.shiftKey) {
        angle = Math.round(angle / 15) * 15;
      } else if (Math.abs(angle) < 3) {
        angle = 0;
      }
      lastAngle = Math.round(angle);
      activeRotateAngle = lastAngle;
      global.WLS_STORE.updateLayer(layerId, { rotation: lastAngle }, false);
      syncActiveLayerDOM(layerId);
    }

    function onUp() {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      activeRotateAngle = null;
      if (isInteracting) {
        isInteracting = false;
        global.WLS_STORE.updateLayer(layerId, { rotation: lastAngle }, false);
        render();
      }
    }

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  function buildSelectionBox(layer, scale) {
    var inv = 1 / Math.max(0.2, scale);
    var box = document.createElement('div');
    box.className = 'selection-box' + (layer.locked ? ' is-locked' : '');
    box.dataset.layerId = layer.id;
    box.style.position = 'absolute';
    box.style.left = (layer.x || 0) + 'px';
    box.style.top = (layer.y || 0) + 'px';
    box.style.right = 'auto';
    box.style.bottom = 'auto';
    box.style.width = (layer.width || 100) + 'px';
    box.style.height = (layer.height || 100) + 'px';
    box.style.transform = layer.rotation ? 'rotate(' + layer.rotation + 'deg)' : '';
    box.style.transformOrigin = 'center center';
    box.style.pointerEvents = 'none';
    box.style.boxSizing = 'border-box';
    box.style.borderWidth = Math.max(1, Math.round(1.5 * inv * 10) / 10) + 'px';
    box.style.borderStyle = layer.locked ? 'dashed' : 'solid';

    if (layer.locked) {
      return box;
    }

    var handleSize = Math.round(10 * inv);
    var half = Math.round(handleSize / 2);
    var borderPx = Math.max(1, Math.round(1.5 * inv * 10) / 10);

    var handles = [
      { id: 'nw', left: '0%', top: '0%', cursor: 'nwse-resize' },
      { id: 'n', left: '50%', top: '0%', cursor: 'ns-resize' },
      { id: 'ne', left: '100%', top: '0%', cursor: 'nesw-resize' },
      { id: 'e', left: '100%', top: '50%', cursor: 'ew-resize' },
      { id: 'se', left: '100%', top: '100%', cursor: 'nwse-resize' },
      { id: 's', left: '50%', top: '100%', cursor: 'ns-resize' },
      { id: 'sw', left: '0%', top: '100%', cursor: 'nesw-resize' },
      { id: 'w', left: '0%', top: '50%', cursor: 'ew-resize' }
    ];

    handles.forEach(function (h) {
      var el = document.createElement('div');
      el.className = 'resize-handle handle-' + h.id;
      el.dataset.handle = h.id;
      el.style.position = 'absolute';
      el.style.left = h.left;
      el.style.top = h.top;
      el.style.width = handleSize + 'px';
      el.style.height = handleSize + 'px';
      el.style.marginLeft = -half + 'px';
      el.style.marginTop = -half + 'px';
      el.style.borderWidth = borderPx + 'px';
      el.style.cursor = h.cursor;
      el.style.pointerEvents = 'auto';
      el.style.boxSizing = 'border-box';
      el.addEventListener('pointerdown', function (e) {
        if (e.button !== 0) return;
        startResizeDrag(e, layer.id, h.id);
      });
      box.appendChild(el);
    });

    var rotDist = Math.round(30 * inv);
    var rotSize = Math.round(18 * inv);
    var rotStem = document.createElement('div');
    rotStem.className = 'rotate-stem';
    rotStem.style.position = 'absolute';
    rotStem.style.left = '50%';
    rotStem.style.top = -rotDist + 'px';
    rotStem.style.width = Math.max(1, borderPx) + 'px';
    rotStem.style.height = rotDist + 'px';
    rotStem.style.marginLeft = -Math.max(0.5, borderPx / 2) + 'px';
    rotStem.style.backgroundColor = '#EE5631';
    rotStem.style.pointerEvents = 'none';
    box.appendChild(rotStem);

    var rotHandle = document.createElement('div');
    rotHandle.className = 'rotate-handle';
    rotHandle.title = 'Drag to rotate (Shift for 15° snap)';
    rotHandle.style.position = 'absolute';
    rotHandle.style.left = '50%';
    rotHandle.style.top = -(rotDist + Math.round(rotSize / 2)) + 'px';
    rotHandle.style.width = rotSize + 'px';
    rotHandle.style.height = rotSize + 'px';
    rotHandle.style.marginLeft = -Math.round(rotSize / 2) + 'px';
    rotHandle.style.borderWidth = borderPx + 'px';
    rotHandle.style.pointerEvents = 'auto';
    rotHandle.style.boxSizing = 'border-box';
    rotHandle.style.cursor = 'grab';
    rotHandle.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      startRotateDrag(e, layer.id);
    });
    box.appendChild(rotHandle);

    var angleBadge = document.createElement('div');
    angleBadge.className = 'rotate-angle-badge';
    angleBadge.style.position = 'absolute';
    angleBadge.style.left = '50%';
    angleBadge.style.top = -(rotDist + Math.round(rotSize * 2.1)) + 'px';
    angleBadge.style.transform = 'translateX(-50%) scale(' + inv + ')';
    angleBadge.style.transformOrigin = 'bottom center';
    angleBadge.style.padding = '2px 6px';
    angleBadge.style.borderRadius = '4px';
    angleBadge.style.backgroundColor = '#1D1C1A';
    angleBadge.style.color = '#FFFFFF';
    angleBadge.style.fontFamily = "'Montserrat', sans-serif";
    angleBadge.style.fontSize = '11px';
    angleBadge.style.fontWeight = '700';
    angleBadge.style.whiteSpace = 'nowrap';
    angleBadge.style.pointerEvents = 'none';
    angleBadge.style.display = activeRotateAngle !== null ? 'block' : 'none';
    angleBadge.textContent = (activeRotateAngle !== null ? Math.round(activeRotateAngle) : 0) + '°';
    box.appendChild(angleBadge);

    return box;
  }

  function buildGridOverlay(W, H, scale) {
    var inv = 1 / Math.max(0.2, scale);
    var linePx = Math.max(1, inv);
    var grid = document.createElement('div');
    grid.className = 'grid-overlay';
    grid.style.position = 'absolute';
    grid.style.inset = '0';
    grid.style.pointerEvents = 'none';

    [33.3333, 66.6667].forEach(function (pct) {
      var v = document.createElement('div');
      v.className = 'grid-line-v';
      v.style.position = 'absolute';
      v.style.left = pct + '%';
      v.style.top = '0';
      v.style.bottom = '0';
      v.style.width = linePx + 'px';
      grid.appendChild(v);

      var h = document.createElement('div');
      h.className = 'grid-line-h';
      h.style.position = 'absolute';
      h.style.top = pct + '%';
      h.style.left = '0';
      h.style.right = '0';
      h.style.height = linePx + 'px';
      grid.appendChild(h);
    });

    return grid;
  }

  function buildSafeZoneOverlay(project, scale) {
    var inv = 1 / Math.max(0.2, scale);
    var linePx = Math.max(1.5, 2 * inv);
    var W = project.width || 1080;
    var H = project.height || 1350;

    var safe = document.createElement('div');
    safe.className = 'safe-zone-overlay';
    safe.style.position = 'absolute';
    safe.style.inset = SAFE_MARGIN + 'px';
    safe.style.borderWidth = linePx + 'px';
    safe.style.pointerEvents = 'none';

    var label = document.createElement('div');
    label.className = 'safe-zone-label';
    label.style.position = 'absolute';
    label.style.left = '0';
    label.style.top = -Math.round(22 * inv) + 'px';
    label.style.transform = 'scale(' + inv + ')';
    label.style.transformOrigin = 'bottom left';
    label.style.fontFamily = "'Montserrat', sans-serif";
    label.style.fontSize = '10px';
    label.style.fontWeight = '700';
    label.style.letterSpacing = '0.06em';
    label.style.color = '#EE5631';
    label.style.whiteSpace = 'nowrap';
    label.textContent = 'SAFE ZONE (' + SAFE_MARGIN + 'px)';
    safe.appendChild(label);

    if (project.formatId === 'ig-9x16' || H / W >= 1.7) {
      var topBand = document.createElement('div');
      topBand.className = 'safe-zone-reels-band';
      topBand.style.position = 'absolute';
      topBand.style.left = -SAFE_MARGIN + 'px';
      topBand.style.top = -SAFE_MARGIN + 'px';
      topBand.style.right = -SAFE_MARGIN + 'px';
      topBand.style.height = '220px';
      topBand.style.background = 'rgba(238, 86, 49, 0.08)';
      topBand.style.borderBottom = linePx + 'px dashed rgba(238, 86, 49, 0.45)';
      safe.appendChild(topBand);

      var botBand = document.createElement('div');
      botBand.className = 'safe-zone-reels-band';
      botBand.style.position = 'absolute';
      botBand.style.left = -SAFE_MARGIN + 'px';
      botBand.style.bottom = -SAFE_MARGIN + 'px';
      botBand.style.right = -SAFE_MARGIN + 'px';
      botBand.style.height = '320px';
      botBand.style.background = 'rgba(238, 86, 49, 0.08)';
      botBand.style.borderTop = linePx + 'px dashed rgba(238, 86, 49, 0.45)';
      safe.appendChild(botBand);
    }

    return safe;
  }

  function buildArtboardCard(project, slide, slideIndex, scale, opts) {
    var W = project.width || 1080;
    var H = project.height || 1350;
    var isActive = opts && opts.isActive;
    var isCarousel = opts && opts.isCarousel;

    var frame = document.createElement('div');
    frame.className = 'artboard-scale-frame';
    frame.style.position = 'relative';
    frame.style.width = Math.round(W * scale) + 'px';
    frame.style.height = Math.round(H * scale) + 'px';
    frame.style.flexShrink = '0';
    if (!isCarousel) {
      frame.style.margin = 'auto';
    }

    var artboard = document.createElement('div');
    artboard.className = 'slide-artboard';
    if (isCarousel) artboard.classList.add('carousel-card');
    if (isActive) artboard.classList.add('is-active-artboard', 'is-active');
    artboard.dataset.slideIndex = String(slideIndex);

    artboard.style.position = 'relative';
    artboard.style.width = W + 'px';
    artboard.style.height = H + 'px';
    artboard.style.transform = 'scale(' + scale + ')';
    artboard.style.transformOrigin = 'top left';
    artboard.style.overflow = 'hidden';

    applySlideBackground(artboard, slide);

    (slide.layers || []).forEach(function (layer) {
      if (layer.visible === false) return;
      artboard.appendChild(buildLayerNode(layer, { interactive: isActive }));
    });

    artboard.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      if (isCarousel && !isActive) {
        e.stopPropagation();
        global.WLS_STORE.setActiveSlide(slideIndex);
        return;
      }
      if (e.target === artboard) {
        var st = getState();
        if (st.editingLayerId) global.WLS_STORE.setEditingLayer(null);
        if (st.selectedLayerId) global.WLS_STORE.selectLayer(null);
      }
    });

    frame.appendChild(artboard);

    if (isActive) {
      var st = getState();
      var overlay = document.createElement('div');
      overlay.className = 'artboard-overlay-layer';
      overlay.style.position = 'absolute';
      overlay.style.left = '0';
      overlay.style.top = '0';
      overlay.style.width = W + 'px';
      overlay.style.height = H + 'px';
      overlay.style.transform = 'scale(' + scale + ')';
      overlay.style.transformOrigin = 'top left';
      overlay.style.pointerEvents = 'none';

      if (st.showGrid) {
        overlay.appendChild(buildGridOverlay(W, H, scale));
      }
      if (st.showSafeZone) {
        overlay.appendChild(buildSafeZoneOverlay(project, scale));
      }

      if (st.selectedLayerId && st.editingLayerId !== st.selectedLayerId) {
        var selLayer = (slide.layers || []).find(function (l) {
          return l.id === st.selectedLayerId && l.visible !== false;
        });
        if (selLayer) {
          overlay.appendChild(buildSelectionBox(selLayer, scale));
        }
      }

      frame.appendChild(overlay);
      syncSnapGuidesDOM();
    }

    return frame;
  }

  function renderStage() {
    if (!stageEl) return;
    var project = getProject();
    var state = getState();
    if (!project || !project.slides || !project.slides.length) {
      stageEl.innerHTML = '';
      return;
    }

    if (isInteracting && state.selectedLayerId) {
      syncActiveLayerDOM(state.selectedLayerId);
      return;
    }

    if (
      state.editingLayerId &&
      editingTextarea &&
      document.body.contains(editingTextarea) &&
      editingTextarea.dataset.layerId === state.editingLayerId
    ) {
      return;
    }

    var scale = getArtboardScale();
    stageEl.innerHTML = '';

    if (state.carouselView) {
      var strip = document.createElement('div');
      strip.className = 'carousel-strip';
      strip.style.display = 'flex';
      strip.style.alignItems = 'center';
      strip.style.margin = 'auto';

      project.slides.forEach(function (slide, idx) {
        strip.appendChild(buildArtboardCard(project, slide, idx, scale, {
          isCarousel: true,
          isActive: idx === state.activeSlideIndex
        }));
      });
      stageEl.appendChild(strip);
    } else {
      var activeSlide = global.WLS_STORE.getActiveSlide();
      if (activeSlide) {
        stageEl.appendChild(buildArtboardCard(project, activeSlide, state.activeSlideIndex, scale, {
          isCarousel: false,
          isActive: true
        }));
      }
    }
  }

  function renderFilmstrip() {
    if (!filmstripEl) return;
    var project = getProject();
    var state = getState();
    if (!project || !project.slides) {
      filmstripEl.innerHTML = '';
      return;
    }

    var W = project.width || 1080;
    var H = project.height || 1350;
    var thumbH = 64;
    var thumbW = Math.max(36, Math.min(118, Math.round(thumbH * (W / H))));
    var thumbScale = Math.min(thumbW / W, thumbH / H);
    var renderW = Math.round(W * thumbScale);
    var renderH = Math.round(H * thumbScale);

    filmstripEl.innerHTML = '';
    var list = document.createElement('div');
    list.className = 'filmstrip-list';

    project.slides.forEach(function (slide, idx) {
      var thumb = document.createElement('div');
      thumb.className = 'film-thumb' + (idx === state.activeSlideIndex ? ' is-active' : '');
      thumb.dataset.slideIndex = String(idx);
      thumb.title = 'Slide ' + (idx + 1);
      thumb.addEventListener('click', function () {
        global.WLS_STORE.setActiveSlide(idx);
      });

      var previewWrap = document.createElement('div');
      previewWrap.className = 'film-thumb-canvas';
      previewWrap.style.position = 'relative';
      previewWrap.style.width = renderW + 'px';
      previewWrap.style.height = renderH + 'px';
      previewWrap.style.overflow = 'hidden';

      var miniArtboard = document.createElement('div');
      miniArtboard.style.position = 'relative';
      miniArtboard.style.width = W + 'px';
      miniArtboard.style.height = H + 'px';
      miniArtboard.style.transform = 'scale(' + thumbScale + ')';
      miniArtboard.style.transformOrigin = 'top left';
      miniArtboard.style.pointerEvents = 'none';
      applySlideBackground(miniArtboard, slide);

      (slide.layers || []).forEach(function (layer) {
        if (layer.visible === false) return;
        miniArtboard.appendChild(buildLayerNode(layer, { interactive: false }));
      });

      previewWrap.appendChild(miniArtboard);
      thumb.appendChild(previewWrap);

      var numBadge = document.createElement('span');
      numBadge.className = 'film-thumb-label';
      numBadge.textContent = 'Slide ' + (idx + 1);
      thumb.appendChild(numBadge);

      var actions = document.createElement('div');
      actions.className = 'film-thumb-actions';

      var btnLeft = document.createElement('button');
      btnLeft.type = 'button';
      btnLeft.title = 'Move slide left';
      btnLeft.textContent = '◀';
      btnLeft.disabled = idx === 0;
      btnLeft.addEventListener('click', function (e) {
        e.stopPropagation();
        global.WLS_STORE.moveSlide(idx, -1);
      });

      var btnRight = document.createElement('button');
      btnRight.type = 'button';
      btnRight.title = 'Move slide right';
      btnRight.textContent = '▶';
      btnRight.disabled = idx === project.slides.length - 1;
      btnRight.addEventListener('click', function (e) {
        e.stopPropagation();
        global.WLS_STORE.moveSlide(idx, 1);
      });

      var btnDup = document.createElement('button');
      btnDup.type = 'button';
      btnDup.title = 'Duplicate slide';
      btnDup.textContent = '⧉';
      btnDup.addEventListener('click', function (e) {
        e.stopPropagation();
        global.WLS_STORE.duplicateSlide(idx);
      });

      var btnDel = document.createElement('button');
      btnDel.type = 'button';
      btnDel.title = 'Delete slide';
      btnDel.textContent = '✕';
      btnDel.disabled = project.slides.length <= 1;
      btnDel.addEventListener('click', function (e) {
        e.stopPropagation();
        global.WLS_STORE.deleteSlide(idx);
      });

      actions.appendChild(btnLeft);
      actions.appendChild(btnRight);
      actions.appendChild(btnDup);
      actions.appendChild(btnDel);
      thumb.appendChild(actions);

      list.appendChild(thumb);
    });

    var addBtn = document.createElement('button');
    addBtn.type = 'button';
    addBtn.className = 'film-add-btn';
    addBtn.textContent = '+ Add Slide';
    addBtn.addEventListener('click', function () {
      global.WLS_STORE.addSlide();
    });
    list.appendChild(addBtn);

    filmstripEl.appendChild(list);
  }

  function render() {
    renderStage();
    renderFilmstrip();
  }

  function fitToViewport() {
    var project = getProject();
    var state = getState();
    if (!stageEl || !project || !state) return;

    var W = project.width || 1080;
    var H = project.height || 1350;
    var padX = 64;
    var padY = 64;
    var vw = Math.max(240, stageEl.clientWidth - padX);
    var vh = Math.max(240, stageEl.clientHeight - padY);

    var scale;
    if (state.carouselView) {
      scale = Math.min(vh / H, (vw * 0.48) / W);
    } else {
      scale = Math.min(vw / W, vh / H);
    }
    scale = clamp(Math.round(scale * 1000) / 1000, 0.15, 1.5);

    state.zoomMode = 'fit';
    state.zoomScale = scale;
    render();
  }

  function setZoom(modeOrScale) {
    var state = getState();
    if (!state) return;

    if (modeOrScale === 'fit') {
      global.WLS_STORE.setUI({ zoomMode: 'fit' });
      fitToViewport();
      return;
    }

    var parsed = parseFloat(modeOrScale);
    if (isNaN(parsed)) return;
    var nextScale = clamp(Math.round(parsed * 1000) / 1000, 0.15, 2.5);
    var modeStr = (nextScale === 0.5 || nextScale === 0.75 || nextScale === 1)
      ? String(nextScale)
      : 'custom';

    global.WLS_STORE.setUI({
      zoomMode: modeStr,
      zoomScale: nextScale
    });
    render();
  }

  function init(stageElement, filmstripElement) {
    stageEl = stageElement;
    filmstripEl = filmstripElement;

    if (!initialized && stageEl) {
      initialized = true;

      stageEl.addEventListener('pointerdown', function (e) {
        if (e.target === stageEl) {
          var st = getState();
          if (st.editingLayerId) global.WLS_STORE.setEditingLayer(null);
          if (st.selectedLayerId) global.WLS_STORE.selectLayer(null);
        }
      });

      stageEl.addEventListener('wheel', function (e) {
        if (!e.ctrlKey && !e.metaKey) return;
        e.preventDefault();
        var st = getState();
        var factor = e.deltaY < 0 ? 1.1 : 0.9;
        var next = clamp((st.zoomScale || 0.45) * factor, 0.15, 2.5);
        setZoom(next);
      }, { passive: false });

      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(function () {
          var st = getState();
          if (st && st.zoomMode === 'fit') {
            fitToViewport();
          }
        });
        resizeObserver.observe(stageEl);
      } else {
        window.addEventListener('resize', function () {
          var st = getState();
          if (st && st.zoomMode === 'fit') {
            fitToViewport();
          }
        });
      }
    }

    var st = getState();
    if (st && st.zoomMode === 'fit') {
      fitToViewport();
    } else {
      render();
    }
  }

  global.WLS_CANVAS = {
    init: init,
    render: render,
    fitToViewport: fitToViewport,
    setZoom: setZoom
  };
})(window);
