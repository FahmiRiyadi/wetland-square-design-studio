/* Wetland Square Design Studio — Official Starter Templates */
(function (global) {
  'use strict';

  var uidCounter = 1;
  function uid(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + '_' + (uidCounter++);
  }

  function makeLogo(opts) {
    return Object.assign({
      id: uid('lyr'),
      type: 'image',
      assetRole: 'logo',
      name: 'Wetland Logo',
      src: 'assets/brand/logo-primary.png',
      x: 72,
      y: 64,
      width: 150,
      height: 109,
      mask: 'none',
      fit: 'contain',
      photoZoom: 1,
      photoX: 50,
      photoY: 50,
      brightness: 100,
      contrast: 100,
      saturate: 100,
      warmth: 0,
      opacity: 1,
      rotation: 0,
      locked: false,
      visible: true
    }, opts || {});
  }

  function makePhoto(opts) {
    return Object.assign({
      id: uid('lyr'),
      type: 'image',
      assetRole: 'photo',
      name: 'Photo Frame',
      src: 'assets/photos/courtyard-hero.jpg',
      x: 72,
      y: 260,
      width: 936,
      height: 620,
      mask: 'rounded',
      fit: 'cover',
      photoZoom: 1,
      photoX: 50,
      photoY: 50,
      brightness: 100,
      contrast: 100,
      saturate: 102,
      warmth: 4,
      opacity: 1,
      rotation: 0,
      locked: false,
      visible: true
    }, opts || {});
  }

  function makeElement(opts) {
    return Object.assign({
      id: uid('lyr'),
      type: 'image',
      assetRole: 'element',
      name: 'Brand Element',
      src: 'assets/brand/el-starburst.png',
      x: 840,
      y: 120,
      width: 120,
      height: 120,
      mask: 'none',
      fit: 'contain',
      photoZoom: 1,
      photoX: 50,
      photoY: 50,
      brightness: 100,
      contrast: 100,
      saturate: 100,
      warmth: 0,
      opacity: 0.92,
      rotation: 0,
      locked: false,
      visible: true
    }, opts || {});
  }

  function makeText(opts) {
    return Object.assign({
      id: uid('lyr'),
      type: 'text',
      name: 'Text Layer',
      role: 'body',
      text: 'Sample text',
      x: 72,
      y: 180,
      width: 936,
      height: 120,
      fontFamily: 'Open Sans',
      fontSize: 32,
      fontWeight: '400',
      fontStyle: 'normal',
      lineHeight: 1.35,
      letterSpacing: 0,
      align: 'left',
      color: '#262626',
      accentColor: '#EE5631',
      bgColor: 'transparent',
      paddingX: 0,
      paddingY: 0,
      borderRadius: 0,
      borderColor: 'transparent',
      borderWidth: 0,
      opacity: 1,
      rotation: 0,
      locked: false,
      visible: true
    }, opts || {});
  }

  function makeShape(opts) {
    return Object.assign({
      id: uid('lyr'),
      type: 'shape',
      name: 'Shape',
      shapeKind: 'rect',
      x: 72,
      y: 72,
      width: 320,
      height: 54,
      fillColor: '#EE5631',
      strokeColor: 'transparent',
      strokeWidth: 0,
      borderRadius: 999,
      opacity: 1,
      rotation: 0,
      locked: false,
      visible: true
    }, opts || {});
  }

  function makeScrim(opts) {
    return Object.assign({
      id: uid('lyr'),
      type: 'scrim',
      name: 'Gradient Scrim',
      x: 0,
      y: 620,
      width: 1080,
      height: 730,
      direction: 'to-top',
      color: '#000000',
      maxOpacity: 0.72,
      opacity: 1,
      rotation: 0,
      locked: false,
      visible: true
    }, opts || {});
  }

  var TEMPLATES = [
    {
      id: 'tpl-field-notes',
      name: 'Field Notes 01 — Lahan Rawa Guide',
      program: 'Wetland Field Notes',
      formatId: 'ig-4x5',
      badge: '5 Slides · Carousel',
      thumb: 'assets/photos/courtyard-hero.jpg',
      description: 'Carousel edukatif 4 aktivitas di Lahan Rawa lengkap dengan arch frame, pill badge, dan CTA closing.',
      build: function () {
        return {
          name: 'Pertama Kali ke Lahan Rawa',
          program: 'Wetland Field Notes',
          formatId: 'ig-4x5',
          width: 1080,
          height: 1350,
          slides: [
            {
              id: uid('sld'),
              bgColor: '#FEFCEF',
              bgPattern: 'none',
              layers: [
                makeLogo({ x: 72, y: 64, width: 138, height: 100 }),
                makeText({
                  name: 'Pillar Pill',
                  role: 'badge',
                  text: 'WETLAND FIELD NOTES · NO. 01',
                  x: 616,
                  y: 86,
                  width: 392,
                  height: 48,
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
                }),
                makeText({
                  name: 'Cover Headline',
                  role: 'headline',
                  text: 'PERTAMA KALI KE\n*Lahan Rawa?*',
                  x: 72,
                  y: 224,
                  width: 936,
                  height: 184,
                  fontFamily: 'Montserrat',
                  fontSize: 66,
                  fontWeight: '700',
                  lineHeight: 1.1,
                  color: '#262626',
                  accentColor: '#EE5631'
                }),
                makeText({
                  name: 'Cover Subtitle',
                  role: 'body',
                  text: 'Ini hal yang bisa kamu lakuin di area outdoor kami — *100% gratis setiap hari.*',
                  x: 72,
                  y: 416,
                  width: 820,
                  height: 92,
                  fontFamily: 'Open Sans',
                  fontSize: 28,
                  lineHeight: 1.4,
                  color: '#262626',
                  accentColor: '#EE5631'
                }),
                makePhoto({
                  name: 'Hero Arch Photo',
                  src: 'assets/photos/courtyard-hero.jpg',
                  x: 72,
                  y: 536,
                  width: 936,
                  height: 670,
                  mask: 'arch'
                }),
                makeElement({
                  name: 'Starburst Accent',
                  src: 'assets/brand/el-starburst.png',
                  x: 912,
                  y: 472,
                  width: 118,
                  height: 118
                }),
                makeText({
                  name: 'Footer Swipe',
                  role: 'footer',
                  text: '@wetlandsquare · Banjarmasin                           Swipe Left →',
                  x: 72,
                  y: 1244,
                  width: 936,
                  height: 44,
                  fontFamily: 'Montserrat',
                  fontSize: 21,
                  fontWeight: '600',
                  color: '#262626'
                })
              ]
            },
            {
              id: uid('sld'),
              bgColor: '#FEFCEF',
              bgPattern: 'none',
              layers: [
                makeLogo({ x: 72, y: 60, width: 114, height: 83 }),
                makeText({
                  name: 'Step Pill',
                  role: 'badge',
                  text: '01 / 03 · OUTDOOR SEATING',
                  x: 688,
                  y: 78,
                  width: 320,
                  height: 44,
                  fontFamily: 'Montserrat',
                  fontSize: 17,
                  fontWeight: '700',
                  letterSpacing: 1.2,
                  align: 'center',
                  color: '#262626',
                  bgColor: '#FBCB78',
                  paddingX: 18,
                  paddingY: 10,
                  borderRadius: 999
                }),
                makePhoto({
                  name: 'Outdoor Seating Photo',
                  src: 'assets/photos/activity-cowork.jpg',
                  x: 72,
                  y: 196,
                  width: 936,
                  height: 680,
                  mask: 'quarter-tl'
                }),
                makeText({
                  name: 'Slide Title',
                  role: 'headline',
                  text: 'KERJA & NUGAS\n*Tanpa Ribet*',
                  x: 72,
                  y: 916,
                  width: 936,
                  height: 140,
                  fontFamily: 'Montserrat',
                  fontSize: 54,
                  fontWeight: '700',
                  lineHeight: 1.12,
                  color: '#262626',
                  accentColor: '#EE5631'
                }),
                makeText({
                  name: 'Slide Copy',
                  role: 'body',
                  text: 'Meja kayu teduh, Wi-Fi gratis, dan colokan nyaman buat WFA atau diskusi sore. *Best time: 15.30–18.00 WITA.*',
                  x: 72,
                  y: 1072,
                  width: 936,
                  height: 120,
                  fontFamily: 'Open Sans',
                  fontSize: 28,
                  lineHeight: 1.45,
                  color: '#262626',
                  accentColor: '#EE5631'
                }),
                makeText({
                  name: 'Slide Footer',
                  role: 'footer',
                  text: 'Wetland Field Notes · Lahan Rawa                               Swipe Left →',
                  x: 72,
                  y: 1244,
                  width: 936,
                  height: 42,
                  fontFamily: 'Montserrat',
                  fontSize: 20,
                  fontWeight: '600',
                  color: '#262626'
                })
              ]
            },
            {
              id: uid('sld'),
              bgColor: '#FEFCEF',
              bgPattern: 'none',
              layers: [
                makeLogo({ x: 72, y: 60, width: 114, height: 83 }),
                makeText({
                  name: 'Step Pill',
                  role: 'badge',
                  text: '02 / 03 · QUIET CORNER',
                  x: 708,
                  y: 78,
                  width: 300,
                  height: 44,
                  fontFamily: 'Montserrat',
                  fontSize: 17,
                  fontWeight: '700',
                  letterSpacing: 1.2,
                  align: 'center',
                  color: '#FFFFFF',
                  bgColor: '#EE5631',
                  paddingX: 18,
                  paddingY: 10,
                  borderRadius: 999
                }),
                makePhoto({
                  name: 'WFA Laptop Photo',
                  src: 'assets/photos/activity-laptop.jpg',
                  x: 72,
                  y: 196,
                  width: 936,
                  height: 680,
                  mask: 'quarter-br'
                }),
                makeElement({
                  name: 'Flower Glow',
                  src: 'assets/brand/el-flower.png',
                  x: 50,
                  y: 168,
                  width: 110,
                  height: 110
                }),
                makeText({
                  name: 'Slide Title',
                  role: 'headline',
                  text: 'REHAT SEJENAK &\n*Me-Time Sore*',
                  x: 72,
                  y: 916,
                  width: 936,
                  height: 140,
                  fontFamily: 'Montserrat',
                  fontSize: 54,
                  fontWeight: '700',
                  lineHeight: 1.12,
                  color: '#262626',
                  accentColor: '#EE5631'
                }),
                makeText({
                  name: 'Slide Copy',
                  role: 'body',
                  text: 'Sudut rindang yang terbuka gratis kapan saja untuk baca buku, dengar musik, atau sekadar menikmati angin sore.',
                  x: 72,
                  y: 1072,
                  width: 936,
                  height: 120,
                  fontFamily: 'Open Sans',
                  fontSize: 28,
                  lineHeight: 1.45,
                  color: '#262626'
                }),
                makeText({
                  name: 'Slide Footer',
                  role: 'footer',
                  text: 'Wetland Field Notes · Lahan Rawa                               Swipe Left →',
                  x: 72,
                  y: 1244,
                  width: 936,
                  height: 42,
                  fontFamily: 'Montserrat',
                  fontSize: 20,
                  fontWeight: '600',
                  color: '#262626'
                })
              ]
            },
            {
              id: uid('sld'),
              bgColor: '#FEFCEF',
              bgPattern: 'none',
              layers: [
                makeLogo({ x: 72, y: 60, width: 114, height: 83 }),
                makeText({
                  name: 'Step Pill',
                  role: 'badge',
                  text: '03 / 03 · COMMUNITY & STAGE',
                  x: 668,
                  y: 78,
                  width: 340,
                  height: 44,
                  fontFamily: 'Montserrat',
                  fontSize: 17,
                  fontWeight: '700',
                  letterSpacing: 1.2,
                  align: 'center',
                  color: '#262626',
                  bgColor: '#FBCB78',
                  paddingX: 18,
                  paddingY: 10,
                  borderRadius: 999
                }),
                makePhoto({
                  name: 'Discussion Photo',
                  src: 'assets/photos/activity-diskusi-wide.jpg',
                  x: 72,
                  y: 196,
                  width: 936,
                  height: 680,
                  mask: 'rounded'
                }),
                makeText({
                  name: 'Slide Title',
                  role: 'headline',
                  text: 'RUANG BERTEMU\n*Komunitas*',
                  x: 72,
                  y: 916,
                  width: 936,
                  height: 140,
                  fontFamily: 'Montserrat',
                  fontSize: 54,
                  fontWeight: '700',
                  lineHeight: 1.12,
                  color: '#262626',
                  accentColor: '#EE5631'
                }),
                makeText({
                  name: 'Slide Copy',
                  role: 'body',
                  text: 'Dari diskusi santai, mini showcase, hingga kumpul komunitas. Tersedia musala, toilet bersih, Konek Mart, & area parkir.',
                  x: 72,
                  y: 1072,
                  width: 936,
                  height: 120,
                  fontFamily: 'Open Sans',
                  fontSize: 28,
                  lineHeight: 1.45,
                  color: '#262626'
                }),
                makeText({
                  name: 'Slide Footer',
                  role: 'footer',
                  text: 'Wetland Field Notes · Lahan Rawa                               Swipe Left →',
                  x: 72,
                  y: 1244,
                  width: 936,
                  height: 42,
                  fontFamily: 'Montserrat',
                  fontSize: 20,
                  fontWeight: '600',
                  color: '#262626'
                })
              ]
            },
            {
              id: uid('sld'),
              bgColor: '#262626',
              bgPattern: 'dots',
              layers: [
                makePhoto({
                  name: 'Background Ambience',
                  src: 'assets/photos/courtyard-wide.jpg',
                  x: 0,
                  y: 0,
                  width: 1080,
                  height: 1350,
                  mask: 'none',
                  opacity: 0.36
                }),
                makeScrim({ x: 0, y: 0, width: 1080, height: 1350, direction: 'to-top', maxOpacity: 0.78 }),
                makeLogo({ src: 'assets/brand/logo-primary-white.png', x: 72, y: 72, width: 162, height: 117 }),
                makeElement({ src: 'assets/brand/el-starburst.png', x: 870, y: 84, width: 130, height: 130 }),
                makeText({
                  name: 'Closing Headline',
                  role: 'headline',
                  text: '100% FREE.\n*Open Every Day.*',
                  x: 72,
                  y: 440,
                  width: 936,
                  height: 220,
                  fontFamily: 'Montserrat',
                  fontSize: 82,
                  fontWeight: '700',
                  lineHeight: 1.08,
                  color: '#FEFCEF',
                  accentColor: '#FBCB78'
                }),
                makeText({
                  name: 'Closing Body',
                  role: 'body',
                  text: 'Sit. Work. Hang out. No booking, no fees.\nSave post ini buat referensi tempat nongkrong & WFA gratis di Banjarmasin!',
                  x: 72,
                  y: 690,
                  width: 900,
                  height: 160,
                  fontFamily: 'Open Sans',
                  fontSize: 30,
                  lineHeight: 1.5,
                  color: '#FEFCEF'
                }),
                makeText({
                  name: 'Tagline Pill',
                  role: 'badge',
                  text: '#MulaiDariSini  ·  @wetlandsquare',
                  x: 72,
                  y: 900,
                  width: 470,
                  height: 58,
                  fontFamily: 'Montserrat',
                  fontSize: 22,
                  fontWeight: '700',
                  align: 'center',
                  color: '#FFFFFF',
                  bgColor: '#EE5631',
                  paddingX: 24,
                  paddingY: 14,
                  borderRadius: 999
                }),
                makeShape({ name: 'Divider', x: 72, y: 1120, width: 936, height: 2, fillColor: '#FBCB78', opacity: 0.45 }),
                makeText({
                  name: 'Contact Info',
                  role: 'footer',
                  text: 'Jl. A. Yani Km. 3,5, Kebun Bunga, Banjarmasin\nVenue & Event RSVP: +62 811-5312-021',
                  x: 72,
                  y: 1152,
                  width: 936,
                  height: 92,
                  fontFamily: 'Open Sans',
                  fontSize: 24,
                  lineHeight: 1.5,
                  color: '#FEFCEF'
                })
              ]
            }
          ]
        };
      }
    },
    {
      id: 'tpl-wetland-voices',
      name: 'Wetland Voices — 2-Slide Interview',
      program: 'Wetland Voices',
      formatId: 'ig-4x5',
      badge: '2 Slides · Official Pattern',
      thumb: 'assets/photos/community-1.jpg',
      description: 'Format resmi 2-slide Visitor Voices: Slide 1 portrait + pertanyaan, Slide 2 kutipan editorial majalah.',
      build: function () {
        return {
          name: 'Visitor Voices — Lahan Rawa',
          program: 'Wetland Voices',
          formatId: 'ig-4x5',
          width: 1080,
          height: 1350,
          slides: [
            {
              id: uid('sld'),
              bgColor: '#262626',
              bgPattern: 'none',
              layers: [
                makePhoto({
                  name: 'Visitor Portrait',
                  src: 'assets/photos/community-1.jpg',
                  x: 0,
                  y: 0,
                  width: 1080,
                  height: 1350,
                  mask: 'none'
                }),
                makeScrim({ x: 0, y: 0, width: 1080, height: 360, direction: 'to-bottom', maxOpacity: 0.56 }),
                makeScrim({ x: 0, y: 660, width: 1080, height: 690, direction: 'to-top', maxOpacity: 0.78 }),
                makeLogo({ src: 'assets/brand/logo-primary-white.png', x: 72, y: 64, width: 130, height: 94 }),
                makeText({
                  name: 'Program Header',
                  role: 'badge',
                  text: 'Wetland Voices',
                  x: 230,
                  y: 84,
                  width: 360,
                  height: 52,
                  fontFamily: 'Montserrat',
                  fontSize: 30,
                  fontWeight: '700',
                  color: '#FFFFFF'
                }),
                makeText({
                  name: 'Intro Tag',
                  role: 'body',
                  text: 'We asked *Raka*, a Creative Worker',
                  x: 72,
                  y: 860,
                  width: 936,
                  height: 56,
                  fontFamily: 'Open Sans',
                  fontSize: 30,
                  color: '#FEFCEF',
                  accentColor: '#FBCB78'
                }),
                makeText({
                  name: 'Question Headline',
                  role: 'headline',
                  text: 'What makes you\n*enjoy spending time*\nat Wetland Square?',
                  x: 72,
                  y: 930,
                  width: 936,
                  height: 270,
                  fontFamily: 'Montserrat',
                  fontSize: 64,
                  fontWeight: '700',
                  lineHeight: 1.15,
                  color: '#FFFFFF',
                  accentColor: '#FBCB78'
                }),
                makeText({
                  name: 'Swipe Cue',
                  role: 'footer',
                  text: 'Swipe Left →',
                  x: 760,
                  y: 1236,
                  width: 248,
                  height: 44,
                  fontFamily: 'Montserrat',
                  fontSize: 22,
                  fontWeight: '600',
                  align: 'right',
                  color: '#FEFCEF'
                })
              ]
            },
            {
              id: uid('sld'),
              bgColor: '#FEFCEF',
              bgPattern: 'none',
              layers: [
                makeLogo({ src: 'assets/brand/logo-primary.png', x: 72, y: 64, width: 124, height: 90 }),
                makeText({
                  name: 'Program Header',
                  role: 'badge',
                  text: 'Wetland Voices',
                  x: 222,
                  y: 82,
                  width: 360,
                  height: 50,
                  fontFamily: 'Montserrat',
                  fontSize: 28,
                  fontWeight: '700',
                  color: '#262626'
                }),
                makeText({
                  name: 'Quote Mark',
                  role: 'accent',
                  text: '“',
                  x: 72,
                  y: 230,
                  width: 120,
                  height: 120,
                  fontFamily: 'Times New Roman',
                  fontSize: 136,
                  fontWeight: '700',
                  color: '#EE5631'
                }),
                makeText({
                  name: 'Editorial Quote',
                  role: 'body',
                  text: 'One thing I really like about Wetland Square is how *friendly and welcoming everyone is.* From the tenants to the creative community, the *open-air atmosphere* makes me feel *comfortable* staying and creating a little longer.”',
                  x: 72,
                  y: 350,
                  width: 936,
                  height: 530,
                  fontFamily: 'Times New Roman',
                  fontSize: 50,
                  lineHeight: 1.32,
                  color: '#262626',
                  accentColor: '#EE5631'
                }),
                makeText({
                  name: 'Attribution Name',
                  role: 'headline',
                  text: 'Raka,',
                  x: 72,
                  y: 944,
                  width: 400,
                  height: 54,
                  fontFamily: 'Montserrat',
                  fontSize: 34,
                  fontWeight: '700',
                  color: '#262626'
                }),
                makeText({
                  name: 'Role Pill Badge',
                  role: 'badge',
                  text: 'Creative Worker',
                  x: 72,
                  y: 1018,
                  width: 270,
                  height: 52,
                  fontFamily: 'Open Sans',
                  fontSize: 22,
                  fontWeight: '600',
                  align: 'center',
                  color: '#262626',
                  bgColor: 'transparent',
                  borderColor: '#262626',
                  borderWidth: 2,
                  paddingX: 20,
                  paddingY: 10,
                  borderRadius: 999
                }),
                makeText({
                  name: 'Footer Question',
                  role: 'footer',
                  text: 'When asked, what makes you enjoy spending time at Wetland Square?',
                  x: 72,
                  y: 1228,
                  width: 936,
                  height: 44,
                  fontFamily: 'Open Sans',
                  fontSize: 20,
                  color: '#262626',
                  opacity: 0.72
                })
              ]
            }
          ]
        };
      }
    },
    {
      id: 'tpl-everyday-wetland',
      name: 'Everyday Wetland — 1-Slide Moment',
      program: 'Everyday Wetland',
      formatId: 'ig-4x5',
      badge: '1 Slide · Lifestyle',
      thumb: 'assets/photos/activity-diskusi-wide.jpg',
      description: '1-slide editorial micro-moment (*one photo, one feeling*) dengan headline kontras Montserrat + Times New Roman Italic.',
      build: function () {
        return {
          name: 'Diskusi Seru di Ruang Terbuka',
          program: 'Everyday Wetland',
          formatId: 'ig-4x5',
          width: 1080,
          height: 1350,
          slides: [
            {
              id: uid('sld'),
              bgColor: '#262626',
              bgPattern: 'none',
              layers: [
                makePhoto({
                  name: 'Candid Moment Photo',
                  src: 'assets/photos/activity-diskusi-wide.jpg',
                  x: 0,
                  y: 0,
                  width: 1080,
                  height: 1350,
                  mask: 'none'
                }),
                makeScrim({ x: 0, y: 0, width: 1080, height: 340, direction: 'to-bottom', maxOpacity: 0.52 }),
                makeScrim({ x: 0, y: 740, width: 1080, height: 610, direction: 'to-top', maxOpacity: 0.76 }),
                makeLogo({ src: 'assets/brand/logo-primary-white.png', x: 72, y: 64, width: 134, height: 97 }),
                makeText({
                  name: 'Pillar Tag',
                  role: 'badge',
                  text: 'EVERYDAY WETLAND',
                  x: 738,
                  y: 86,
                  width: 270,
                  height: 46,
                  fontFamily: 'Montserrat',
                  fontSize: 18,
                  fontWeight: '700',
                  letterSpacing: 1.5,
                  align: 'center',
                  color: '#FEFCEF',
                  bgColor: '#EE5631',
                  paddingX: 18,
                  paddingY: 11,
                  borderRadius: 999
                }),
                makeText({
                  name: 'Editorial Headline',
                  role: 'headline',
                  text: 'DISKUSI SERU\n*di ruang terbuka*',
                  x: 72,
                  y: 964,
                  width: 936,
                  height: 200,
                  fontFamily: 'Montserrat',
                  fontSize: 74,
                  fontWeight: '700',
                  lineHeight: 1.08,
                  color: '#FFFFFF',
                  accentColor: '#FBCB78'
                }),
                makeText({
                  name: 'Micro Caption',
                  role: 'footer',
                  text: 'Lahan Rawa · 100% Free Communal Space   |   #MulaiDariSini',
                  x: 72,
                  y: 1226,
                  width: 936,
                  height: 44,
                  fontFamily: 'Open Sans',
                  fontSize: 23,
                  color: '#FEFCEF'
                })
              ]
            }
          ]
        };
      }
    },
    {
      id: 'tpl-event-recap',
      name: 'Event at Wetland — Recap Photo Dump',
      program: 'Event at Wetland',
      formatId: 'ig-4x5',
      badge: '3 Slides · Event Recap',
      thumb: 'assets/photos/bcw-cover.jpg',
      description: 'Template recap event komunitas: cover energik, kolase dual-foto, dan social proof untuk calon penyelenggara acara.',
      build: function () {
        return {
          name: 'Borneo Coffee Week Recap',
          program: 'Event at Wetland',
          formatId: 'ig-4x5',
          width: 1080,
          height: 1350,
          slides: [
            {
              id: uid('sld'),
              bgColor: '#262626',
              bgPattern: 'none',
              layers: [
                makePhoto({
                  name: 'Event Crowd Cover',
                  src: 'assets/photos/bcw-cover.jpg',
                  x: 0,
                  y: 0,
                  width: 1080,
                  height: 1350,
                  mask: 'none'
                }),
                makeScrim({ x: 0, y: 0, width: 1080, height: 360, direction: 'to-bottom', maxOpacity: 0.56 }),
                makeScrim({ x: 0, y: 680, width: 1080, height: 670, direction: 'to-top', maxOpacity: 0.82 }),
                makeLogo({ src: 'assets/brand/logo-primary-white.png', x: 72, y: 64, width: 136, height: 99 }),
                makeText({
                  name: 'Event Pill',
                  role: 'badge',
                  text: 'EVENT AT WETLAND',
                  x: 734,
                  y: 86,
                  width: 274,
                  height: 46,
                  fontFamily: 'Montserrat',
                  fontSize: 18,
                  fontWeight: '700',
                  letterSpacing: 1.4,
                  align: 'center',
                  color: '#FFFFFF',
                  bgColor: '#EE5631',
                  paddingX: 18,
                  paddingY: 11,
                  borderRadius: 999
                }),
                makeText({
                  name: 'Event Title',
                  role: 'headline',
                  text: 'BORNEO COFFEE WEEK\n*Energy & Community*',
                  x: 72,
                  y: 940,
                  width: 936,
                  height: 200,
                  fontFamily: 'Montserrat',
                  fontSize: 64,
                  fontWeight: '700',
                  lineHeight: 1.1,
                  color: '#FFFFFF',
                  accentColor: '#FBCB78'
                }),
                makeText({
                  name: 'Footer',
                  role: 'footer',
                  text: 'Multi Purpose Hall & Lahan Rawa  ·  Swipe Left →',
                  x: 72,
                  y: 1230,
                  width: 936,
                  height: 44,
                  fontFamily: 'Open Sans',
                  fontSize: 23,
                  color: '#FEFCEF'
                })
              ]
            },
            {
              id: uid('sld'),
              bgColor: '#FEFCEF',
              bgPattern: 'none',
              layers: [
                makeLogo({ src: 'assets/brand/logo-primary.png', x: 72, y: 60, width: 116, height: 84 }),
                makeText({
                  name: 'Collage Title',
                  role: 'headline',
                  text: 'MOMENTS FROM\n*The Floor*',
                  x: 224,
                  y: 62,
                  width: 784,
                  height: 110,
                  fontFamily: 'Montserrat',
                  fontSize: 42,
                  fontWeight: '700',
                  lineHeight: 1.1,
                  color: '#262626',
                  accentColor: '#EE5631'
                }),
                makePhoto({
                  name: 'Collage Photo Top',
                  src: 'assets/photos/bcw-1.jpg',
                  x: 72,
                  y: 220,
                  width: 936,
                  height: 460,
                  mask: 'quarter-tr'
                }),
                makePhoto({
                  name: 'Collage Photo Bottom',
                  src: 'assets/photos/medfaire-1.jpg',
                  x: 72,
                  y: 716,
                  width: 936,
                  height: 460,
                  mask: 'quarter-bl'
                }),
                makeElement({ src: 'assets/brand/el-starburst.png', x: 924, y: 632, width: 104, height: 104 }),
                makeText({
                  name: 'Caption Strip',
                  role: 'footer',
                  text: 'Real people, real community energy at @wetlandsquare           Swipe Left →',
                  x: 72,
                  y: 1232,
                  width: 936,
                  height: 42,
                  fontFamily: 'Open Sans',
                  fontSize: 21,
                  color: '#262626'
                })
              ]
            },
            {
              id: uid('sld'),
              bgColor: '#C03628',
              bgPattern: 'dots',
              layers: [
                makeLogo({ src: 'assets/brand/logo-primary-white.png', x: 72, y: 72, width: 152, height: 110 }),
                makeElement({ src: 'assets/brand/el-flower.png', x: 856, y: 92, width: 140, height: 140 }),
                makeText({
                  name: 'Social Proof Headline',
                  role: 'headline',
                  text: 'HOST YOUR NEXT\n*Community Event*\nAT WETLAND SQUARE',
                  x: 72,
                  y: 360,
                  width: 936,
                  height: 300,
                  fontFamily: 'Montserrat',
                  fontSize: 66,
                  fontWeight: '700',
                  lineHeight: 1.12,
                  color: '#FEFCEF',
                  accentColor: '#FBCB78'
                }),
                makeText({
                  name: 'Space Specs',
                  role: 'body',
                  text: 'Multi Purpose Hall (100–500 pax) · Lahan Rawa Outdoor (up to 500 pax) · Workshop & Meeting Rooms.',
                  x: 72,
                  y: 710,
                  width: 900,
                  height: 130,
                  fontFamily: 'Open Sans',
                  fontSize: 30,
                  lineHeight: 1.45,
                  color: '#FEFCEF'
                }),
                makeText({
                  name: 'RSVP CTA Pill',
                  role: 'badge',
                  text: 'Venue & Event RSVP: +62 811-5312-021',
                  x: 72,
                  y: 910,
                  width: 580,
                  height: 64,
                  fontFamily: 'Montserrat',
                  fontSize: 24,
                  fontWeight: '700',
                  align: 'center',
                  color: '#262626',
                  bgColor: '#FBCB78',
                  paddingX: 28,
                  paddingY: 16,
                  borderRadius: 999
                }),
                makeText({
                  name: 'Address Footer',
                  role: 'footer',
                  text: 'Jl. A. Yani Km. 3,5, Kebun Bunga, Banjarmasin  |  #MulaiDariSini',
                  x: 72,
                  y: 1216,
                  width: 936,
                  height: 44,
                  fontFamily: 'Open Sans',
                  fontSize: 22,
                  color: '#FEFCEF'
                })
              ]
            }
          ]
        };
      }
    },
    {
      id: 'tpl-wetland-wedding',
      name: 'Wetland Wedding — Editorial Promo',
      program: 'Wetland Wedding',
      formatId: 'ig-4x5',
      badge: '2 Slides · Wedding Sub-Brand',
      thumb: 'assets/photos/wedding-cover.jpg',
      description: 'Sub-brand Wedding elegan dengan palet Warm Cream #F7F3EB, Champagne Gold #9C7A44, Espresso #3B2E25, dan Georgia.',
      build: function () {
        return {
          name: 'Wetland Wedding Package',
          program: 'Wetland Wedding',
          formatId: 'ig-4x5',
          width: 1080,
          height: 1350,
          slides: [
            {
              id: uid('sld'),
              bgColor: '#F7F3EB',
              bgPattern: 'none',
              layers: [
                makeLogo({ src: 'assets/brand/logo-primary.png', x: 72, y: 64, width: 120, height: 87 }),
                makeText({
                  name: 'Wedding Tag',
                  role: 'badge',
                  text: 'WETLAND WEDDING',
                  x: 688,
                  y: 82,
                  width: 320,
                  height: 46,
                  fontFamily: 'Georgia',
                  fontSize: 19,
                  fontWeight: '700',
                  letterSpacing: 2,
                  align: 'center',
                  color: '#FFFDF9',
                  bgColor: '#9C7A44',
                  paddingX: 20,
                  paddingY: 11,
                  borderRadius: 999
                }),
                makePhoto({
                  name: 'Wedding Arch Photo',
                  src: 'assets/photos/wedding-cover.jpg',
                  x: 108,
                  y: 210,
                  width: 864,
                  height: 700,
                  mask: 'arch'
                }),
                makeText({
                  name: 'Wedding Title',
                  role: 'headline',
                  text: 'Celebrate Love in\n*Warm Open Air*',
                  x: 72,
                  y: 954,
                  width: 936,
                  height: 164,
                  fontFamily: 'Georgia',
                  fontSize: 64,
                  fontWeight: '400',
                  lineHeight: 1.15,
                  align: 'center',
                  color: '#3B2E25',
                  accentColor: '#9C7A44'
                }),
                makeText({
                  name: 'Wedding Sub',
                  role: 'footer',
                  text: 'Indoor MPH + Outdoor Lahan Rawa  ·  Swipe Left →',
                  x: 72,
                  y: 1208,
                  width: 936,
                  height: 44,
                  fontFamily: 'Open Sans',
                  fontSize: 22,
                  align: 'center',
                  color: '#3B2E25'
                })
              ]
            },
            {
              id: uid('sld'),
              bgColor: '#F7F3EB',
              bgPattern: 'none',
              layers: [
                makeLogo({ src: 'assets/brand/logo-primary.png', x: 72, y: 64, width: 116, height: 84 }),
                makePhoto({
                  name: 'Reception Photo',
                  src: 'assets/photos/wedding-1.jpg',
                  x: 72,
                  y: 196,
                  width: 936,
                  height: 510,
                  mask: 'rounded'
                }),
                makeShape({ name: 'Info Card', x: 72, y: 744, width: 936, height: 390, fillColor: '#FFFDF9', strokeColor: '#9C7A44', strokeWidth: 2, borderRadius: 24 }),
                makeText({
                  name: 'Package Title',
                  role: 'headline',
                  text: 'Indoor & Outdoor\n*Full Wedding Experience*',
                  x: 116,
                  y: 786,
                  width: 848,
                  height: 130,
                  fontFamily: 'Georgia',
                  fontSize: 46,
                  lineHeight: 1.2,
                  color: '#3B2E25',
                  accentColor: '#9C7A44'
                }),
                makeText({
                  name: 'Package Details',
                  role: 'body',
                  text: '• Lahan Rawa Outdoor (hingga 500 tamu)\n• Multi Purpose Hall + Lahan Rawa (hingga 1.000 tamu)\n• Survei lokasi & konsultasi jadwal bersama tim kami',
                  x: 116,
                  y: 932,
                  width: 848,
                  height: 164,
                  fontFamily: 'Open Sans',
                  fontSize: 25,
                  lineHeight: 1.5,
                  color: '#3B2E25'
                }),
                makeText({
                  name: 'Wedding RSVP',
                  role: 'footer',
                  text: 'Wedding RSVP: +62 811-5312-021  |  Jl. A. Yani Km. 3,5, Banjarmasin',
                  x: 72,
                  y: 1216,
                  width: 936,
                  height: 44,
                  fontFamily: 'Montserrat',
                  fontSize: 21,
                  fontWeight: '600',
                  align: 'center',
                  color: '#9C7A44'
                })
              ]
            }
          ]
        };
      }
    },
    {
      id: 'tpl-conest-catalog',
      name: 'CONEST & Room Catalog Promo',
      program: 'CONEST & Venue',
      formatId: 'ig-4x5',
      badge: '2 Slides · Commercial',
      thumb: 'assets/photos/spaces-cover.jpg',
      description: 'Desain katalog komersial dengan header Deep Terracotta #C03628, background #ECEAE5, dan nomor RSVP terpisah yang akurat.',
      build: function () {
        return {
          name: 'CONEST & Spaces Highlights',
          program: 'CONEST & Venue',
          formatId: 'ig-4x5',
          width: 1080,
          height: 1350,
          slides: [
            {
              id: uid('sld'),
              bgColor: '#ECEAE5',
              bgPattern: 'none',
              layers: [
                makeShape({ name: 'Header Band', x: 0, y: 0, width: 1080, height: 220, fillColor: '#C03628', borderRadius: 0 }),
                makeLogo({ src: 'assets/brand/logo-primary-white.png', x: 72, y: 48, width: 152, height: 110 }),
                makeText({
                  name: 'Header Title',
                  role: 'headline',
                  text: 'CONEST PRIVATE OFFICE\n*& Co-Working Space*',
                  x: 264,
                  y: 58,
                  width: 744,
                  height: 116,
                  fontFamily: 'Montserrat',
                  fontSize: 38,
                  fontWeight: '700',
                  lineHeight: 1.18,
                  color: '#FFFFFF',
                  accentColor: '#FBCB78'
                }),
                makePhoto({
                  name: 'CONEST Room Photo',
                  src: 'assets/photos/spaces-1.jpg',
                  x: 72,
                  y: 268,
                  width: 936,
                  height: 540,
                  mask: 'rounded'
                }),
                makeShape({ name: 'Feature Card', x: 72, y: 846, width: 936, height: 350, fillColor: '#FFFFFF', borderRadius: 24 }),
                makeText({
                  name: 'Card Headline',
                  role: 'headline',
                  text: 'Small · Medium · Large Room',
                  x: 116,
                  y: 888,
                  width: 848,
                  height: 60,
                  fontFamily: 'Montserrat',
                  fontSize: 36,
                  fontWeight: '700',
                  color: '#C03628'
                }),
                makeText({
                  name: 'Card Body',
                  role: 'body',
                  text: 'Alamat bisnis strategis di Jl. A. Yani Km. 3,5 Banjarmasin, ruang ber-AC siap pakai, Wi-Fi cepat, dan keamanan CCTV 24 jam.',
                  x: 116,
                  y: 964,
                  width: 848,
                  height: 120,
                  fontFamily: 'Open Sans',
                  fontSize: 26,
                  lineHeight: 1.48,
                  color: '#262626'
                }),
                makeText({
                  name: 'CONEST RSVP Pill',
                  role: 'badge',
                  text: 'CONEST RSVP: +62 877-5128-7555',
                  x: 116,
                  y: 1104,
                  width: 490,
                  height: 56,
                  fontFamily: 'Montserrat',
                  fontSize: 22,
                  fontWeight: '700',
                  align: 'center',
                  color: '#FFFFFF',
                  bgColor: '#EE5631',
                  paddingX: 22,
                  paddingY: 14,
                  borderRadius: 999
                }),
                makeText({
                  name: 'Footer',
                  role: 'footer',
                  text: 'Wetland Square Banjarmasin · @wetlandsquare',
                  x: 72,
                  y: 1244,
                  width: 936,
                  height: 40,
                  fontFamily: 'Open Sans',
                  fontSize: 21,
                  color: '#262626'
                })
              ]
            },
            {
              id: uid('sld'),
              bgColor: '#ECEAE5',
              bgPattern: 'none',
              layers: [
                makeShape({ name: 'Header Band', x: 0, y: 0, width: 1080, height: 220, fillColor: '#C03628', borderRadius: 0 }),
                makeLogo({ src: 'assets/brand/logo-primary-white.png', x: 72, y: 48, width: 152, height: 110 }),
                makeText({
                  name: 'Header Title',
                  role: 'headline',
                  text: 'EVENT & WORKSHOP\n*Spaces at Wetland*',
                  x: 264,
                  y: 58,
                  width: 744,
                  height: 116,
                  fontFamily: 'Montserrat',
                  fontSize: 38,
                  fontWeight: '700',
                  lineHeight: 1.18,
                  color: '#FFFFFF',
                  accentColor: '#FBCB78'
                }),
                makePhoto({
                  name: 'MPH Photo',
                  src: 'assets/photos/mph-cover.jpg',
                  x: 72,
                  y: 268,
                  width: 936,
                  height: 540,
                  mask: 'rounded'
                }),
                makeShape({ name: 'Feature Card', x: 72, y: 846, width: 936, height: 350, fillColor: '#FFFFFF', borderRadius: 24 }),
                makeText({
                  name: 'Card Headline',
                  role: 'headline',
                  text: 'MPH · Workshop · Meeting · Hallway',
                  x: 116,
                  y: 888,
                  width: 848,
                  height: 60,
                  fontFamily: 'Montserrat',
                  fontSize: 34,
                  fontWeight: '700',
                  color: '#C03628'
                }),
                makeText({
                  name: 'Card Body',
                  role: 'body',
                  text: 'Mulai dari rapat tim, kelas kreatif di Mini Workshop 1 & 2, hingga seminar & pameran skala besar di Multi Purpose Hall.',
                  x: 116,
                  y: 964,
                  width: 848,
                  height: 120,
                  fontFamily: 'Open Sans',
                  fontSize: 26,
                  lineHeight: 1.48,
                  color: '#262626'
                }),
                makeText({
                  name: 'Venue RSVP Pill',
                  role: 'badge',
                  text: 'Venue & Event RSVP: +62 811-5312-021',
                  x: 116,
                  y: 1104,
                  width: 530,
                  height: 56,
                  fontFamily: 'Montserrat',
                  fontSize: 22,
                  fontWeight: '700',
                  align: 'center',
                  color: '#FFFFFF',
                  bgColor: '#EE5631',
                  paddingX: 22,
                  paddingY: 14,
                  borderRadius: 999
                }),
                makeText({
                  name: 'Footer',
                  role: 'footer',
                  text: 'Jl. A. Yani Km. 3,5, Kebun Bunga, Banjarmasin · #MulaiDariSini',
                  x: 72,
                  y: 1244,
                  width: 936,
                  height: 40,
                  fontFamily: 'Open Sans',
                  fontSize: 21,
                  color: '#262626'
                })
              ]
            }
          ]
        };
      }
    }
  ];

  function createBlankProject(formatId, program) {
    var fmt = (global.WLS_BRAND && global.WLS_BRAND.FORMATS[formatId]) || { id: 'ig-4x5', width: 1080, height: 1350 };
    return {
      name: 'Untitled Design',
      program: program || 'Wetland Field Notes',
      formatId: fmt.id,
      width: fmt.width,
      height: fmt.height,
      slides: [
        {
          id: uid('sld'),
          bgColor: '#FEFCEF',
          bgPattern: 'none',
          layers: [
            makeLogo({ x: 72, y: 64, width: 138, height: 100 }),
            makeText({
              name: 'Headline',
              role: 'headline',
              text: 'YOUR HEADLINE\n*Starts Here*',
              x: 72,
              y: Math.round(fmt.height * 0.36),
              width: fmt.width - 144,
              height: 180,
              fontFamily: 'Montserrat',
              fontSize: 64,
              fontWeight: '700',
              lineHeight: 1.12,
              color: '#262626',
              accentColor: '#EE5631'
            }),
            makeText({
              name: 'Footer',
              role: 'footer',
              text: '@wetlandsquare  ·  #MulaiDariSini',
              x: 72,
              y: fmt.height - 96,
              width: fmt.width - 144,
              height: 44,
              fontFamily: 'Open Sans',
              fontSize: 22,
              color: '#262626'
            })
          ]
        }
      ]
    };
  }

  global.WLS_TEMPLATES = {
    uid: uid,
    makeLogo: makeLogo,
    makePhoto: makePhoto,
    makeElement: makeElement,
    makeText: makeText,
    makeShape: makeShape,
    makeScrim: makeScrim,
    TEMPLATES: TEMPLATES,
    createBlankProject: createBlankProject
  };
})(window);
