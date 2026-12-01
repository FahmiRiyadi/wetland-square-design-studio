/* Wetland Square Design Studio — High-Res Canvas 2D PNG & ZIP Exporter */
(function (global) {
  'use strict';

  var imageCache = {};

  function loadImage(src) {
    if (imageCache[src]) return imageCache[src];
    imageCache[src] = new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { reject(new Error('Failed to load image: ' + src)); };
      img.src = src;
    });
    return imageCache[src];
  }

  function roundedRectRadiiPath(ctx, x, y, w, h, radii) {
    var tl = Math.min(radii[0] || 0, w / 2, h / 2);
    var tr = Math.min(radii[1] || 0, w / 2, h / 2);
    var br = Math.min(radii[2] || 0, w / 2, h / 2);
    var bl = Math.min(radii[3] || 0, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + tl, y);
    ctx.lineTo(x + w - tr, y);
    if (tr > 0) ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
    ctx.lineTo(x + w, y + h - br);
    if (br > 0) ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
    ctx.lineTo(x + bl, y + h);
    if (bl > 0) ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
    ctx.lineTo(x, y + tl);
    if (tl > 0) ctx.quadraticCurveTo(x, y, x + tl, y);
    ctx.closePath();
  }

  function getMaskRadii(maskId, w, h) {
    var minDim = Math.min(w, h);
    var archR = Math.round(w / 2);
    var qR = Math.round(minDim * 0.42);
    switch (maskId) {
      case 'rounded': return [28, 28, 28, 28];
      case 'arch': return [archR, archR, 18, 18];
      case 'quarter-tl': return [qR, 18, 18, 18];
      case 'quarter-tr': return [18, qR, 18, 18];
      case 'quarter-bl': return [18, 18, 18, qR];
      case 'quarter-br': return [18, 18, qR, 18];
      case 'circle':
      case 'pill': return [minDim / 2, minDim / 2, minDim / 2, minDim / 2];
      default: return [0, 0, 0, 0];
    }
  }

  function parseStyledSegments(rawText) {
    var lines = String(rawText || '').split('\n');
    return lines.map(function (line) {
      var parts = [];
      var regex = /\*([^*]+)\*/g;
      var lastIndex = 0;
      var match;
      while ((match = regex.exec(line)) !== null) {
        if (match.index > lastIndex) {
          parts.push({ text: line.slice(lastIndex, match.index), accent: false });
        }
        parts.push({ text: match[1], accent: true });
        lastIndex = regex.lastIndex;
      }
      if (lastIndex < line.length) {
        parts.push({ text: line.slice(lastIndex), accent: false });
      }
      if (!parts.length) parts.push({ text: '', accent: false });
      return parts;
    });
  }

  function tokenizeLineRuns(parts) {
    var tokens = [];
    parts.forEach(function (part) {
      var chunks = part.text.split(/(\s+)/);
      chunks.forEach(function (c) {
        if (c !== '') tokens.push({ text: c, accent: part.accent, isSpace: /^\s+$/.test(c) });
      });
    });
    return tokens;
  }

  function makeFontString(layer, isAccent) {
    var weight = isAccent ? '400' : (layer.fontWeight || '400');
    var style = isAccent ? 'italic' : (layer.fontStyle || 'normal');
    var family = isAccent ? "'Times New Roman', Georgia, serif" : ("'" + (layer.fontFamily || 'Open Sans') + "', sans-serif");
    if (layer.fontFamily === 'Georgia' && !isAccent) family = "Georgia, 'Times New Roman', serif";
    if (layer.fontFamily === 'Times New Roman' && !isAccent) family = "'Times New Roman', Georgia, serif";
    return style + ' ' + weight + ' ' + (layer.fontSize || 32) + 'px ' + family;
  }

  function measureTokenWidth(ctx, token, layer) {
    ctx.font = makeFontString(layer, token.accent);
    var baseW = ctx.measureText(token.text).width;
    var ls = layer.letterSpacing || 0;
    return baseW + (ls > 0 ? ls * Math.max(0, token.text.length - 1) : 0);
  }

  function wrapStyledText(ctx, layer, maxWidth) {
    var rawLines = parseStyledSegments(layer.text);
    var wrappedLines = [];
    rawLines.forEach(function (parts) {
      var tokens = tokenizeLineRuns(parts);
      var current = [];
      var curWidth = 0;

      tokens.forEach(function (tok) {
        var tw = measureTokenWidth(ctx, tok, layer);
        if (current.length > 0 && !tok.isSpace && curWidth + tw > maxWidth) {
          while (current.length && current[current.length - 1].isSpace) {
            curWidth -= measureTokenWidth(ctx, current.pop(), layer);
          }
          wrappedLines.push(current);
          current = [tok];
          curWidth = tw;
        } else {
          if (current.length === 0 && tok.isSpace) return;
          current.push(tok);
          curWidth += tw;
        }
      });
      wrappedLines.push(current);
    });
    return wrappedLines;
  }

  function drawTextWithSpacing(ctx, text, x, y, letterSpacing) {
    if (!letterSpacing) {
      ctx.fillText(text, x, y);
      return;
    }
    var curX = x;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      ctx.fillText(ch, curX, y);
      curX += ctx.measureText(ch).width + letterSpacing;
    }
  }

  function drawBackgroundPattern(ctx, w, h, pattern, bgColor) {
    if (!pattern || pattern === 'none') return;
    var isDark = global.WLS_BRAND.isDarkColor(bgColor);
    ctx.save();
    ctx.fillStyle = isDark ? 'rgba(254, 252, 239, 0.08)' : 'rgba(38, 38, 38, 0.06)';
    if (pattern === 'dots') {
      var step = 36;
      for (var y = 18; y < h; y += step) {
        for (var x = 18; x < w; x += step) {
          ctx.beginPath();
          ctx.arc(x, y, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (pattern === 'grid') {
      ctx.strokeStyle = isDark ? 'rgba(254, 252, 239, 0.06)' : 'rgba(38, 38, 38, 0.05)';
      ctx.lineWidth = 1;
      for (var gx = 0; gx <= w; gx += 60) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
      }
      for (var gy = 0; gy <= h; gy += 60) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function renderSlideToCanvas(project, slide, scale) {
    var s = scale || 1;
    var W = project.width || 1080;
    var H = project.height || 1350;
    var canvas = document.createElement('canvas');
    canvas.width = Math.round(W * s);
    canvas.height = Math.round(H * s);
    var ctx = canvas.getContext('2d');

    return document.fonts.ready.then(function () {
      var imageLayers = (slide.layers || []).filter(function (l) {
        return l.visible !== false && l.type === 'image' && l.src;
      });
      return Promise.all(imageLayers.map(function (l) {
        return loadImage(l.src).catch(function () { return null; });
      }));
    }).then(function () {
      ctx.save();
      ctx.scale(s, s);

      // Slide background
      ctx.fillStyle = slide.bgColor || '#FEFCEF';
      ctx.fillRect(0, 0, W, H);
      drawBackgroundPattern(ctx, W, H, slide.bgPattern, slide.bgColor || '#FEFCEF');

      var layers = slide.layers || [];
      return layers.reduce(function (chain, layer) {
        return chain.then(function () {
          if (layer.visible === false) return;
          ctx.save();
          ctx.globalAlpha = typeof layer.opacity === 'number' ? layer.opacity : 1;

          var cx = (layer.x || 0) + (layer.width || 0) / 2;
          var cy = (layer.y || 0) + (layer.height || 0) / 2;
          if (layer.rotation) {
            ctx.translate(cx, cy);
            ctx.rotate((layer.rotation * Math.PI) / 180);
            ctx.translate(-cx, -cy);
          }

          if (layer.type === 'shape') {
            var r = layer.borderRadius || 0;
            roundedRectRadiiPath(ctx, layer.x, layer.y, layer.width, layer.height, [r, r, r, r]);
            if (layer.fillColor && layer.fillColor !== 'transparent') {
              ctx.fillStyle = layer.fillColor;
              ctx.fill();
            }
            if (layer.strokeWidth > 0 && layer.strokeColor && layer.strokeColor !== 'transparent') {
              ctx.lineWidth = layer.strokeWidth;
              ctx.strokeStyle = layer.strokeColor;
              ctx.stroke();
            }
          } else if (layer.type === 'scrim') {
            var grad;
            if (layer.direction === 'to-bottom') {
              grad = ctx.createLinearGradient(0, layer.y, 0, layer.y + layer.height);
              grad.addColorStop(0, rgbaString(layer.color || '#000000', layer.maxOpacity != null ? layer.maxOpacity : 0.6));
              grad.addColorStop(1, rgbaString(layer.color || '#000000', 0));
            } else {
              grad = ctx.createLinearGradient(0, layer.y + layer.height, 0, layer.y);
              grad.addColorStop(0, rgbaString(layer.color || '#000000', layer.maxOpacity != null ? layer.maxOpacity : 0.72));
              grad.addColorStop(1, rgbaString(layer.color || '#000000', 0));
            }
            ctx.fillStyle = grad;
            ctx.fillRect(layer.x, layer.y, layer.width, layer.height);
          } else if (layer.type === 'image' && layer.src) {
            return loadImage(layer.src).then(function (img) {
              var radii = getMaskRadii(layer.mask || 'none', layer.width, layer.height);
              roundedRectRadiiPath(ctx, layer.x, layer.y, layer.width, layer.height, radii);
              ctx.clip();

              if (layer.assetRole === 'photo') {
                var b = layer.brightness != null ? layer.brightness : 100;
                var c = layer.contrast != null ? layer.contrast : 100;
                var sat = layer.saturate != null ? layer.saturate : 100;
                var warm = layer.warmth != null ? layer.warmth : 0;
                ctx.filter = 'brightness(' + b + '%) contrast(' + c + '%) saturate(' + sat + '%) sepia(' + Math.max(0, warm) + '%)';
              }

              var iw = img.naturalWidth || img.width;
              var ih = img.naturalHeight || img.height;
              if (layer.fit === 'contain') {
                var scaleC = Math.min(layer.width / iw, layer.height / ih);
                var dwC = iw * scaleC;
                var dhC = ih * scaleC;
                var dxC = layer.x + (layer.width - dwC) / 2;
                var dyC = layer.y + (layer.height - dhC) / 2;
                ctx.drawImage(img, dxC, dyC, dwC, dhC);
              } else {
                var zoom = layer.photoZoom || 1;
                var scaleCov = Math.max(layer.width / iw, layer.height / ih) * zoom;
                var dw = iw * scaleCov;
                var dh = ih * scaleCov;
                var px = (layer.photoX != null ? layer.photoX : 50) / 100;
                var py = (layer.photoY != null ? layer.photoY : 50) / 100;
                var dx = layer.x + (layer.width - dw) * px;
                var dy = layer.y + (layer.height - dh) * py;
                ctx.drawImage(img, dx, dy, dw, dh);
              }
              ctx.filter = 'none';
            }).catch(function () {});
          } else if (layer.type === 'text') {
            var padX = layer.paddingX || 0;
            var padY = layer.paddingY || 0;
            if ((layer.bgColor && layer.bgColor !== 'transparent') || (layer.borderWidth > 0 && layer.borderColor !== 'transparent')) {
              var br = layer.borderRadius || 0;
              roundedRectRadiiPath(ctx, layer.x, layer.y, layer.width, layer.height, [br, br, br, br]);
              if (layer.bgColor && layer.bgColor !== 'transparent') {
                ctx.fillStyle = layer.bgColor;
                ctx.fill();
              }
              if (layer.borderWidth > 0 && layer.borderColor && layer.borderColor !== 'transparent') {
                ctx.lineWidth = layer.borderWidth;
                ctx.strokeStyle = layer.borderColor;
                ctx.stroke();
              }
            }

            var contentW = Math.max(20, layer.width - padX * 2);
            var lines = wrapStyledText(ctx, layer, contentW);
            var lineH = (layer.fontSize || 32) * (layer.lineHeight || 1.35);
            var startY = layer.y + padY;
            if (layer.bgColor && layer.bgColor !== 'transparent' || layer.borderWidth > 0) {
              var totalTextH = lines.length * lineH;
              startY = layer.y + Math.max(padY, (layer.height - totalTextH) / 2);
            }

            ctx.textBaseline = 'top';
            lines.forEach(function (tokens, li) {
              var lineWidth = tokens.reduce(function (acc, t) {
                return acc + measureTokenWidth(ctx, t, layer);
              }, 0);
              var drawX = layer.x + padX;
              if (layer.align === 'center') drawX = layer.x + (layer.width - lineWidth) / 2;
              else if (layer.align === 'right') drawX = layer.x + layer.width - padX - lineWidth;

              var drawY = startY + li * lineH + (lineH - (layer.fontSize || 32)) * 0.15;
              tokens.forEach(function (tok) {
                ctx.font = makeFontString(layer, tok.accent);
                ctx.fillStyle = tok.accent ? (layer.accentColor || '#EE5631') : (layer.color || '#262626');
                drawTextWithSpacing(ctx, tok.text, drawX, drawY, layer.letterSpacing || 0);
                drawX += measureTokenWidth(ctx, tok, layer);
              });
            });
          }
        }).then(function () {
          ctx.restore();
        });
      }, Promise.resolve()).then(function () {
        ctx.restore();
        return canvas;
      });
    });
  }

  function rgbaString(hex, alpha) {
    var clean = String(hex || '#000000').replace('#', '');
    if (clean.length === 3) clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    var r = parseInt(clean.slice(0, 2), 16) || 0;
    var g = parseInt(clean.slice(2, 4), 16) || 0;
    var b = parseInt(clean.slice(4, 6), 16) || 0;
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  function canvasToBlob(canvas) {
    return new Promise(function (resolve) {
      canvas.toBlob(function (blob) { resolve(blob); }, 'image/png', 1.0);
    });
  }

  function triggerDownload(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  function exportSlidePNG(project, slideIndex, scale) {
    var slide = project.slides[slideIndex];
    if (!slide) return Promise.resolve();
    var filename = global.WLS_BRAND.buildStdFilename(project, slideIndex);
    return renderSlideToCanvas(project, slide, scale || 1)
      .then(canvasToBlob)
      .then(function (blob) {
        triggerDownload(blob, filename);
        return filename;
      });
  }

  function exportAllZip(project, scale) {
    var entries = [];
    return project.slides.reduce(function (chain, slide, idx) {
      return chain.then(function () {
        return renderSlideToCanvas(project, slide, scale || 1)
          .then(canvasToBlob)
          .then(function (blob) { return blob.arrayBuffer(); })
          .then(function (buf) {
            entries.push({
              name: global.WLS_BRAND.buildStdFilename(project, idx),
              bytes: new Uint8Array(buf)
            });
          });
      });
    }, Promise.resolve()).then(function () {
      var zipBlob = global.WLS_ZIP.buildZip(entries);
      var zipName = global.WLS_BRAND.buildStdFilename(project);
      triggerDownload(zipBlob, zipName);
      return zipName;
    });
  }

  global.WLS_EXPORTER = {
    parseStyledSegments: parseStyledSegments,
    renderSlideToCanvas: renderSlideToCanvas,
    exportSlidePNG: exportSlidePNG,
    exportAllZip: exportAllZip
  };
})(window);
