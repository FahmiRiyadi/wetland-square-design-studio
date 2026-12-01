/* Wetland Square Banjarmasin — Official Brand DNA, Formats & QA Engine */
(function (global) {
  'use strict';

  var PALETTES = {
    core: {
      id: 'core',
      label: 'Core Brand',
      colors: [
        { name: 'Cream Canvas', hex: '#FEFCEF', role: 'canvas' },
        { name: 'Terracotta', hex: '#EE5631', role: 'accent' },
        { name: 'Deep Terracotta', hex: '#C03628', role: 'header' },
        { name: 'Amber', hex: '#E9952A', role: 'secondary' },
        { name: 'Sand', hex: '#FBCB78', role: 'highlight' },
        { name: 'Charcoal', hex: '#262626', role: 'ink' },
        { name: 'White', hex: '#FFFFFF', role: 'paper' },
        { name: 'Black', hex: '#000000', role: 'dark' }
      ]
    },
    catalog: {
      id: 'catalog',
      label: 'Room Catalog & CONEST',
      colors: [
        { name: 'Warm Light Gray', hex: '#ECEAE5', role: 'canvas' },
        { name: 'Deep Terracotta', hex: '#C03628', role: 'header' },
        { name: 'Card White', hex: '#FFFFFF', role: 'card' },
        { name: 'Charcoal Ink', hex: '#262626', role: 'ink' },
        { name: 'Terracotta', hex: '#EE5631', role: 'accent' }
      ]
    },
    wedding: {
      id: 'wedding',
      label: 'Wetland Wedding',
      colors: [
        { name: 'Warm Cream', hex: '#F7F3EB', role: 'canvas' },
        { name: 'Soft Ivory', hex: '#FFFDF9', role: 'card' },
        { name: 'Champagne Gold', hex: '#9C7A44', role: 'accent' },
        { name: 'Deep Espresso', hex: '#3B2E25', role: 'ink' }
      ]
    }
  };

  var ALL_APPROVED_HEX = (function () {
    var set = {};
    Object.keys(PALETTES).forEach(function (k) {
      PALETTES[k].colors.forEach(function (c) {
        set[c.hex.toUpperCase()] = true;
      });
    });
    set['TRANSPARENT'] = true;
    return set;
  })();

  var FONTS = [
    { id: 'Montserrat', label: 'Montserrat (Heading / UI)', family: "'Montserrat', sans-serif", role: 'Heading & Badge' },
    { id: 'Times New Roman', label: 'Times New Roman (Editorial Accent)', family: "'Times New Roman', Georgia, serif", role: 'Editorial Serif' },
    { id: 'Open Sans', label: 'Open Sans (Body Copy)', family: "'Open Sans', sans-serif", role: 'Body Text' },
    { id: 'Georgia', label: 'Georgia (Wedding Serif)', family: "Georgia, 'Times New Roman', serif", role: 'Wedding Sub-Brand' }
  ];

  var APPROVED_FONT_NAMES = {
    'Montserrat': true,
    'Times New Roman': true,
    'Open Sans': true,
    'Georgia': true
  };

  var FORMATS = {
    'ig-4x5': { id: 'ig-4x5', label: 'IG Feed / Carousel (4:5)', short: 'IG 4:5', width: 1080, height: 1350, ratio: '4:5', stdTag: 'IG-4x5' },
    'ig-3x4': { id: 'ig-3x4', label: 'IG Tall Feed (3:4)', short: 'IG 3:4', width: 1080, height: 1440, ratio: '3:4', stdTag: 'IG-3x4' },
    'ig-1x1': { id: 'ig-1x1', label: 'IG Square (1:1)', short: 'IG 1:1', width: 1080, height: 1080, ratio: '1:1', stdTag: 'IG-1x1' },
    'ig-9x16': { id: 'ig-9x16', label: 'Story / Reels Cover (9:16)', short: '9:16', width: 1080, height: 1920, ratio: '9:16', stdTag: 'Reels-9x16' },
    'slide-16x9': { id: 'slide-16x9', label: 'Deck / Landscape (16:9)', short: '16:9', width: 1920, height: 1080, ratio: '16:9', stdTag: 'Deck-16x9' }
  };

  var PROGRAMS = [
    {
      id: 'Wetland Field Notes',
      label: 'Wetland Field Notes',
      pillar: 'Pillar 2 · Space & Activity Guide',
      cadence: 'Senin / Selasa',
      slug: 'FieldNotes',
      desc: 'Multi-slide visual guide ruang & things you can do di Wetland Square.'
    },
    {
      id: 'Everyday Wetland',
      label: 'Everyday Wetland',
      pillar: 'Pillar 3 · Micro-Moments',
      cadence: 'Rabu / Kamis',
      slug: 'EverydayWetland',
      desc: '1-slide editorial lifestyle frekuensi tinggi (one photo, one feeling).'
    },
    {
      id: 'Wetland Voices',
      label: 'Wetland Voices',
      pillar: 'Pillar 1 · Visitor Voices',
      cadence: 'Jumat',
      slug: 'WetlandVoices',
      desc: '2-slide wawancara & kutipan testimoni pengunjung nyata.'
    },
    {
      id: 'Event at Wetland',
      label: 'Event at Wetland',
      pillar: 'Pillar 0 · Event Recap',
      cadence: 'Weekend (Tentatif)',
      slug: 'EventAtWetland',
      desc: 'Multi-slide photo dump energi acara komunitas & social proof.'
    },
    {
      id: 'Wetland Wedding',
      label: 'Wetland Wedding',
      pillar: 'Commercial · Wedding Sub-Brand',
      cadence: 'Campaign / Promo',
      slug: 'WetlandWedding',
      desc: 'Materi promosi Wedding Package Indoor+Outdoor & Lahan Rawa.'
    },
    {
      id: 'CONEST & Venue',
      label: 'CONEST & Venue',
      pillar: 'Commercial · Room & Co-Working',
      cadence: 'Campaign / Promo',
      slug: 'ConestVenue',
      desc: 'Promo ruang sewa (MPH, Workshop, Meeting) & CONEST Private Office.'
    }
  ];

  var CONTACTS = {
    venueRsvp: '+62 811-5312-021',
    conestRsvp: '+62 877-5128-7555',
    handle: '@wetlandsquare',
    hashtag: '#MulaiDariSini',
    address: 'Jl. A. Yani Km. 3,5, Kebun Bunga, Banjarmasin',
    fullAddress: 'Jl. A. Yani Km. 3,5, Kebun Bunga, Kec. Banjarmasin Timur, Kota Banjarmasin, Kalimantan Selatan 70237',
    taglinePrimary: 'One Space, Endless Possibilities',
    taglineSecondary: 'Wetland Social Club: A Centre of Movement',
    alwaysOnLine: '100% Free. Open Every Day. Sit. Work. Hang out. No booking. No fees.'
  };

  var COPY_BANK = [
    {
      id: 'always-on-en',
      category: 'Lahan Rawa Always-On',
      title: '100% Free. Open Every Day.',
      text: '100% FREE. OPEN EVERY DAY.\nSit. Work. Hang out. No booking. No fees.\nA communal space for everyone. #MulaiDariSini'
    },
    {
      id: 'soft-cta-id',
      category: 'CTA Bank (ID)',
      title: 'Soft & Welcoming CTA (ID)',
      text: 'Lagi cari suasana baru buat WFA atau sekadar duduk sore? Lahan Rawa di Wetland Square terbuka & gratis buat kamu setiap hari.'
    },
    {
      id: 'soft-cta-en',
      category: 'CTA Bank (EN)',
      title: 'Soft & Welcoming CTA (EN)',
      text: 'Looking for a fresh spot to work or unwind? Lahan Rawa at Wetland Square is free and open for everyone, every day.'
    },
    {
      id: 'engage-cta-id',
      category: 'CTA Bank (ID)',
      title: 'Interactive Engagement CTA (ID)',
      text: 'Kalau ke Lahan Rawa, kamu tim buka laptop (WFA), baca buku, atau ngobrol sore bareng temen? Tulis di kolom komentar!'
    },
    {
      id: 'save-cta-id',
      category: 'CTA Bank (ID)',
      title: 'Save & Share CTA (ID)',
      text: 'Save post ini buat referensi tempat nongkrong & WFA gratis di Banjarmasin!'
    },
    {
      id: 'rsvp-venue',
      category: 'Official Contact',
      title: 'Venue / Event / Wedding RSVP',
      text: 'Venue, Room & Wedding RSVP: +62 811-5312-021'
    },
    {
      id: 'rsvp-conest',
      category: 'Official Contact',
      title: 'CONEST Private Office RSVP',
      text: 'CONEST Co-Working & Private Office RSVP: +62 877-5128-7555'
    },
    {
      id: 'footer-standard',
      category: 'Official Contact',
      title: 'Footer Alamat & Handle',
      text: 'Jl. A. Yani Km. 3,5, Kebun Bunga, Banjarmasin  |  @wetlandsquare  |  #MulaiDariSini'
    }
  ];

  var DEPRECATED_PROGRAM_TERMS = ['sela di rawa', 'jurnal ruang', 'kabar dari rawa', '#kabardarirawa'];

  function normalizeHex(hex) {
    if (!hex) return '';
    return String(hex).trim().toUpperCase();
  }

  function hexToRgb(hex) {
    var clean = normalizeHex(hex).replace('#', '');
    if (clean.length === 3) {
      clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    }
    if (!/^[0-9A-F]{6}$/.test(clean)) return null;
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16)
    };
  }

  function luminance(hex) {
    var rgb = hexToRgb(hex);
    if (!rgb) return 0.5;
    var a = [rgb.r, rgb.g, rgb.b].map(function (v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  }

  function isDarkColor(hex) {
    return luminance(hex) < 0.36;
  }

  function buildStdFilename(project, slideIndex) {
    var now = new Date();
    var yyyy = now.getFullYear();
    var mm = String(now.getMonth() + 1).padStart(2, '0');
    var dd = String(now.getDate()).padStart(2, '0');
    var prog = PROGRAMS.find(function (p) { return p.id === project.program; }) || PROGRAMS[0];
    var fmt = FORMATS[project.formatId] || FORMATS['ig-4x5'];
    var slug = (project.name || 'Design')
      .replace(/[^a-zA-Z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 32) || 'Design';
    var base = yyyy + '-' + mm + '-' + dd + '_' + prog.slug + '_' + slug + '_' + fmt.stdTag;
    if (typeof slideIndex === 'number') {
      return base + '_Slide' + String(slideIndex + 1).padStart(2, '0') + '.png';
    }
    return base + '.zip';
  }

  function runBrandQA(project) {
    var issues = [];
    var passed = [];
    if (!project || !Array.isArray(project.slides)) {
      return { score: 0, issues: [{ severity: 'error', slide: 0, message: 'No project loaded.' }], passed: [] };
    }

    var offPalette = [];
    var nonBrandFonts = [];
    var deprecatedHits = [];
    var logoIssues = [];
    var rsvpIssues = [];
    var densityWarnings = [];

    var fullTextAll = '';

    project.slides.forEach(function (slide, idx) {
      var sNum = idx + 1;
      var bgHex = normalizeHex(slide.bgColor || '#FEFCEF');
      if (!ALL_APPROVED_HEX[bgHex]) {
        offPalette.push('Slide ' + sNum + ' background (' + bgHex + ')');
      }

      var hasLogo = false;
      var hasPhoto = false;
      var hasScrim = false;

      (slide.layers || []).forEach(function (layer) {
        if (layer.visible === false) return;

        if (layer.type === 'text') {
          var txt = String(layer.text || '');
          fullTextAll += ' ' + txt;
          var lower = txt.toLowerCase();

          DEPRECATED_PROGRAM_TERMS.forEach(function (term) {
            if (lower.indexOf(term) !== -1) {
              deprecatedHits.push('Slide ' + sNum + ': deprecated term "' + term + '"');
            }
          });

          if (layer.fontFamily && !APPROVED_FONT_NAMES[layer.fontFamily]) {
            nonBrandFonts.push('Slide ' + sNum + ': font "' + layer.fontFamily + '"');
          }
          if (layer.color && !ALL_APPROVED_HEX[normalizeHex(layer.color)]) {
            offPalette.push('Slide ' + sNum + ' text (' + normalizeHex(layer.color) + ')');
          }
          if (layer.accentColor && !ALL_APPROVED_HEX[normalizeHex(layer.accentColor)]) {
            offPalette.push('Slide ' + sNum + ' accent (' + normalizeHex(layer.accentColor) + ')');
          }
          if (layer.bgColor && layer.bgColor !== 'transparent' && !ALL_APPROVED_HEX[normalizeHex(layer.bgColor)]) {
            offPalette.push('Slide ' + sNum + ' badge fill (' + normalizeHex(layer.bgColor) + ')');
          }

          var words = txt.replace(/\*/g, '').trim().split(/\s+/).filter(Boolean).length;
          if (layer.role === 'headline' && words > 10) {
            densityWarnings.push('Slide ' + sNum + ': headline has ' + words + ' words (recommended <= 8 for visual breathing room).');
          }
        }

        if (layer.type === 'shape') {
          if (layer.fillColor && layer.fillColor !== 'transparent' && !ALL_APPROVED_HEX[normalizeHex(layer.fillColor)]) {
            offPalette.push('Slide ' + sNum + ' shape fill (' + normalizeHex(layer.fillColor) + ')');
          }
          if (layer.strokeColor && layer.strokeColor !== 'transparent' && !ALL_APPROVED_HEX[normalizeHex(layer.strokeColor)]) {
            offPalette.push('Slide ' + sNum + ' shape border (' + normalizeHex(layer.strokeColor) + ')');
          }
        }

        if (layer.type === 'scrim') {
          hasScrim = true;
        }

        if (layer.type === 'image') {
          if (layer.assetRole === 'logo') {
            hasLogo = true;
            var isWhiteLogo = (layer.src || '').indexOf('white') !== -1;
            var slideLooksDark = isDarkColor(bgHex) || (hasPhoto && !hasScrim);
            if (!isWhiteLogo && isDarkColor(bgHex) && !hasPhoto) {
              logoIssues.push('Slide ' + sNum + ': dark logo placed on dark background — switch to White logo.');
            }
            if (isWhiteLogo && !isDarkColor(bgHex) && !hasPhoto) {
              logoIssues.push('Slide ' + sNum + ': white logo placed on light canvas — switch to Dark logo.');
            }
          } else if (layer.assetRole === 'photo') {
            hasPhoto = true;
          }
        }
      });

      if (!hasLogo) {
        logoIssues.push('Slide ' + sNum + ': no Wetland Square logo detected (recommended on cover/closing slides).');
      }
    });

    // RSVP contact cross-check
    var normAll = fullTextAll.replace(/[\s-]/g, '');
    var hasVenueNum = normAll.indexOf('8115312021') !== -1;
    var hasConestNum = normAll.indexOf('87751287555') !== -1;
    var mentionsConest = /\bconest\b|private office|co-working/i.test(fullTextAll);
    var mentionsVenueOrWedding = /\bwedding\b|multi purpose hall|\bmph\b|lahan rawa|workshop room/i.test(fullTextAll);

    if (hasConestNum && mentionsVenueOrWedding && !mentionsConest) {
      rsvpIssues.push('CONEST number (+62 877-5128-7555) used without CONEST mention — Venue/Wedding RSVP must be +62 811-5312-021.');
    }
    if (hasVenueNum && mentionsConest && !mentionsVenueOrWedding) {
      rsvpIssues.push('Venue number (+62 811-5312-021) used on CONEST-only copy — CONEST RSVP must be +62 877-5128-7555.');
    }

    if (offPalette.length) {
      issues.push({ severity: 'warn', message: 'Off-palette colors: ' + offPalette.slice(0, 3).join(', ') + (offPalette.length > 3 ? ' (+' + (offPalette.length - 3) + ' more)' : '') });
    } else {
      passed.push('100% official Wetland Square color palette.');
    }

    if (nonBrandFonts.length) {
      issues.push({ severity: 'warn', message: 'Non-brand fonts: ' + nonBrandFonts.join(', ') });
    } else {
      passed.push('Typography uses approved brand fonts (Montserrat, Times New Roman, Open Sans, Georgia).');
    }

    if (deprecatedHits.length) {
      issues.push({ severity: 'error', message: 'Deprecated program name found: ' + deprecatedHits.join('; ') });
    } else {
      passed.push('Only official 4-Pillar program names used.');
    }

    if (rsvpIssues.length) {
      rsvpIssues.forEach(function (m) { issues.push({ severity: 'error', message: m }); });
    } else {
      passed.push('Official RSVP contacts verified.');
    }

    if (logoIssues.length) {
      logoIssues.forEach(function (m) { issues.push({ severity: 'info', message: m }); });
    } else {
      passed.push('Official Wetland Square logo present with proper contrast on all slides.');
    }

    densityWarnings.forEach(function (m) {
      issues.push({ severity: 'info', message: m });
    });

    var penalty = 0;
    issues.forEach(function (it) {
      if (it.severity === 'error') penalty += 25;
      else if (it.severity === 'warn') penalty += 12;
      else penalty += 4;
    });
    var score = Math.max(0, 100 - penalty);

    return { score: score, issues: issues, passed: passed };
  }

  global.WLS_BRAND = {
    PALETTES: PALETTES,
    ALL_APPROVED_HEX: ALL_APPROVED_HEX,
    FONTS: FONTS,
    FORMATS: FORMATS,
    PROGRAMS: PROGRAMS,
    CONTACTS: CONTACTS,
    COPY_BANK: COPY_BANK,
    isDarkColor: isDarkColor,
    buildStdFilename: buildStdFilename,
    runBrandQA: runBrandQA
  };
})(window);
