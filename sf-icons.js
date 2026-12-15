/* ==========================================================================
   Lignée Pro — Local Apple SF Symbols-Inspired SVG Icon System
   macOS / iOS 27 Liquid Glass · 100% Offline · Drop-in Lucide Compatibility
   ========================================================================== */
(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  const DEFAULT_SVG_ATTRS = {
    xmlns: SVG_NS,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '1.85',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round'
  };

  /**
   * 95 local SF Symbols-inspired vector definitions crafted on a 24x24 optical
   * grid to pair cleanly with SF Pro in Light and Dark mode (macOS 27 / iOS 27).
   */
  const ICONS = {
    'activity':
      '<path d="M2.5 12h4l2.3-6.5 4.4 13 2.5-6.5h5.8"/>',

    'alert-triangle':
      '<path d="M10.35 4.2 2.85 17.2a1.9 1.9 0 0 0 1.65 2.85h15a1.9 1.9 0 0 0 1.65-2.85L13.65 4.2a1.9 1.9 0 0 0-3.3 0Z"/><path d="M12 9.2v4.3"/><circle cx="12" cy="16.6" r="0.6" fill="currentColor" stroke="none"/>',

    'archive':
      '<rect x="2.75" y="3.5" width="18.5" height="4.5" rx="1.6"/><path d="M4.5 8v10.25A2.25 2.25 0 0 0 6.75 20.5h10.5a2.25 2.25 0 0 0 2.25-2.25V8"/><path d="M9.75 12.5h4.5"/>',

    'arrow-left-right':
      '<path d="m7.5 16.75-4-4 4-4"/><path d="M3.5 12.75h17"/><path d="m16.5 7.25 4 4-4 4"/>',

    'arrow-up-right':
      '<path d="M7.5 16.5 16.5 7.5"/><path d="M8.5 7.5h8v8"/>',

    'baby':
      '<circle cx="12" cy="12.5" r="8.25"/><path d="M12 4.25c.75-1.4 2.2-1.8 3.1-1.15"/><circle cx="9.2" cy="11.5" r="0.85" fill="currentColor" stroke="none"/><circle cx="14.8" cy="11.5" r="0.85" fill="currentColor" stroke="none"/><path d="M9.5 15.25a3.2 3.2 0 0 0 5 0"/>',

    'badge-check':
      '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12.2 2 2 4.2-4.4"/>',

    'bar-chart-3':
      '<path d="M3.5 19.75h17"/><rect x="5.5" y="12.5" width="3" height="7.25" rx="1"/><rect x="10.5" y="7.5" width="3" height="12.25" rx="1"/><rect x="15.5" y="4.25" width="3" height="15.5" rx="1"/>',

    'book-open':
      '<path d="M2.75 5.75A2.25 2.25 0 0 1 5 3.5h3.5A3.5 3.5 0 0 1 12 7v13.25a2.5 2.5 0 0 0-2.5-2.25H5a2.25 2.25 0 0 1-2.25-2.25V5.75Z"/><path d="M21.25 5.75A2.25 2.25 0 0 0 19 3.5h-3.5A3.5 3.5 0 0 0 12 7v13.25a2.5 2.5 0 0 1 2.5-2.25H19a2.25 2.25 0 0 0 2.25-2.25V5.75Z"/>',

    'briefcase':
      '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M8.5 7V5.25A2.25 2.25 0 0 1 10.75 3h2.5a2.25 2.25 0 0 1 2.25 2.25V7"/><path d="M3 12.5h18"/>',

    'building-2':
      '<path d="M6 20.5V5.5A2 2 0 0 1 8 3.5h8a2 2 0 0 1 2 2v15"/><path d="M3 20.5h18"/><path d="M9.75 7.5h1"/><path d="M13.25 7.5h1"/><path d="M9.75 11.25h1"/><path d="M13.25 11.25h1"/><path d="M9.75 15h1"/><path d="M13.25 15h1"/><path d="M10.5 20.5v-2.75h3v2.75"/>',

    'calendar':
      '<rect x="3" y="4.5" width="18" height="16.5" rx="2.75"/><path d="M8 2.75v3.25"/><path d="M16 2.75v3.25"/><path d="M3 9.5h18"/>',

    'check':
      '<path d="M4.75 12.75 9.5 17.5 19.25 6.75"/>',

    'check-circle':
      '<circle cx="12" cy="12" r="9.25"/><path d="m8.5 12.3 2.35 2.4 4.8-5.1"/>',

    'check-circle-2':
      '<circle cx="12" cy="12" r="9.25"/><path d="m8.75 12.25 2.2 2.25 4.45-4.75"/>',

    'chevron-down':
      '<path d="m6.5 9.5 5.5 5.5 5.5-5.5"/>',

    'chevron-left':
      '<path d="m14.75 6.5-5.5 5.5 5.5 5.5"/>',

    'chevron-right':
      '<path d="m9.25 6.5 5.5 5.5-5.5 5.5"/>',

    'clipboard':
      '<rect x="8.25" y="2.75" width="7.5" height="3.5" rx="1.25"/><path d="M8.25 4.5H6.5A2.25 2.25 0 0 0 4.25 6.75v12.25A2.25 2.25 0 0 0 6.5 21.25h11a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 17.5 4.5h-1.75"/>',

    'clock':
      '<circle cx="12" cy="12" r="9.25"/><path d="M12 7v5.25l3.5 2"/>',

    'compass':
      '<circle cx="12" cy="12" r="9.25"/><polygon points="15.8 8.2 13.7 13.7 8.2 15.8 10.3 10.3 15.8 8.2"/>',

    'copy':
      '<rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M5.5 15.5H5A2.25 2.25 0 0 1 2.75 13.25V5A2.25 2.25 0 0 1 5 2.75h8.25A2.25 2.25 0 0 1 15.5 5v.5"/>',

    'corner-up-left':
      '<path d="M9 14.25 4.25 9.5 9 4.75"/><path d="M19.75 19.25v-4.5a5.25 5.25 0 0 0-5.25-5.25H4.5"/>',

    'cpu':
      '<rect x="6" y="6" width="12" height="12" rx="2.5"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9.5 2.75V6"/><path d="M14.5 2.75V6"/><path d="M9.5 18v3.25"/><path d="M14.5 18v3.25"/><path d="M2.75 9.5H6"/><path d="M2.75 14.5H6"/><path d="M18 9.5h3.25"/><path d="M18 14.5h3.25"/>',

    'crosshair':
      '<circle cx="12" cy="12" r="7.25"/><path d="M12 2.5v3"/><path d="M12 18.5v3"/><path d="M2.5 12h3"/><path d="M18.5 12h3"/>',

    'crown':
      '<path d="M3.25 8.5 7 12.25l5-6.75 5 6.75 3.75-3.75-1.5 9.25a1.75 1.75 0 0 1-1.73 1.5H6.48a1.75 1.75 0 0 1-1.73-1.5L3.25 8.5Z"/>',

    'database':
      '<ellipse cx="12" cy="5.5" rx="8.25" ry="2.75"/><path d="M3.75 5.5v13c0 1.52 3.7 2.75 8.25 2.75s8.25-1.23 8.25-2.75v-13"/><path d="M3.75 12c0 1.52 3.7 2.75 8.25 2.75s8.25-1.23 8.25-2.75"/>',

    'dna':
      '<path d="M6 3c0 4.5 12 4.5 12 9s-12 4.5-12 9"/><path d="M18 3c0 4.5-12 4.5-12 9s12 4.5 12 9"/><path d="M7.5 6h9"/><path d="M7.5 18h9"/><path d="M9.2 9h5.6"/><path d="M9.2 15h5.6"/>',

    'download':
      '<path d="M12 3.5v11.25"/><path d="m7.75 10.75 4.25 4.25 4.25-4.25"/><path d="M3.75 16.5v1.75A2.25 2.25 0 0 0 6 20.5h12a2.25 2.25 0 0 0 2.25-2.25V16.5"/>',

    'external-link':
      '<path d="M14.5 3.75h5.75V9.5"/><path d="M11 13 20 4"/><path d="M18.25 13.75v4.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V8A2.25 2.25 0 0 1 6 5.75h4.25"/>',

    'file-check':
      '<path d="M14 2.75H6.5A2.25 2.25 0 0 0 4.25 5v14a2.25 2.25 0 0 0 2.25 2.25h11a2.25 2.25 0 0 0 2.25-2.25V8.5L14 2.75Z"/><path d="M13.75 2.75V8.5h5.75"/><path d="m9 15 2 2 4.25-4.25"/>',

    'file-output':
      '<path d="M14 2.75H6.5A2.25 2.25 0 0 0 4.25 5v4"/><path d="M4.25 17v2a2.25 2.25 0 0 0 2.25 2.25h11a2.25 2.25 0 0 0 2.25-2.25V8.5L14 2.75"/><path d="M13.75 2.75V8.5h5.75"/><path d="M2.5 13h9"/><path d="m5.5 10-3 3 3 3"/>',

    'file-plus':
      '<path d="M14 2.75H6.5A2.25 2.25 0 0 0 4.25 5v14a2.25 2.25 0 0 0 2.25 2.25h11a2.25 2.25 0 0 0 2.25-2.25V8.5L14 2.75Z"/><path d="M13.75 2.75V8.5h5.75"/><path d="M12 11.75v5.5"/><path d="M9.25 14.5h5.5"/>',

    'file-plus-2':
      '<path d="M14 2.75H6.5A2.25 2.25 0 0 0 4.25 5v14a2.25 2.25 0 0 0 2.25 2.25h11a2.25 2.25 0 0 0 2.25-2.25V8.5L14 2.75Z"/><path d="M13.75 2.75V8.5h5.75"/><path d="M12 11.75v5.5"/><path d="M9.25 14.5h5.5"/>',

    'file-text':
      '<path d="M14 2.75H6.5A2.25 2.25 0 0 0 4.25 5v14a2.25 2.25 0 0 0 2.25 2.25h11a2.25 2.25 0 0 0 2.25-2.25V8.5L14 2.75Z"/><path d="M13.75 2.75V8.5h5.75"/><path d="M8.5 13h7"/><path d="M8.5 16.5h4.5"/>',

    'x-circle':
      '<circle cx="12" cy="12" r="9.25"/><path d="m14.75 9.25-5.5 5.5"/><path d="m9.25 9.25 5.5 5.5"/>',

    'file-up':
      '<path d="M14 2.75H6.5A2.25 2.25 0 0 0 4.25 5v14a2.25 2.25 0 0 0 2.25 2.25h11a2.25 2.25 0 0 0 2.25-2.25V8.5L14 2.75Z"/><path d="M13.75 2.75V8.5h5.75"/><path d="M12 17.5v-5.75"/><path d="m9.25 14.25 2.75-2.75 2.75 2.75"/>',

    'flame':
      '<path d="M12.2 2.75c.6 3.1-1.9 4.7-1.9 7.1 0 1.25.95 2.15 2.05 2.15 1.35 0 2.3-1.15 2.3-2.9 2.55 1.7 4.1 4.25 4.1 6.75a6.75 6.75 0 1 1-13.5 0c0-3.85 2.4-7.15 6.95-13.1Z"/>',

    'git-branch':
      '<circle cx="6.5" cy="5.75" r="2.5"/><circle cx="17.5" cy="7.25" r="2.5"/><circle cx="6.5" cy="18.25" r="2.5"/><path d="M6.5 8.25v7.5"/><path d="M17.5 9.75a6.5 6.5 0 0 1-6.5 6.5H9"/>',

    'git-fork':
      '<circle cx="6.5" cy="6" r="2.5"/><circle cx="17.5" cy="6" r="2.5"/><circle cx="12" cy="18.25" r="2.5"/><path d="M6.5 8.5v1.25A2.75 2.75 0 0 0 9.25 12.5h5.5a2.75 2.75 0 0 0 2.75-2.75V8.5"/><path d="M12 12.5v3.25"/>',

    'git-merge':
      '<circle cx="17.5" cy="18" r="2.5"/><circle cx="6.5" cy="6" r="2.5"/><path d="M6.5 8.5v11.25"/><path d="M6.5 8.5a7 7 0 0 0 7 7h1.5"/>',

    'hammer':
      '<path d="m14.5 5.25 4.25 4.25-2.1 2.1-4.25-4.25 2.1-2.1Z"/><path d="m12.9 7.85-8.9 8.9a1.75 1.75 0 0 0 2.48 2.48l8.9-8.9"/><path d="m13.5 4.25 1.25-1.25a2.1 2.1 0 0 1 3 0l2.25 2.25a2.1 2.1 0 0 1 0 3l-1.25 1.25"/>',

    'heart':
      '<path d="M12 20.25s-7.75-4.7-7.75-10.4a4.6 4.6 0 0 1 7.75-3.35 4.6 4.6 0 0 1 7.75 3.35c0 5.7-7.75 10.4-7.75 10.4Z"/>',

    'heart-handshake':
      '<path d="M12 20.25s-7.75-4.7-7.75-10.4a4.6 4.6 0 0 1 7.75-3.35 4.6 4.6 0 0 1 7.75 3.35c0 5.7-7.75 10.4-7.75 10.4Z"/><path d="M8.5 12.25 10.75 14.5a1.5 1.5 0 0 0 2.12 0l2.63-2.63"/><path d="M10.5 10.5 12 9l2.5 2.5"/>',

    'heart-pulse':
      '<path d="M12 20.25s-7.75-4.7-7.75-10.4a4.6 4.6 0 0 1 7.75-3.35 4.6 4.6 0 0 1 7.75 3.35c0 5.7-7.75 10.4-7.75 10.4Z"/><path d="M6.75 12h2.6l1.35-2.75 2.1 5 1.35-2.25h3.1"/>',

    'highlighter':
      '<path d="m9.5 11.5-5.25 5.25v2.75h2.75l5.25-5.25"/><path d="m14.25 4.75 5 5-7 7-5-5 7-7Z"/><path d="M4.25 20.25h15.5"/>',

    'history':
      '<path d="M3.5 12a8.5 8.5 0 1 0 2.5-6.05L3.5 8.5"/><path d="M3.5 3.75v4.75h4.75"/><path d="M12 7.5V12l3.25 1.85"/>',

    'inbox':
      '<path d="M3.25 12.5 5.4 5.4A2.25 2.25 0 0 1 7.55 3.75h8.9a2.25 2.25 0 0 1 2.15 1.65l2.15 7.1"/><path d="M3.25 12.5v5.5a2.25 2.25 0 0 0 2.25 2.25h13a2.25 2.25 0 0 0 2.25-2.25v-5.5h-5.25l-1.5 2.5h-4l-1.5-2.5H3.25Z"/>',

    'info':
      '<circle cx="12" cy="12" r="9.25"/><path d="M12 11v5.25"/><circle cx="12" cy="7.6" r="0.85" fill="currentColor" stroke="none"/>',

    'info-i':
      '<circle cx="12" cy="6.6" r="1.35" fill="currentColor" stroke="none"/><path d="M10.4 10.75h1.6v6.5" stroke-width="2.15"/><path d="M9.9 17.5h4.2" stroke-width="2.0"/>',

    'key-round':
      '<circle cx="8" cy="15.5" r="4.25"/><path d="m11.1 12.4 8.65-8.65"/><path d="m16.75 6.75 2.5 2.5"/><path d="m19 4.5 2 2"/>',

    'landmark':
      '<path d="M3 20.25h18"/><path d="M4.5 9.25h15L12 3.5 4.5 9.25Z"/><path d="M6.25 9.25v11"/><path d="M10.08 9.25v11"/><path d="M13.92 9.25v11"/><path d="M17.75 9.25v11"/>',

    'layers':
      '<path d="m12 3.25-8.75 4.5L12 12.25l8.75-4.5L12 3.25Z"/><path d="m3.25 12 8.75 4.5 8.75-4.5"/><path d="m3.25 16.25 8.75 4.5 8.75-4.5"/>',

    'layout-dashboard':
      '<rect x="3.25" y="3.25" width="7.25" height="9" rx="2"/><rect x="13.5" y="3.25" width="7.25" height="5.5" rx="2"/><rect x="13.5" y="11.75" width="7.25" height="9" rx="2"/><rect x="3.25" y="15.25" width="7.25" height="5.5" rx="2"/>',

    'layout-grid':
      '<rect x="3.25" y="3.25" width="7.25" height="7.25" rx="2"/><rect x="13.5" y="3.25" width="7.25" height="7.25" rx="2"/><rect x="13.5" y="13.5" width="7.25" height="7.25" rx="2"/><rect x="3.25" y="13.5" width="7.25" height="7.25" rx="2"/>',

    'link-2':
      '<path d="M9.25 7.75H7A4.25 4.25 0 0 0 7 16.25h2.25"/><path d="M14.75 7.75H17a4.25 4.25 0 0 1 0 8.5h-2.25"/><path d="M8.5 12h7"/>',

    'map-pin':
      '<path d="M19.25 10.25c0 5.15-7.25 10.75-7.25 10.75s-7.25-5.6-7.25-10.75a7.25 7.25 0 1 1 14.5 0Z"/><circle cx="12" cy="10.25" r="2.6"/>',

    'maximize-2':
      '<path d="M14.75 3.75h5.5v5.5"/><path d="M9.25 20.25h-5.5v-5.5"/><path d="M20.25 3.75 13.75 10.25"/><path d="M3.75 20.25 10.25 13.75"/>',

    'minus':
      '<path d="M5 12h14"/>',

    'moon':
      '<path d="M19.75 14.5A7.75 7.75 0 0 1 9.5 4.25a8.25 8.25 0 1 0 10.25 10.25Z"/>',

    'more-horizontal':
      '<circle cx="5.75" cy="12" r="1.25" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.25" fill="currentColor" stroke="none"/><circle cx="18.25" cy="12" r="1.25" fill="currentColor" stroke="none"/>',

    'move':
      '<path d="M12 3v18"/><path d="M3 12h18"/><path d="m9.25 5.75 2.75-2.75 2.75 2.75"/><path d="m9.25 18.25 2.75 2.75 2.75-2.75"/><path d="m5.75 9.25-2.75 2.75 2.75 2.75"/><path d="m18.25 9.25 2.75 2.75-2.75 2.75"/>',

    'network':
      '<rect x="9.25" y="3" width="5.5" height="5.5" rx="1.5"/><rect x="3" y="15.5" width="5.5" height="5.5" rx="1.5"/><rect x="15.5" y="15.5" width="5.5" height="5.5" rx="1.5"/><path d="M12 8.5V12"/><path d="M5.75 15.5v-1.25A2.25 2.25 0 0 1 8 12h8a2.25 2.25 0 0 1 2.25 2.25v1.25"/>',

    'palette':
      '<path d="M12 3a9 9 0 0 0 0 18 1.65 1.65 0 0 0 1.65-1.65c0-.43-.17-.83-.44-1.13a1.62 1.62 0 0 1 1.2-2.72h1.84A4.75 4.75 0 0 0 21 10.75C21 6.47 16.97 3 12 3Z"/><circle cx="7.75" cy="10.5" r="0.9" fill="currentColor" stroke="none"/><circle cx="11" cy="7.25" r="0.9" fill="currentColor" stroke="none"/><circle cx="15.25" cy="8.25" r="0.9" fill="currentColor" stroke="none"/><circle cx="16.75" cy="12" r="0.9" fill="currentColor" stroke="none"/>',

    'panel-left':
      '<rect x="3" y="3.75" width="18" height="16.5" rx="2.75"/><path d="M9 3.75v16.5"/>',

    'panel-left-close':
      '<rect x="3" y="3.75" width="18" height="16.5" rx="2.75"/><path d="M9 3.75v16.5"/><path d="m15.75 9.5-2.5 2.5 2.5 2.5"/>',

    'paperclip':
      '<path d="m19.25 10.75-8.1 8.1a4.25 4.25 0 0 1-6-6l8.35-8.35a2.75 2.75 0 0 1 3.9 3.9l-8.1 8.1a1.25 1.25 0 0 1-1.77-1.77l7.35-7.35"/>',

    'pen-line':
      '<path d="M12 20h8.5"/><path d="M16.25 3.75a2.3 2.3 0 0 1 3.25 3.25L8.25 18.25 3.75 19.5l1.25-4.5L16.25 3.75Z"/>',

    'pen-tool':
      '<path d="m12 19 7-7 3 3-7 7-3-3Z"/><path d="m18 13-1.45-7.25a1.5 1.5 0 0 0-1.2-1.2L3.5 3.5l1.05 11.85a1.5 1.5 0 0 0 1.2 1.2L13 18"/><path d="m3.5 3.5 7.1 7.1"/><circle cx="11.25" cy="11.25" r="1.75"/>',

    'pencil':
      '<path d="M16.5 3.75a2.3 2.3 0 0 1 3.25 3.25L8.25 18.5 3.75 20l1.5-4.5L16.5 3.75Z"/><path d="m14.25 6 3.75 3.75"/>',

    'pie-chart':
      '<path d="M20.75 14.25A9 9 0 1 1 9.75 3.25"/><path d="M21 11.25A9 9 0 0 0 12.75 3v8.25H21Z"/>',

    'plus':
      '<path d="M12 5v14"/><path d="M5 12h14"/>',

    'plus-circle':
      '<circle cx="12" cy="12" r="9.25"/><path d="M12 8.25v7.5"/><path d="M8.25 12h7.5"/>',

    'refresh-cw':
      '<path d="M20.25 12a8.25 8.25 0 0 0-14.1-5.8L3.75 8.5"/><path d="M3.75 3.75v4.75h4.75"/><path d="M3.75 12a8.25 8.25 0 0 0 14.1 5.8l2.4-2.3"/><path d="M15.5 15.5h4.75v4.75"/>',

    'rotate-ccw':
      '<path d="M3.75 12a8.25 8.25 0 1 0 2.4-5.8L3.75 8.5"/><path d="M3.75 3.75v4.75h4.75"/>',

    'route':
      '<circle cx="6" cy="18.5" r="2.5"/><circle cx="18" cy="5.5" r="2.5"/><path d="M8.5 18.5h5a3.5 3.5 0 0 0 0-7h-3a3.5 3.5 0 0 1 0-7h5"/>',

    'scale':
      '<path d="M12 3.5v16.75"/><path d="M7.5 20.25h9"/><path d="M4.5 7.25h15"/><path d="m6.5 7.25-3 6.25a3.25 3.25 0 0 0 6 0l-3-6.25Z"/><path d="m17.5 7.25-3 6.25a3.25 3.25 0 0 0 6 0l-3-6.25Z"/>',

    'search':
      '<circle cx="10.75" cy="10.75" r="6.75"/><path d="m20 20-4.2-4.2"/>',

    'search-x':
      '<circle cx="10.75" cy="10.75" r="6.75"/><path d="m20 20-4.2-4.2"/><path d="m8.75 8.75 4 4"/><path d="m12.75 8.75-4 4"/>',

    'settings':
      '<circle cx="12" cy="12" r="3.1"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>',

    'share':
      '<path d="M12 3.25v11.5"/><path d="m8 7.25 4-4 4 4"/><path d="M4.75 12.25v6a2.25 2.25 0 0 0 2.25 2.25h10a2.25 2.25 0 0 0 2.25-2.25v-6"/>',

    'shield':
      '<path d="M12 2.75 4.5 5.8v5.95c0 4.75 3.15 8.5 7.5 9.75 4.35-1.25 7.5-5 7.5-9.75V5.8L12 2.75Z"/>',

    'shield-alert':
      '<path d="M12 2.75 4.5 5.8v5.95c0 4.75 3.15 8.5 7.5 9.75 4.35-1.25 7.5-5 7.5-9.75V5.8L12 2.75Z"/><path d="M12 8.5v4"/><circle cx="12" cy="15.6" r="0.6" fill="currentColor" stroke="none"/>',

    'shield-check':
      '<path d="M12 2.75 4.5 5.8v5.95c0 4.75 3.15 8.5 7.5 9.75 4.35-1.25 7.5-5 7.5-9.75V5.8L12 2.75Z"/><path d="m8.8 12.1 2.15 2.2 4.35-4.5"/>',

    'sliders-horizontal':
      '<path d="M3.75 6.5h6"/><path d="M14.25 6.5h6"/><circle cx="12" cy="6.5" r="2.25"/><path d="M3.75 12h10.5"/><path d="M18.75 12h1.5"/><circle cx="16.5" cy="12" r="2.25"/><path d="M3.75 17.5h1.5"/><path d="M9.75 17.5h10.5"/><circle cx="7.5" cy="17.5" r="2.25"/>',

    'sparkles':
      '<path d="M12 3.25 13.85 8.4 19 10.25l-5.15 1.85L12 17.25l-1.85-5.15L5 10.25 10.15 8.4 12 3.25Z"/><path d="M18.75 3.5v3"/><path d="M17.25 5h3"/><path d="M5.5 16.5v2.5"/><path d="M4.25 17.75h2.5"/>',

    'square-pen':
      '<path d="M12 4.75H6.5A2.75 2.75 0 0 0 3.75 7.5v10A2.75 2.75 0 0 0 6.5 20.25h10A2.75 2.75 0 0 0 19.25 17.5V12"/><path d="M18.38 3.62a1.75 1.75 0 0 1 2.48 2.48l-8.4 8.4-3.21.75.75-3.21 8.38-8.42Z"/>',

    'sun':
      '<circle cx="12" cy="12" r="4"/><path d="M12 2.75v2"/><path d="M12 19.25v2"/><path d="m5.45 5.45 1.45 1.45"/><path d="m17.1 17.1 1.45 1.45"/><path d="M2.75 12h2"/><path d="M19.25 12h2"/><path d="m5.45 18.55 1.45-1.45"/><path d="m17.1 6.9 1.45-1.45"/>',

    'tag':
      '<path d="M12.2 3.5H5.75A2.25 2.25 0 0 0 3.5 5.75v6.45a2.25 2.25 0 0 0 .66 1.59l6.3 6.3a2.25 2.25 0 0 0 3.18 0l6.45-6.45a2.25 2.25 0 0 0 0-3.18l-6.3-6.3a2.25 2.25 0 0 0-1.59-.66Z"/><circle cx="8" cy="8" r="1.15" fill="currentColor" stroke="none"/>',

    'target':
      '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.25"/><circle cx="12" cy="12" r="1.65" fill="currentColor" stroke="none"/>',

    'trash':
      '<path d="M4 6.25h16"/><path d="M18.25 6.25v12.25a2.25 2.25 0 0 1-2.25 2.25H8a2.25 2.25 0 0 1-2.25-2.25V6.25"/><path d="M9 6.25V4.5A1.75 1.75 0 0 1 10.75 2.75h2.5A1.75 1.75 0 0 1 15 4.5v1.75"/>',

    'trash-2':
      '<path d="M4 6.25h16"/><path d="M18.25 6.25v12.25a2.25 2.25 0 0 1-2.25 2.25H8a2.25 2.25 0 0 1-2.25-2.25V6.25"/><path d="M9 6.25V4.5A1.75 1.75 0 0 1 10.75 2.75h2.5A1.75 1.75 0 0 1 15 4.5v1.75"/><path d="M10 10.75v5.5"/><path d="M14 10.75v5.5"/>',

    'trending-up':
      '<path d="m20.5 7.25-6.75 6.75-3.5-3.5-6.75 6.75"/><path d="M15.25 7.25h5.25v5.25"/>',

    'user':
      '<circle cx="12" cy="7.75" r="3.75"/><path d="M4.75 20a7.25 7.25 0 0 1 14.5 0"/>',

    'user-check':
      '<circle cx="9.25" cy="7.75" r="3.5"/><path d="M3 19.75a6.25 6.25 0 0 1 12.5 0"/><path d="m15.75 11.25 2 2 3.75-3.75"/>',

    'user-plus':
      '<circle cx="9.25" cy="7.75" r="3.5"/><path d="M3 19.75a6.25 6.25 0 0 1 12.5 0"/><path d="M18.5 8.5v5.5"/><path d="M15.75 11.25h5.5"/>',

    'users':
      '<circle cx="9" cy="7.75" r="3.5"/><path d="M2.75 19.75a6.25 6.25 0 0 1 12.5 0"/><path d="M15.75 4.6a3.35 3.35 0 0 1 0 6.3"/><path d="M21.25 19.75a5.5 5.5 0 0 0-4.25-5.35"/>',

    'wrench':
      '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.15-3.15a5.5 5.5 0 0 1-7.35 7.35l-6.6 6.6a2.1 2.1 0 0 1-2.97-2.97l6.6-6.6a5.5 5.5 0 0 1 7.35-7.35L14.7 6.3Z"/>',

    'x':
      '<path d="M6.25 6.25 17.75 17.75"/><path d="M17.75 6.25 6.25 17.75"/>'
  };

  // Clean SF-style fallback when an unknown icon name is requested
  const FALLBACK_ICON =
    '<circle cx="12" cy="12" r="8.75"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>';

  function normalizeName(name) {
    if (!name || typeof name !== 'string') return '';
    return name.trim().toLowerCase();
  }

  function buildSvgElement(name, sourceEl, extraAttrs) {
    const normalized = normalizeName(name);
    const markup = ICONS[normalized] || FALLBACK_ICON;

    const svg = document.createElementNS(SVG_NS, 'svg');

    // Apply default Apple SF Symbols geometry & stroke attributes
    for (const [key, value] of Object.entries(DEFAULT_SVG_ATTRS)) {
      svg.setAttribute(key, value);
    }

    // Apply optional attrs passed to createIcons({ attrs })
    if (extraAttrs && typeof extraAttrs === 'object') {
      for (const [key, value] of Object.entries(extraAttrs)) {
        if (value !== undefined && value !== null) {
          svg.setAttribute(key, String(value));
        }
      }
    }

    // Preserve all existing attributes from the original element (id, class, style, title, aria-*, data-*, etc.)
    if (sourceEl && sourceEl.attributes) {
      for (let i = 0; i < sourceEl.attributes.length; i++) {
        const attr = sourceEl.attributes[i];
        const attrName = attr.name;
        if (attrName === 'data-lucide' || attrName === 'data-sf-rendered') continue;
        svg.setAttribute(attrName, attr.value);
      }
    }

    // Guarantee data-lucide and aria-hidden="true" on the resulting <svg>
    svg.setAttribute('data-lucide', name || '');
    svg.setAttribute('data-sf-rendered', normalized || '__fallback__');
    svg.setAttribute('aria-hidden', 'true');

    svg.innerHTML = markup;
    return svg;
  }

  function createIcons(options) {
    if (typeof document === 'undefined') return;
    const opts = options && typeof options === 'object' ? options : {};
    const root = opts.root && typeof opts.root.querySelectorAll === 'function' ? opts.root : document;
    const extraAttrs = opts.attrs || null;

    // 1. Replace every <i data-lucide="..."> placeholder
    const placeholders = root.querySelectorAll('i[data-lucide]');
    for (let i = 0; i < placeholders.length; i++) {
      const el = placeholders[i];
      const name = el.getAttribute('data-lucide');
      if (!name || !el.parentNode) continue;
      const svg = buildSvgElement(name, el, extraAttrs);
      el.parentNode.replaceChild(svg, el);
    }

    // 2. Also update any already-rendered <svg data-lucide="..."> whose data-lucide was changed dynamically
    const existingSvgs = root.querySelectorAll('svg[data-lucide]');
    for (let i = 0; i < existingSvgs.length; i++) {
      const svgEl = existingSvgs[i];
      const name = svgEl.getAttribute('data-lucide');
      const normalized = normalizeName(name);
      const rendered = svgEl.getAttribute('data-sf-rendered');
      if (name && rendered !== normalized) {
        svgEl.innerHTML = ICONS[normalized] || FALLBACK_ICON;
        svgEl.setAttribute('data-sf-rendered', normalized || '__fallback__');
        svgEl.setAttribute('aria-hidden', 'true');
      }
    }
  }

  // Transparent drop-in compatibility with window.lucide
  const sfLucideApi = {
    createIcons: createIcons,
    icons: ICONS
  };

  global.lucide = sfLucideApi;
  global.SFIcons = sfLucideApi;

  // Ensure icons are rendered on DOMContentLoaded even if no explicit call runs
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        createIcons();
      });
    } else {
      createIcons();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
