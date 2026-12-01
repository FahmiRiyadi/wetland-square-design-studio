/* Wetland Square Design Studio — Left Dock, Context Inspector & Modals */
(function (global) {
  'use strict';

  var leftEl = null;
  var rightEl = null;
  var modalEl = null;

  var replaceMode = false;
  var historyArmed = false;
  var exportScale = 1;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function toast(msg, type) {
    if (global.WLS_APP && typeof global.WLS_APP.toast === 'function') {
      global.WLS_APP.toast(msg, type || 'info');
    }
  }

  function getAllPaletteColors() {
    var seen = {};
    var groups = [];
    var palettes = global.WLS_BRAND.PALETTES;
    Object.keys(palettes).forEach(function (key) {
      var pal = palettes[key];
      var list = [];
      pal.colors.forEach(function (c) {
        var upper = c.hex.toUpperCase();
        if (!seen[upper]) {
          seen[upper] = true;
          list.push(c);
        }
      });
      if (list.length) {
        groups.push({ label: pal.label, colors: list });
      }
    });
    return groups;
  }

  function renderSwatchGrid(currentVal, targetKind, propName, includeTransparent) {
    var norm = String(currentVal || '').trim().toUpperCase();
    var groups = getAllPaletteColors();
    var html = '<div class="swatch-grid">';
    if (includeTransparent) {
      var isTrans = !norm || norm === 'TRANSPARENT';
      html += '<button type="button" class="swatch-btn' + (isTrans ? ' is-active' : '') + '" ' +
        'data-swatch-target="' + esc(targetKind) + '" data-swatch-prop="' + esc(propName) + '" data-swatch-val="transparent" ' +
        'title="Transparent" style="background:linear-gradient(135deg,transparent 44%,#EE5631 45%,#EE5631 55%,transparent 56%);"></button>';
    }
    groups.forEach(function (g) {
      g.colors.forEach(function (c) {
        var active = norm === c.hex.toUpperCase();
        html += '<button type="button" class="swatch-btn' + (active ? ' is-active' : '') + '" ' +
          'data-swatch-target="' + esc(targetKind) + '" data-swatch-prop="' + esc(propName) + '" data-swatch-val="' + esc(c.hex) + '" ' +
          'title="' + esc(c.name + ' (' + c.hex + ')') + '" style="background:' + esc(c.hex) + ';"></button>';
      });
    });
    html += '</div>';
    return html;
  }

  function armHistoryOnce() {
    if (!historyArmed) {
      global.WLS_STORE.beginLayerDrag();
      historyArmed = true;
    }
  }

  function disarmHistory() {
    historyArmed = false;
  }

  /* =========================================================================
   * LEFT STUDIO DOCK
   * ========================================================================= */

  var DOCK_TABS = [
    { id: 'templates', label: 'Templates' },
    { id: 'brand', label: 'Brand' },
    { id: 'photos', label: 'Photos' },
    { id: 'text', label: 'Text' },
    { id: 'layers', label: 'Layers' }
  ];

  var PHOTO_CATEGORIES = [
    'All',
    'Lahan Rawa',
    'MPH & Spaces',
    'Events & Community',
    'Wedding',
    'Uploads'
  ];

  function getFilteredPhotos() {
    var state = global.WLS_STORE.state;
    var filter = state.photoFilter || 'All';
    var q = String(state.photoSearch || '').trim().toLowerCase();

    var uploads = (state.uploadedPhotos || []).map(function (p) {
      return Object.assign({}, p, { category: p.category || 'Uploads' });
    });
    var all = uploads.concat(global.WLS_ASSETS.PHOTOS || []);

    return all.filter(function (item) {
      if (filter !== 'All' && item.category !== filter) return false;
      if (q) {
        var hay = (item.title + ' ' + item.category).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function renderPhotoGridHTML() {
    var photos = getFilteredPhotos();
    var selected = global.WLS_STORE.getSelectedLayer();
    var canReplace = selected && selected.type === 'image';

    if (!photos.length) {
      return '<div style="grid-column:1/-1;padding:16px 8px;text-align:center;font-size:12px;color:var(--ink-muted);">No photos match this filter. Try another category or upload a photo.</div>';
    }

    return photos.map(function (ph) {
      return '<div class="photo-card" data-photo-src="' + esc(ph.src) + '" data-photo-title="' + esc(ph.title) + '" title="' + esc(ph.title) + '">' +
        '<img src="' + esc(ph.src) + '" alt="' + esc(ph.title) + '" loading="lazy">' +
        (canReplace
          ? '<button type="button" class="btn btn-primary btn-sm" style="position:absolute;top:4px;right:4px;z-index:2;height:22px;padding:0 7px;font-size:10px;" data-replace-src="' + esc(ph.src) + '">Replace</button>'
          : '') +
        '<div class="photo-card-label">' + esc(ph.title) + '</div>' +
      '</div>';
    }).join('');
  }

  function renderTemplatesTab() {
    var templates = global.WLS_TEMPLATES.TEMPLATES || [];
    var formats = global.WLS_BRAND.FORMATS || {};
    var fmtKeys = ['ig-4x5', 'ig-3x4', 'ig-1x1', 'ig-9x16', 'slide-16x9'];

    var tplHtml = templates.map(function (tpl) {
      return '<button type="button" class="tpl-card" data-tpl-id="' + esc(tpl.id) + '">' +
        '<div style="width:100%;height:88px;overflow:hidden;border-radius:6px;background:var(--bg-muted);">' +
          '<img src="' + esc(tpl.thumb) + '" alt="' + esc(tpl.name) + '" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block;">' +
        '</div>' +
        '<div class="tpl-card-meta" style="display:flex;align-items:center;justify-content:space-between;gap:6px;">' +
          '<span style="color:var(--primary);font-weight:700;">' + esc(tpl.badge) + '</span>' +
          '<span>' + esc(tpl.program) + '</span>' +
        '</div>' +
        '<div class="tpl-card-title">' + esc(tpl.name) + '</div>' +
        '<div style="font-size:11px;color:var(--ink-muted);line-height:1.35;">' + esc(tpl.description) + '</div>' +
      '</button>';
    }).join('');

    var blankHtml = fmtKeys.map(function (k) {
      var f = formats[k];
      if (!f) return '';
      return '<button type="button" class="btn btn-sm" data-blank-format="' + esc(f.id) + '">' +
        esc(f.ratio) + ' · ' + esc(f.short) +
      '</button>';
    }).join('');

    return '<div class="panel-section">' +
        '<div class="panel-title">Official Starter Templates</div>' +
        '<div style="display:flex;flex-direction:column;gap:8px;">' + tplHtml + '</div>' +
      '</div>' +
      '<div class="panel-section">' +
        '<div class="panel-title">Blank Format Starters</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;">' + blankHtml + '</div>' +
      '</div>';
  }

  function renderBrandTab() {
    var logos = global.WLS_ASSETS.LOGOS || [];
    var elements = global.WLS_ASSETS.ELEMENTS || [];
    var partners = global.WLS_ASSETS.PARTNERS || [];
    var shapes = global.WLS_ASSETS.SHAPE_PRESETS || [];

    function assetCards(list, kind) {
      return '<div class="asset-grid">' + list.map(function (item) {
        return '<button type="button" class="asset-card" data-add-asset="' + esc(kind) + '" data-asset-id="' + esc(item.id) + '" title="' + esc(item.subtitle || item.name) + '">' +
          '<img src="' + esc(item.src) + '" alt="' + esc(item.name) + '" loading="lazy">' +
          '<span>' + esc(item.name) + '</span>' +
        '</button>';
      }).join('') + '</div>';
    }

    var shapeHtml = '<div class="asset-grid">' + shapes.map(function (sp) {
      var isScrim = sp.layer.type === 'scrim';
      var previewStyle = isScrim
        ? 'background:linear-gradient(' + (sp.layer.direction === 'to-bottom' ? 'to bottom' : 'to top') + ', rgba(0,0,0,0.78), rgba(0,0,0,0.08));border:1px solid var(--border);'
        : 'background:' + (sp.layer.fillColor === 'transparent' ? 'transparent' : sp.layer.fillColor) +
          ';border:' + (sp.layer.strokeWidth ? sp.layer.strokeWidth + 'px solid ' + sp.layer.strokeColor : '1px solid var(--border-strong)') +
          ';border-radius:' + Math.min(18, sp.layer.borderRadius || 4) + 'px;';
      return '<button type="button" class="asset-card" data-add-shape="' + esc(sp.id) + '">' +
        '<span style="display:block;width:68px;height:28px;' + previewStyle + '"></span>' +
        '<span>' + esc(sp.label) + '</span>' +
      '</button>';
    }).join('') + '</div>';

    return '<div class="panel-section">' +
        '<div class="panel-title">Official Logos</div>' +
        assetCards(logos, 'logo') +
      '</div>' +
      '<div class="panel-section">' +
        '<div class="panel-title">Tetas Studio Elements</div>' +
        assetCards(elements, 'element') +
      '</div>' +
      '<div class="panel-section">' +
        '<div class="panel-title">Partner Logos</div>' +
        assetCards(partners, 'partner') +
      '</div>' +
      '<div class="panel-section">' +
        '<div class="panel-title">Brand Shapes &amp; Scrims</div>' +
        shapeHtml +
      '</div>';
  }

  function renderPhotosTab() {
    var state = global.WLS_STORE.state;
    var selected = global.WLS_STORE.getSelectedLayer();
    var isImgSelected = selected && selected.type === 'image';
    if (!isImgSelected) replaceMode = false;

    var pillsHtml = PHOTO_CATEGORIES.map(function (cat) {
      var active = (state.photoFilter || 'All') === cat;
      return '<button type="button" class="btn btn-sm ' + (active ? 'btn-primary' : 'btn-ghost') + '" data-photo-filter="' + esc(cat) + '">' +
        esc(cat) +
      '</button>';
    }).join('');

    var smartBanner = '';
    if (isImgSelected) {
      smartBanner = '<div style="padding:8px 10px;border-radius:8px;border:1px solid var(--primary);background:var(--primary-soft);display:flex;flex-direction:column;gap:6px;">' +
        '<div style="font-size:11px;color:var(--ink);">Selected: <strong>' + esc(selected.name || 'Image') + '</strong></div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-sm ' + (replaceMode ? 'btn-primary' : '') + '" data-action="toggle-replace-mode">' +
            (replaceMode ? 'Click Photo to Replace: ON' : 'Replace Selected Photo') +
          '</button>' +
          '<button type="button" class="btn btn-sm" data-action="upload-replace-selected">Upload File</button>' +
        '</div>' +
      '</div>';
    }

    return '<div class="panel-section">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
          '<button type="button" class="btn btn-primary btn-sm" style="width:100%;" data-action="upload-photo">+ Upload Photo</button>' +
          '<input type="file" id="wlsPhotoUploadInput" accept="image/*" multiple hidden>' +
        '</div>' +
        smartBanner +
        '<div class="prop-row">' +
          '<input type="text" class="prop-input" id="wlsPhotoSearchInput" placeholder="Search Wetland photos..." value="' + esc(state.photoSearch || '') + '">' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:4px;">' + pillsHtml + '</div>' +
      '</div>' +
      '<div class="panel-section">' +
        '<div class="photo-grid" id="wlsPhotoGrid">' + renderPhotoGridHTML() + '</div>' +
      '</div>';
  }

  var TEXT_PRESETS = [
    {
      id: 'preset-heading',
      label: 'Montserrat Heading',
      preview: 'BOLD *Editorial*',
      build: function (isDark, w) {
        return global.WLS_TEMPLATES.makeText({
          name: 'Montserrat Heading',
          role: 'headline',
          text: 'HEADLINE\n*Accent Word*',
          width: Math.min(936, w - 144),
          height: 160,
          fontFamily: 'Montserrat',
          fontSize: 64,
          fontWeight: '700',
          lineHeight: 1.1,
          color: isDark ? '#FEFCEF' : '#262626',
          accentColor: isDark ? '#FBCB78' : '#EE5631'
        });
      }
    },
    {
      id: 'preset-editorial-pair',
      label: 'Editorial Pair (*Accent*)',
      preview: 'RUANG NYAMAN *Untuk Berkarya*',
      build: function (isDark, w) {
        return global.WLS_TEMPLATES.makeText({
          name: 'Editorial Pair',
          role: 'headline',
          text: 'RUANG NYAMAN\n*Untuk Berkarya*',
          width: Math.min(936, w - 144),
          height: 150,
          fontFamily: 'Montserrat',
          fontSize: 54,
          fontWeight: '700',
          lineHeight: 1.14,
          color: isDark ? '#FEFCEF' : '#262626',
          accentColor: isDark ? '#FBCB78' : '#EE5631'
        });
      }
    },
    {
      id: 'preset-voices-quote',
      label: 'Voices Quote',
      preview: '“Times New Roman *italic* editorial quote”',
      build: function (isDark, w) {
        return global.WLS_TEMPLATES.makeText({
          name: 'Voices Quote',
          role: 'body',
          text: '“Cerita hangat dari *Lahan Rawa* setiap sore — tempat ide dan komunitas bertemu.”',
          width: Math.min(936, w - 144),
          height: 220,
          fontFamily: 'Times New Roman',
          fontSize: 44,
          fontWeight: '400',
          lineHeight: 1.32,
          color: isDark ? '#FEFCEF' : '#262626',
          accentColor: isDark ? '#FBCB78' : '#EE5631'
        });
      }
    },
    {
      id: 'preset-body',
      label: 'Open Sans Body',
      preview: 'Clean, readable paragraph copy',
      build: function (isDark, w) {
        return global.WLS_TEMPLATES.makeText({
          name: 'Body Copy',
          role: 'body',
          text: 'Lahan Rawa di Wetland Square terbuka gratis setiap hari untuk bekerja, berdiskusi, atau menikmati suasana sore.',
          width: Math.min(936, w - 144),
          height: 130,
          fontFamily: 'Open Sans',
          fontSize: 28,
          fontWeight: '400',
          lineHeight: 1.45,
          color: isDark ? '#FEFCEF' : '#262626',
          accentColor: isDark ? '#FBCB78' : '#EE5631'
        });
      }
    },
    {
      id: 'preset-pill',
      label: 'Pill Badge',
      preview: 'WETLAND SQUARE',
      build: function () {
        return global.WLS_TEMPLATES.makeText({
          name: 'Pill Badge',
          role: 'badge',
          text: 'WETLAND SQUARE',
          width: 340,
          height: 50,
          fontFamily: 'Montserrat',
          fontSize: 18,
          fontWeight: '700',
          letterSpacing: 1.5,
          align: 'center',
          color: '#FFFFFF',
          bgColor: '#EE5631',
          paddingX: 20,
          paddingY: 12,
          borderRadius: 999
        });
      }
    }
  ];

  function renderTextTab() {
    var presetsHtml = TEXT_PRESETS.map(function (p) {
      return '<button type="button" class="tpl-card" data-text-preset="' + esc(p.id) + '">' +
        '<div class="tpl-card-title">' + esc(p.label) + '</div>' +
        '<div class="tpl-card-meta">' + esc(p.preview) + '</div>' +
      '</button>';
    }).join('');

    var copyHtml = (global.WLS_BRAND.COPY_BANK || []).map(function (item) {
      return '<button type="button" class="tpl-card" data-copy-id="' + esc(item.id) + '">' +
        '<div class="tpl-card-meta" style="color:var(--primary);font-weight:700;">' + esc(item.category) + '</div>' +
        '<div class="tpl-card-title">' + esc(item.title) + '</div>' +
        '<div class="tpl-card-meta" style="white-space:pre-line;line-height:1.35;">' + esc(item.text) + '</div>' +
      '</button>';
    }).join('');

    return '<div class="panel-section">' +
        '<div class="panel-title">Typography Presets</div>' +
        '<div style="display:flex;flex-direction:column;gap:7px;">' + presetsHtml + '</div>' +
      '</div>' +
      '<div class="panel-section">' +
        '<div class="panel-title">Official CTA &amp; RSVP Snippets</div>' +
        '<div style="display:flex;flex-direction:column;gap:7px;">' + copyHtml + '</div>' +
      '</div>';
  }

  function renderLayersTab() {
    var slide = global.WLS_STORE.getActiveSlide();
    var selectedId = global.WLS_STORE.state.selectedLayerId;
    if (!slide || !slide.layers.length) {
      return '<div class="panel-section"><div style="padding:14px 4px;font-size:12px;color:var(--ink-muted);">No layers on this slide yet.</div></div>';
    }

    var rows = '';
    for (var i = slide.layers.length - 1; i >= 0; i--) {
      var lyr = slide.layers[i];
      var isSel = lyr.id === selectedId;
      var isHidden = lyr.visible === false;
      var typeTag = lyr.type === 'text' ? 'TXT'
        : lyr.type === 'scrim' ? 'SCR'
        : lyr.type === 'shape' ? 'SHP'
        : (lyr.assetRole === 'logo' ? 'LGO' : 'IMG');
      var label = lyr.name || (lyr.type === 'text' ? String(lyr.text || '').slice(0, 22) : lyr.type);

      rows += '<div class="layer-row' + (isSel ? ' is-active' : '') + '" style="' + (isHidden ? 'opacity:0.55;' : '') + '" data-layer-id="' + esc(lyr.id) + '">' +
        '<span style="font-size:9.5px;font-weight:700;padding:2px 4px;border-radius:4px;background:var(--bg-muted);color:var(--ink-muted);flex-shrink:0;">' + typeTag + '</span>' +
        '<span class="layer-row-name" title="' + esc(label) + '">' + esc(label) + '</span>' +
        '<div style="display:flex;align-items:center;gap:2px;flex-shrink:0;">' +
          '<button type="button" class="btn btn-ghost btn-icon btn-sm" data-lyr-act="vis" title="' + (isHidden ? 'Show' : 'Hide') + '">' + (isHidden ? '🚫' : '👁') + '</button>' +
          '<button type="button" class="btn btn-ghost btn-icon btn-sm" data-lyr-act="lock" title="' + (lyr.locked ? 'Unlock' : 'Lock') + '">' + (lyr.locked ? '🔒' : '🔓') + '</button>' +
          '<button type="button" class="btn btn-ghost btn-icon btn-sm" data-lyr-act="up" title="Move Up">↑</button>' +
          '<button type="button" class="btn btn-ghost btn-icon btn-sm" data-lyr-act="down" title="Move Down">↓</button>' +
          '<button type="button" class="btn btn-ghost btn-icon btn-sm" data-lyr-act="dup" title="Duplicate">⧉</button>' +
          '<button type="button" class="btn btn-ghost btn-icon btn-sm" data-lyr-act="del" title="Delete">✕</button>' +
        '</div>' +
      '</div>';
    }

    return '<div class="panel-section">' +
      '<div class="panel-title">Layer Stack (Top → Bottom)</div>' +
      '<div style="display:flex;flex-direction:column;gap:5px;">' + rows + '</div>' +
    '</div>';
  }

  function renderLeft() {
    if (!leftEl) return;
    var state = global.WLS_STORE.state;
    var activeTab = state.leftTab || 'templates';

    // Preserve photo search input focus while typing
    var activeEl = document.activeElement;
    if (activeTab === 'photos' && activeEl && activeEl.id === 'wlsPhotoSearchInput' && leftEl.contains(activeEl)) {
      var gridEl = leftEl.querySelector('#wlsPhotoGrid');
      if (gridEl) {
        gridEl.innerHTML = renderPhotoGridHTML();
        return;
      }
    }

    var tabsHtml = '<div class="dock-tabs">' + DOCK_TABS.map(function (t) {
      return '<button type="button" class="dock-tab' + (activeTab === t.id ? ' is-active' : '') + '" data-dock-tab="' + t.id + '">' +
        esc(t.label) +
      '</button>';
    }).join('') + '</div>';

    var bodyHtml = '';
    if (activeTab === 'templates') bodyHtml = renderTemplatesTab();
    else if (activeTab === 'brand') bodyHtml = renderBrandTab();
    else if (activeTab === 'photos') bodyHtml = renderPhotosTab();
    else if (activeTab === 'text') bodyHtml = renderTextTab();
    else if (activeTab === 'layers') bodyHtml = renderLayersTab();

    leftEl.innerHTML = tabsHtml + '<div class="dock-body">' + bodyHtml + '</div>';
  }

  function bindLeftEvents() {
    if (!leftEl) return;

    leftEl.addEventListener('click', function (e) {
      var tabBtn = e.target.closest('[data-dock-tab]');
      if (tabBtn) {
        global.WLS_STORE.setUI({ leftTab: tabBtn.getAttribute('data-dock-tab') });
        return;
      }

      var tplBtn = e.target.closest('[data-tpl-id]');
      if (tplBtn) {
        var tplId = tplBtn.getAttribute('data-tpl-id');
        global.WLS_STORE.loadTemplate(tplId);
        if (global.WLS_CANVAS) global.WLS_CANVAS.fitToViewport();
        toast('Template loaded', 'success');
        return;
      }

      var blankBtn = e.target.closest('[data-blank-format]');
      if (blankBtn) {
        var fmtId = blankBtn.getAttribute('data-blank-format');
        var curProg = (global.WLS_STORE.state.project && global.WLS_STORE.state.project.program) || 'Wetland Field Notes';
        global.WLS_STORE.newBlank(fmtId, curProg);
        if (global.WLS_CANVAS) global.WLS_CANVAS.fitToViewport();
        toast('Created blank ' + fmtId + ' design', 'info');
        return;
      }

      var assetBtn = e.target.closest('[data-add-asset]');
      if (assetBtn) {
        var kind = assetBtn.getAttribute('data-add-asset');
        var assetId = assetBtn.getAttribute('data-asset-id');
        var list = kind === 'logo' ? global.WLS_ASSETS.LOGOS
          : kind === 'element' ? global.WLS_ASSETS.ELEMENTS
          : global.WLS_ASSETS.PARTNERS;
        var item = (list || []).find(function (x) { return x.id === assetId; });
        if (!item) return;
        var proj = global.WLS_STORE.state.project;
        var x = Math.round((proj.width - item.width) / 2);
        var y = Math.round((proj.height - item.height) / 2);
        var layer = kind === 'logo'
          ? global.WLS_TEMPLATES.makeLogo({ name: item.name, src: item.src, width: item.width, height: item.height, x: x, y: y })
          : global.WLS_TEMPLATES.makeElement({ name: item.name, src: item.src, width: item.width, height: item.height, x: x, y: y, opacity: 1 });
        global.WLS_STORE.addLayer(layer);
        toast('Added ' + item.name, 'info');
        return;
      }

      var shapeBtn = e.target.closest('[data-add-shape]');
      if (shapeBtn) {
        var spId = shapeBtn.getAttribute('data-add-shape');
        var sp = (global.WLS_ASSETS.SHAPE_PRESETS || []).find(function (s) { return s.id === spId; });
        if (!sp) return;
        var projS = global.WLS_STORE.state.project;
        var cloneLyr = JSON.parse(JSON.stringify(sp.layer));
        if (cloneLyr.type === 'scrim') {
          cloneLyr.width = projS.width;
          if (cloneLyr.direction === 'to-bottom') {
            cloneLyr.y = 0;
            cloneLyr.height = Math.round(projS.height * 0.36);
          } else {
            cloneLyr.height = Math.round(projS.height * 0.54);
            cloneLyr.y = projS.height - cloneLyr.height;
          }
        } else {
          cloneLyr = global.WLS_TEMPLATES.makeShape(cloneLyr);
          delete cloneLyr.x;
          delete cloneLyr.y;
        }
        global.WLS_STORE.addLayer(cloneLyr);
        toast('Added ' + sp.label, 'info');
        return;
      }

      var filterBtn = e.target.closest('[data-photo-filter]');
      if (filterBtn) {
        global.WLS_STORE.setUI({ photoFilter: filterBtn.getAttribute('data-photo-filter') });
        return;
      }

      var actBtn = e.target.closest('[data-action]');
      if (actBtn) {
        var act = actBtn.getAttribute('data-action');
        if (act === 'upload-photo') {
          var upInput = leftEl.querySelector('#wlsPhotoUploadInput');
          if (upInput) {
            upInput.removeAttribute('data-replace-target');
            upInput.click();
          }
          return;
        }
        if (act === 'upload-replace-selected') {
          var selLyr = global.WLS_STORE.getSelectedLayer();
          var upIn = leftEl.querySelector('#wlsPhotoUploadInput');
          if (selLyr && upIn) {
            upIn.setAttribute('data-replace-target', selLyr.id);
            upIn.click();
          }
          return;
        }
        if (act === 'toggle-replace-mode') {
          replaceMode = !replaceMode;
          renderLeft();
          return;
        }
      }

      var replaceChip = e.target.closest('[data-replace-src]');
      if (replaceChip) {
        e.stopPropagation();
        var selImg = global.WLS_STORE.getSelectedLayer();
        if (selImg && selImg.type === 'image') {
          global.WLS_STORE.updateLayer(selImg.id, { src: replaceChip.getAttribute('data-replace-src') }, true);
          replaceMode = false;
          toast('Image replaced', 'success');
        }
        return;
      }

      var photoCard = e.target.closest('.photo-card[data-photo-src]');
      if (photoCard) {
        var src = photoCard.getAttribute('data-photo-src');
        var title = photoCard.getAttribute('data-photo-title') || 'Photo';
        var curSel = global.WLS_STORE.getSelectedLayer();
        if (replaceMode && curSel && curSel.type === 'image') {
          global.WLS_STORE.updateLayer(curSel.id, { src: src }, true);
          replaceMode = false;
          toast('Replaced image with ' + title, 'success');
        } else {
          var pr = global.WLS_STORE.state.project;
          var pw = Math.round(pr.width * 0.78);
          var ph = Math.round(pw * 0.68);
          global.WLS_STORE.addLayer(global.WLS_TEMPLATES.makePhoto({
            name: title,
            src: src,
            width: pw,
            height: ph,
            x: Math.round((pr.width - pw) / 2),
            y: Math.round((pr.height - ph) / 2)
          }));
          toast('Added photo: ' + title, 'info');
        }
        return;
      }

      var presetBtn = e.target.closest('[data-text-preset]');
      if (presetBtn) {
        var pid = presetBtn.getAttribute('data-text-preset');
        var preset = TEXT_PRESETS.find(function (p) { return p.id === pid; });
        if (!preset) return;
        var sl = global.WLS_STORE.getActiveSlide();
        var prj = global.WLS_STORE.state.project;
        var isDark = global.WLS_BRAND.isDarkColor((sl && sl.bgColor) || '#FEFCEF');
        var newTxt = preset.build(isDark, prj.width);
        delete newTxt.x;
        delete newTxt.y;
        global.WLS_STORE.addLayer(newTxt);
        toast('Added ' + preset.label, 'info');
        return;
      }

      var copyBtn = e.target.closest('[data-copy-id]');
      if (copyBtn) {
        var cid = copyBtn.getAttribute('data-copy-id');
        var itemC = (global.WLS_BRAND.COPY_BANK || []).find(function (c) { return c.id === cid; });
        if (!itemC) return;
        var slC = global.WLS_STORE.getActiveSlide();
        var prjC = global.WLS_STORE.state.project;
        var isDarkC = global.WLS_BRAND.isDarkColor((slC && slC.bgColor) || '#FEFCEF');
        var copyLayer = global.WLS_TEMPLATES.makeText({
          name: itemC.title,
          role: itemC.category === 'Official Contact' ? 'footer' : 'body',
          text: itemC.text,
          width: Math.min(936, prjC.width - 144),
          height: itemC.text.length > 90 ? 150 : 96,
          fontFamily: 'Open Sans',
          fontSize: itemC.category === 'Official Contact' ? 22 : 26,
          fontWeight: itemC.category === 'Official Contact' ? '600' : '400',
          lineHeight: 1.45,
          color: isDarkC ? '#FEFCEF' : '#262626',
          accentColor: isDarkC ? '#FBCB78' : '#EE5631'
        });
        delete copyLayer.x;
        delete copyLayer.y;
        global.WLS_STORE.addLayer(copyLayer);
        toast('Inserted: ' + itemC.title, 'info');
        return;
      }

      var lyrActBtn = e.target.closest('[data-lyr-act]');
      if (lyrActBtn) {
        e.stopPropagation();
        var row = lyrActBtn.closest('.layer-row');
        if (!row) return;
        var lid = row.getAttribute('data-layer-id');
        var lyrAct = lyrActBtn.getAttribute('data-lyr-act');
        var slide = global.WLS_STORE.getActiveSlide();
        var target = slide && slide.layers.find(function (l) { return l.id === lid; });
        if (!target) return;

        if (lyrAct === 'vis') global.WLS_STORE.updateLayer(lid, { visible: target.visible === false }, true);
        else if (lyrAct === 'lock') global.WLS_STORE.updateLayer(lid, { locked: !target.locked }, true);
        else if (lyrAct === 'up') global.WLS_STORE.reorderLayer(lid, 'forward');
        else if (lyrAct === 'down') global.WLS_STORE.reorderLayer(lid, 'backward');
        else if (lyrAct === 'dup') global.WLS_STORE.duplicateLayer(lid);
        else if (lyrAct === 'del') global.WLS_STORE.deleteLayer(lid);
        return;
      }

      var lyrRow = e.target.closest('.layer-row[data-layer-id]');
      if (lyrRow) {
        global.WLS_STORE.selectLayer(lyrRow.getAttribute('data-layer-id'));
      }
    });

    leftEl.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'wlsPhotoSearchInput') {
        global.WLS_STORE.setUI({ photoSearch: e.target.value });
      }
    });

    leftEl.addEventListener('change', function (e) {
      if (e.target && e.target.id === 'wlsPhotoUploadInput') {
        var files = e.target.files;
        var replaceId = e.target.getAttribute('data-replace-target') || null;
        if (files && files.length && global.WLS_APP) {
          global.WLS_APP.handleFilesUpload(files, replaceId);
        }
        e.target.value = '';
        e.target.removeAttribute('data-replace-target');
      }
    });
  }

  /* =========================================================================
   * RIGHT CONTEXT-AWARE INSPECTOR
   * ========================================================================= */

  function renderSlideInspector(project, slide) {
    var formats = global.WLS_BRAND.FORMATS || {};
    var formatOptions = Object.keys(formats).map(function (k) {
      var f = formats[k];
      return '<option value="' + esc(f.id) + '"' + (project.formatId === f.id ? ' selected' : '') + '>' +
        esc(f.label) + ' (' + f.width + '×' + f.height + ')' +
      '</option>';
    }).join('');

    var bgHex = String(slide.bgColor || '#FEFCEF').toUpperCase();
    var qa = global.WLS_BRAND.runBrandQA(project);
    var qaColor = qa.score >= 85 ? 'var(--success)' : (qa.score >= 60 ? 'var(--warning)' : 'var(--danger)');

    return '<div class="panel-section">' +
        '<div class="panel-title">Slide &amp; Project</div>' +
        '<div class="prop-row">' +
          '<label>Canvas Format</label>' +
          '<select class="prop-select" data-proj-prop="formatId">' + formatOptions + '</select>' +
        '</div>' +
        '<div class="prop-row">' +
          '<label>Slide Background Palette</label>' +
          renderSwatchGrid(bgHex, 'slide', 'bgColor', false) +
        '</div>' +
        '<div class="prop-grid-2">' +
          '<div class="prop-row">' +
            '<label>Hex Color</label>' +
            '<input type="text" class="prop-input" data-slide-prop="bgColor" value="' + esc(bgHex) + '" maxlength="7">' +
          '</div>' +
          '<div class="prop-row">' +
            '<label>Pattern</label>' +
            '<select class="prop-select" data-slide-prop="bgPattern">' +
              '<option value="none"' + ((slide.bgPattern || 'none') === 'none' ? ' selected' : '') + '>None</option>' +
              '<option value="dots"' + (slide.bgPattern === 'dots' ? ' selected' : '') + '>Subtle Dots</option>' +
              '<option value="grid"' + (slide.bgPattern === 'grid' ? ' selected' : '') + '>Editorial Grid</option>' +
            '</select>' +
          '</div>' +
        '</div>' +
        '<div class="prop-grid-2" style="margin-top:4px;">' +
          '<button type="button" class="btn btn-sm" data-slide-act="dup">Duplicate Slide</button>' +
          '<button type="button" class="btn btn-sm" data-slide-act="del"' + (project.slides.length <= 1 ? ' disabled' : '') + '>Delete Slide</button>' +
        '</div>' +
      '</div>' +
      '<div class="panel-section">' +
        '<div class="panel-title">Quick Brand QA</div>' +
        '<div class="qa-score">' +
          '<span style="color:' + qaColor + ';">' + qa.score + '<span style="font-size:12px;font-weight:600;color:var(--ink-muted);">/100</span></span>' +
          '<button type="button" class="btn btn-primary btn-sm" data-action="open-qa">Full QA</button>' +
        '</div>' +
        '<div style="font-size:11.5px;color:var(--ink-muted);">' +
          qa.issues.length + ' notice' + (qa.issues.length === 1 ? '' : 's') + ' · ' + qa.passed.length + ' check' + (qa.passed.length === 1 ? '' : 's') + ' passed' +
        '</div>' +
      '</div>';
  }

  function renderTextControls(layer) {
    var fonts = global.WLS_BRAND.FONTS || [];
    var fontOpts = fonts.map(function (f) {
      return '<option value="' + esc(f.id) + '"' + (layer.fontFamily === f.id ? ' selected' : '') + '>' + esc(f.label) + '</option>';
    }).join('');

    var weights = ['400', '500', '600', '700', '800'];
    var weightOpts = weights.map(function (w) {
      return '<option value="' + w + '"' + (String(layer.fontWeight || '400') === w ? ' selected' : '') + '>' + w + '</option>';
    }).join('');

    return '<div class="panel-section">' +
        '<div class="panel-title">Typography</div>' +
        '<div class="prop-row">' +
          '<label><span>Text Content</span><span style="font-weight:400;font-size:10px;">*italic accent*</span></label>' +
          '<textarea class="prop-input" rows="3" data-lyr-prop="text">' + esc(layer.text || '') + '</textarea>' +
        '</div>' +
        '<div class="prop-row">' +
          '<label>Font Family</label>' +
          '<select class="prop-select" data-lyr-prop="fontFamily">' + fontOpts + '</select>' +
        '</div>' +
        '<div class="prop-grid-2">' +
          '<div class="prop-row">' +
            '<label>Size (px)</label>' +
            '<input type="number" class="prop-input" min="8" max="260" data-lyr-num="fontSize" value="' + Math.round(layer.fontSize || 32) + '">' +
          '</div>' +
          '<div class="prop-row">' +
            '<label>Weight</label>' +
            '<select class="prop-select" data-lyr-prop="fontWeight">' + weightOpts + '</select>' +
          '</div>' +
        '</div>' +
        '<div class="prop-grid-2">' +
          '<div class="prop-row">' +
            '<label><span>Line Height</span><span data-val-for="lineHeight">' + Number(layer.lineHeight || 1.35).toFixed(2) + '</span></label>' +
            '<input type="range" class="prop-range" min="0.9" max="2.2" step="0.05" data-lyr-range="lineHeight" value="' + (layer.lineHeight || 1.35) + '">' +
          '</div>' +
          '<div class="prop-row">' +
            '<label><span>Tracking</span><span data-val-for="letterSpacing">' + (layer.letterSpacing || 0) + 'px</span></label>' +
            '<input type="range" class="prop-range" min="-2" max="12" step="0.5" data-lyr-range="letterSpacing" value="' + (layer.letterSpacing || 0) + '">' +
          '</div>' +
        '</div>' +
        '<div class="prop-row">' +
          '<label>Alignment</label>' +
          '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;">' +
            ['left', 'center', 'right'].map(function (al) {
              return '<button type="button" class="btn btn-sm ' + ((layer.align || 'left') === al ? 'btn-primary' : '') + '" data-lyr-set="align:' + al + '">' + al.toUpperCase() + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="prop-row">' +
          '<label>Text Color</label>' +
          renderSwatchGrid(layer.color || '#262626', 'layer', 'color', false) +
        '</div>' +
        '<div class="prop-row">' +
          '<label>*Accent* Color</label>' +
          renderSwatchGrid(layer.accentColor || '#EE5631', 'layer', 'accentColor', false) +
        '</div>' +
      '</div>' +
      '<div class="panel-section">' +
        '<div class="panel-title">Badge / Container</div>' +
        '<div class="prop-row">' +
          '<label>Badge Background</label>' +
          renderSwatchGrid(layer.bgColor || 'transparent', 'layer', 'bgColor', true) +
        '</div>' +
        '<div class="prop-row">' +
          '<label>Badge Border</label>' +
          renderSwatchGrid(layer.borderColor || 'transparent', 'layer', 'borderColor', true) +
        '</div>' +
        '<div class="prop-grid-2">' +
          '<div class="prop-row">' +
            '<label>Border Width</label>' +
            '<input type="number" class="prop-input" min="0" max="20" data-lyr-num="borderWidth" value="' + Math.round(layer.borderWidth || 0) + '">' +
          '</div>' +
          '<div class="prop-row">' +
            '<label>Corner Radius</label>' +
            '<input type="number" class="prop-input" min="0" max="999" data-lyr-num="borderRadius" value="' + Math.round(layer.borderRadius || 0) + '">' +
          '</div>' +
        '</div>' +
        '<div class="prop-grid-2">' +
          '<div class="prop-row">' +
            '<label>Padding X</label>' +
            '<input type="number" class="prop-input" min="0" max="120" data-lyr-num="paddingX" value="' + Math.round(layer.paddingX || 0) + '">' +
          '</div>' +
          '<div class="prop-row">' +
            '<label>Padding Y</label>' +
            '<input type="number" class="prop-input" min="0" max="120" data-lyr-num="paddingY" value="' + Math.round(layer.paddingY || 0) + '">' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function renderImageControls(layer) {
    var masks = global.WLS_ASSETS.MASKS || [];
    var maskOpts = masks.map(function (m) {
      return '<option value="' + esc(m.id) + '"' + ((layer.mask || 'none') === m.id ? ' selected' : '') + '>' + esc(m.label) + '</option>';
    }).join('');

    var isPhoto = layer.assetRole === 'photo';
    var gradingHtml = '';
    if (isPhoto) {
      gradingHtml = '<div class="panel-section">' +
        '<div class="panel-title">Photo Color Grading</div>' +
        '<div class="prop-row">' +
          '<label><span>Brightness</span><span data-val-for="brightness">' + Math.round(layer.brightness != null ? layer.brightness : 100) + '%</span></label>' +
          '<input type="range" class="prop-range" min="50" max="150" step="1" data-lyr-range="brightness" value="' + (layer.brightness != null ? layer.brightness : 100) + '">' +
        '</div>' +
        '<div class="prop-row">' +
          '<label><span>Contrast</span><span data-val-for="contrast">' + Math.round(layer.contrast != null ? layer.contrast : 100) + '%</span></label>' +
          '<input type="range" class="prop-range" min="50" max="150" step="1" data-lyr-range="contrast" value="' + (layer.contrast != null ? layer.contrast : 100) + '">' +
        '</div>' +
        '<div class="prop-row">' +
          '<label><span>Saturation</span><span data-val-for="saturate">' + Math.round(layer.saturate != null ? layer.saturate : 100) + '%</span></label>' +
          '<input type="range" class="prop-range" min="0" max="180" step="1" data-lyr-range="saturate" value="' + (layer.saturate != null ? layer.saturate : 100) + '">' +
        '</div>' +
        '<div class="prop-row">' +
          '<label><span>Warmth</span><span data-val-for="warmth">' + Math.round(layer.warmth != null ? layer.warmth : 0) + '%</span></label>' +
          '<input type="range" class="prop-range" min="0" max="60" step="1" data-lyr-range="warmth" value="' + (layer.warmth != null ? layer.warmth : 0) + '">' +
        '</div>' +
        '<button type="button" class="btn btn-sm" data-action="reset-photo-filters">Reset Grading</button>' +
      '</div>';
    }

    return '<div class="panel-section">' +
        '<div class="panel-title">Image &amp; Mask</div>' +
        '<div class="prop-grid-2">' +
          '<button type="button" class="btn btn-primary btn-sm" data-action="quick-replace-image">Replace File…</button>' +
          '<button type="button" class="btn btn-sm" data-action="open-photos-tab">Browse Catalog</button>' +
        '</div>' +
        '<input type="file" id="wlsQuickReplaceInput" accept="image/*" hidden>' +
        '<div class="prop-grid-2">' +
          '<div class="prop-row">' +
            '<label>Frame Mask</label>' +
            '<select class="prop-select" data-lyr-prop="mask">' + maskOpts + '</select>' +
          '</div>' +
          '<div class="prop-row">' +
            '<label>Fit Mode</label>' +
            '<select class="prop-select" data-lyr-prop="fit">' +
              '<option value="cover"' + ((layer.fit || 'cover') === 'cover' ? ' selected' : '') + '>Cover (Crop)</option>' +
              '<option value="contain"' + (layer.fit === 'contain' ? ' selected' : '') + '>Contain (Fit)</option>' +
            '</select>' +
          '</div>' +
        '</div>' +
        '<div class="prop-row">' +
          '<label><span>Focal Zoom</span><span data-val-for="photoZoom">' + Number(layer.photoZoom || 1).toFixed(2) + 'x</span></label>' +
          '<input type="range" class="prop-range" min="1" max="2.5" step="0.05" data-lyr-range="photoZoom" value="' + (layer.photoZoom || 1) + '">' +
        '</div>' +
        '<div class="prop-grid-2">' +
          '<div class="prop-row">' +
            '<label><span>Pan X</span><span data-val-for="photoX">' + Math.round(layer.photoX != null ? layer.photoX : 50) + '%</span></label>' +
            '<input type="range" class="prop-range" min="0" max="100" step="1" data-lyr-range="photoX" value="' + (layer.photoX != null ? layer.photoX : 50) + '">' +
          '</div>' +
          '<div class="prop-row">' +
            '<label><span>Pan Y</span><span data-val-for="photoY">' + Math.round(layer.photoY != null ? layer.photoY : 50) + '%</span></label>' +
            '<input type="range" class="prop-range" min="0" max="100" step="1" data-lyr-range="photoY" value="' + (layer.photoY != null ? layer.photoY : 50) + '">' +
          '</div>' +
        '</div>' +
      '</div>' +
      gradingHtml;
  }

  function renderShapeControls(layer) {
    return '<div class="panel-section">' +
      '<div class="panel-title">Shape Style</div>' +
      '<div class="prop-row">' +
        '<label>Fill Color</label>' +
        renderSwatchGrid(layer.fillColor || '#EE5631', 'layer', 'fillColor', true) +
      '</div>' +
      '<div class="prop-row">' +
        '<label>Border Color</label>' +
        renderSwatchGrid(layer.strokeColor || 'transparent', 'layer', 'strokeColor', true) +
      '</div>' +
      '<div class="prop-grid-2">' +
        '<div class="prop-row">' +
          '<label>Stroke Width</label>' +
          '<input type="number" class="prop-input" min="0" max="40" data-lyr-num="strokeWidth" value="' + Math.round(layer.strokeWidth || 0) + '">' +
        '</div>' +
        '<div class="prop-row">' +
          '<label>Corner Radius</label>' +
          '<input type="number" class="prop-input" min="0" max="999" data-lyr-num="borderRadius" value="' + Math.round(layer.borderRadius || 0) + '">' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function renderScrimControls(layer) {
    return '<div class="panel-section">' +
      '<div class="panel-title">Gradient Scrim</div>' +
      '<div class="prop-row">' +
        '<label>Direction</label>' +
        '<select class="prop-select" data-lyr-prop="direction">' +
          '<option value="to-top"' + ((layer.direction || 'to-top') === 'to-top' ? ' selected' : '') + '>Bottom → Top (Fade Up)</option>' +
          '<option value="to-bottom"' + (layer.direction === 'to-bottom' ? ' selected' : '') + '>Top → Bottom (Fade Down)</option>' +
        '</select>' +
      '</div>' +
      '<div class="prop-row">' +
        '<label>Scrim Color</label>' +
        renderSwatchGrid(layer.color || '#000000', 'layer', 'color', false) +
      '</div>' +
      '<div class="prop-row">' +
        '<label><span>Max Opacity</span><span data-val-for="maxOpacity">' + Math.round((layer.maxOpacity != null ? layer.maxOpacity : 0.72) * 100) + '%</span></label>' +
        '<input type="range" class="prop-range" min="0.1" max="1" step="0.02" data-lyr-range="maxOpacity" value="' + (layer.maxOpacity != null ? layer.maxOpacity : 0.72) + '">' +
      '</div>' +
    '</div>';
  }

  function renderLayerInspector(layer) {
    var opPct = Math.round((typeof layer.opacity === 'number' ? layer.opacity : 1) * 100);
    var rotDeg = Math.round(layer.rotation || 0);

    var commonHtml = '<div class="panel-section">' +
        '<div class="panel-title">' +
          '<span>Layer Properties</span>' +
          '<span style="font-size:10px;padding:1px 6px;border-radius:4px;background:var(--bg-muted);color:var(--ink);">' + esc(layer.type.toUpperCase()) + '</span>' +
        '</div>' +
        '<div class="prop-row">' +
          '<label>Name</label>' +
          '<input type="text" class="prop-input" data-lyr-prop="name" value="' + esc(layer.name || '') + '">' +
        '</div>' +
        '<div class="prop-grid-2">' +
          '<div class="prop-row"><label>X</label><input type="number" class="prop-input" data-lyr-num="x" value="' + Math.round(layer.x || 0) + '"></div>' +
          '<div class="prop-row"><label>Y</label><input type="number" class="prop-input" data-lyr-num="y" value="' + Math.round(layer.y || 0) + '"></div>' +
          '<div class="prop-row"><label>Width</label><input type="number" class="prop-input" min="4" data-lyr-num="width" value="' + Math.round(layer.width || 100) + '"></div>' +
          '<div class="prop-row"><label>Height</label><input type="number" class="prop-input" min="4" data-lyr-num="height" value="' + Math.round(layer.height || 100) + '"></div>' +
        '</div>' +
        '<div class="prop-row">' +
          '<label>Align to Canvas</label>' +
          '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;">' +
            '<button type="button" class="btn btn-sm" data-align="left" title="Align Left (72px)">⫷ Left</button>' +
            '<button type="button" class="btn btn-sm" data-align="center-x" title="Center Horizontally">⫿ C-X</button>' +
            '<button type="button" class="btn btn-sm" data-align="right" title="Align Right (72px)">⫸ Right</button>' +
            '<button type="button" class="btn btn-sm" data-align="top" title="Align Top (72px)">⤒ Top</button>' +
            '<button type="button" class="btn btn-sm" data-align="center-y" title="Center Vertically">⊟ C-Y</button>' +
            '<button type="button" class="btn btn-sm" data-align="bottom" title="Align Bottom (72px)">⤓ Bottom</button>' +
          '</div>' +
        '</div>' +
        '<div class="prop-row">' +
          '<label><span>Opacity</span><span data-val-for="opacity">' + opPct + '%</span></label>' +
          '<input type="range" class="prop-range" min="0" max="1" step="0.02" data-lyr-range="opacity" value="' + (typeof layer.opacity === 'number' ? layer.opacity : 1) + '">' +
        '</div>' +
        '<div class="prop-row">' +
          '<label><span>Rotation</span><span data-val-for="rotation">' + rotDeg + '°</span></label>' +
          '<input type="range" class="prop-range" min="-180" max="180" step="1" data-lyr-range="rotation" value="' + rotDeg + '">' +
        '</div>' +
        '<div class="prop-row">' +
          '<label>Z-Order</label>' +
          '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;">' +
            '<button type="button" class="btn btn-sm" data-order="front">Front</button>' +
            '<button type="button" class="btn btn-sm" data-order="forward">Fwd</button>' +
            '<button type="button" class="btn btn-sm" data-order="backward">Backw</button>' +
            '<button type="button" class="btn btn-sm" data-order="back">Back</button>' +
          '</div>' +
        '</div>' +
        '<div class="prop-grid-2">' +
          '<button type="button" class="btn btn-sm" data-action="dup-layer">Duplicate</button>' +
          '<button type="button" class="btn btn-sm" style="color:var(--danger);border-color:var(--danger-soft);" data-action="del-layer">Delete</button>' +
        '</div>' +
      '</div>';

    var specificHtml = '';
    if (layer.type === 'text') specificHtml = renderTextControls(layer);
    else if (layer.type === 'image') specificHtml = renderImageControls(layer);
    else if (layer.type === 'shape') specificHtml = renderShapeControls(layer);
    else if (layer.type === 'scrim') specificHtml = renderScrimControls(layer);

    return commonHtml + specificHtml;
  }

  function syncActiveInspectorReadouts(layer) {
    if (!rightEl || !layer) return;
    var map = {
      opacity: Math.round((typeof layer.opacity === 'number' ? layer.opacity : 1) * 100) + '%',
      rotation: Math.round(layer.rotation || 0) + '°',
      lineHeight: Number(layer.lineHeight || 1.35).toFixed(2),
      letterSpacing: (layer.letterSpacing || 0) + 'px',
      photoZoom: Number(layer.photoZoom || 1).toFixed(2) + 'x',
      photoX: Math.round(layer.photoX != null ? layer.photoX : 50) + '%',
      photoY: Math.round(layer.photoY != null ? layer.photoY : 50) + '%',
      brightness: Math.round(layer.brightness != null ? layer.brightness : 100) + '%',
      contrast: Math.round(layer.contrast != null ? layer.contrast : 100) + '%',
      saturate: Math.round(layer.saturate != null ? layer.saturate : 100) + '%',
      warmth: Math.round(layer.warmth != null ? layer.warmth : 0) + '%',
      maxOpacity: Math.round((layer.maxOpacity != null ? layer.maxOpacity : 0.72) * 100) + '%'
    };
    Object.keys(map).forEach(function (k) {
      var el = rightEl.querySelector('[data-val-for="' + k + '"]');
      if (el) el.textContent = map[k];
    });
  }

  function renderRight(reason) {
    if (!rightEl) return;
    var project = global.WLS_STORE.state.project;
    var slide = global.WLS_STORE.getActiveSlide();
    if (!project || !slide) return;

    var layer = global.WLS_STORE.getSelectedLayer();

    // Preserve active text inputs/textareas/range sliders while typing or dragging
    var active = document.activeElement;
    if ((reason === 'layer-update' || reason === 'slide-update') && active && rightEl.contains(active)) {
      var tag = active.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (layer) syncActiveInspectorReadouts(layer);
        return;
      }
    }

    rightEl.innerHTML = layer ? renderLayerInspector(layer) : renderSlideInspector(project, slide);
  }

  function bindRightEvents() {
    if (!rightEl) return;

    rightEl.addEventListener('pointerdown', function (e) {
      if (e.target && e.target.matches('input[type="range"]')) {
        disarmHistory();
        armHistoryOnce();
      }
    });

    rightEl.addEventListener('focusin', function (e) {
      if (e.target && e.target.matches('input[type="text"], input[type="number"], textarea')) {
        disarmHistory();
      }
    });

    rightEl.addEventListener('focusout', function () {
      disarmHistory();
    });

    rightEl.addEventListener('click', function (e) {
      var sBtn = e.target.closest('.swatch-btn[data-swatch-target]');
      if (sBtn) {
        var target = sBtn.getAttribute('data-swatch-target');
        var prop = sBtn.getAttribute('data-swatch-prop');
        var val = sBtn.getAttribute('data-swatch-val');
        if (target === 'slide') {
          var slidePatch = {};
          slidePatch[prop] = val;
          global.WLS_STORE.updateSlide(slidePatch, true);
        } else {
          var lyr = global.WLS_STORE.getSelectedLayer();
          if (lyr) {
            var patch = {};
            patch[prop] = val;
            global.WLS_STORE.updateLayer(lyr.id, patch, true);
          }
        }
        return;
      }

      var alignBtn = e.target.closest('[data-align]');
      if (alignBtn) {
        var selA = global.WLS_STORE.getSelectedLayer();
        if (selA) global.WLS_STORE.alignLayer(selA.id, alignBtn.getAttribute('data-align'));
        return;
      }

      var orderBtn = e.target.closest('[data-order]');
      if (orderBtn) {
        var selO = global.WLS_STORE.getSelectedLayer();
        if (selO) global.WLS_STORE.reorderLayer(selO.id, orderBtn.getAttribute('data-order'));
        return;
      }

      var setBtn = e.target.closest('[data-lyr-set]');
      if (setBtn) {
        var selS = global.WLS_STORE.getSelectedLayer();
        if (selS) {
          var parts = setBtn.getAttribute('data-lyr-set').split(':');
          var p = {};
          p[parts[0]] = parts[1];
          global.WLS_STORE.updateLayer(selS.id, p, true);
        }
        return;
      }

      var slideActBtn = e.target.closest('[data-slide-act]');
      if (slideActBtn) {
        var sAct = slideActBtn.getAttribute('data-slide-act');
        if (sAct === 'dup') {
          global.WLS_STORE.duplicateSlide();
          toast('Slide duplicated', 'info');
        } else if (sAct === 'del') {
          global.WLS_STORE.deleteSlide();
          toast('Slide deleted', 'info');
        }
        return;
      }

      var actBtn = e.target.closest('[data-action]');
      if (actBtn) {
        var act = actBtn.getAttribute('data-action');
        var sel = global.WLS_STORE.getSelectedLayer();
        if (act === 'open-qa') {
          openQAModal();
        } else if (act === 'dup-layer' && sel) {
          global.WLS_STORE.duplicateLayer(sel.id);
        } else if (act === 'del-layer' && sel) {
          global.WLS_STORE.deleteLayer(sel.id);
        } else if (act === 'reset-photo-filters' && sel) {
          global.WLS_STORE.updateLayer(sel.id, { brightness: 100, contrast: 100, saturate: 100, warmth: 0 }, true);
          toast('Photo grading reset', 'info');
        } else if (act === 'quick-replace-image' && sel) {
          var qInput = rightEl.querySelector('#wlsQuickReplaceInput');
          if (qInput) qInput.click();
        } else if (act === 'open-photos-tab') {
          replaceMode = true;
          global.WLS_STORE.setUI({ leftTab: 'photos' });
        }
      }
    });

    rightEl.addEventListener('input', function (e) {
      var el = e.target;
      if (!el) return;

      if (el.hasAttribute('data-slide-prop')) {
        var sProp = el.getAttribute('data-slide-prop');
        if (sProp === 'bgColor') {
          var hex = el.value.trim();
          if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
            global.WLS_STORE.updateSlide({ bgColor: hex.toUpperCase() }, false);
          }
        }
        return;
      }

      var lyr = global.WLS_STORE.getSelectedLayer();
      if (!lyr) return;

      if (el.hasAttribute('data-lyr-prop')) {
        var prop = el.getAttribute('data-lyr-prop');
        if (el.tagName === 'TEXTAREA' || el.type === 'text') {
          armHistoryOnce();
          var patchT = {};
          patchT[prop] = el.value;
          global.WLS_STORE.updateLayer(lyr.id, patchT, false);
        }
        return;
      }

      if (el.hasAttribute('data-lyr-num')) {
        var nProp = el.getAttribute('data-lyr-num');
        var num = parseFloat(el.value);
        if (!isNaN(num)) {
          armHistoryOnce();
          var patchN = {};
          patchN[nProp] = num;
          global.WLS_STORE.updateLayer(lyr.id, patchN, false);
        }
        return;
      }

      if (el.hasAttribute('data-lyr-range')) {
        var rProp = el.getAttribute('data-lyr-range');
        var rVal = parseFloat(el.value);
        if (!isNaN(rVal)) {
          armHistoryOnce();
          var patchR = {};
          patchR[rProp] = rVal;
          global.WLS_STORE.updateLayer(lyr.id, patchR, false);
        }
      }
    });

    rightEl.addEventListener('change', function (e) {
      var el = e.target;
      if (!el) return;
      disarmHistory();

      if (el.id === 'wlsQuickReplaceInput') {
        var files = el.files;
        var selImg = global.WLS_STORE.getSelectedLayer();
        if (files && files.length && selImg && global.WLS_APP) {
          global.WLS_APP.handleFilesUpload(files, selImg.id);
        }
        el.value = '';
        return;
      }

      if (el.hasAttribute('data-proj-prop')) {
        var pProp = el.getAttribute('data-proj-prop');
        if (pProp === 'formatId') {
          global.WLS_STORE.setProjectMeta({ formatId: el.value });
          if (global.WLS_CANVAS) global.WLS_CANVAS.fitToViewport();
        }
        return;
      }

      if (el.hasAttribute('data-slide-prop')) {
        var sProp = el.getAttribute('data-slide-prop');
        if (sProp === 'bgPattern') {
          global.WLS_STORE.updateSlide({ bgPattern: el.value }, true);
        } else if (sProp === 'bgColor') {
          var hex = el.value.trim();
          if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
            global.WLS_STORE.updateSlide({ bgColor: hex.toUpperCase() }, true);
          }
        }
        return;
      }

      var lyr = global.WLS_STORE.getSelectedLayer();
      if (!lyr) return;

      if (el.hasAttribute('data-lyr-prop') && el.tagName === 'SELECT') {
        var selProp = el.getAttribute('data-lyr-prop');
        var patchS = {};
        patchS[selProp] = el.value;
        global.WLS_STORE.updateLayer(lyr.id, patchS, true);
      }
    });
  }

  /* =========================================================================
   * MODALS (BRAND QA & EXPORT)
   * ========================================================================= */

  function closeModal() {
    if (!modalEl) return;
    modalEl.innerHTML = '';
    modalEl.classList.remove('is-open');
  }

  function openQAModal() {
    if (!modalEl) return;
    var project = global.WLS_STORE.state.project;
    var qa = global.WLS_BRAND.runBrandQA(project);
    var scoreColor = qa.score >= 85 ? 'var(--success)' : (qa.score >= 60 ? 'var(--warning)' : 'var(--danger)');
    var statusText = qa.score >= 85 ? 'Brand Ready' : (qa.score >= 60 ? 'Needs Minor Polish' : 'Brand Review Needed');

    var issuesHtml = qa.issues.length
      ? qa.issues.map(function (it) {
        var cls = it.severity === 'error' ? 'is-fail' : 'is-warn';
        var badge = it.severity === 'error' ? 'ERROR' : (it.severity === 'warn' ? 'WARN' : 'INFO');
        return '<div class="qa-item ' + cls + '">' +
          '<span style="font-size:10px;font-weight:700;padding:2px 6px;border-radius:4px;background:var(--bg-muted);flex-shrink:0;">' + badge + '</span>' +
          '<span>' + esc(it.message) + '</span>' +
        '</div>';
      }).join('')
      : '<div class="qa-item is-pass"><span style="font-size:10px;font-weight:700;padding:2px 6px;border-radius:4px;background:var(--success-soft);color:var(--success);flex-shrink:0;">PASS</span><span>No brand compliance issues found!</span></div>';

    var passedHtml = qa.passed.map(function (msg) {
      return '<div class="qa-item is-pass"><span style="font-size:10px;font-weight:700;padding:2px 6px;border-radius:4px;background:var(--success-soft);color:var(--success);flex-shrink:0;">PASS</span><span>' + esc(msg) + '</span></div>';
    }).join('');

    modalEl.innerHTML = '<div class="modal-backdrop" data-close-modal="1">' +
      '<div class="modal-card" role="dialog" aria-modal="true" aria-label="Brand QA Report">' +
        '<div class="modal-header">' +
          '<div>' +
            '<h3>Wetland Square Brand QA</h3>' +
            '<div style="font-size:12px;color:var(--ink-muted);margin-top:2px;">' + esc(project.program) + ' · ' + project.slides.length + ' slide' + (project.slides.length === 1 ? '' : 's') + '</div>' +
          '</div>' +
          '<button type="button" class="btn btn-icon" data-close-modal="1" aria-label="Close">✕</button>' +
        '</div>' +
        '<div class="qa-score">' +
          '<span>' + esc(statusText) + '</span>' +
          '<span style="color:' + scoreColor + ';">' + qa.score + '/100</span>' +
        '</div>' +
        '<div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--ink-muted);">Notices &amp; Recommendations (' + qa.issues.length + ')</div>' +
        '<div style="display:flex;flex-direction:column;gap:6px;">' + issuesHtml + '</div>' +
        '<div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--ink-muted);">Passed Checks (' + qa.passed.length + ')</div>' +
        '<div style="display:flex;flex-direction:column;gap:6px;">' + passedHtml + '</div>' +
        '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px;">' +
          '<button type="button" class="btn btn-primary" data-close-modal="1">Done</button>' +
        '</div>' +
      '</div>' +
    '</div>';
    modalEl.classList.add('is-open');
  }

  function openExportModal() {
    if (!modalEl) return;
    var state = global.WLS_STORE.state;
    var project = state.project;
    var slideIdx = state.activeSlideIndex;
    var pngName = global.WLS_BRAND.buildStdFilename(project, slideIdx);
    var zipName = global.WLS_BRAND.buildStdFilename(project);
    var outW = project.width * exportScale;
    var outH = project.height * exportScale;

    modalEl.innerHTML = '<div class="modal-backdrop" data-close-modal="1">' +
      '<div class="modal-card" role="dialog" aria-modal="true" aria-label="Export & Project File">' +
        '<div class="modal-header">' +
          '<div>' +
            '<h3>Export &amp; Save Project</h3>' +
            '<div style="font-size:12px;color:var(--ink-muted);margin-top:2px;">High-resolution Canvas 2D renderer with standardized naming</div>' +
          '</div>' +
          '<button type="button" class="btn btn-icon" data-close-modal="1" aria-label="Close">✕</button>' +
        '</div>' +
        '<div class="prop-row">' +
          '<label>Export Resolution Scale</label>' +
          '<div class="prop-grid-2">' +
            '<button type="button" class="btn ' + (exportScale === 1 ? 'btn-primary' : '') + '" data-exp-scale="1">1x (' + project.width + '×' + project.height + ')</button>' +
            '<button type="button" class="btn ' + (exportScale === 2 ? 'btn-primary' : '') + '" data-exp-scale="2">2x (' + (project.width * 2) + '×' + (project.height * 2) + ')</button>' +
          '</div>' +
        '</div>' +
        '<div style="padding:10px 12px;border-radius:10px;background:var(--bg-card);border:1px solid var(--border);display:flex;flex-direction:column;gap:5px;font-size:12px;">' +
          '<div><strong style="color:var(--ink-muted);">Slide PNG:</strong> <code style="word-break:break-all;">' + esc(pngName) + '</code></div>' +
          '<div><strong style="color:var(--ink-muted);">Carousel ZIP:</strong> <code style="word-break:break-all;">' + esc(zipName) + '</code></div>' +
          '<div style="font-size:11px;color:var(--ink-muted);">Output dimensions: ' + outW + ' × ' + outH + ' px</div>' +
        '</div>' +
        '<div class="prop-grid-2">' +
          '<button type="button" class="btn btn-primary" data-exp-act="png">Export Current Slide (PNG)</button>' +
          '<button type="button" class="btn" data-exp-act="zip">Export All Slides (.zip · ' + project.slides.length + ')</button>' +
        '</div>' +
        '<div style="height:1px;background:var(--border);"></div>' +
        '<div class="prop-row">' +
          '<label>Project File (.wlsdesign.json)</label>' +
          '<div class="prop-grid-2">' +
            '<button type="button" class="btn" data-exp-act="save-json">Save .wlsdesign.json</button>' +
            '<button type="button" class="btn" data-exp-act="load-json">Load .wlsdesign.json</button>' +
            '<input type="file" id="wlsLoadProjectInput" accept=".json,.wlsdesign.json,application/json" hidden>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;justify-content:flex-end;margin-top:4px;">' +
          '<button type="button" class="btn btn-ghost" data-close-modal="1">Close</button>' +
        '</div>' +
      '</div>' +
    '</div>';
    modalEl.classList.add('is-open');
  }

  function bindModalEvents() {
    if (!modalEl) return;

    modalEl.addEventListener('click', function (e) {
      if (e.target.hasAttribute('data-close-modal') && e.target.classList.contains('modal-backdrop')) {
        closeModal();
        return;
      }
      var closeBtn = e.target.closest('button[data-close-modal]');
      if (closeBtn) {
        closeModal();
        return;
      }

      var scaleBtn = e.target.closest('[data-exp-scale]');
      if (scaleBtn) {
        exportScale = parseInt(scaleBtn.getAttribute('data-exp-scale'), 10) || 1;
        openExportModal();
        return;
      }

      var expBtn = e.target.closest('[data-exp-act]');
      if (expBtn) {
        var act = expBtn.getAttribute('data-exp-act');
        var state = global.WLS_STORE.state;
        var project = state.project;

        if (act === 'png') {
          expBtn.disabled = true;
          expBtn.textContent = 'Rendering PNG…';
          global.WLS_EXPORTER.exportSlidePNG(project, state.activeSlideIndex, exportScale)
            .then(function (fname) {
              toast('Exported ' + fname, 'success');
              closeModal();
            })
            .catch(function (err) {
              toast('Export failed: ' + (err && err.message ? err.message : err), 'error');
              expBtn.disabled = false;
              expBtn.textContent = 'Export Current Slide (PNG)';
            });
          return;
        }

        if (act === 'zip') {
          expBtn.disabled = true;
          expBtn.textContent = 'Building ZIP…';
          global.WLS_EXPORTER.exportAllZip(project, exportScale)
            .then(function (zname) {
              toast('Exported ' + zname, 'success');
              closeModal();
            })
            .catch(function (err) {
              toast('ZIP export failed: ' + (err && err.message ? err.message : err), 'error');
              expBtn.disabled = false;
              expBtn.textContent = 'Export All Slides (.zip)';
            });
          return;
        }

        if (act === 'save-json') {
          var slug = (project.name || 'wetland-design')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '') || 'wetland-design';
          var blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url;
          a.download = slug + '.wlsdesign.json';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
          toast('Saved ' + slug + '.wlsdesign.json', 'success');
          return;
        }

        if (act === 'load-json') {
          var fileIn = modalEl.querySelector('#wlsLoadProjectInput');
          if (fileIn) fileIn.click();
        }
      }
    });

    modalEl.addEventListener('change', function (e) {
      if (e.target && e.target.id === 'wlsLoadProjectInput') {
        var file = e.target.files && e.target.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          try {
            var parsed = JSON.parse(String(reader.result || ''));
            if (global.WLS_STORE.loadProjectData(parsed)) {
              if (global.WLS_CANVAS) global.WLS_CANVAS.fitToViewport();
              toast('Loaded project: ' + (parsed.name || file.name), 'success');
              closeModal();
            } else {
              toast('Invalid .wlsdesign.json structure', 'error');
            }
          } catch (err) {
            toast('Could not parse JSON file', 'error');
          }
        };
        reader.readAsText(file);
      }
    });
  }

  function init(lEl, rEl, mEl) {
    leftEl = lEl;
    rightEl = rEl;
    modalEl = mEl;
    bindLeftEvents();
    bindRightEvents();
    bindModalEvents();
    renderLeft();
    renderRight();
  }

  global.WLS_PANELS = {
    init: init,
    renderLeft: renderLeft,
    renderRight: renderRight,
    openQAModal: openQAModal,
    openExportModal: openExportModal,
    closeModal: closeModal
  };
})(window);
