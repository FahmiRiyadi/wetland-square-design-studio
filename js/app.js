/* Wetland Square Design Studio — App Bootstrap, Topbar, Shortcuts, Theme & Uploads */
(function (global) {
  'use strict';

  var THEME_KEY = 'wls.studio.theme';
  var topbarEl = null;
  var stageWrapEl = null;
  var toastRootEl = null;
  var modalRootEl = null;

  var domInitialized = false;
  var projectNameHistoryArmed = false;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* =========================================================================
   * TOAST NOTIFICATIONS
   * ========================================================================= */

  function toast(msg, type) {
    if (!toastRootEl) toastRootEl = document.getElementById('toastRoot');
    if (!toastRootEl) return;

    var el = document.createElement('div');
    var tone = type === 'success' ? 'is-success'
      : (type === 'warn' || type === 'warning') ? 'is-warn'
      : (type === 'error' || type === 'danger') ? 'is-error'
      : '';
    el.className = 'toast' + (tone ? ' ' + tone : '');
    el.textContent = String(msg || '');
    toastRootEl.appendChild(el);

    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transform = 'translateY(6px)';
      el.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 220);
    }, 3000);
  }

  /* =========================================================================
   * THEME MANAGEMENT (light | dark)
   * ========================================================================= */

  function getTheme() {
    var attr = document.documentElement.getAttribute('data-theme');
    return attr === 'dark' ? 'dark' : 'light';
  }

  function updateThemeToggleUI() {
    if (!topbarEl) return;
    var btn = topbarEl.querySelector('#wlsThemeToggle');
    if (!btn) return;
    var isDark = getTheme() === 'dark';
    btn.innerHTML = (isDark ? '☀ Light' : '☾ Dark');
    btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    btn.title = 'Switch to ' + (isDark ? 'Light' : 'Dark') + ' Mode (Alt+T)';
  }

  function setTheme(theme, skipPersist) {
    var next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    if (!skipPersist) {
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    }
    updateThemeToggleUI();
    return next;
  }

  function toggleTheme() {
    var next = getTheme() === 'dark' ? 'light' : 'dark';
    setTheme(next, false);
    toast(next === 'dark' ? 'Dark Mode enabled' : 'Light Mode enabled', 'info');
    return next;
  }

  function initTheme() {
    var params = new URLSearchParams(window.location.search);
    var qTheme = params.get('theme');
    if (qTheme === 'light' || qTheme === 'dark') {
      setTheme(qTheme, true);
      return;
    }
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
    if (saved === 'light' || saved === 'dark') {
      setTheme(saved, true);
      return;
    }
    var cur = document.documentElement.getAttribute('data-theme');
    if (cur === 'light' || cur === 'dark') {
      setTheme(cur, true);
      return;
    }
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    setTheme(prefersDark ? 'dark' : 'light', true);
  }

  /* =========================================================================
   * TOPBAR RENDER & SYNC
   * ========================================================================= */

  function buildTopbar() {
    if (!topbarEl) return;
    var programs = (global.WLS_BRAND && global.WLS_BRAND.PROGRAMS) || [];
    var progOpts = programs.map(function (p) {
      return '<option value="' + esc(p.id) + '">' + esc(p.label) + '</option>';
    }).join('');

    topbarEl.innerHTML =
      '<div class="topbar-group">' +
        '<div class="topbar-brand">' +
          '<img src="assets/brand/logo-mark.png" alt="Wetland Square">' +
          '<div>' +
            '<div>Wetland Square</div>' +
            '<div class="topbar-brand-sub">Design Studio</div>' +
          '</div>' +
        '</div>' +
        '<input type="text" id="wlsProjectNameInput" class="topbar-title-input" aria-label="Project Name" placeholder="Untitled Design">' +
        '<select id="wlsProgramSelect" class="topbar-program-select" aria-label="Official Program">' + progOpts + '</select>' +
      '</div>' +
      '<div class="topbar-group">' +
        '<button type="button" id="wlsUndoBtn" class="btn btn-icon" title="Undo (Ctrl+Z)" aria-label="Undo">↶</button>' +
        '<button type="button" id="wlsRedoBtn" class="btn btn-icon" title="Redo (Ctrl+Y)" aria-label="Redo">↷</button>' +
        '<span class="topbar-divider"></span>' +
        '<button type="button" id="wlsCarouselBtn" class="btn btn-sm" title="Toggle Seamless Carousel Strip">Carousel</button>' +
        '<button type="button" id="wlsGridBtn" class="btn btn-sm" title="Toggle 3x3 Rule-of-Thirds Grid">3×3 Grid</button>' +
        '<button type="button" id="wlsSafeBtn" class="btn btn-sm" title="Toggle 72px Safe Zone">Safe Zone</button>' +
        '<span class="topbar-divider"></span>' +
        '<select id="wlsZoomSelect" class="prop-select" style="width:auto;height:30px;padding:0 8px;" aria-label="Canvas Zoom">' +
          '<option value="fit">Fit</option>' +
          '<option value="0.5">50%</option>' +
          '<option value="0.75">75%</option>' +
          '<option value="1">100%</option>' +
          '<option value="custom" hidden>Custom</option>' +
        '</select>' +
      '</div>' +
      '<div class="topbar-group">' +
        '<button type="button" id="wlsThemeToggle" class="theme-toggle" title="Toggle Light/Dark Mode (Alt+T)">☾ Dark</button>' +
        '<button type="button" id="wlsQaPill" class="qa-pill" title="Open Brand QA Report">QA</button>' +
        '<button type="button" id="wlsExportBtn" class="btn btn-primary">Export</button>' +
      '</div>';

    bindTopbarEvents();
    updateThemeToggleUI();
  }

  function bindTopbarEvents() {
    if (!topbarEl) return;

    var nameInput = topbarEl.querySelector('#wlsProjectNameInput');
    if (nameInput) {
      nameInput.addEventListener('focus', function () {
        projectNameHistoryArmed = false;
      });
      nameInput.addEventListener('input', function () {
        var proj = global.WLS_STORE.state.project;
        if (!proj) return;
        if (!projectNameHistoryArmed) {
          global.WLS_STORE.setProjectMeta({ name: nameInput.value });
          projectNameHistoryArmed = true;
        } else {
          proj.name = nameInput.value;
          try {
            localStorage.setItem('wls.studio.project.v1', JSON.stringify({
              project: proj,
              activeSlideIndex: global.WLS_STORE.state.activeSlideIndex
            }));
          } catch (e) {}
        }
      });
      nameInput.addEventListener('blur', function () {
        projectNameHistoryArmed = false;
      });
    }

    var progSel = topbarEl.querySelector('#wlsProgramSelect');
    if (progSel) {
      progSel.addEventListener('change', function () {
        global.WLS_STORE.setProjectMeta({ program: progSel.value });
        toast('Program set to ' + progSel.value, 'info');
      });
    }

    var undoBtn = topbarEl.querySelector('#wlsUndoBtn');
    if (undoBtn) {
      undoBtn.addEventListener('click', function () {
        if (global.WLS_STORE.undo()) toast('Undone', 'info');
      });
    }

    var redoBtn = topbarEl.querySelector('#wlsRedoBtn');
    if (redoBtn) {
      redoBtn.addEventListener('click', function () {
        if (global.WLS_STORE.redo()) toast('Redone', 'info');
      });
    }

    var carouselBtn = topbarEl.querySelector('#wlsCarouselBtn');
    if (carouselBtn) {
      carouselBtn.addEventListener('click', function () {
        var cur = !!global.WLS_STORE.state.carouselView;
        global.WLS_STORE.setUI({ carouselView: !cur });
        if (global.WLS_STORE.state.zoomMode === 'fit' && global.WLS_CANVAS) {
          global.WLS_CANVAS.fitToViewport();
        }
      });
    }

    var gridBtn = topbarEl.querySelector('#wlsGridBtn');
    if (gridBtn) {
      gridBtn.addEventListener('click', function () {
        global.WLS_STORE.setUI({ showGrid: !global.WLS_STORE.state.showGrid });
      });
    }

    var safeBtn = topbarEl.querySelector('#wlsSafeBtn');
    if (safeBtn) {
      safeBtn.addEventListener('click', function () {
        global.WLS_STORE.setUI({ showSafeZone: !global.WLS_STORE.state.showSafeZone });
      });
    }

    var zoomSel = topbarEl.querySelector('#wlsZoomSelect');
    if (zoomSel) {
      zoomSel.addEventListener('change', function () {
        if (!global.WLS_CANVAS) return;
        if (zoomSel.value === 'fit') global.WLS_CANVAS.setZoom('fit');
        else if (zoomSel.value !== 'custom') global.WLS_CANVAS.setZoom(parseFloat(zoomSel.value));
      });
    }

    var themeBtn = topbarEl.querySelector('#wlsThemeToggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', toggleTheme);
    }

    var qaBtn = topbarEl.querySelector('#wlsQaPill');
    if (qaBtn) {
      qaBtn.addEventListener('click', function () {
        if (global.WLS_PANELS) global.WLS_PANELS.openQAModal();
      });
    }

    var expBtn = topbarEl.querySelector('#wlsExportBtn');
    if (expBtn) {
      expBtn.addEventListener('click', function () {
        if (global.WLS_PANELS) global.WLS_PANELS.openExportModal();
      });
    }
  }

  function syncTopbar(state) {
    if (!topbarEl || !state || !state.project) return;
    var project = state.project;

    var nameInput = topbarEl.querySelector('#wlsProjectNameInput');
    if (nameInput && document.activeElement !== nameInput) {
      nameInput.value = project.name || '';
    }

    var progSel = topbarEl.querySelector('#wlsProgramSelect');
    if (progSel && document.activeElement !== progSel) {
      progSel.value = project.program || 'Wetland Field Notes';
    }

    var undoBtn = topbarEl.querySelector('#wlsUndoBtn');
    if (undoBtn) undoBtn.disabled = !global.WLS_STORE.canUndo();

    var redoBtn = topbarEl.querySelector('#wlsRedoBtn');
    if (redoBtn) redoBtn.disabled = !global.WLS_STORE.canRedo();

    var carouselBtn = topbarEl.querySelector('#wlsCarouselBtn');
    if (carouselBtn) carouselBtn.classList.toggle('is-active', !!state.carouselView);

    var gridBtn = topbarEl.querySelector('#wlsGridBtn');
    if (gridBtn) gridBtn.classList.toggle('is-active', !!state.showGrid);

    var safeBtn = topbarEl.querySelector('#wlsSafeBtn');
    if (safeBtn) safeBtn.classList.toggle('is-active', !!state.showSafeZone);

    var zoomSel = topbarEl.querySelector('#wlsZoomSelect');
    if (zoomSel) {
      var mode = state.zoomMode || 'fit';
      if (mode === 'fit' || mode === '0.5' || mode === '0.75' || mode === '1') {
        zoomSel.value = mode;
      } else {
        var customOpt = zoomSel.querySelector('option[value="custom"]');
        if (customOpt) {
          customOpt.textContent = Math.round((state.zoomScale || 0.45) * 100) + '%';
        }
        zoomSel.value = 'custom';
      }
    }

    var qaBtn = topbarEl.querySelector('#wlsQaPill');
    if (qaBtn && global.WLS_BRAND) {
      var qa = global.WLS_BRAND.runBrandQA(project);
      qaBtn.textContent = 'Brand QA · ' + qa.score;
      qaBtn.classList.remove('is-pass', 'is-warn', 'is-fail');
      qaBtn.classList.add(qa.score >= 85 ? 'is-pass' : (qa.score >= 60 ? 'is-warn' : 'is-fail'));
    }

    updateThemeToggleUI();
  }

  /* =========================================================================
   * FILE UPLOAD & DRAG-AND-DROP
   * ========================================================================= */

  function readImageFile(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var dataUrl = String(reader.result || '');
        var img = new Image();
        img.onload = function () {
          resolve({
            title: file.name.replace(/\.[^.]+$/, '') || 'Uploaded Photo',
            src: dataUrl,
            naturalWidth: img.naturalWidth || 1080,
            naturalHeight: img.naturalHeight || 1080
          });
        };
        img.onerror = function () {
          reject(new Error('Could not decode image: ' + file.name));
        };
        img.src = dataUrl;
      };
      reader.onerror = function () {
        reject(new Error('Failed to read file: ' + file.name));
      };
      reader.readAsDataURL(file);
    });
  }

  function handleFilesUpload(fileList, replaceLayerId) {
    if (!fileList || !fileList.length) return;
    var files = Array.prototype.slice.call(fileList);

    files.forEach(function (file) {
      if (/\.json$/i.test(file.name)) {
        var jr = new FileReader();
        jr.onload = function () {
          try {
            var parsed = JSON.parse(String(jr.result || ''));
            if (global.WLS_STORE.loadProjectData(parsed)) {
              if (global.WLS_CANVAS) global.WLS_CANVAS.fitToViewport();
              toast('Loaded project: ' + (parsed.name || file.name), 'success');
            }
          } catch (err) {
            toast('Invalid JSON file', 'error');
          }
        };
        jr.readAsText(file);
        return;
      }

      if (!file.type || file.type.indexOf('image/') !== 0) {
        toast('Unsupported file type: ' + file.name, 'warn');
        return;
      }

      readImageFile(file).then(function (info) {
        var uploadedItem = {
          id: 'upl_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
          title: info.title,
          category: 'Uploads',
          src: info.src
        };
        global.WLS_STORE.addUploadedPhoto(uploadedItem);

        if (replaceLayerId) {
          global.WLS_STORE.updateLayer(replaceLayerId, { src: info.src }, true);
          toast('Replaced image with ' + info.title, 'success');
        } else {
          var proj = global.WLS_STORE.state.project;
          var targetW = Math.round(proj.width * 0.72);
          var ratio = info.naturalHeight / Math.max(1, info.naturalWidth);
          var targetH = Math.min(Math.round(proj.height * 0.78), Math.max(120, Math.round(targetW * ratio)));
          global.WLS_STORE.addLayer(global.WLS_TEMPLATES.makePhoto({
            name: info.title,
            src: info.src,
            width: targetW,
            height: targetH,
            x: Math.round((proj.width - targetW) / 2),
            y: Math.round((proj.height - targetH) / 2)
          }));
          toast('Uploaded & added ' + info.title, 'success');
        }
      }).catch(function (err) {
        toast(err && err.message ? err.message : 'Image upload failed', 'error');
      });
    });
  }

  function bindStageDragAndDrop() {
    if (!stageWrapEl) return;
    var dragDepth = 0;

    stageWrapEl.addEventListener('dragenter', function (e) {
      if (e.dataTransfer && e.dataTransfer.types && Array.prototype.indexOf.call(e.dataTransfer.types, 'Files') !== -1) {
        e.preventDefault();
        dragDepth += 1;
        stageWrapEl.classList.add('is-dragover');
      }
    });

    stageWrapEl.addEventListener('dragover', function (e) {
      if (e.dataTransfer && e.dataTransfer.types && Array.prototype.indexOf.call(e.dataTransfer.types, 'Files') !== -1) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
      }
    });

    stageWrapEl.addEventListener('dragleave', function () {
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) {
        stageWrapEl.classList.remove('is-dragover');
      }
    });

    stageWrapEl.addEventListener('drop', function (e) {
      e.preventDefault();
      dragDepth = 0;
      stageWrapEl.classList.remove('is-dragover');
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
        handleFilesUpload(e.dataTransfer.files);
      }
    });
  }

  /* =========================================================================
   * GLOBAL KEYBOARD SHORTCUTS
   * ========================================================================= */

  function isTypingTarget(el) {
    if (!el) return false;
    var tag = el.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (el.isContentEditable) return true;
    if (el.closest && el.closest('.is-editing')) return true;
    return false;
  }

  function bindKeyboardShortcuts() {
    document.addEventListener('keydown', function (e) {
      // Alt+T toggles Light/Dark theme anywhere
      if (e.altKey && !e.ctrlKey && !e.metaKey && (e.key === 't' || e.key === 'T')) {
        e.preventDefault();
        toggleTheme();
        return;
      }

      if (e.key === 'Escape') {
        if (modalRootEl && modalRootEl.classList.contains('is-open')) {
          if (global.WLS_PANELS) global.WLS_PANELS.closeModal();
          return;
        }
        var stEsc = global.WLS_STORE.state;
        if (stEsc.editingLayerId) {
          global.WLS_STORE.setEditingLayer(null);
          return;
        }
        if (stEsc.selectedLayerId) {
          global.WLS_STORE.selectLayer(null);
        }
        return;
      }

      if (isTypingTarget(document.activeElement)) return;
      if (modalRootEl && modalRootEl.classList.contains('is-open')) return;

      var mod = e.ctrlKey || e.metaKey;
      var keyLower = (e.key || '').toLowerCase();

      if (mod && keyLower === 'z' && !e.shiftKey) {
        e.preventDefault();
        if (global.WLS_STORE.undo()) toast('Undone', 'info');
        return;
      }

      if (mod && (keyLower === 'y' || (keyLower === 'z' && e.shiftKey))) {
        e.preventDefault();
        if (global.WLS_STORE.redo()) toast('Redone', 'info');
        return;
      }

      if (mod && keyLower === 'c') {
        if (global.WLS_STORE.copySelectedLayer()) {
          e.preventDefault();
          toast('Layer copied', 'info');
        }
        return;
      }

      if (mod && keyLower === 'v') {
        if (global.WLS_STORE.pasteLayer()) {
          e.preventDefault();
          toast('Layer pasted', 'info');
        }
        return;
      }

      if (mod && keyLower === 'd') {
        var selDup = global.WLS_STORE.getSelectedLayer();
        if (selDup) {
          e.preventDefault();
          global.WLS_STORE.duplicateLayer(selDup.id);
          toast('Layer duplicated', 'info');
        }
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        var selDel = global.WLS_STORE.getSelectedLayer();
        if (selDel) {
          e.preventDefault();
          if (selDel.locked) {
            toast('Unlock layer before deleting', 'warn');
          } else {
            global.WLS_STORE.deleteLayer(selDel.id);
          }
        }
        return;
      }

      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        var selArrow = global.WLS_STORE.getSelectedLayer();
        if (!selArrow) return;
        e.preventDefault();
        if (selArrow.locked) {
          toast('Layer is locked', 'warn');
          return;
        }
        var step = e.shiftKey ? 10 : 2;
        var dx = e.key === 'ArrowLeft' ? -step : (e.key === 'ArrowRight' ? step : 0);
        var dy = e.key === 'ArrowUp' ? -step : (e.key === 'ArrowDown' ? step : 0);
        global.WLS_STORE.updateLayer(selArrow.id, {
          x: Math.round((selArrow.x || 0) + dx),
          y: Math.round((selArrow.y || 0) + dy)
        }, true);
      }
    });
  }

  /* =========================================================================
   * BOOTSTRAP
   * ========================================================================= */

  function bootstrap() {
    if (domInitialized) return;
    domInitialized = true;

    topbarEl = document.getElementById('topbar');
    stageWrapEl = document.getElementById('stageWrap');
    toastRootEl = document.getElementById('toastRoot');
    modalRootEl = document.getElementById('modalRoot');

    var leftDockEl = document.getElementById('leftDock');
    var stageViewportEl = document.getElementById('stageViewport');
    var filmstripEl = document.getElementById('filmstrip');
    var rightInspectorEl = document.getElementById('rightInspector');

    initTheme();
    buildTopbar();

    global.WLS_STORE.init();
    if (global.WLS_CANVAS) {
      global.WLS_CANVAS.init(stageViewportEl, filmstripEl);
    }
    if (global.WLS_PANELS) {
      global.WLS_PANELS.init(leftDockEl, rightInspectorEl, modalRootEl);
    }

    syncTopbar(global.WLS_STORE.state);

    global.WLS_STORE.subscribe(function (state, reason) {
      if (global.WLS_CANVAS) {
        global.WLS_CANVAS.render();
      }
      syncTopbar(state);

      if (global.WLS_PANELS) {
        var skipLeft = (reason === 'layer-update' && state.leftTab !== 'layers') ||
          reason === 'slide-update' ||
          reason === 'project-meta';
        if (!skipLeft) {
          global.WLS_PANELS.renderLeft();
        }
        global.WLS_PANELS.renderRight(reason);
      }
    });

    bindStageDragAndDrop();
    bindKeyboardShortcuts();
  }

  global.WLS_APP = {
    toast: toast,
    setTheme: setTheme,
    toggleTheme: toggleTheme,
    getTheme: getTheme,
    handleFilesUpload: handleFilesUpload
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})(window);
