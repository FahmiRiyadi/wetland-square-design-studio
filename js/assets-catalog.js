/* Wetland Square Design Studio — Curated Local Asset & Shape Catalog */
(function (global) {
  'use strict';

  var LOGOS = [
    {
      id: 'logo-primary',
      name: 'Primary Logo (Dark)',
      subtitle: 'Light Canvas (#FEFCEF / #FFFFFF)',
      src: 'assets/brand/logo-primary.png',
      width: 240,
      height: 174,
      assetRole: 'logo',
      tone: 'dark'
    },
    {
      id: 'logo-primary-white',
      name: 'Primary Logo (White)',
      subtitle: 'Dark Canvas / Photos with Scrim',
      src: 'assets/brand/logo-primary-white.png',
      width: 240,
      height: 174,
      assetRole: 'logo',
      tone: 'light'
    },
    {
      id: 'logo-secondary',
      name: 'Horizontal Lockup (Dark)',
      subtitle: 'Headers & Banners',
      src: 'assets/brand/logo-secondary.png',
      width: 320,
      height: 132,
      assetRole: 'logo',
      tone: 'dark'
    },
    {
      id: 'logo-secondary-white',
      name: 'Horizontal Lockup (White)',
      subtitle: 'Dark Headers & Photo Footers',
      src: 'assets/brand/logo-secondary-white.png',
      width: 320,
      height: 132,
      assetRole: 'logo',
      tone: 'light'
    },
    {
      id: 'logo-mark',
      name: 'Wetland Logomark',
      subtitle: 'Compact Corner Stamp',
      src: 'assets/brand/logo-mark.png',
      width: 110,
      height: 110,
      assetRole: 'logo',
      tone: 'both'
    }
  ];

  var ELEMENTS = [
    {
      id: 'el-starburst',
      name: 'Terracotta Starburst',
      subtitle: 'Tetas Studio Signature Accent',
      src: 'assets/brand/el-starburst.png',
      width: 140,
      height: 140,
      assetRole: 'element'
    },
    {
      id: 'el-flower',
      name: 'Soft Glow Flower',
      subtitle: 'Warm Yellow 4-Petal Accent',
      src: 'assets/brand/el-flower.png',
      width: 140,
      height: 140,
      assetRole: 'element'
    },
    {
      id: 'el-sparkle',
      name: 'Four-Point Sparkle',
      subtitle: 'Editorial Highlight Accent',
      src: 'assets/brand/el-sparkle.png',
      width: 120,
      height: 120,
      assetRole: 'element'
    }
  ];

  var PARTNERS = [
    { id: 'partner-banua', name: 'Banua Mengajar', src: 'assets/partners/banua-mengajar.png', width: 160, height: 100, assetRole: 'element' },
    { id: 'partner-harmony', name: 'Harmony in Motion', src: 'assets/partners/harmony-in-motion.png', width: 160, height: 100, assetRole: 'element' },
    { id: 'partner-matcha', name: 'Matcha B', src: 'assets/partners/matcha-b.png', width: 140, height: 100, assetRole: 'element' },
    { id: 'partner-sozo', name: 'Sozo Skin Clinic', src: 'assets/partners/sozo-clinic.png', width: 160, height: 100, assetRole: 'element' },
    { id: 'partner-sport', name: 'Wetland Sport Club', src: 'assets/partners/sport-club.png', width: 150, height: 100, assetRole: 'element' }
  ];

  var MASKS = [
    { id: 'none', label: 'Sharp Rectangle' },
    { id: 'rounded', label: 'Soft Rounded' },
    { id: 'arch', label: 'Arch Window' },
    { id: 'quarter-tl', label: 'Quarter Curve (Top-Left)' },
    { id: 'quarter-tr', label: 'Quarter Curve (Top-Right)' },
    { id: 'quarter-bl', label: 'Quarter Curve (Bottom-Left)' },
    { id: 'quarter-br', label: 'Quarter Curve (Bottom-Right)' },
    { id: 'circle', label: 'Circle' },
    { id: 'pill', label: 'Pill' }
  ];

  var PHOTOS = [
    { id: 'ph-courtyard-hero', title: 'Lahan Rawa Hero', category: 'Lahan Rawa', src: 'assets/photos/courtyard-hero.jpg' },
    { id: 'ph-courtyard-wide', title: 'Lahan Rawa Courtyard Wide', category: 'Lahan Rawa', src: 'assets/photos/courtyard-wide.jpg' },
    { id: 'ph-courtyard-stage', title: 'Lahan Rawa Stage', category: 'Lahan Rawa', src: 'assets/photos/courtyard-stage.jpg' },
    { id: 'ph-activity-cowork', title: 'Outdoor Co-Working', category: 'Lahan Rawa', src: 'assets/photos/activity-cowork.jpg' },
    { id: 'ph-activity-diskusi', title: 'Diskusi Ruang Terbuka', category: 'Lahan Rawa', src: 'assets/photos/activity-diskusi-wide.jpg' },
    { id: 'ph-activity-laptop', title: 'WFA Laptop Session', category: 'Lahan Rawa', src: 'assets/photos/activity-laptop.jpg' },

    { id: 'ph-mph-cover', title: 'MPH Main Hall', category: 'MPH & Spaces', src: 'assets/photos/mph-cover.jpg' },
    { id: 'ph-mph-1', title: 'MPH Event Setup', category: 'MPH & Spaces', src: 'assets/photos/mph-1.jpg' },
    { id: 'ph-mph-2', title: 'MPH Audience Session', category: 'MPH & Spaces', src: 'assets/photos/mph-2.jpg' },
    { id: 'ph-mph-3', title: 'MPH Stage & Lighting', category: 'MPH & Spaces', src: 'assets/photos/mph-3.jpg' },
    { id: 'ph-mph-4', title: 'MPH Wide Gathering', category: 'MPH & Spaces', src: 'assets/photos/mph-4.jpg' },
    { id: 'ph-spaces-cover', title: 'Wetland Spaces Overview', category: 'MPH & Spaces', src: 'assets/photos/spaces-cover.jpg' },
    { id: 'ph-spaces-1', title: 'Workshop / CONEST Room', category: 'MPH & Spaces', src: 'assets/photos/spaces-1.jpg' },
    { id: 'ph-spaces-2', title: 'Meeting & Studio Corner', category: 'MPH & Spaces', src: 'assets/photos/spaces-2.jpg' },
    { id: 'ph-spaces-3', title: 'Indoor Workspace', category: 'MPH & Spaces', src: 'assets/photos/spaces-3.jpg' },
    { id: 'ph-spaces-4', title: 'Hallway & Architecture', category: 'MPH & Spaces', src: 'assets/photos/spaces-4.jpg' },
    { id: 'ph-backdrop', title: 'New Wetland Backdrop', category: 'MPH & Spaces', src: 'assets/photos/wls-backdrop.jpg' },

    { id: 'ph-comm-cover', title: 'Community Highlight', category: 'Events & Community', src: 'assets/photos/community-cover.jpg' },
    { id: 'ph-comm-1', title: 'Community Moment 01', category: 'Events & Community', src: 'assets/photos/community-1.jpg' },
    { id: 'ph-comm-2', title: 'Community Moment 02', category: 'Events & Community', src: 'assets/photos/community-2.jpg' },
    { id: 'ph-bcw-cover', title: 'Borneo Coffee Week', category: 'Events & Community', src: 'assets/photos/bcw-cover.jpg' },
    { id: 'ph-bcw-1', title: 'Coffee Brewing Showcase', category: 'Events & Community', src: 'assets/photos/bcw-1.jpg' },
    { id: 'ph-medfaire', title: 'Med Faire Crowd', category: 'Events & Community', src: 'assets/photos/medfaire-1.jpg' },
    { id: 'ph-yoga', title: 'Yoga & Matcha Morning', category: 'Events & Community', src: 'assets/photos/yoga-moment.jpg' },

    { id: 'ph-wed-cover', title: 'Wetland Wedding Highlight', category: 'Wedding', src: 'assets/photos/wedding-cover.jpg' },
    { id: 'ph-wed-1', title: 'Outdoor Wedding Ambience', category: 'Wedding', src: 'assets/photos/wedding-1.jpg' },
    { id: 'ph-wed-2', title: 'Reception Detail', category: 'Wedding', src: 'assets/photos/wedding-2.jpg' }
  ];

  var SHAPE_PRESETS = [
    {
      id: 'shape-pill-terracotta',
      label: 'Terracotta Pill',
      previewColor: '#EE5631',
      layer: {
        type: 'shape',
        name: 'Terracotta Pill',
        shapeKind: 'rect',
        width: 300,
        height: 54,
        fillColor: '#EE5631',
        strokeColor: 'transparent',
        strokeWidth: 0,
        borderRadius: 999
      }
    },
    {
      id: 'shape-pill-outline',
      label: 'Outlined Tag Pill',
      previewColor: '#262626',
      layer: {
        type: 'shape',
        name: 'Outlined Tag Pill',
        shapeKind: 'rect',
        width: 280,
        height: 50,
        fillColor: 'transparent',
        strokeColor: '#262626',
        strokeWidth: 2,
        borderRadius: 999
      }
    },
    {
      id: 'shape-sand-card',
      label: 'Sand Accent Card',
      previewColor: '#FBCB78',
      layer: {
        type: 'shape',
        name: 'Sand Card',
        shapeKind: 'rect',
        width: 440,
        height: 220,
        fillColor: '#FBCB78',
        strokeColor: 'transparent',
        strokeWidth: 0,
        borderRadius: 24
      }
    },
    {
      id: 'shape-white-card',
      label: 'Clean White Card',
      previewColor: '#FFFFFF',
      layer: {
        type: 'shape',
        name: 'White Card',
        shapeKind: 'rect',
        width: 460,
        height: 260,
        fillColor: '#FFFFFF',
        strokeColor: '#ECEAE5',
        strokeWidth: 2,
        borderRadius: 24
      }
    },
    {
      id: 'shape-divider',
      label: 'Editorial Divider Line',
      previewColor: '#262626',
      layer: {
        type: 'shape',
        name: 'Editorial Divider',
        shapeKind: 'rect',
        width: 360,
        height: 3,
        fillColor: '#262626',
        strokeColor: 'transparent',
        strokeWidth: 0,
        borderRadius: 2
      }
    },
    {
      id: 'scrim-bottom',
      label: 'Bottom Photo Scrim',
      previewColor: '#262626',
      layer: {
        type: 'scrim',
        name: 'Bottom Photo Scrim',
        x: 0,
        y: 620,
        width: 1080,
        height: 730,
        direction: 'to-top',
        color: '#000000',
        maxOpacity: 0.72,
        opacity: 1
      }
    },
    {
      id: 'scrim-top',
      label: 'Top Photo Scrim',
      previewColor: '#262626',
      layer: {
        type: 'scrim',
        name: 'Top Photo Scrim',
        x: 0,
        y: 0,
        width: 1080,
        height: 460,
        direction: 'to-bottom',
        color: '#000000',
        maxOpacity: 0.58,
        opacity: 1
      }
    }
  ];

  global.WLS_ASSETS = {
    LOGOS: LOGOS,
    ELEMENTS: ELEMENTS,
    PARTNERS: PARTNERS,
    MASKS: MASKS,
    PHOTOS: PHOTOS,
    SHAPE_PRESETS: SHAPE_PRESETS
  };
})(window);
