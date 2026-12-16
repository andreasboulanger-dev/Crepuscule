/* ==========================================================================
   Empreinte — FUTUR : Vue 3D 2 Plans Solides (120 FPS) + Sheet iOS 27 LG
   - Plan 1 (Z = 0) : actes reliés en ascendance, espacement strict garanti
     (aucun chevauchement même en dézoomant ou lors du déploiement gauche->droite).
   - Plan 2 (Z = -440) : actes non reliés en retrait, sur ailes gauche/droite
     strictement dégagées, espacement strict garanti.
   - Cartes 100 % SOLIDES (aucune transparence fantôme entre cartes).
   - Sheet Apple HIG iOS 27 / macOS 27 Liquid Glass à 3 états :
     1) collapsed (barre de recherche seule en bas)
     2) person (détail de la personne cliquée + puces d'actes + Ouvrir/Voir)
     3) search (sheet squircle quasi plein écran + clavier iOS + liste live)
   ========================================================================== */

(function () {
  'use strict';

  const ACT_ORDER = { birth: 0, marriage: 1, death: 2, other: 3 };
  const ACT_META = {
    birth:    { label: 'Naissance', color: '#0088FF', darkColor: '#0091FF' },
    marriage: { label: 'Mariage',   color: '#FF2D55', darkColor: '#FF375F' },
    death:    { label: 'Décès',     color: '#FF8D28', darkColor: '#FF9230' },
    other:    { label: 'Autres',    color: '#CB30E0', darkColor: '#DB34F2' }
  };

  const CARD_W = 128;
  const CARD_H = 172;
  const SPRITE_PAD = 26;
  const SPRITE_SCALE = 2;

  // Espacements garantis anti-chevauchement sur chacun des 3 plans de profondeur
  const PLANE1_MIN_GAP_X = 216; // Plan 1 (Z = 0) : Arbre familial connecté (ascendance symétrique)
  const PLANE1_ROW_H = 264;
  const PLANE2_Z = -300;        // Plan 2 : Fiches familiales/personnelles non encore reliées (plus petit)
  const PLANE2_CELL_W = 196;
  const PLANE2_CELL_H = 232;
  const PLANE3_Z = -600;        // Plan 3 : Cercle FAN seul (non relié en famille au Plan 1, encore plus petit)
  const PLANE3_CELL_W = 186;
  const PLANE3_CELL_H = 216;

  const state = {
    active: false,
    rafId: null,
    canvas: null,
    ctx: null,
    width: 0,
    height: 0,
    dpr: 1,
    reducedMotion: false,
    bgColor: '#FFFFFF',
    isDark: false,

    // Caméra plate par défaut (yaw = 0, pitch = 0)
    yaw: 0,
    pitch: 0,
    targetYaw: 0,
    targetPitch: 0,
    camDist: 920,
    targetCamDist: 920,
    panX: 0,
    panY: 0,
    panZ: 0,
    targetPanX: 0,
    targetPanY: 0,
    targetPanZ: 0,
    dragTiltYaw: 0,
    dragTiltPitch: 0,
    hoverTiltYaw: 0,
    hoverTiltPitch: 0,
    targetHoverYaw: 0,
    targetHoverPitch: 0,

    // Graphe de scène
    nodes: [],
    links: [],
    hitRects: [],
    selectedNodeId: null,
    hoveredNodeId: null,

    // État de la Bottom Sheet Apple HIG iOS 27 ('mini' | 'small' | 'large')
    sheetMode: 'mini',
    searchQuery: '',
    legendOpen: false,
    filterOpen: false,
    filterTransitionToken: 0,
    scopeFilter: 'all', // 'all' | 'tree' | 'village' | 'fan'
    scopeCounts: { all: 0, tree: 0, village: 0, fan: 0 },
    showFanLinks: true,

    // Animations d'import (lentes et soyeuses 120fps)
    incomingAnims: new Map(),
    linkAnims: new Map(),

    // Pointeur & Tactile
    dragging: false,
    dragMode: 'pan',
    dragMoved: false,
    lastX: 0,
    lastY: 0,
    lastTapTime: 0,
    activePointers: new Map(),
    pinchStartDist: 0,
    pinchStartCam: 920,
    pinchMidX: 0,
    pinchMidY: 0,
    pinchStartYaw: 0,
    pinchStartPitch: 0,

    // Caches haute performance 120fps
    imgCache: new Map(),
    spriteCache: new Map(),
    lastTime: 0,
    elapsed: 0
  };

  function _refreshThemeCache() {
    state.isDark = document.documentElement.classList.contains('dark');
    let bg = '';
    try {
      bg = getComputedStyle(document.documentElement).getPropertyValue('--apple-window-bg').trim();
    } catch (_) {}
    if (!bg) {
      if (state.isDark) {
        bg = document.documentElement.classList.contains('platform-mobile') ? '#000000' : '#1E1E1E';
      } else {
        bg = document.documentElement.classList.contains('platform-mobile') ? '#F2F2F7' : '#FFFFFF';
      }
    }
    state.bgColor = bg;
    state.spriteCache.clear();
  }

  function _isTouchPrimary() {
    return document.documentElement.classList.contains('platform-mobile')
      || document.documentElement.classList.contains('input-coarse')
      || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  }

  function _isPdfThumbUrl(src) {
    if (!src || typeof src !== 'string') return false;
    return src.startsWith('data:application/pdf') || /\.pdf(\?|#|$)/i.test(src);
  }

  function _isImgThumbUrl(src) {
    if (!src || typeof src !== 'string') return false;
    return src.startsWith('data:image/') || /\.(png|jpe?g|webp|gif|avif|bmp)(\?|#|$)/i.test(src);
  }

  function _pickDocThumbSource(files, fallbackMediaUrl) {
    const list = Array.isArray(files) ? files : [];
    for (let i = 0; i < list.length; i++) {
      const f = list[i];
      if (!f) continue;
      const src = String(f.dataUrl || f.url || '');
      if (!src) continue;
      const t = String(f.type || '').toLowerCase();
      if (t.startsWith('image/') || _isImgThumbUrl(src)) return src;
    }
    for (let i = 0; i < list.length; i++) {
      const f = list[i];
      if (!f) continue;
      const src = String(f.dataUrl || f.url || '');
      if (!src) continue;
      const t = String(f.type || '').toLowerCase();
      if (t.includes('pdf') || _isPdfThumbUrl(src) || /\.pdf$/i.test(String(f.name || ''))) return src;
    }
    return String(fallbackMediaUrl || '');
  }

  function _renderPdfThumbIntoEntry(src, entry) {
    if (!window.pdfjsLib) {
      if (!entry.retryScheduled) {
        entry.retryScheduled = true;
        setTimeout(() => {
          entry.retryScheduled = false;
          if (!entry.loaded && !entry.error) _renderPdfThumbIntoEntry(src, entry);
        }, 450);
      }
      return;
    }
    if (window.pdfjsLib.GlobalWorkerOptions && !window.pdfjsLib.GlobalWorkerOptions.workerSrc) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = './vendor/pdfjs/pdf.worker.min.js?v=3.11.174';
    }
    (async () => {
      try {
        let docTask;
        if (src.startsWith('data:')) {
          const commaIdx = src.indexOf(',');
          const b64 = commaIdx >= 0 ? src.slice(commaIdx + 1).replace(/\s+/g, '') : '';
          const bin = atob(b64);
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          docTask = window.pdfjsLib.getDocument({ data: bytes });
        } else {
          try {
            const res = await fetch(src);
            if (res.ok) {
              const buf = await res.arrayBuffer();
              docTask = window.pdfjsLib.getDocument({ data: new Uint8Array(buf) });
            } else {
              docTask = window.pdfjsLib.getDocument({ url: src });
            }
          } catch (_) {
            docTask = window.pdfjsLib.getDocument({ url: src });
          }
        }
        const pdfDoc = await docTask.promise;
        const page = await pdfDoc.getPage(1);
        const vp1 = page.getViewport({ scale: 1 });
        const targetW = CARD_W * SPRITE_SCALE;
        const scale = Math.max(0.4, Math.min(2.2, (targetW * 1.25) / Math.max(1, vp1.width)));
        const vp = page.getViewport({ scale });
        const cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(vp.width));
        cv.height = Math.max(1, Math.round(vp.height));
        const c2d = cv.getContext('2d', { alpha: false });
        c2d.fillStyle = '#FFFFFF';
        c2d.fillRect(0, 0, cv.width, cv.height);
        await page.render({ canvasContext: c2d, viewport: vp }).promise;
        entry.img = cv;
        entry.loaded = true;
        state.spriteCache.clear();
        try { pdfDoc.destroy(); } catch (_) {}
      } catch (_) {
        entry.error = true;
      }
    })();
  }

  function _getCachedImage(src) {
    if (!src || typeof src !== 'string') return null;
    const isPdf = _isPdfThumbUrl(src);
    const isImg = !isPdf && _isImgThumbUrl(src);
    if (!isPdf && !isImg) return null;
    const cacheKey = src.length > 256 ? `${src.length}::${src.slice(0, 96)}::${src.slice(-48)}` : src;
    let entry = state.imgCache.get(cacheKey);
    if (!entry) {
      if (isPdf) {
        entry = { img: null, loaded: false, error: false, retryScheduled: false };
        state.imgCache.set(cacheKey, entry);
        _renderPdfThumbIntoEntry(src, entry);
      } else {
        const img = new Image();
        entry = { img, loaded: false, error: false };
        img.onload = () => {
          entry.loaded = true;
          state.spriteCache.clear();
        };
        img.onerror = () => { entry.error = true; };
        img.src = src;
        state.imgCache.set(cacheKey, entry);
      }
    }
    return entry.loaded && !entry.error ? entry.img : null;
  }

  function _drawRoundedRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  // Sprites 100 % SOLIDES (opaques) pré-rendus en HiDPI -> 120fps constant
  function _getCardSprite(doc, node, variant, showStackCount) {
    const countBadge = showStackCount > 1 ? showStackCount : 0;
    const key = `${doc.uid}|${state.isDark ? 1 : 0}|${variant}|${countBadge}`;
    let sprite = state.spriteCache.get(key);
    if (sprite) return sprite;

    const totalW = CARD_W + SPRITE_PAD * 2;
    const totalH = CARD_H + SPRITE_PAD * 2;
    const off = document.createElement('canvas');
    off.width = Math.round(totalW * SPRITE_SCALE);
    off.height = Math.round(totalH * SPRITE_SCALE);
    const ctx = off.getContext('2d');
    ctx.scale(SPRITE_SCALE, SPRITE_SCALE);

    const isDark = state.isDark;
    const isSelected = variant === 'selected';
    const isHovered = variant === 'hover';
    const isStackBack = variant === 'stack-back';
    const isBackPlane = variant === 'back-plane';
    const x = SPRITE_PAD;
    const y = SPRITE_PAD;
    const radius = 14;

    // Ombre douce Apple HIG en mode clair ; mode sombre 100 % plat sans ombre ni halo
    ctx.save();
    if (!isDark) {
      ctx.shadowColor = isSelected ? 'rgba(0, 136, 255, 0.28)' : 'rgba(15, 23, 42, 0.13)';
      ctx.shadowBlur = isSelected ? 22 : (isBackPlane ? 12 : 16);
      ctx.shadowOffsetY = isSelected ? 8 : (isBackPlane ? 4 : 6);
    } else {
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
    }

    _drawRoundedRect(ctx, x, y, CARD_W, CARD_H, radius);
    // Remplissage 100% opaque (jamais transparent)
    if (isDark) {
      ctx.fillStyle = '#1C1C1E';
    } else {
      ctx.fillStyle = isStackBack ? '#F2F2F5' : (isBackPlane ? '#FAFAFC' : '#FFFFFF');
    }
    ctx.fill();
    ctx.restore();

    // Contour net
    _drawRoundedRect(ctx, x, y, CARD_W, CARD_H, radius);
    ctx.lineWidth = isSelected ? 2.2 : (isHovered ? 1.5 : 0.9);
    ctx.strokeStyle = isSelected
      ? (isDark ? '#0091FF' : '#0088FF')
      : (isHovered
        ? (isDark ? 'rgba(255,255,255,0.34)' : 'rgba(0,136,255,0.42)')
        : (isDark ? 'rgba(255,255,255,0.13)' : 'rgba(0,0,0,0.10)'));
    ctx.stroke();

    // Contenu intérieur clippé
    ctx.save();
    _drawRoundedRect(ctx, x, y, CARD_W, CARD_H, radius);
    ctx.clip();

    const pad = 10;
    const pillH = 18;
    const actColor = (ACT_META[doc.actKey] || ACT_META.other)[isDark ? 'darkColor' : 'color'];
    const thumbImg = doc.thumbSrc ? _getCachedImage(doc.thumbSrc) : null;

    if (thumbImg) {
      const imgH = CARD_H * 0.62;
      const imgAspect = thumbImg.width / Math.max(1, thumbImg.height);
      const boxAspect = CARD_W / imgH;
      let sx = 0, sy = 0, sw = thumbImg.width, sh = thumbImg.height;
      if (imgAspect > boxAspect) {
        sw = thumbImg.height * boxAspect;
        sx = (thumbImg.width - sw) * 0.5;
      } else {
        sh = thumbImg.width / boxAspect;
        sy = (thumbImg.height - sh) * 0.5;
      }
      ctx.drawImage(thumbImg, sx, sy, sw, sh, x, y, CARD_W, imgH);
      ctx.fillStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
      ctx.fillRect(x, y + imgH, CARD_W, 1);
    } else {
      ctx.fillStyle = isDark ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.025)';
      ctx.fillRect(x, y, CARD_W, CARD_H * 0.58);
      const lineY0 = y + pad + pillH + 10;
      const lineGap = 9;
      ctx.fillStyle = isDark ? 'rgba(255,255,255,0.11)' : 'rgba(0,0,0,0.075)';
      [0.78, 0.92, 0.68, 0.85, 0.52].forEach((wf, li) => {
        const ly = lineY0 + li * lineGap;
        if (ly < y + CARD_H * 0.55) {
          _drawRoundedRect(ctx, x + pad, ly, (CARD_W - pad * 2) * wf, 3, 1.5);
          ctx.fill();
        }
      });
    }

    // Pill Type d'acte + Pastille état GPS / Quarantaine
    ctx.font = '600 9.5px -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif';
    const lbl = doc.actLabel;
    const tw = ctx.measureText(lbl).width;
    const pw = Math.min(CARD_W - pad * 2 - 14, tw + 11);
    _drawRoundedRect(ctx, x + pad, y + pad * 0.85, pw, pillH, pillH * 0.5);
    ctx.fillStyle = isDark ? 'rgba(28,28,30,0.92)' : 'rgba(255,255,255,0.96)';
    ctx.fill();
    ctx.fillStyle = actColor;
    ctx.textBaseline = 'middle';
    ctx.fillText(lbl, x + pad + 5.5, y + pad * 0.85 + pillH * 0.52);

    ctx.beginPath();
    ctx.arc(x + CARD_W - pad - 4, y + pad * 0.85 + pillH * 0.5, 4, 0, Math.PI * 2);
    ctx.fillStyle = doc.verified
      ? (isDark ? '#30D158' : '#34C759')
      : (isDark ? '#FF9230' : '#FF8D28');
    ctx.fill();

    // Pied de carte : Nom + Date + Badge pile
    const footerY = y + CARD_H * 0.67;
    const maxTxtW = CARD_W - pad * 2;
    ctx.font = '600 10.5px -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif';
    ctx.fillStyle = isDark ? '#F5F5F7' : '#1D1D1F';
    ctx.textBaseline = 'top';
    let nameTxt = node.fullName;
    while (nameTxt.length > 3 && ctx.measureText(nameTxt).width > maxTxtW) {
      nameTxt = nameTxt.slice(0, -2) + '…';
    }
    ctx.fillText(nameTxt, x + pad, footerY);

    ctx.font = '400 9px -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif';
    ctx.fillStyle = isDark ? '#98989F' : '#8E8E93';
    let subTrim = doc.date || doc.docNature || doc.stateLabel;
    while (subTrim.length > 3 && ctx.measureText(subTrim).width > maxTxtW) {
      subTrim = subTrim.slice(0, -2) + '…';
    }
    ctx.fillText(subTrim, x + pad, footerY + 14);

    if (countBadge > 1) {
      const bTxt = `${countBadge} docs`;
      ctx.font = '600 8.5px -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif';
      const bw = ctx.measureText(bTxt).width + 9;
      const bh = 14.5;
      const bx = x + CARD_W - pad - bw;
      const by = y + CARD_H - pad * 0.8 - bh;
      _drawRoundedRect(ctx, bx, by, bw, bh, bh * 0.5);
      ctx.fillStyle = isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.07)';
      ctx.fill();
      ctx.fillStyle = isDark ? '#E5E5EA' : '#3A3A3C';
      ctx.textBaseline = 'middle';
      ctx.fillText(bTxt, bx + 4.5, by + bh * 0.52);
    }

    ctx.restore();
    state.spriteCache.set(key, off);
    return off;
  }

  function _extractDocNameHint(ext, invEntry) {
    if (ext && typeof ext === 'object') {
      const ln = ext.subjectLastName || ext.groomLastName || ext.brideLastName || '';
      const fn = ext.subjectFirstName || ext.groomFirstName || ext.brideFirstName || '';
      if (ln || fn) return `${String(ln).trim().toUpperCase()} ${String(fn).trim()}`.trim();
    }
    if (invEntry && invEntry.personnesPrincipales) {
      return String(invEntry.personnesPrincipales).trim();
    }
    return '';
  }

  function _resolveNodeDisplayName(p, docs) {
    const rawLast = String((p && p.lastName) || '').trim();
    const rawFirst = String((p && p.firstName) || '').trim();
    const isPlaceholder = (!rawLast && !rawFirst) || (/^inconnu$/i.test(rawLast) && (!rawFirst || /^à identifier$/i.test(rawFirst)));
    if (!isPlaceholder) {
      return `${rawLast.toUpperCase()} ${rawFirst}`.trim();
    }
    for (const d of (docs || [])) {
      if (d && d.extractedName) return d.extractedName;
    }
    return `${rawLast.toUpperCase()} ${rawFirst}`.trim() || 'Individu';
  }

  function _collectPersonDocuments(person) {
    const docs = [];
    const seenKeys = new Set();
    const actKeys = ['birth', 'marriage', 'death', 'other'];

    actKeys.forEach((actKey) => {
      const dKey = (typeof getEnqueteDraftKey === 'function')
        ? getEnqueteDraftKey(person.id, actKey)
        : `${person.id}::${actKey}`;
      const draft = (typeof enqueteDrafts !== 'undefined' && enqueteDrafts) ? enqueteDrafts[dKey] : null;
      const verEv = (typeof findEnqueteEvent === 'function' && typeof isEnqueteEventVerified === 'function')
        ? (() => { const ev = findEnqueteEvent(person, actKey); return isEnqueteEventVerified(ev) ? ev : null; })()
        : null;

      if (verEv) {
        const ext = (verEv.extraction && typeof verEv.extraction === 'object') ? verEv.extraction : {};
        const files = Array.isArray(verEv.sourceFiles) ? verEv.sourceFiles : [];
        const thumbSrc = _pickDocThumbSource(files, verEv.mediaUrl);
        const invEntry = ext.aiActInventory && Array.isArray(ext.aiActInventory.listeTousLesActes) ? ext.aiActInventory.listeTousLesActes[0] : null;
        docs.push({
          uid: `${person.id}::${actKey}`,
          actKey,
          actLabel: (ACT_META[actKey] || ACT_META.other).label,
          docNature: ext.documentNature || '',
          date: ext.actDate || verEv.date || '',
          place: verEv.place || ext.communeModern || '',
          source: verEv.sources || ext.cote || '',
          docId: verEv.docId || '',
          fileName: (files[0] && files[0].name) || '',
          thumbSrc,
          extractedName: _extractDocNameHint(ext, invEntry),
          verified: true,
          stateLabel: 'Vérifié GPS',
          order: ACT_ORDER[actKey] ?? 3
        });
        seenKeys.add(actKey);
      }

      if (draft && !seenKeys.has(actKey)) {
        const ext = (draft.extraction && typeof draft.extraction === 'object') ? draft.extraction : {};
        const files = Array.isArray(draft.sourceFiles) ? draft.sourceFiles : [];
        const hasRealDoc = files.length > 0 || !!draft.mediaUrl || !!(draft.sources && draft.sources.trim()) ||
          Object.keys(ext).some(k => !k.startsWith('ai') && String(ext[k] || '').trim().length > 0);
        if (hasRealDoc) {
          const thumbSrc = _pickDocThumbSource(files, draft.mediaUrl);
          const invEntry = ext.aiActInventory && Array.isArray(ext.aiActInventory.listeTousLesActes) ? ext.aiActInventory.listeTousLesActes[0] : null;
          docs.push({
            uid: `${person.id}::${actKey}`,
            actKey,
            actLabel: (ACT_META[actKey] || ACT_META.other).label,
            docNature: ext.documentNature || '',
            date: ext.actDate || draft.date || '',
            place: draft.place || ext.communeModern || '',
            source: draft.sources || ext.cote || '',
            docId: draft.docId || '',
            fileName: (files[0] && files[0].name) || '',
            thumbSrc,
            extractedName: _extractDocNameHint(ext, invEntry),
            verified: false,
            stateLabel: 'Quarantaine',
            order: ACT_ORDER[actKey] ?? 3
          });
          seenKeys.add(actKey);
        }
      }
    });

    if (Array.isArray(person.events)) {
      person.events.forEach((ev) => {
        if (!ev) return;
        const files = Array.isArray(ev.sourceFiles) ? ev.sourceFiles : [];
        if (files.length === 0 && !ev.mediaUrl) return;
        const t = String(ev.type || '').toLowerCase();
        const actKey = (t.includes('naiss') || t.includes('bapt')) ? 'birth'
          : (t.includes('mari') || t.includes('union')) ? 'marriage'
          : (t.includes('déc') || t.includes('dec') || t.includes('inhum') || t.includes('sépul')) ? 'death'
          : 'other';
        if (seenKeys.has(actKey)) return;
        const thumbSrc = _pickDocThumbSource(files, ev.mediaUrl);
        const isVer = typeof isEnqueteEventVerified === 'function' ? isEnqueteEventVerified(ev) : (ev.proof === 'DIRECT' || ev.proof === 'PROVEN');
        docs.push({
          uid: `${person.id}::${actKey}`,
          actKey,
          actLabel: (ACT_META[actKey] || ACT_META.other).label,
          docNature: ev.type || '',
          date: ev.date || '',
          place: ev.place || '',
          source: ev.sources || ev.source || '',
          docId: ev.docId || '',
          fileName: (files[0] && files[0].name) || '',
          thumbSrc,
          extractedName: '',
          verified: !!isVer,
          stateLabel: isVer ? 'Vérifié GPS' : 'Document joint',
          order: ACT_ORDER[actKey] ?? 3
        });
        seenKeys.add(actKey);
      });
    }

    // Apparitions liées (Père, Mère, Conjoint, Témoin, Parrain/Marraine, Déclarant, Maire/Officier)
    const primaryDocIds = new Set(docs.map(d => d.docId).filter(Boolean));
    if (Array.isArray(person.linkedAppearances)) {
      person.linkedAppearances.forEach((app, aIdx) => {
        if (!app) return;
        if (app.docId && primaryDocIds.has(app.docId)) return;
        const files = Array.isArray(app.sourceFiles) ? app.sourceFiles : [];
        const thumbSrc = _pickDocThumbSource(files, '');
        const shortRole = String(app.roleLabel || 'Mention').split('·')[0].trim();
        const yrOrder = Number(app.year) ? (Number(app.year) / 10000) : (0.5 + aIdx * 0.001);
        docs.push({
          uid: `${person.id}::app::${app.docId || aIdx}::${app.roleKey || aIdx}`,
          isAppearance: true,
          appDocId: app.docId || '',
          appRoleKey: app.roleKey || '',
          appCategory: app.category || 'fan',
          subjectPersonId: app.subjectPersonId || '',
          subjectName: app.subjectName || '',
          actKey: app.actKey || 'other',
          actLabel: shortRole,
          docNature: `${app.actLabel || 'Acte'}${app.subjectName ? ` · ${app.subjectName}` : ''}`,
          date: app.date || '',
          place: app.place || '',
          source: app.cote || '',
          docId: app.docId || '',
          fileName: (files[0] && files[0].name) || '',
          sourceFiles: files,
          thumbSrc,
          extractedName: '',
          verified: !!app.verified,
          stateLabel: app.roleLabel || 'Mention liée',
          order: 10 + yrOrder
        });
      });
    }

    docs.sort((a, b) => a.order - b.order);
    return docs;
  }

  function _evaluateLinkStatus(parent, child, isFather) {
    const rolePrefix = isFather ? 'father' : 'mother';
    let foundVerified = false;
    let foundDraft = false;
    let hasConflict = false;

    ['birth', 'marriage', 'death', 'other'].forEach((actKey) => {
      const dKey = (typeof getEnqueteDraftKey === 'function') ? getEnqueteDraftKey(child.id, actKey) : `${child.id}::${actKey}`;
      const draft = (typeof enqueteDrafts !== 'undefined' && enqueteDrafts) ? enqueteDrafts[dKey] : null;
      const verEv = (typeof findEnqueteEvent === 'function' && typeof isEnqueteEventVerified === 'function')
        ? (() => { const ev = findEnqueteEvent(child, actKey); return isEnqueteEventVerified(ev) ? ev : null; })()
        : null;
      const ev = verEv || draft;
      if (!ev || !ev.extraction) return;
      const ext = ev.extraction;
      let pLast = ext[`${rolePrefix}LastName`] || '';
      let pFirst = ext[`${rolePrefix}FirstName`] || '';
      if (actKey === 'marriage' && !pLast && !pFirst) {
        const side = child.gender === 'F' ? 'bride' : 'groom';
        pLast = ext[`${side}${isFather ? 'Father' : 'Mother'}LastName`] || '';
        pFirst = ext[`${side}${isFather ? 'Father' : 'Mother'}FirstName`] || '';
      }
      if (pLast || pFirst) {
        if (typeof _auditCompareNames === 'function') {
          const cmp = _auditCompareNames(parent.lastName, parent.firstName, pLast, pFirst);
          if (cmp.level === 'error') hasConflict = true;
          else if (verEv) foundVerified = true;
          else foundDraft = true;
        } else {
          if (verEv) foundVerified = true;
          else foundDraft = true;
        }
      }
    });

    if (hasConflict) return 'broken';
    if (foundVerified) return 'verified';
    if (foundDraft) return 'draft';
    return 'gedcom';
  }

  function buildSceneGraph() {
    if (typeof window.rehydrateMissingLinkedAppearances === 'function') {
      try { window.rehydrateMissingLinkedAppearances(); } catch (_) {}
    }
    if (typeof window.purgeSourcelessOrphanTempPeople === 'function') {
      try { window.purgeSourcelessOrphanTempPeople(); } catch (_) {}
    }
    const allPeople = (typeof db !== 'undefined' && db && Array.isArray(db.people)) ? db.people : [];
    const people = (typeof isBatchAppNativePerson === 'function')
      ? allPeople.filter(isBatchAppNativePerson)
      : allPeople;
    const prevStateMap = new Map(state.nodes.map(n => [n.id, { activeDocIdx: n.activeDocIdx || 0, fanT: n.fanT || 0 }]));
    state.spriteCache.clear();

    const rawNodes = [];
    const nodeById = new Map();

    people.forEach((p, idx) => {
      const docs = _collectPersonDocuments(p);
      if (docs.length === 0) return;
      const prev = prevStateMap.get(p.id) || { activeDocIdx: 0, fanT: 0 };
      const node = {
        id: p.id,
        person: p,
        docs,
        activeDocIdx: Math.min(prev.activeDocIdx, docs.length - 1),
        fanT: prev.fanT,
        pushX: 0,
        fullName: _resolveNodeDisplayName(p, docs),
        x: 0, y: 0, z: 0,
        baseX: 0, baseY: 0, baseZ: 0,
        phase: (idx * 1.37) % (Math.PI * 2),
        connected: false,
        gen: 0,
        rowKey: ''
      };
      rawNodes.push(node);
      nodeById.set(p.id, node);
    });

    const links = [];
    const seenLinks = new Set();
    const childrenOf = new Map();
    const parentsOf = new Map();
    const spousesOf = new Map();

    const pushLink = (childNode, parentNode, status, isFather) => {
      if (!childNode || !parentNode || childNode.id === parentNode.id) return;
      const lkKey = `fil:${childNode.id}->${parentNode.id}`;
      if (seenLinks.has(lkKey)) return;
      seenLinks.add(lkKey);
      links.push({ fromId: childNode.id, toId: parentNode.id, status, isFather, kind: 'filiation' });
      childNode.connected = true;
      parentNode.connected = true;
      if (!childrenOf.has(parentNode.id)) childrenOf.set(parentNode.id, []);
      childrenOf.get(parentNode.id).push(childNode.id);
      if (!parentsOf.has(childNode.id)) parentsOf.set(childNode.id, []);
      parentsOf.get(childNode.id).push({ parentId: parentNode.id, isFather });
    };

    const pushCoupleLink = (nodeA, nodeB) => {
      if (!nodeA || !nodeB || nodeA.id === nodeB.id) return;
      const pairKey = nodeA.id < nodeB.id ? `cpl:${nodeA.id}<->${nodeB.id}` : `cpl:${nodeB.id}<->${nodeA.id}`;
      if (seenLinks.has(pairKey)) return;
      seenLinks.add(pairKey);
      links.push({ fromId: nodeA.id, toId: nodeB.id, status: 'couple', kind: 'couple' });
      nodeA.connected = true;
      nodeB.connected = true;
      if (!spousesOf.has(nodeA.id)) spousesOf.set(nodeA.id, []);
      if (!spousesOf.get(nodeA.id).includes(nodeB.id)) spousesOf.get(nodeA.id).push(nodeB.id);
      if (!spousesOf.has(nodeB.id)) spousesOf.set(nodeB.id, []);
      if (!spousesOf.get(nodeB.id).includes(nodeA.id)) spousesOf.get(nodeB.id).push(nodeA.id);
    };

    const pushFanLink = (subjectNode, fanNode, roleLabel) => {
      if (!subjectNode || !fanNode || subjectNode.id === fanNode.id) return;
      // Ne pas dupliquer un lien FAN si les deux personnes sont déjà reliées par filiation ou couple
      if (seenLinks.has(`fil:${subjectNode.id}->${fanNode.id}`) || seenLinks.has(`fil:${fanNode.id}->${subjectNode.id}`)) return;
      const cplKey = subjectNode.id < fanNode.id ? `cpl:${subjectNode.id}<->${fanNode.id}` : `cpl:${fanNode.id}<->${subjectNode.id}`;
      if (seenLinks.has(cplKey)) return;
      const pairKey = subjectNode.id < fanNode.id ? `fan:${subjectNode.id}<->${fanNode.id}` : `fan:${fanNode.id}<->${subjectNode.id}`;
      if (seenLinks.has(pairKey)) return;
      seenLinks.add(pairKey);
      links.push({ fromId: subjectNode.id, toId: fanNode.id, status: 'fan', kind: 'fan', roleLabel: roleLabel || 'FAN' });
    };

    // VASE CLOS STRICT : on ne connecte JAMAIS deux documents sur une simple piste GEDCOM.
    // 1. Liens de FILIATION (Parent <-> Enfant)
    rawNodes.forEach((childNode) => {
      const ch = childNode.person;
      const tryLinkedParent = (pid, isFather) => {
        if (!pid || !nodeById.has(pid) || pid === ch.id) return;
        const parentNode = nodeById.get(pid);
        let status = _evaluateLinkStatus(parentNode.person, ch, isFather);
        // Si le parent a une linkedAppearance de type père/mère pointant sur cet enfant, le lien est natif !
        if (status === 'gedcom' && Array.isArray(parentNode.person.linkedAppearances)) {
          const hasParentApp = parentNode.person.linkedAppearances.some(a =>
            a && a.subjectPersonId === ch.id && (a.roleKey === (isFather ? 'father' : 'mother') || a.roleKey === (isFather ? 'groomFather' : 'groomMother') || a.roleKey === (isFather ? 'brideFather' : 'brideMother'))
          );
          if (hasParentApp) status = 'draft';
        }
        if (status === 'gedcom') return;
        pushLink(childNode, parentNode, status, isFather);
      };
      tryLinkedParent(ch.fatherId, true);
      tryLinkedParent(ch.motherId, false);

      // Liaison autonome par les actes extraits eux-mêmes (noms de père/mère cités dans l'acte -> autre carte présente dans FUTUR)
      childNode.docs.forEach((doc) => {
        if (doc.isAppearance) return;
        const dKey = (typeof getEnqueteDraftKey === 'function') ? getEnqueteDraftKey(ch.id, doc.actKey) : `${ch.id}::${doc.actKey}`;
        const draft = (typeof enqueteDrafts !== 'undefined' && enqueteDrafts) ? enqueteDrafts[dKey] : null;
        const verEv = (typeof findEnqueteEvent === 'function' && typeof isEnqueteEventVerified === 'function')
          ? (() => { const ev = findEnqueteEvent(ch, doc.actKey); return isEnqueteEventVerified(ev) ? ev : null; })()
          : null;
        const ev = verEv || draft;
        const ext = ev && ev.extraction;
        if (!ext || typeof _auditCompareNames !== 'function') return;

        let parentPairs;
        if (doc.actKey === 'marriage') {
          const isBrideInAct = ch.gender === 'F' || (
            (ext.brideLastName || ext.brideFirstName) &&
            (_auditCompareNames(ch.lastName, ch.firstName, ext.brideLastName, ext.brideFirstName).level === 'exact' ||
             _auditCompareNames(ch.lastName, ch.firstName, ext.brideLastName, ext.brideFirstName).level === 'tolerated')
          );
          parentPairs = isBrideInAct
            ? [
                { isFather: true,  ln: ext.brideFatherLastName || '', fn: ext.brideFatherFirstName || '' },
                { isFather: false, ln: ext.brideMotherLastName || '', fn: ext.brideMotherFirstName || '' }
              ]
            : [
                { isFather: true,  ln: ext.groomFatherLastName || ext.fatherLastName || '', fn: ext.groomFatherFirstName || ext.fatherFirstName || '' },
                { isFather: false, ln: ext.groomMotherLastName || ext.motherLastName || '', fn: ext.groomMotherFirstName || ext.motherFirstName || '' }
              ];
        } else {
          parentPairs = [
            { isFather: true,  ln: ext.fatherLastName || '', fn: ext.fatherFirstName || '' },
            { isFather: false, ln: ext.motherLastName || '', fn: ext.motherFirstName || '' }
          ];
        }
        parentPairs.forEach((pr) => {
          if (!pr.ln || !pr.fn) return;
          rawNodes.forEach((candNode) => {
            if (candNode.id === childNode.id) return;
            const c = candNode.person;
            const cmp = _auditCompareNames(c.lastName, c.firstName, pr.ln, pr.fn);
            if (cmp.level === 'exact' || cmp.level === 'tolerated') {
              pushLink(childNode, candNode, doc.verified ? 'verified' : 'draft', pr.isFather);
            }
          });
        });
      });
    });

    // 2. Liens d'UNION / COUPLE (Époux <-> Épouse natifs dans l'app)
    rawNodes.forEach((nd) => {
      const p = nd.person;
      if (Array.isArray(p.spouseIds)) {
        p.spouseIds.forEach((sid) => {
          if (!sid || !nodeById.has(sid) || sid === nd.id) return;
          const spNode = nodeById.get(sid);
          // Vérifier qu'au moins un acte de mariage, une apparition conjoint/parent commun ou un lien natif app confirme ce couple (jamais GEDCOM seul)
          const hasNativeCoupleProof =
            nd.docs.some(d => d.actKey === 'marriage') ||
            spNode.docs.some(d => d.actKey === 'marriage') ||
            (Array.isArray(p.linkedAppearances) && p.linkedAppearances.some(a => a && a.subjectPersonId === sid)) ||
            (Array.isArray(spNode.person.linkedAppearances) && spNode.person.linkedAppearances.some(a => a && a.subjectPersonId === nd.id)) ||
            rawNodes.some(ch => ch.person.fatherId === nd.id && ch.person.motherId === sid) ||
            rawNodes.some(ch => ch.person.motherId === nd.id && ch.person.fatherId === sid);
          if (hasNativeCoupleProof) {
            pushCoupleLink(nd, spNode);
          }
        });
      }
    });

    // 3. Liens du CERCLE FAN (Témoins, Parrains/Marraines, Déclarants, Maire/Officier -> Sujet de l'acte)
    rawNodes.forEach((fanNode) => {
      const apps = Array.isArray(fanNode.person.linkedAppearances) ? fanNode.person.linkedAppearances : [];
      apps.forEach((app) => {
        if (!app || !app.subjectPersonId) return;
        const subjNode = nodeById.get(app.subjectPersonId);
        if (!subjNode || subjNode.id === fanNode.id) return;
        pushFanLink(subjNode, fanNode, app.roleLabel || 'FAN');
      });
    });

    // 4. Classification « Mon arbre » vs « Étude villageoise (hors arbre) » + « Cercle FAN »
    // Calcul des composantes familiales connexes (filiation + couple uniquement)
    const famAdj = new Map();
    rawNodes.forEach(n => famAdj.set(n.id, new Set()));
    links.forEach(lk => {
      if (lk.kind === 'fan') return;
      if (famAdj.has(lk.fromId) && famAdj.has(lk.toId)) {
        famAdj.get(lk.fromId).add(lk.toId);
        famAdj.get(lk.toId).add(lk.fromId);
      }
    });
    const compVisited = new Set();
    const components = [];
    rawNodes.forEach(n => {
      if (compVisited.has(n.id)) return;
      const comp = [];
      const q = [n.id];
      compVisited.add(n.id);
      while (q.length) {
        const cur = q.shift();
        comp.push(cur);
        (famAdj.get(cur) || []).forEach(nb => {
          if (!compVisited.has(nb)) {
            compVisited.add(nb);
            q.push(nb);
          }
        });
      }
      components.push(comp);
    });

    const rootPid = (typeof db !== 'undefined' && db && db.rootPersonId) ? db.rootPersonId : null;
    const myTreeIds = new Set();
    let anchoredBySosa = false;
    components.forEach(comp => {
      const hasSosaOrRoot = comp.some(id => {
        const nd = nodeById.get(id);
        return nd && nd.person && (nd.person.sosa > 0 || (rootPid && nd.person.id === rootPid) || nd.person.isVillageStudy === false);
      });
      if (hasSosaOrRoot) {
        anchoredBySosa = true;
        comp.forEach(id => myTreeIds.add(id));
      }
    });
    if (!anchoredBySosa) {
      // Choisir la plus grande composante familiale non marquée Étude villageoise comme « Mon arbre »
      const connectedComps = components
        .filter(c => c.length >= 2 && !c.every(id => nodeById.get(id)?.person?.isVillageStudy === true))
        .sort((a, b) => b.length - a.length);
      if (connectedComps.length > 0) {
        connectedComps[0].forEach(id => myTreeIds.add(id));
      } else if (components.length > 0) {
        const firstMain = components.find(c => !c.every(id => nodeById.get(id)?.person?.isVillageStudy === true));
        if (firstMain) firstMain.forEach(id => myTreeIds.add(id));
      }
    }

    rawNodes.forEach(n => {
      n.isFanOnly = !n.connected && n.docs.every(d => d.isAppearance);
      if (n.person && n.person.isVillageStudy === true) {
        n.isVillageStudy = true;
      } else if (n.person && n.person.isVillageStudy === false) {
        n.isVillageStudy = false;
      } else if (n.isFanOnly) {
        const apps = Array.isArray(n.person && n.person.linkedAppearances) ? n.person.linkedAppearances : [];
        const linkedToMyTree = apps.some(a => a && a.subjectPersonId && myTreeIds.has(a.subjectPersonId));
        n.isVillageStudy = !linkedToMyTree;
      } else {
        n.isVillageStudy = !myTreeIds.has(n.id);
      }
    });

    state.scopeCounts = {
      all: rawNodes.length,
      tree: rawNodes.filter(n => !n.isVillageStudy).length,
      village: rawNodes.filter(n => n.isVillageStudy).length,
      fan: rawNodes.filter(n => n.isFanOnly).length
    };
    _syncFilterPopoverUI();

    const activeScope = state.scopeFilter || 'all';
    const filteredNodes = activeScope === 'tree'
      ? rawNodes.filter(n => !n.isVillageStudy)
      : (activeScope === 'village'
        ? rawNodes.filter(n => n.isVillageStudy)
        : (activeScope === 'fan'
          ? rawNodes.filter(n => n.isFanOnly)
          : rawNodes));
    const filteredIds = new Set(filteredNodes.map(n => n.id));
    const filteredLinks = links.filter(lk => filteredIds.has(lk.fromId) && filteredIds.has(lk.toId));

    // Recalculer la connectivité sur le sous-graphe filtré
    filteredNodes.forEach(n => { n.connected = false; });
    const fChildrenOf = new Map();
    const fParentsOf = new Map();
    const fSpousesOf = new Map();
    filteredLinks.forEach(lk => {
      if (lk.kind === 'filiation') {
        const chN = nodeById.get(lk.fromId);
        const paN = nodeById.get(lk.toId);
        if (chN) chN.connected = true;
        if (paN) paN.connected = true;
        if (!fChildrenOf.has(lk.toId)) fChildrenOf.set(lk.toId, []);
        fChildrenOf.get(lk.toId).push(lk.fromId);
        if (!fParentsOf.has(lk.fromId)) fParentsOf.set(lk.fromId, []);
        fParentsOf.get(lk.fromId).push({ parentId: lk.toId, isFather: lk.isFather });
      } else if (lk.kind === 'couple') {
        const nA = nodeById.get(lk.fromId);
        const nB = nodeById.get(lk.toId);
        if (nA) nA.connected = true;
        if (nB) nB.connected = true;
        if (!fSpousesOf.has(lk.fromId)) fSpousesOf.set(lk.fromId, []);
        if (!fSpousesOf.get(lk.fromId).includes(lk.toId)) fSpousesOf.get(lk.fromId).push(lk.toId);
        if (!fSpousesOf.has(lk.toId)) fSpousesOf.set(lk.toId, []);
        if (!fSpousesOf.get(lk.toId).includes(lk.fromId)) fSpousesOf.get(lk.toId).push(lk.fromId);
      }
    });

    const connectedNodes = filteredNodes.filter(n => n.connected);
    const unconnectedNodes = filteredNodes.filter(n => !n.connected);
    // Séparation stricte en 3 plans :
    // - Plan 1 (Z = 0)        : Arbre familial connecté (filiation / union)
    // - Plan 2 (Z = PLANE2_Z) : Personnes isolées avec au moins un acte principal (non FAN pur)
    // - Plan 3 (Z = PLANE3_Z) : Personnes issues UNIQUEMENT du Cercle FAN non reliées en famille au Plan 1
    const plane2Nodes = unconnectedNodes.filter(n => n.docs.some(d => !d.isAppearance));
    const plane3FanNodes = unconnectedNodes.filter(n => n.docs.every(d => d.isAppearance));

    // ========================================================================
    // PLAN 1 (Z = 0 strictement plat) : ASCENDANCE SYMÉTRIQUE SANS CROISEMENT
    // Chaque parent est centré symétriquement AU-DESSUS de son propre enfant
    // (Père à gauche, Mère à droite), couples côte à côte, zéro chevauchement !
    // ========================================================================
    if (connectedNodes.length > 0) {
      const getOrderedParents = (nodeId) => {
        const list = fParentsOf.get(nodeId) || [];
        const father = list.find(p => p.isFather);
        const mother = list.find(p => !p.isFather);
        const out = [];
        if (father && filteredIds.has(father.parentId)) out.push(father.parentId);
        if (mother && filteredIds.has(mother.parentId)) out.push(mother.parentId);
        list.forEach(p => {
          if (filteredIds.has(p.parentId) && !out.includes(p.parentId)) out.push(p.parentId);
        });
        return out;
      };

      // Construire les unités racines (individus sans enfant dans FUTUR, groupés en couples [Époux, Épouse])
      const childlessRoots = connectedNodes.filter(n => !fChildrenOf.has(n.id));
      const rootPool = childlessRoots.length > 0 ? childlessRoots : [connectedNodes[0]];
      const usedInRootUnits = new Set();
      const rootUnits = [];

      rootPool.forEach((nd) => {
        if (usedInRootUnits.has(nd.id)) return;
        const sps = (fSpousesOf.get(nd.id) || []).filter(sid => !usedInRootUnits.has(sid) && !fChildrenOf.has(sid) && filteredIds.has(sid));
        if (sps.length > 0) {
          const spNode = nodeById.get(sps[0]);
          usedInRootUnits.add(nd.id);
          usedInRootUnits.add(spNode.id);
          // Ordonner le couple de manière déterministe : Homme à gauche, Femme à droite
          const leftN = (nd.person.gender === 'F' && spNode.person.gender !== 'F') ? spNode : nd;
          const rightN = leftN === nd ? spNode : nd;
          rootUnits.push([leftN, rightN]);
        } else {
          usedInRootUnits.add(nd.id);
          rootUnits.push([nd]);
        }
      });

      const placed = new Set();
      const widthMemo = new Map();
      const measureTreeUnits = (nodeId, stack = new Set()) => {
        if (widthMemo.has(nodeId)) return widthMemo.get(nodeId);
        if (stack.has(nodeId)) return 1;
        stack.add(nodeId);
        const pars = getOrderedParents(nodeId).filter(pid => !placed.has(pid) && !stack.has(pid));
        if (!pars.length) {
          stack.delete(nodeId);
          widthMemo.set(nodeId, 1);
          return 1;
        }
        let sum = 0;
        pars.forEach(pid => { sum += measureTreeUnits(pid, stack); });
        stack.delete(nodeId);
        const res = Math.max(1, sum);
        widthMemo.set(nodeId, res);
        return res;
      };

      let maxGenPlaced = 0;
      const placeAscendanceTree = (nodeId, gen, leftSlot) => {
        if (placed.has(nodeId)) return leftSlot;
        placed.add(nodeId);
        const nd = nodeById.get(nodeId);
        if (!nd) return leftSlot;
        if (gen > maxGenPlaced) maxGenPlaced = gen;
        nd.gen = gen;
        nd.plane = 1;
        nd.rowKey = `p1-g${gen}`;

        const pars = getOrderedParents(nodeId).filter(pid => !placed.has(pid));
        if (!pars.length) {
          nd.baseX = (leftSlot + 0.5) * PLANE1_MIN_GAP_X;
          return leftSlot + 1;
        }

        let curSlot = leftSlot;
        const parentXs = [];
        pars.forEach((pid) => {
          const w = measureTreeUnits(pid);
          placeAscendanceTree(pid, gen + 1, curSlot);
          const pNode = nodeById.get(pid);
          if (pNode) parentXs.push(pNode.baseX);
          curSlot += w;
        });

        // Centrer l'enfant SYMÉTRIQUEMENT sous le milieu exact de ses parents !
        if (parentXs.length >= 2) {
          nd.baseX = (parentXs[0] + parentXs[parentXs.length - 1]) * 0.5;
        } else if (parentXs.length === 1) {
          nd.baseX = parentXs[0];
        } else {
          nd.baseX = (leftSlot + (curSlot - leftSlot) * 0.5) * PLANE1_MIN_GAP_X;
        }
        return Math.max(curSlot, leftSlot + 1);
      };

      let cursorSlot = 0;
      rootUnits.forEach((unit, uIdx) => {
        if (uIdx > 0) cursorSlot += 0.45; // Espace propre entre deux familles distinctes
        if (unit.length === 2) {
          const [leftPartner, rightPartner] = unit;
          widthMemo.clear();
          const wL = measureTreeUnits(leftPartner.id);
          const afterL = placeAscendanceTree(leftPartner.id, 0, cursorSlot);
          const gapBetweenPartners = 0.22; // Garde les deux branches parentales bien séparées sans aucun croisement
          widthMemo.clear();
          const afterR = placeAscendanceTree(rightPartner.id, 0, Math.max(afterL, cursorSlot + wL) + gapBetweenPartners);
          cursorSlot = afterR;
        } else {
          widthMemo.clear();
          cursorSlot = placeAscendanceTree(unit[0].id, 0, cursorSlot);
        }
      });

      // Placer les éventuels nœuds connectés restants (ex. cycles ou branches détachées)
      connectedNodes.forEach((nd) => {
        if (!placed.has(nd.id)) {
          widthMemo.clear();
          cursorSlot = placeAscendanceTree(nd.id, 0, cursorSlot + 0.35);
        }
      });

      // Centrer l'ensemble du Plan 1 horizontalement et verticalement (enfants en bas, parents au-dessus)
      let minX1 = Infinity, maxX1 = -Infinity;
      connectedNodes.forEach((nd) => {
        if (nd.baseX < minX1) minX1 = nd.baseX;
        if (nd.baseX > maxX1) maxX1 = nd.baseX;
      });
      const cx1 = Number.isFinite(minX1) && Number.isFinite(maxX1) ? (minX1 + maxX1) * 0.5 : 0;
      connectedNodes.forEach((nd) => {
        nd.baseX -= cx1;
        nd.baseY = ((maxGenPlaced / 2) - nd.gen) * PLANE1_ROW_H;
        nd.baseZ = 0;
        nd.x = nd.baseX;
        nd.y = nd.baseY;
        nd.z = nd.baseZ;
      });
    }

    // Calcul des bornes visuelles indépendantes (gauche / droite) du Plan 1 pour dégager proprement les Plans 2 & 3
    let leftOuterProj = 0;
    let rightOuterProj = 0;
    connectedNodes.forEach((cn) => {
      const leftEdge = Math.max(0, -cn.baseX + CARD_W * 0.5);
      const rightEdge = Math.max(0, cn.baseX + CARD_W * 0.5);
      if (leftEdge > leftOuterProj) leftOuterProj = leftEdge;
      if (rightEdge > rightOuterProj) rightOuterProj = rightEdge;
    });
    const refCam = 1040;
    const persp2 = (refCam - PLANE2_Z) / refCam; // ~1.29 -> plus petit que le Plan 1
    const persp3 = (refCam - PLANE3_Z) / refCam; // ~1.58 -> encore plus petit que le Plan 2

    // ========================================================================
    // PLAN 2 (Z = PLANE2_Z, plus petit) : PERSONNES ISOLÉES (NON FAN)
    // ========================================================================
    if (plane2Nodes.length > 0) {
      const hasFront = connectedNodes.length > 0;
      if (hasFront) {
        const leftP2 = [];
        const rightP2 = [];
        plane2Nodes.forEach((nd, i) => {
          if (i % 2 === 0) leftP2.push(nd);
          else rightP2.push(nd);
        });
        const placeP2Wing = (list, side, startOuterProj) => {
          if (!list.length) return startOuterProj;
          const maxRows = 3;
          const cardHalfProj = (CARD_W * 0.5) / persp2;
          const baseCenterX = (startOuterProj + 46 + cardHalfProj) * persp2;
          let maxOuter = startOuterProj;
          const numCols = Math.ceil(list.length / maxRows);
          list.forEach((nd, idx) => {
            const col = Math.floor(idx / maxRows);
            const row = idx % maxRows;
            const colCount = Math.min(maxRows, list.length - col * maxRows);
            nd.plane = 2;
            nd.baseX = side * (baseCenterX + col * PLANE2_CELL_W);
            nd.baseY = (row - (colCount - 1) * 0.5) * PLANE2_CELL_H;
            nd.baseZ = PLANE2_Z;
            nd.rowKey = `p2-r${row}-s${side}-c${col}`;
            nd.x = nd.baseX;
            nd.y = nd.baseY;
            nd.z = nd.baseZ;
            const edgeProj = (Math.abs(nd.baseX) + CARD_W * 0.5) / persp2;
            if (edgeProj > maxOuter) maxOuter = edgeProj;
          });
          return maxOuter;
        };
        leftOuterProj = placeP2Wing(leftP2, -1, leftOuterProj);
        rightOuterProj = placeP2Wing(rightP2, 1, rightOuterProj);
      } else {
        const cols = Math.max(2, Math.min(5, Math.ceil(Math.sqrt(plane2Nodes.length * 1.3))));
        const rows = Math.ceil(plane2Nodes.length / cols);
        plane2Nodes.forEach((nd, i) => {
          const col = i % cols;
          const row = Math.floor(i / cols);
          const rowCount = Math.min(cols, plane2Nodes.length - row * cols);
          const totalRowW = (rowCount - 1) * PLANE2_CELL_W;
          const totalH = (rows - 1) * PLANE2_CELL_H;
          nd.plane = 2;
          nd.baseX = -totalRowW / 2 + col * PLANE2_CELL_W;
          nd.baseY = -totalH / 2 + row * PLANE2_CELL_H;
          nd.baseZ = PLANE2_Z;
          nd.rowKey = `p2-r${row}`;
          nd.x = nd.baseX;
          nd.y = nd.baseY;
          nd.z = nd.baseZ;
          const leftEdge = Math.max(0, (-nd.baseX + CARD_W * 0.5) / persp2);
          const rightEdge = Math.max(0, (nd.baseX + CARD_W * 0.5) / persp2);
          if (leftEdge > leftOuterProj) leftOuterProj = leftEdge;
          if (rightEdge > rightOuterProj) rightOuterProj = rightEdge;
        });
      }
    }

    // ========================================================================
    // PLAN 3 (Z = PLANE3_Z, encore plus petit) : CERCLE FAN UNIQUEMENT
    // Personnes issues du Cercle FAN non reliées en famille au Plan 1
    // ========================================================================
    if (plane3FanNodes.length > 0) {
      const hasAnyFront = connectedNodes.length > 0 || plane2Nodes.length > 0;
      if (hasAnyFront) {
        const leftP3 = [];
        const rightP3 = [];
        // Commencer par le côté le moins large (ex. droite si Plan 2 n'est qu'à gauche) pour un cadre équilibré
        const firstRight = leftOuterProj >= rightOuterProj;
        plane3FanNodes.forEach((nd, i) => {
          const goRight = firstRight ? (i % 2 === 0) : (i % 2 === 1);
          if (goRight) rightP3.push(nd);
          else leftP3.push(nd);
        });
        const placeP3Wing = (list, side, startOuterProj) => {
          if (!list.length) return;
          const maxRows = 4;
          const cardHalfProj = (CARD_W * 0.5) / persp3;
          const baseCenterX = (startOuterProj + 42 + cardHalfProj) * persp3;
          list.forEach((nd, idx) => {
            const col = Math.floor(idx / maxRows);
            const row = idx % maxRows;
            const colCount = Math.min(maxRows, list.length - col * maxRows);
            nd.plane = 3;
            nd.baseX = side * (baseCenterX + col * PLANE3_CELL_W);
            nd.baseY = (row - (colCount - 1) * 0.5) * PLANE3_CELL_H;
            nd.baseZ = PLANE3_Z;
            nd.rowKey = `p3-r${row}-s${side}-c${col}`;
            nd.x = nd.baseX;
            nd.y = nd.baseY;
            nd.z = nd.baseZ;
          });
        };
        placeP3Wing(rightP3, 1, rightOuterProj);
        placeP3Wing(leftP3, -1, leftOuterProj);
      } else {
        const cols = Math.max(2, Math.min(6, Math.ceil(Math.sqrt(plane3FanNodes.length * 1.4))));
        const rows = Math.ceil(plane3FanNodes.length / cols);
        plane3FanNodes.forEach((nd, i) => {
          const col = i % cols;
          const row = Math.floor(i / cols);
          const rowCount = Math.min(cols, plane3FanNodes.length - row * cols);
          const totalRowW = (rowCount - 1) * PLANE3_CELL_W;
          const totalH = (rows - 1) * PLANE3_CELL_H;
          nd.plane = 3;
          nd.baseX = -totalRowW / 2 + col * PLANE3_CELL_W;
          nd.baseY = -totalH / 2 + row * PLANE3_CELL_H;
          nd.baseZ = PLANE3_Z;
          nd.rowKey = `p3-r${row}`;
          nd.x = nd.baseX;
          nd.y = nd.baseY;
          nd.z = nd.baseZ;
        });
      }
    }

    state.nodes = filteredNodes;
    state.links = filteredLinks;

    if (typeof window.updateFuturCompareBadge === 'function') {
      try { window.updateFuturCompareBadge(); } catch (_) {}
    }

    if (state.selectedNodeId && !filteredIds.has(state.selectedNodeId)) {
      state.selectedNodeId = null;
      if (state.sheetMode === 'small') setSheetMode('mini');
    }
  }

  function _easeOutQuint(t) {
    const x = Math.max(0, Math.min(1, t));
    return 1 - Math.pow(1 - x, 5);
  }

  function _easeInOutCubic(t) {
    const x = Math.max(0, Math.min(1, t));
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function projectPoint(wx, wy, wz) {
    // Vue strictement de face (zéro orbite, zéro inclinaison) : pan X/Y + zoom in/out uniquement
    const tx = wx - state.panX;
    const ty = wy - state.panY;
    const tz = wz - state.panZ;
    const focal = 860;
    const depth = state.camDist - tz;
    if (depth < 80) return null;
    const scale = focal / depth;
    return {
      sx: state.width * 0.5 + tx * scale,
      sy: state.height * 0.5 + ty * scale,
      scale,
      depth
    };
  }

  function _drawChainLinkGlyph(ctx, cx, cy, size, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-Math.PI / 4);
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1.25, size * 0.145);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const w = size * 0.56;
    const h = size * 0.34;
    const r = h * 0.5;
    const shift = size * 0.21;
    // Maillon gauche
    _drawRoundedRect(ctx, -shift - w * 0.5, -h * 0.5, w, h, r);
    ctx.stroke();
    // Maillon droit entrelacé
    _drawRoundedRect(ctx, shift - w * 0.5, -h * 0.5, w, h, r);
    ctx.stroke();
    ctx.restore();
  }

  function _drawSameEntityConnectors(ctx, drawList, isDark) {
    // Regrouper les cartes déployées par personne (n.docs.length > 1 & fanT > 0.12)
    const byNode = new Map();
    drawList.forEach((it) => {
      if (!it || !it.node || it.node.docs.length < 2 || it.node.fanT < 0.12) return;
      if (!byNode.has(it.node.id)) byNode.set(it.node.id, []);
      byNode.get(it.node.id).push(it);
    });
    if (byNode.size === 0) return;

    const blueColor = isDark ? '#0091FF' : '#0088FF';
    const pillBg = isDark ? '#1C1C1E' : '#FFFFFF';
    const pillBorder = isDark ? 'rgba(0, 145, 255, 0.52)' : 'rgba(0, 136, 255, 0.42)';

    byNode.forEach((items) => {
      items.sort((a, b) => a.docIdx - b.docIdx);
      const fanAlpha = Math.max(0, Math.min(1, (items[0].node.fanT - 0.12) / 0.55));
      if (fanAlpha <= 0.01) return;

      for (let i = 0; i < items.length - 1; i++) {
        const leftIt = items[i];
        const rightIt = items[i + 1];
        const scL = leftIt.proj.scale * (leftIt.extraScale || 1);
        const scR = rightIt.proj.scale * (rightIt.extraScale || 1);
        const sc = Math.min(scL, scR);
        const x1 = leftIt.proj.sx + (CARD_W * scL) * 0.5;
        const y1 = leftIt.proj.sy;
        const x2 = rightIt.proj.sx - (CARD_W * scR) * 0.5;
        const y2 = rightIt.proj.sy;
        const gap = x2 - x1;
        if (gap < 8) continue;

        const mx = (x1 + x2) * 0.5;
        const my = (y1 + y2) * 0.5;
        const badgeR = Math.max(7.5, Math.min(12, Math.min(gap * 0.34, 11.5 * sc)));

        ctx.save();
        ctx.globalAlpha = fanAlpha;

        // Trait court Apple Blue reliant les deux fiches de la même entité
        ctx.beginPath();
        ctx.moveTo(x1 + 1, y1);
        ctx.lineTo(x2 - 1, y2);
        ctx.strokeStyle = blueColor;
        ctx.lineWidth = Math.max(1.5, 2.0 * sc);
        ctx.lineCap = 'round';
        ctx.stroke();

        // Pastille ronde centrale portant le petit chaînon 🔗
        ctx.beginPath();
        ctx.arc(mx, my, badgeR, 0, Math.PI * 2);
        ctx.fillStyle = pillBg;
        ctx.fill();
        ctx.lineWidth = Math.max(1.0, 1.35 * sc);
        ctx.strokeStyle = pillBorder;
        ctx.stroke();

        _drawChainLinkGlyph(ctx, mx, my, badgeR * 1.28, blueColor);
        ctx.restore();
      }
    });
  }

  function _drawLinks3D(ctx, nodePosMap, isDark) {
    state.links.forEach((lk, idx) => {
      if (lk.kind === 'fan' && !state.showFanLinks) return;
      const from = nodePosMap.get(lk.fromId);
      const to = nodePosMap.get(lk.toId);
      if (!from || !to) return;

      const lkKey = `${lk.fromId}->${lk.toId}`;
      const anim = state.linkAnims.get(lkKey);
      let drawFrac = 1;
      if (anim) {
        const rawT = (state.elapsed - anim.startTime) / anim.duration;
        if (rawT <= 0) return;
        if (rawT >= 1) {
          state.linkAnims.delete(lkKey);
          drawFrac = 1;
        } else {
          drawFrac = _easeOutQuint(rawT);
        }
      }

      let p1, p2, pm;
      if (lk.kind === 'couple') {
        const fromLeft = from.x <= to.x;
        p1 = projectPoint(from.x + (fromLeft ? 68 : -68), from.y, from.z);
        p2 = projectPoint(to.x + (fromLeft ? -68 : 68), to.y, to.z);
        pm = projectPoint((from.x + to.x) * 0.5, (from.y + to.y) * 0.5 - 10, (from.z + to.z) * 0.5);
      } else if (lk.kind === 'fan') {
        p1 = projectPoint(from.x, from.y, from.z);
        p2 = projectPoint(to.x, to.y, to.z);
        pm = projectPoint((from.x + to.x) * 0.5, (from.y + to.y) * 0.5 - 38, (from.z + to.z) * 0.5);
      } else {
        p1 = projectPoint(from.x, from.y - 84, from.z);
        p2 = projectPoint(to.x, to.y + 84, to.z);
        pm = projectPoint((from.x + to.x) * 0.5, (from.y + to.y) * 0.5, (from.z + to.z) * 0.5);
      }
      if (!p1 || !p2 || !pm) return;

      // Palette Apple HIG 27 à séparation chromatique maximale + motifs géométriques uniques lisibles en Noir & Blanc
      const colorMap = {
        verified: isDark ? '#30D158' : '#34C759', // Vert — trait plein épais
        draft:    isDark ? '#FF9230' : '#FF8D28', // Orange — tirets longs + anneaux creux
        broken:   isDark ? '#FF4245' : '#FF383C', // Rouge — tiret-point + pastille × centrale
        couple:   isDark ? '#DB34F2' : '#CB30E0', // Violet — double trait parallèle (=)
        fan:      isDark ? '#98989F' : '#8E8E93', // Gris neutre — pointillés ronds fins
        gedcom:   isDark ? '#0091FF' : '#0088FF'
      };
      const strokeColor = colorMap[lk.status] || colorMap.gedcom;
      const isHighlighted = state.selectedNodeId === lk.fromId || state.selectedNodeId === lk.toId;
      const sc = Math.min(p1.scale, p2.scale);

      const traceCurve = (ox, oy) => {
        ctx.beginPath();
        if (drawFrac >= 0.999) {
          ctx.moveTo(p1.sx + ox, p1.sy + oy);
          ctx.quadraticCurveTo(pm.sx + ox, pm.sy + oy, p2.sx + ox, p2.sy + oy);
        } else {
          const steps = 22;
          ctx.moveTo(p1.sx + ox, p1.sy + oy);
          for (let s = 1; s <= steps; s++) {
            const t = (s / steps) * drawFrac;
            const inv = 1 - t;
            const bx = inv * inv * (p1.sx + ox) + 2 * inv * t * (pm.sx + ox) + t * t * (p2.sx + ox);
            const by = inv * inv * (p1.sy + oy) + 2 * inv * t * (pm.sy + oy) + t * t * (p2.sy + oy);
            ctx.lineTo(bx, by);
          }
        }
      };

      ctx.save();
      ctx.strokeStyle = strokeColor;
      ctx.lineCap = 'round';

      if (lk.kind === 'couple') {
        // UNION / COUPLE : Double trait parallèle (=) — immédiatement identifiable même en N&B
        const dx = p2.sx - p1.sx;
        const dy = p2.sy - p1.sy;
        const len = Math.hypot(dx, dy) || 1;
        const nx = (-dy / len) * Math.max(1.8, 2.5 * sc);
        const ny = (dx / len) * Math.max(1.8, 2.5 * sc);
        ctx.lineWidth = Math.max(1.15, (isHighlighted ? 1.85 : 1.45) * sc);
        ctx.globalAlpha = isHighlighted ? 1.0 : 0.92;
        ctx.setLineDash([]);
        traceCurve(nx, ny);
        ctx.stroke();
        traceCurve(-nx, -ny);
        ctx.stroke();
      } else if (lk.kind === 'fan') {
        // CERCLE FAN : Pointillés ronds fins (• • • •)
        ctx.lineWidth = Math.max(1.3, (isHighlighted ? 2.4 : 1.9) * sc);
        ctx.globalAlpha = isHighlighted ? 0.92 : 0.62;
        ctx.setLineDash([0.8, Math.max(4.5, 6.2 * sc)]);
        traceCurve(0, 0);
        ctx.stroke();
      } else if (lk.status === 'verified') {
        // PROUVÉ GPS : Trait plein épais et massif
        ctx.lineWidth = Math.max(2.2, (isHighlighted ? 3.8 : 3.1) * sc);
        ctx.globalAlpha = isHighlighted ? 1.0 : 0.94;
        ctx.setLineDash([]);
        traceCurve(0, 0);
        ctx.stroke();
      } else if (lk.status === 'draft') {
        // QUARANTAINE : Tirets longs réguliers
        ctx.lineWidth = Math.max(1.6, (isHighlighted ? 2.7 : 2.2) * sc);
        ctx.globalAlpha = isHighlighted ? 1.0 : 0.92;
        ctx.setLineDash([Math.max(7, 10.5 * sc), Math.max(4, 5.8 * sc)]);
        traceCurve(0, 0);
        ctx.stroke();
      } else if (lk.status === 'broken') {
        // CONFLIT / HOMONYME : Tiret-point-tiret + pastille × centrale
        ctx.lineWidth = Math.max(1.8, (isHighlighted ? 3.0 : 2.4) * sc);
        ctx.globalAlpha = 0.96;
        ctx.setLineDash([Math.max(5.5, 7.5 * sc), Math.max(3, 3.8 * sc), Math.max(1.4, 2.0 * sc), Math.max(3, 3.8 * sc)]);
        traceCurve(0, 0);
        ctx.stroke();
      } else {
        ctx.lineWidth = Math.max(1.4, 2.0 * sc);
        ctx.globalAlpha = 0.72;
        ctx.setLineDash([6, 6]);
        traceCurve(0, 0);
        ctx.stroke();
      }

      // Extrémités géométriques distinctives (points pleins GPS, anneaux creux Quarantaine, etc.)
      ctx.setLineDash([]);
      const rDot = Math.max(2.0, (lk.kind === 'fan' ? 2.2 : (lk.status === 'verified' ? 4.2 : 3.5)) * sc);
      const drawEndMarker = (ex, ey) => {
        if (lk.status === 'draft') {
          ctx.beginPath();
          ctx.arc(ex, ey, rDot, 0, Math.PI * 2);
          ctx.fillStyle = state.bgColor;
          ctx.fill();
          ctx.lineWidth = Math.max(1.4, 1.8 * sc);
          ctx.strokeStyle = strokeColor;
          ctx.stroke();
        } else if (lk.kind === 'couple') {
          // Petit losange sur les extrémités du double trait d'union
          const d = rDot * 1.15;
          ctx.beginPath();
          ctx.moveTo(ex, ey - d);
          ctx.lineTo(ex + d, ey);
          ctx.lineTo(ex, ey + d);
          ctx.lineTo(ex - d, ey);
          ctx.closePath();
          ctx.fillStyle = strokeColor;
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(ex, ey, rDot, 0, Math.PI * 2);
          ctx.fillStyle = strokeColor;
          ctx.fill();
        }
      };

      drawEndMarker(p1.sx, p1.sy);
      if (drawFrac >= 0.98) {
        drawEndMarker(p2.sx, p2.sy);
      }

      // Pastille × centrale pour les liens en Conflit (100 % lisible en Noir & Blanc)
      if (lk.status === 'broken' && drawFrac >= 0.65) {
        const midX = 0.25 * p1.sx + 0.5 * pm.sx + 0.25 * p2.sx;
        const midY = 0.25 * p1.sy + 0.5 * pm.sy + 0.25 * p2.sy;
        const br = Math.max(6.5, 8.2 * sc);
        ctx.beginPath();
        ctx.arc(midX, midY, br, 0, Math.PI * 2);
        ctx.fillStyle = strokeColor;
        ctx.fill();
        const cr = br * 0.44;
        ctx.beginPath();
        ctx.moveTo(midX - cr, midY - cr);
        ctx.lineTo(midX + cr, midY + cr);
        ctx.moveTo(midX + cr, midY - cr);
        ctx.lineTo(midX - cr, midY + cr);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(1.4, 1.8 * sc);
        ctx.stroke();
      }

      // Pulse discret sur les liens Prouvé GPS
      if (!state.reducedMotion && drawFrac >= 1 && lk.status === 'verified') {
        const t = ((state.elapsed * 0.30 + idx * 0.23) % 1);
        const inv = 1 - t;
        const bx = inv * inv * p1.sx + 2 * inv * t * pm.sx + t * t * p2.sx;
        const by = inv * inv * p1.sy + 2 * inv * t * pm.sy + t * t * p2.sy;
        ctx.beginPath();
        ctx.arc(bx, by, Math.max(2.6, 4.3 * pm.scale), 0, Math.PI * 2);
        ctx.fillStyle = strokeColor;
        ctx.globalAlpha = 0.95;
        ctx.fill();
      }
      ctx.restore();
    });
  }

  function renderFrame(ts) {
    if (!state.active) return;
    state.rafId = requestAnimationFrame(renderFrame);

    const dt = state.lastTime ? Math.min(0.05, Math.max(0.001, (ts - state.lastTime) / 1000)) : (1 / 120);
    state.lastTime = ts;
    state.elapsed += dt;

    const camEase = 1 - Math.exp(-9.5 * dt);
    state.yaw += (state.targetYaw - state.yaw) * camEase;
    state.pitch += (state.targetPitch - state.pitch) * camEase;
    state.camDist += (state.targetCamDist - state.camDist) * camEase;
    state.panX += (state.targetPanX - state.panX) * camEase;
    state.panY += (state.targetPanY - state.panY) * camEase;
    state.panZ += (state.targetPanZ - state.panZ) * camEase;

    const tiltDecay = 1 - Math.exp(-4.8 * dt);
    state.dragTiltYaw += (0 - state.dragTiltYaw) * tiltDecay;
    state.dragTiltPitch += (0 - state.dragTiltPitch) * tiltDecay;

    const hoverEase = 1 - Math.exp(-6.0 * dt);
    state.hoverTiltYaw += (state.targetHoverYaw - state.hoverTiltYaw) * hoverEase;
    state.hoverTiltPitch += (state.targetHoverPitch - state.hoverTiltPitch) * hoverEase;

    const ctx = state.ctx;
    if (!ctx || !state.width || !state.height) return;

    const isDark = state.isDark;
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    ctx.fillStyle = state.bgColor;
    ctx.fillRect(0, 0, state.width, state.height);

    const nodePosMap = new Map();
    const bobAmp = state.reducedMotion ? 0 : 3.8;
    const fanEase = 1 - Math.exp(-9.0 * dt);
    const spreadSpacing = 168;

    // Calculer l'écartement anti-chevauchement des voisins sur la même rangée quand une pile se déploie gauche -> droite
    const selNode = state.selectedNodeId ? state.nodes.find(n => n.id === state.selectedNodeId) : null;
    const selExtraHalfW = (selNode && selNode.docs.length > 1)
      ? ((selNode.docs.length - 1) * spreadSpacing * 0.5)
      : 0;

    state.nodes.forEach((nd) => {
      const targetFan = (state.selectedNodeId === nd.id) ? 1 : 0;
      nd.fanT += (targetFan - nd.fanT) * fanEase;
      if (Math.abs(targetFan - nd.fanT) < 0.001) nd.fanT = targetFan;

      let targetPushX = 0;
      if (selNode && selExtraHalfW > 0 && nd.id !== selNode.id && nd.rowKey === selNode.rowKey) {
        const dir = nd.baseX >= selNode.baseX ? 1 : -1;
        targetPushX = dir * selExtraHalfW;
      }
      nd.pushX += (targetPushX - nd.pushX) * fanEase;

      const amp = bobAmp * (1 - nd.fanT * 0.7);
      const floatY = Math.sin(state.elapsed * 0.85 + nd.phase) * amp;
      const floatX = Math.cos(state.elapsed * 0.48 + nd.phase * 1.3) * (amp * 0.25);
      nd.x = nd.baseX + nd.pushX + floatX;
      nd.y = nd.baseY + floatY;
      nd.z = nd.baseZ;
      nodePosMap.set(nd.id, nd);
    });

    const drawList = [];

    state.nodes.forEach((nd) => {
      const isNodeSelected = state.selectedNodeId === nd.id;
      const isNodeHovered = state.hoveredNodeId === nd.id;
      const isBackPlane = !nd.connected;
      const nDocs = nd.docs.length;
      const fan = _easeInOutCubic(nd.fanT);

      nd.docs.forEach((doc, docIdx) => {
        // Position empilée en profondeur Z (uniquement un léger rebord visible derrière la carte principale)
        const stackedX = nd.x + docIdx * 7;
        const stackedY = nd.y - docIdx * 7;
        const stackedZ = nd.z - docIdx * 24;

        // Position déployée de GAUCHE À DROITE (au clic sur la personne)
        const spreadX = nd.x + (docIdx - (nDocs - 1) * 0.5) * spreadSpacing;
        const spreadY = nd.y;
        const spreadZ = nd.z + 24;

        let wx = stackedX + (spreadX - stackedX) * fan;
        let wy = stackedY + (spreadY - stackedY) * fan;
        let wz = stackedZ + (spreadZ - stackedZ) * fan;
        let extraScale = 1;

        // Animation lente et soyeuse d'arrivée d'un nouveau document
        const anim = state.incomingAnims.get(doc.uid);
        if (anim) {
          const rawT = (state.elapsed - anim.startTime) / anim.duration;
          if (rawT < 0) {
            return;
          } else if (rawT >= 1) {
            state.incomingAnims.delete(doc.uid);
          } else {
            const p = _easeOutQuint(rawT);
            const arcLift = Math.sin(p * Math.PI) * 55;
            wx = anim.startX + (wx - anim.startX) * p;
            wy = anim.startY + (wy - anim.startY) * p;
            wz = anim.startZ + (wz - anim.startZ) * p + arcLift;
            extraScale = 1.42 - 0.42 * p;
          }
        }

        const proj = projectPoint(wx, wy, wz);
        if (!proj) return;

        const isActiveCard = isNodeSelected && docIdx === (nd.activeDocIdx || 0);
        const variant = isActiveCard
          ? 'selected'
          : (isNodeHovered && !state.selectedNodeId && docIdx === 0
            ? 'hover'
            : ((docIdx > 0 && fan < 0.25) ? 'stack-back' : (isBackPlane ? 'back-plane' : 'normal')));
        const showStackCount = (docIdx === 0 && fan < 0.25) ? nDocs : 0;

        drawList.push({
          proj,
          doc,
          docIdx,
          node: nd,
          variant,
          showStackCount,
          isBackPlane,
          isNodeSelected,
          extraScale
        });
      });
    });

    // Tri Painter's algorithm strict : Plan 2 arrière -> Liens -> Plan 1 avant (cartes 100 % SOLIDES)
    const backItems = drawList.filter(it => it.isBackPlane && !it.isNodeSelected);
    const frontItems = drawList.filter(it => !it.isBackPlane || it.isNodeSelected);
    backItems.sort((a, b) => b.proj.depth - a.proj.depth);
    frontItems.sort((a, b) => {
      if (a.isNodeSelected !== b.isNodeSelected) return a.isNodeSelected ? 1 : -1;
      return b.proj.depth - a.proj.depth;
    });

    const drawSpriteItem = (item) => {
      const mult = item.extraScale || 1;
      const sc = item.proj.scale * mult;
      const w = CARD_W * sc;
      const h = CARD_H * sc;
      if (w < 8 || h < 11) return;

      const sprite = _getCardSprite(item.doc, item.node, item.variant, item.showStackCount);
      const padPx = SPRITE_PAD * sc;
      const x = item.proj.sx - w * 0.5;
      const y = item.proj.sy - h * 0.5;

      // TOUJOURS 100 % SOLIDE (jamais de transparence fantôme)
      ctx.globalAlpha = 1;
      ctx.drawImage(sprite, x - padPx, y - padPx, w + padPx * 2, h + padPx * 2);

      state.hitRects.push({
        x, y, w, h,
        nodeId: item.node.id,
        docIdx: item.docIdx,
        actKey: item.doc.actKey,
        depth: item.proj.depth
      });
    };

    state.hitRects = [];
    backItems.forEach(drawSpriteItem);
    _drawLinks3D(ctx, nodePosMap, isDark);
    frontItems.forEach(drawSpriteItem);
    _drawSameEntityConnectors(ctx, drawList, isDark);
  }

  function _hitTest(clientX, clientY, isTouch = false) {
    if (!state.canvas) return null;
    const rect = state.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const pad = isTouch ? 14 : 4;
    for (let i = state.hitRects.length - 1; i >= 0; i--) {
      const hr = state.hitRects[i];
      if (x >= hr.x - pad && x <= hr.x + hr.w + pad && y >= hr.y - pad && y <= hr.y + hr.h + pad) {
        return hr;
      }
    }
    return null;
  }

  // ==========================================================================
  // LÉGENDE DES LIENS & FILTRE ÉTUDE VILLAGEOISE (RAIL DROIT APPLE HIG 27)
  // ==========================================================================
  function toggleLegend(forceState) {
    state.legendOpen = typeof forceState === 'boolean' ? forceState : !state.legendOpen;
    if (state.legendOpen && state.filterOpen) closeFilter();
    const pop = document.getElementById('futur-legend-popover');
    const btn = document.getElementById('futur-legend-btn');
    if (btn) {
      btn.setAttribute('aria-expanded', state.legendOpen ? 'true' : 'false');
      btn.classList.toggle('is-active', state.legendOpen);
    }
    if (!pop) return;
    if (state.legendOpen) {
      pop.classList.remove('hidden');
      void pop.offsetWidth;
      pop.classList.add('is-open');
    } else {
      pop.classList.remove('is-open');
      setTimeout(() => { if (!state.legendOpen && pop) pop.classList.add('hidden'); }, 220);
    }
  }

  function closeLegend() {
    if (state.legendOpen) toggleLegend(false);
  }

  function _syncFilterPopoverUI() {
    const counts = state.scopeCounts || { all: 0, tree: 0, village: 0, fan: 0 };
    ['all', 'tree', 'village', 'fan'].forEach(key => {
      const cEl = document.getElementById(`futur-filter-count-${key}`);
      if (cEl) cEl.textContent = String(counts[key] || 0);
      const optBtn = document.querySelector(`.futur-filter-option[data-scope="${key}"]`);
      if (optBtn) {
        const active = (state.scopeFilter || 'all') === key;
        optBtn.classList.toggle('is-selected', active);
        optBtn.setAttribute('aria-checked', active ? 'true' : 'false');
      }
    });
    const btn = document.getElementById('futur-filter-btn');
    if (btn) {
      const isFiltered = (state.scopeFilter || 'all') !== 'all';
      btn.classList.toggle('is-filtered', isFiltered);
      btn.classList.toggle('is-active', state.filterOpen || isFiltered);
    }
  }

  function toggleFilter(forceState) {
    state.filterOpen = typeof forceState === 'boolean' ? forceState : !state.filterOpen;
    if (state.filterOpen && state.legendOpen) closeLegend();
    const pop = document.getElementById('futur-filter-popover');
    const btn = document.getElementById('futur-filter-btn');
    _syncFilterPopoverUI();
    if (btn) btn.setAttribute('aria-expanded', state.filterOpen ? 'true' : 'false');
    if (!pop) return;
    if (state.filterOpen) {
      pop.classList.remove('hidden');
      void pop.offsetWidth;
      pop.classList.add('is-open');
    } else {
      pop.classList.remove('is-open');
      setTimeout(() => { if (!state.filterOpen && pop) pop.classList.add('hidden'); }, 220);
    }
  }

  function closeFilter() {
    if (state.filterOpen) toggleFilter(false);
  }

  function setScopeFilter(scope) {
    const valid = ['all', 'tree', 'village', 'fan'].includes(scope) ? scope : 'all';
    closeFilter();
    if (valid === state.scopeFilter) return;

    const canvas = state.canvas || document.getElementById('futur-3d-canvas');
    const tok = ++state.filterTransitionToken;

    const applyNewScope = () => {
      if (tok !== state.filterTransitionToken) return;
      state.scopeFilter = valid;
      buildSceneGraph();
      resetCamera(true);
      if (state.sheetMode === 'large') renderSearchResults();
    };

    if (!canvas || state.reducedMotion) {
      applyNewScope();
      return;
    }

    // Phase 1 : disparition douce en flou + fondu
    canvas.classList.add('is-filter-blur-out');

    setTimeout(() => {
      if (tok !== state.filterTransitionToken) return;
      applyNewScope();
      // Laisser 2 frames de rendu GPU du nouveau graphe avant de réapparaître en fondu + défloutage
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (tok !== state.filterTransitionToken) return;
          canvas.classList.remove('is-filter-blur-out');
        });
      });
    }, 220);
  }

  function togglePersonVillageStudy(personId) {
    if (!personId || typeof db === 'undefined' || !Array.isArray(db.people)) return;
    const p = db.people.find(x => x.id === personId);
    if (!p) return;
    const nd = state.nodes.find(n => n.id === personId);
    const curVillage = nd ? !!nd.isVillageStudy : (p.isVillageStudy === true);
    p.isVillageStudy = !curVillage;
    if (typeof window.savePersonMetaSidecar === 'function') window.savePersonMetaSidecar();
    if (typeof syncDataToBackend === 'function') syncDataToBackend(true);
    buildSceneGraph();
    if (state.sheetMode === 'small') renderPersonSheet();
    if (typeof showToast === 'function') {
      showToast(p.isVillageStudy ? 'Classé dans Étude villageoise' : 'Rattaché à Mon arbre');
    }
  }

  // ==========================================================================
  // SHEET APPLE HIG iOS 27 / macOS 27 LIQUID GLASS (3 ÉTATS : mini / small / large)
  // ==========================================================================
  function _findClosestNodeToScreenCenter() {
    if (!state.nodes.length) return null;
    const cx = state.width * 0.5;
    const cy = state.height * 0.5;
    let bestNode = null;
    let bestDist = Infinity;
    state.nodes.forEach((nd) => {
      const proj = projectPoint(nd.x, nd.y, nd.z);
      if (!proj) return;
      const d = Math.hypot(proj.sx - cx, proj.sy - cy);
      if (d < bestDist) {
        bestDist = d;
        bestNode = nd;
      }
    });
    return bestNode || state.nodes[0];
  }

  function _formatPersonFullBirthDeath(p) {
    if (!p) return { birth: '', death: '' };
    const grabDate = (kind) => {
      const isBirth = kind === 'birth';
      if (typeof enqueteDrafts !== 'undefined' && enqueteDrafts && typeof getEnqueteDraftKey === 'function') {
        const dr = enqueteDrafts[getEnqueteDraftKey(p.id, isBirth ? 'birth' : 'death')];
        if (dr) {
          const d = String((dr.extraction && dr.extraction.actDate) || dr.date || '').trim();
          if (d) return d;
        }
      }
      if (Array.isArray(p.events)) {
        const re = isBirth ? /(naiss|bapt|birth)/i : /(déc|dec|inhum|sépul|sepul|death|burial)/i;
        const ev = p.events.find(e => e && re.test(String(e.type || '')));
        if (ev) {
          const d = String((ev.extraction && ev.extraction.actDate) || ev.date || ev.year || '').trim();
          if (d) return d;
        }
      }
      const direct = String(isBirth ? (p.birthDate || '') : (p.deathDate || '')).trim();
      if (direct) return direct;
      if (typeof _extractPersonLifeYear === 'function') {
        return _extractPersonLifeYear(p, kind) || '';
      }
      return '';
    };
    const birth = grabDate('birth');
    const death = p.is_living ? 'Vivant' : grabDate('death');
    return { birth, death };
  }

  function setSheetMode(mode) {
    const prevMode = state.sheetMode;
    state.sheetMode = mode || 'mini';
    const stage = document.getElementById('view-futur');
    const sheet = document.getElementById('futur-sheet');
    const fab = document.getElementById('futur-3d-add-fab');
    const searchWrap = document.getElementById('futur-sheet-search-mode');
    const personWrap = document.getElementById('futur-sheet-person-mode');
    const searchCloseBtn = document.getElementById('futur-sheet-search-close');
    const resultsWrap = document.getElementById('futur-sheet-search-results');

    const isLarge = state.sheetMode === 'large';
    if (stage) stage.classList.toggle('has-large-sheet', isLarge);
    if (document.documentElement) document.documentElement.classList.toggle('futur-sheet-is-large', isLarge);

    if (sheet) {
      sheet.style.height = '';
      sheet.classList.remove('is-dragging', 'is-mini', 'is-small', 'is-large');
      sheet.classList.add(`is-${state.sheetMode}`);
    }
    if (fab) {
      fab.classList.remove('is-dragging-follow', 'is-above-mini', 'is-above-small', 'is-hidden-large');
      fab.style.bottom = '';
      if (isLarge) fab.classList.add('is-hidden-large');
      else if (state.sheetMode === 'small') fab.classList.add('is-above-small');
      else fab.classList.add('is-above-mini');
    }

    if (searchWrap) searchWrap.classList.toggle('hidden', state.sheetMode === 'small');
    if (personWrap) {
      personWrap.classList.toggle('hidden', state.sheetMode !== 'small');
      if (state.sheetMode === 'small' && prevMode !== 'small') {
        personWrap.classList.remove('is-anim-in');
        void personWrap.offsetWidth;
        personWrap.classList.add('is-anim-in');
      }
    }
    if (searchCloseBtn) searchCloseBtn.classList.toggle('hidden', state.sheetMode !== 'large');
    if (resultsWrap) {
      resultsWrap.classList.toggle('hidden', state.sheetMode !== 'large');
      if (state.sheetMode === 'large' && prevMode !== 'large') {
        resultsWrap.classList.remove('is-anim-in');
        void resultsWrap.offsetWidth;
        resultsWrap.classList.add('is-anim-in');
      }
    }

    if (state.sheetMode === 'large') {
      closeLegend();
      closeFilter();
      renderSearchResults();
    } else if (state.sheetMode === 'small') {
      closeLegend();
      closeFilter();
      renderPersonSheet();
    }
  }

  function openLargeSearch() {
    const alreadyLarge = state.sheetMode === 'large';
    state.selectedNodeId = null;
    state._sheetOpenedAt = performance.now();
    if (!alreadyLarge) {
      setSheetMode('large');
    }
    const inp = document.getElementById('futur-sheet-search-input');
    if (inp && document.activeElement !== inp) {
      try { inp.focus({ preventScroll: true }); } catch (_) { try { inp.focus(); } catch (__) {} }
    }
    if (window.scrollY !== 0) {
      try { window.scrollTo(0, 0); } catch (_) {}
    }
  }

  function closeToMini() {
    state.selectedNodeId = null;
    state.searchQuery = '';
    const inp = document.getElementById('futur-sheet-search-input');
    if (inp) {
      inp.value = '';
      inp.blur();
    }
    const clearBtn = document.getElementById('futur-sheet-search-clear');
    if (clearBtn) clearBtn.classList.add('hidden');
    const sheet = document.getElementById('futur-sheet');
    if (sheet) {
      sheet.style.setProperty('--futur-kb-inset', '0px');
      sheet.style.setProperty('--futur-vv-top', '0px');
    }
    setSheetMode('mini');
  }

  function handleSearchInput(val) {
    state.searchQuery = String(val || '');
    const clearBtn = document.getElementById('futur-sheet-search-clear');
    if (clearBtn) clearBtn.classList.toggle('hidden', !state.searchQuery.trim());
    if (state.sheetMode !== 'large') setSheetMode('large');
    renderSearchResults();
  }

  function clearSearchInput() {
    state.searchQuery = '';
    const inp = document.getElementById('futur-sheet-search-input');
    if (inp) {
      inp.value = '';
      inp.focus();
    }
    const clearBtn = document.getElementById('futur-sheet-search-clear');
    if (clearBtn) clearBtn.classList.add('hidden');
    renderSearchResults();
  }

  function _normSearch(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }

  function renderSearchResults() {
    const listEl = document.getElementById('futur-sheet-search-results');
    if (!listEl) return;
    const esc = (s) => (typeof escapeHtml === 'function' ? escapeHtml(String(s || '')) : String(s || ''));
    const q = _normSearch(state.searchQuery);
    const allPeople = (typeof db !== 'undefined' && db && Array.isArray(db.people)) ? db.people : [];
    const people = (typeof isBatchAppNativePerson === 'function')
      ? allPeople.filter(isBatchAppNativePerson)
      : allPeople;
    const nodeById = new Map(state.nodes.map(n => [n.id, n]));

    if (!q) {
      if (state.nodes.length === 0) {
        listEl.innerHTML = `
          <div class="futur-sheet-empty-state">
            <div class="futur-sheet-empty-gray">Tapez un nom pour rechercher une personne.</div>
          </div>
        `;
        return;
      }
      const quickList = state.nodes.slice(0, 12);
      listEl.innerHTML = `
        <div class="futur-sheet-section-lbl">Documents dans FUTUR</div>
        <div class="futur-sheet-list-group">
          ${quickList.map(nd => {
            const span = (typeof getPersonLifeSpan === 'function') ? getPersonLifeSpan(nd.person) : '';
            const spanTxt = span && span !== 'Dates n.c.' ? span : '';
            return `
              <button type="button" onclick="Futur3DEngine.selectSearchPerson('${esc(nd.id)}')" class="futur-sheet-list-row">
                <div class="min-w-0 text-left">
                  <div class="futur-sheet-row-name truncate">${esc(nd.fullName)}</div>
                  <div class="futur-sheet-row-sub">${spanTxt ? `${esc(spanTxt)} · ` : ''}${nd.docs.length} document${nd.docs.length > 1 ? 's' : ''}</div>
                </div>
                <i data-lucide="chevron-right" class="w-4 h-4 shrink-0 futur-sheet-chev"></i>
              </button>
            `;
          }).join('')}
        </div>
      `;
      if (window.lucide) { try { lucide.createIcons({ root: listEl }); } catch (_) {} }
      return;
    }

    const terms = q.split(/\s+/).filter(Boolean);
    const matches = people.filter(p => {
      const nd = nodeById.get(p.id);
      const hay = _normSearch(`${p.lastName || ''} ${p.firstName || ''} ${nd ? nd.fullName : ''}`);
      return terms.every(t => hay.includes(t));
    }).sort((a, b) => {
      const aHas = nodeById.has(a.id) ? 0 : 1;
      const bHas = nodeById.has(b.id) ? 0 : 1;
      if (aHas !== bHas) return aHas - bHas;
      return `${a.lastName || ''} ${a.firstName || ''}`.localeCompare(`${b.lastName || ''} ${b.firstName || ''}`);
    }).slice(0, 30);

    if (matches.length === 0) {
      listEl.innerHTML = `
        <div class="futur-sheet-empty-state">
          <div class="futur-sheet-empty-gray">Aucune suggestion trouvée.</div>
          <button type="button" onclick="Futur3DEngine.addMissingPersonFromSearch()" class="futur-sheet-add-missing-btn">
            Ajouter une personne manquante
          </button>
        </div>
      `;
      return;
    }

    listEl.innerHTML = `
      <div class="futur-sheet-list-group">
        ${matches.map(p => {
          const nd = nodeById.get(p.id);
          const displayName = nd ? nd.fullName : `${(p.lastName || '').toUpperCase()} ${p.firstName || ''}`.trim() || 'Individu';
          const span = (typeof getPersonLifeSpan === 'function') ? getPersonLifeSpan(p) : '';
          const spanTxt = span && span !== 'Dates n.c.' ? span : '';
          const sub = nd
            ? `${spanTxt ? `${spanTxt} · ` : ''}${nd.docs.length} document${nd.docs.length > 1 ? 's' : ''}`
            : (spanTxt || 'Aucun document dans FUTUR');
          return `
            <button type="button" onclick="Futur3DEngine.selectSearchPerson('${esc(p.id)}')" class="futur-sheet-list-row">
              <div class="min-w-0 text-left">
                <div class="futur-sheet-row-name truncate">${esc(displayName)}</div>
                <div class="futur-sheet-row-sub">${esc(sub)}</div>
              </div>
              <i data-lucide="chevron-right" class="w-4 h-4 shrink-0 futur-sheet-chev"></i>
            </button>
          `;
        }).join('')}
      </div>
    `;
    if (window.lucide) { try { lucide.createIcons({ root: listEl }); } catch (_) {} }
  }

  function selectSearchPerson(personId) {
    const inp = document.getElementById('futur-sheet-search-input');
    if (inp) inp.blur();
    const nd = state.nodes.find(n => n.id === personId);
    if (nd) {
      focusNode(nd.id, 0);
    } else {
      closeToMini();
      openPerson(personId);
    }
  }

  function addMissingPersonFromSearch() {
    const raw = state.searchQuery.trim();
    closeToMini();
    if (typeof openAddPersonModal === 'function') {
      openAddPersonModal();
      return;
    }
    if (raw && typeof db !== 'undefined' && Array.isArray(db.people)) {
      const parts = raw.split(/\s+/).filter(Boolean);
      const last = (parts.length > 1 ? parts[parts.length - 1] : parts[0]).toLocaleUpperCase('fr-FR');
      const first = parts.length > 1
        ? ((typeof formatEnqueteProperFirstName === 'function') ? formatEnqueteProperFirstName(parts.slice(0, -1).join(' ')) : parts.slice(0, -1).join(' '))
        : '';
      const newP = {
        id: `manual-${Date.now()}`,
        lastName: last,
        firstName: first,
        gender: '',
        birthDate: '',
        birthPlace: '',
        deathDate: '',
        dataSource: 'USER_UNVERIFIED',
        provenance: 'USER_UNVERIFIED',
        events: []
      };
      db.people.push(newP);
      if (typeof syncDataToBackend === 'function') syncDataToBackend();
      if (typeof showToast === 'function') showToast(`${last} ${first} ajouté(e)`.trim());
      openPerson(newP.id);
      return;
    }
    if (typeof openBatchImportModal === 'function') openBatchImportModal();
  }

  function renderPersonSheet() {
    const el = document.getElementById('futur-sheet-person-mode');
    if (!el) return;
    const nd = state.nodes.find(n => n.id === state.selectedNodeId);
    if (!nd) {
      el.innerHTML = '';
      return;
    }

    const esc = (s) => (typeof escapeHtml === 'function' ? escapeHtml(String(s || '')) : String(s || ''));
    const activeIdx = nd.activeDocIdx || 0;
    const activeDoc = nd.docs[activeIdx] || nd.docs[0];
    const safeId = esc(nd.id);
    const safeAct = esc(activeDoc ? activeDoc.actKey : 'birth');
    const targetOpenId = esc((activeDoc && activeDoc.isAppearance && activeDoc.subjectPersonId) ? activeDoc.subjectPersonId : nd.id);
    const { birth, death } = _formatPersonFullBirthDeath(nd.person);

    const datesParts = [];
    if (birth) datesParts.push(`Né(e) ${birth}`);
    if (death) datesParts.push(death === 'Vivant' ? 'Vivant' : `Décédé(e) ${death}`);
    const datesLine = datesParts.length > 0 ? datesParts.join(' · ') : 'Dates non renseignées';

    const coh = (typeof window.evaluatePersonCardCoherence === 'function')
      ? window.evaluatePersonCardCoherence(nd.person)
      : { isPure100: true, docCount: nd.docs.length, conflicts: [] };
    const cohPillHtml = nd.docs.length > 0
      ? (coh.isPure100
          ? `<span class="fiche-coherence-pill is-pure" title="Tous les documents de cette carte sont cohérents à 100 %">✓ 100 % · ${nd.docs.length} doc${nd.docs.length > 1 ? 's' : ''}</span>`
          : `<span class="fiche-coherence-pill is-conflict" title="${esc(coh.conflicts.join(' · '))}">⚠ Conflit (${coh.conflicts.length})</span>`)
      : '';
    const scopeToggleHtml = `
      <button type="button" onclick="event.stopPropagation(); Futur3DEngine.togglePersonVillageStudy('${safeId}')" class="futur-scope-tag-btn ${nd.isVillageStudy ? 'is-village' : 'is-tree'}" title="${nd.isVillageStudy ? 'Basculer dans Mon arbre' : 'Classer en Étude villageoise (hors arbre)'}">
        <i data-lucide="map-pin"></i>
        <span>${nd.isVillageStudy ? 'Étude villageoise' : 'Mon arbre'}</span>
      </button>
    `;

    const docChipsHtml = nd.docs.length > 0 ? `
      <div class="futur-3d-doc-chips">
        ${nd.docs.map((d, idx) => {
          const isAct = idx === activeIdx;
          return `
            <button type="button" onclick="event.stopPropagation(); Futur3DEngine.selectDocInRow(${idx})" class="futur-3d-doc-chip ${isAct ? 'is-active' : ''}" aria-pressed="${isAct ? 'true' : 'false'}" title="${esc(d.docNature || d.actLabel)}">
              <span>${esc(d.actLabel)}</span>
            </button>
          `;
        }).join('')}
      </div>
    ` : '';

    el.innerHTML = `
      <div class="futur-sheet-small-head">
        <button type="button" onclick="event.stopPropagation(); Futur3DEngine.closeToMini()" class="futur-sheet-close-btn" aria-label="Fermer">
          <i data-lucide="x"></i>
        </button>
        <div class="futur-sheet-small-titlewrap min-w-0">
          <div class="futur-3d-inspector-name truncate">${esc(nd.fullName)}</div>
          <div class="futur-3d-inspector-sub truncate">${esc(datesLine)}</div>
          <div class="futur-sheet-meta-pills">${cohPillHtml}${scopeToggleHtml}</div>
        </div>
        <button type="button" onclick="event.stopPropagation(); Futur3DEngine.editExtraction('${targetOpenId}', '${safeAct}')" class="futur-sheet-close-btn futur-sheet-edit-btn" title="Modifier l'extraction" aria-label="Modifier l'extraction">
          <i data-lucide="square-pen"></i>
        </button>
      </div>
      ${docChipsHtml}
      <div class="futur-sheet-actions">
        <button type="button" onclick="event.stopPropagation(); Futur3DEngine.openAct('${targetOpenId}', '${safeAct}')" class="futur-3d-btn-secondary flex-1 justify-center">
          <i data-lucide="file-text"></i>
          <span>Ouvrir l'acte</span>
        </button>
        <button type="button" onclick="event.stopPropagation(); Futur3DEngine.openPerson('${safeId}')" class="futur-3d-btn-secondary flex-1 justify-center">
          <i data-lucide="user"></i>
          <span>Voir la fiche</span>
        </button>
        <button type="button" onclick="event.stopPropagation(); Futur3DEngine.deleteCard('${safeId}', '${safeAct}', ${activeIdx})" class="futur-3d-btn-destructive" title="Supprimer cette carte et ses liens" aria-label="Supprimer cette carte">
          <i data-lucide="trash-2"></i>
        </button>
      </div>
    `;
    if (window.lucide) { try { lucide.createIcons({ root: el }); } catch (_) {} }
  }

  function focusNode(nodeId, preferredDocIdx = null) {
    const nd = state.nodes.find(n => n.id === nodeId);
    if (!nd) return;
    state.selectedNodeId = nd.id;
    if (typeof preferredDocIdx === 'number' && preferredDocIdx >= 0 && preferredDocIdx < nd.docs.length) {
      nd.activeDocIdx = preferredDocIdx;
    }

    const nDocs = nd.docs.length;
    const neededWorldW = Math.max(210, nDocs * 160 + 56);
    const availPxW = Math.max(280, state.width - 36);
    const focal = 860;
    const fitDist = (neededWorldW * focal) / availPxW;
    const baseDist = nd.connected ? 680 : 600;

    state.targetYaw = 0;
    state.targetPitch = 0;
    state.targetPanX = nd.baseX;
    state.targetPanY = nd.baseY + 58;
    state.targetPanZ = nd.baseZ;
    state.targetCamDist = Math.max(460, Math.min(1800, Math.max(baseDist, fitDist) + 24));
    setSheetMode('small');
  }

  function selectDocInRow(docIndex) {
    const nd = state.nodes.find(n => n.id === state.selectedNodeId);
    if (!nd || docIndex < 0 || docIndex >= nd.docs.length) return;
    nd.activeDocIdx = docIndex;
    renderPersonSheet();
  }

  function resizeCanvas() {
    if (!state.canvas) return;
    const parent = state.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    state.width = Math.max(1, Math.floor(rect.width));
    state.height = Math.max(1, Math.floor(rect.height));
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.canvas.width = Math.floor(state.width * state.dpr);
    state.canvas.height = Math.floor(state.height * state.dpr);
    state.canvas.style.width = `${state.width}px`;
    state.canvas.style.height = `${state.height}px`;
  }

  // Adapter le padding interne de la liste au clavier virtuel iOS sans jamais faire redescendre la barre de recherche
  function _bindVisualViewport() {
    if (window._futurVvBound || !window.visualViewport) return;
    window._futurVvBound = true;
    const syncVv = () => {
      if (!state.active) return;
      const sheet = document.getElementById('futur-sheet');
      if (!sheet) return;
      if (state.sheetMode === 'large') {
        const vv = window.visualViewport;
        const kbH = Math.max(0, window.innerHeight - vv.height - (vv.offsetTop || 0));
        sheet.style.setProperty('--futur-kb-inset', `${Math.round(kbH)}px`);
        sheet.style.setProperty('--futur-vv-top', `${Math.max(0, Math.round(vv.offsetTop || 0))}px`);
        if (window.scrollY !== 0) {
          try { window.scrollTo(0, 0); } catch (_) {}
        }
      } else {
        sheet.style.setProperty('--futur-kb-inset', '0px');
        sheet.style.setProperty('--futur-vv-top', '0px');
      }
    };
    window.visualViewport.addEventListener('resize', syncVv);
    window.visualViewport.addEventListener('scroll', syncVv);
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !state.active) return;
      if (state.filterOpen) {
        e.stopPropagation();
        closeFilter();
      } else if (state.legendOpen) {
        e.stopPropagation();
        closeLegend();
      } else if (state.sheetMode !== 'mini') {
        e.stopPropagation();
        closeToMini();
      }
    });
  }

  // Drag interactif 1:1 au doigt (Apple HIG iOS 27 Sheet)
  // - Mini -> glisser vers le haut => Small (sélectionne automatiquement la carte la plus proche du centre)
  // - Small ou Large -> glisser vers le bas => Mini (fermeture douce)
  // - Large reste réservé au clic sur la barre de recherche
  function _bindSheetSwipe() {
    const sheet = document.getElementById('futur-sheet');
    if (!sheet || sheet._futurSwipeBound) return;
    sheet._futurSwipeBound = true;

    let dragging = false;
    let startY = 0;
    let startH = 0;
    let startTime = 0;
    let lastDy = 0;

    const onStart = (e) => {
      // Ne pas intercepter les boutons, l'input ni la pilule de recherche ni le scroll interne de la liste
      if (e.target && e.target.closest('button, input, .futur-sheet-search-pill')) return;
      const resultsEl = document.getElementById('futur-sheet-search-results');
      if (resultsEl && resultsEl.contains(e.target) && resultsEl.scrollTop > 2) return;

      dragging = true;
      startY = e.clientY;
      startH = sheet.getBoundingClientRect().height;
      startTime = performance.now();
      lastDy = 0;
      sheet.classList.add('is-dragging');
      const fab = document.getElementById('futur-3d-add-fab');
      if (fab && state.sheetMode !== 'large') {
        fab.classList.add('is-dragging-follow');
      }
      try { sheet.setPointerCapture(e.pointerId); } catch (_) {}
    };

    const onMove = (e) => {
      if (!dragging) return;
      const dy = e.clientY - startY; // < 0 = vers le haut, > 0 = vers le bas
      lastDy = dy;
      const minH = 74;
      const maxH = state.sheetMode === 'large'
        ? Math.max(260, window.innerHeight - 24)
        : 280; // En mode mini/small, le drag vers le haut plafonne à l'état small (large = clic recherche)

      let rawH = startH - dy;
      if (rawH < minH) rawH = minH - (minH - rawH) * 0.25;
      if (rawH > maxH) rawH = maxH + (rawH - maxH) * 0.22;
      const appliedH = Math.max(54, Math.round(rawH));
      sheet.style.height = `${appliedH}px`;

      // Le FAB suit en temps réel (1:1 120fps) la bordure supérieure de la sheet pendant le drag
      const fab = document.getElementById('futur-3d-add-fab');
      if (fab && state.sheetMode !== 'large') {
        const isDesktop = document.documentElement.classList.contains('platform-desktop');
        fab.style.bottom = isDesktop
          ? `${Math.max(20, appliedH + 18 + 14)}px`
          : `${appliedH + 14}px`;
      }
    };

    const onEnd = (e) => {
      if (!dragging) return;
      dragging = false;
      sheet.classList.remove('is-dragging');
      sheet.style.height = '';
      const fab = document.getElementById('futur-3d-add-fab');
      if (fab) {
        fab.classList.remove('is-dragging-follow');
        fab.style.bottom = '';
      }
      try { sheet.releasePointerCapture(e.pointerId); } catch (_) {}

      const elapsedMs = Math.max(16, performance.now() - startTime);
      const velocity = lastDy / elapsedMs; // px/ms

      if (state.sheetMode === 'mini') {
        if (lastDy < -34 || velocity < -0.35) {
          // Passage Mini -> Small sans clic sur une carte : sélectionne la carte la plus proche du centre !
          const closest = _findClosestNodeToScreenCenter();
          if (closest) {
            focusNode(closest.id, closest.activeDocIdx || 0);
          } else {
            setSheetMode('mini');
          }
        } else {
          setSheetMode('mini');
        }
      } else if (state.sheetMode === 'small') {
        if (lastDy > 40 || velocity > 0.35) {
          closeToMini();
        } else {
          setSheetMode('small');
        }
      } else if (state.sheetMode === 'large') {
        if (lastDy > 56 || velocity > 0.4) {
          closeToMini();
        } else {
          setSheetMode('large');
        }
      }
    };

    sheet.addEventListener('pointerdown', onStart);
    sheet.addEventListener('pointermove', onMove);
    sheet.addEventListener('pointerup', onEnd);
    sheet.addEventListener('pointercancel', onEnd);
  }

  function _bindEvents(canvas) {
    if (canvas._futur3dBound) return;
    canvas._futur3dBound = true;

    canvas.addEventListener('pointerdown', (e) => {
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      state.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
      state.dragMoved = false;

      if (state.activePointers.size === 2) {
        const pts = Array.from(state.activePointers.values());
        state.pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        state.pinchStartCam = state.targetCamDist;
        state.pinchMidX = (pts[0].x + pts[1].x) * 0.5;
        state.pinchMidY = (pts[0].y + pts[1].y) * 0.5;
        state.dragging = false;
        return;
      }

      state.dragging = true;
      state.dragMode = 'pan';
      state.lastX = e.clientX;
      state.lastY = e.clientY;
    });

    canvas.addEventListener('pointermove', (e) => {
      if (state.activePointers.has(e.pointerId)) {
        state.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType });
      }

      if (state.activePointers.size === 2) {
        const pts = Array.from(state.activePointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const midX = (pts[0].x + pts[1].x) * 0.5;
        const midY = (pts[0].y + pts[1].y) * 0.5;

        // Pincement à 2 doigts : zoom in/out + glissement gauche/droite/haut/bas uniquement (zéro orbite)
        if (state.pinchStartDist > 10) {
          const factor = state.pinchStartDist / Math.max(10, dist);
          state.targetCamDist = Math.max(260, Math.min(2800, state.pinchStartCam * factor));
          if (state.targetCamDist > 1100) state.targetPanZ += (0 - state.targetPanZ) * 0.14;
        }
        const dMidX = midX - state.pinchMidX;
        const dMidY = midY - state.pinchMidY;
        const panScale = state.camDist / 860;
        state.targetPanX -= dMidX * panScale;
        state.targetPanY -= dMidY * panScale;
        state.pinchMidX = midX;
        state.pinchMidY = midY;
        state.dragMoved = true;
        return;
      }

      if (state.dragging) {
        const dx = e.clientX - state.lastX;
        const dy = e.clientY - state.lastY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) state.dragMoved = true;
        state.lastX = e.clientX;
        state.lastY = e.clientY;

        const panScale = state.camDist / 860;
        state.targetPanX -= dx * panScale;
        state.targetPanY -= dy * panScale;
      } else if (e.pointerType !== 'touch') {
        const hit = _hitTest(e.clientX, e.clientY, false);
        const newHover = hit ? hit.nodeId : null;
        if (newHover !== state.hoveredNodeId) {
          state.hoveredNodeId = newHover;
          canvas.style.cursor = newHover ? 'pointer' : 'grab';
        }
      }
    });

    const endPointer = (e) => {
      const wasDragging = state.dragging;
      const moved = state.dragMoved;
      const isTouch = e.pointerType === 'touch';
      state.activePointers.delete(e.pointerId);
      if (state.activePointers.size === 0) state.dragging = false;

      if (wasDragging && !moved && e.button !== 2) {
        if (state.legendOpen) closeLegend();
        if (state.filterOpen) closeFilter();
        const hit = _hitTest(e.clientX, e.clientY, isTouch);
        if (hit) {
          if (state.selectedNodeId === hit.nodeId) {
            const nd = state.nodes.find(n => n.id === hit.nodeId);
            if (nd && nd.activeDocIdx === hit.docIdx) {
              openAct(hit.nodeId, hit.actKey);
            } else {
              selectDocInRow(hit.docIdx);
            }
          } else {
            focusNode(hit.nodeId, hit.docIdx);
          }
          state.lastTapTime = 0;
        } else {
          const now = Date.now();
          if (now - state.lastTapTime < 310) {
            resetCamera();
            closeToMini();
            state.lastTapTime = 0;
          } else {
            state.lastTapTime = now;
            if ((state.selectedNodeId || state.sheetMode !== 'mini') && (performance.now() - (state._sheetOpenedAt || 0) > 260)) {
              closeToMini();
            }
          }
        }
      }
    };

    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', endPointer);
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    canvas.addEventListener('pointerleave', () => {
      state.targetHoverYaw = 0;
      state.targetHoverPitch = 0;
    });

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const mult = e.deltaMode === 1 ? 26 : 1;
      const dy = e.deltaY * mult;
      const dx = e.deltaX * mult;

      if (e.shiftKey) {
        // Shift + molette : déplacement horizontal gauche/droite (jamais d'orbite)
        const panScale = state.camDist / 860;
        state.targetPanX += (dx || dy) * panScale * 0.65;
        return;
      }

      // Zoom/dézoom frontal pur (zéro orbite, zéro inclinaison)
      const nextDist = state.targetCamDist * (1 + dy * 0.0013);
      if (dy < 0 && state.targetCamDist <= 420 && state.nodes.some(n => !n.connected)) {
        const deepestZ = state.nodes.some(n => n.plane === 3) ? PLANE3_Z : PLANE2_Z;
        state.targetPanZ = Math.max(deepestZ, state.targetPanZ + dy * 0.9);
      } else if (dy > 0 && state.targetPanZ < 0) {
        state.targetPanZ = Math.min(0, state.targetPanZ + dy * 1.1);
      }
      state.targetCamDist = Math.max(260, Math.min(2800, nextDist));

      // Défilement horizontal trackpad -> pan gauche/droite pur
      if (Math.abs(dx) > 1.5) {
        const panScale = state.camDist / 860;
        state.targetPanX += dx * panScale * 0.65;
      }
    }, { passive: false });

    window.addEventListener('resize', () => {
      if (state.active) resizeCanvas();
    });
  }

  function resetCamera(immediate = false) {
    state.targetYaw = 0;
    state.targetPitch = 0;
    state.targetPanX = 0;
    state.targetPanY = 0;
    state.targetPanZ = 0;
    state.targetHoverYaw = 0;
    state.targetHoverPitch = 0;

    // Cadrage automatique adaptatif sur les 3 plans (Plan 1 + Plan 2 + Plan 3 FAN) pour qu'aucune carte ne sorte de l'écran
    const focal = 860;
    const isMob = state.width > 0 && state.width < 680;
    const padX = isMob ? 24 : 52;
    const padTop = 82;
    const padBottom = 112;
    const availHalfW = Math.max(140, (state.width || 1100) * 0.5 - padX);
    const availHalfH = Math.max(140, ((state.height || 700) - padTop - padBottom) * 0.5);

    let fitDist = 920;
    if (state.nodes.length > 0) {
      let maxNeed = 900;
      state.nodes.forEach((nd) => {
        const needX = nd.baseZ + ((Math.abs(nd.baseX) + CARD_W * 0.62) * focal) / availHalfW;
        const needY = nd.baseZ + ((Math.abs(nd.baseY) + CARD_H * 0.62) * focal) / availHalfH;
        if (needX > maxNeed) maxNeed = needX;
        if (needY > maxNeed) maxNeed = needY;
      });
      fitDist = Math.max(880, Math.min(2200, Math.ceil(maxNeed)));
    }
    state.targetCamDist = fitDist;
    if (immediate) {
      state.yaw = 0;
      state.pitch = 0;
      state.panX = 0;
      state.panY = 0;
      state.panZ = 0;
      state.camDist = fitDist;
    }
  }

  function animateIncomingDocuments(entries) {
    if (!Array.isArray(entries) || entries.length === 0) return;
    buildSceneGraph();

    const baseStart = state.elapsed + 0.14;
    let focusTarget = null;
    const touchedIds = new Set();

    entries.forEach((ent, idx) => {
      if (!ent || !ent.personId) return;
      const nd = state.nodes.find(n => n.id === ent.personId);
      if (!nd) return;
      touchedIds.add(nd.id);

      const docIdx = nd.docs.findIndex(d => d.actKey === ent.actKey);
      if (docIdx >= 0) nd.activeDocIdx = docIdx;

      const uid = `${nd.id}::${ent.actKey || (nd.docs[0] && nd.docs[0].actKey) || 'other'}`;
      state.incomingAnims.set(uid, {
        startTime: baseStart + idx * 0.22,
        duration: state.reducedMotion ? 0.01 : 1.55,
        startX: state.panX,
        startY: state.panY + 460,
        startZ: 340
      });
      if (!focusTarget) focusTarget = nd;
    });

    state.links.forEach((lk) => {
      if (touchedIds.has(lk.fromId) || touchedIds.has(lk.toId)) {
        state.linkAnims.set(`${lk.fromId}->${lk.toId}`, {
          startTime: baseStart + 0.72,
          duration: state.reducedMotion ? 0.01 : 1.05
        });
      }
    });

    if (focusTarget) {
      state.targetYaw = 0;
      state.targetPitch = 0;
      state.targetPanX = focusTarget.baseX;
      state.targetPanY = focusTarget.baseY;
      state.targetCamDist = focusTarget.connected ? 880 : 800;
    }
  }

  function mount() {
    const canvas = document.getElementById('futur-3d-canvas');
    if (!canvas) return;
    state.canvas = canvas;
    state.ctx = canvas.getContext('2d', { alpha: false });
    state.reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    _refreshThemeCache();
    _bindEvents(canvas);
    _bindVisualViewport();
    _bindSheetSwipe();
    resizeCanvas();
    buildSceneGraph();
    resetCamera(true);
    closeLegend();
    closeFilter();

    // Animation d'entrée fluide de la sheet à l'ouverture de FUTUR
    const sheet = document.getElementById('futur-sheet');
    if (sheet && !state.reducedMotion) {
      sheet.classList.add('is-entering');
      setSheetMode(state.selectedNodeId ? 'small' : 'mini');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => sheet.classList.remove('is-entering'));
      });
    } else {
      setSheetMode(state.selectedNodeId ? 'small' : 'mini');
    }

    state.active = true;
    state.lastTime = 0;
    if (state.rafId) cancelAnimationFrame(state.rafId);
    state.rafId = requestAnimationFrame(renderFrame);
  }

  function unmount() {
    state.active = false;
    closeLegend();
    closeFilter();
    const stage = document.getElementById('view-futur');
    if (stage) stage.classList.remove('has-large-sheet');
    if (document.documentElement) document.documentElement.classList.remove('futur-sheet-is-large');
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
  }

  function refresh() {
    _refreshThemeCache();
    if (!state.active) return;
    resizeCanvas();
    const prevCount = state.nodes.length;
    buildSceneGraph();
    if (!state.selectedNodeId && state.nodes.length !== prevCount) {
      resetCamera(false);
    }
    if (state.sheetMode === 'small') renderPersonSheet();
    else if (state.sheetMode === 'large') renderSearchResults();
  }

  function clearSelection() {
    closeToMini();
  }

  function openPerson(personId) {
    const id = personId || state.selectedNodeId;
    if (!id) return;
    clearSelection();
    if (typeof db !== 'undefined' && db) db.selectedPersonId = id;
    if (typeof window.openPersonFiche === 'function') {
      window.openPersonFiche(id, true);
    }
  }

  function openAct(personId, actKey) {
    const id = personId || state.selectedNodeId;
    if (!id) return;
    clearSelection();
    if (typeof db !== 'undefined' && db) db.selectedPersonId = id;
    if (typeof window.openPersonFiche === 'function') {
      window.openPersonFiche(id, true);
    }
    if (typeof window.openEnqueteFromFiche === 'function') {
      setTimeout(() => window.openEnqueteFromFiche(id, actKey || 'birth'), 75);
    }
  }

  function editExtraction(personId, actKey) {
    const id = personId || state.selectedNodeId;
    if (!id) return;
    if (typeof window.openEditExtractionModal === 'function') {
      window.openEditExtractionModal(id, actKey || 'birth');
    } else {
      openAct(id, actKey || 'birth');
    }
  }

  async function deleteCard(personId, actKey, docIndex = null) {
    if (!personId || typeof db === 'undefined' || !Array.isArray(db.people)) return;
    const p = db.people.find(x => x.id === personId);
    if (!p) return;

    const key = actKey || 'birth';
    const nd = state.nodes.find(n => n.id === personId);
    const targetDoc = (nd && typeof docIndex === 'number' && nd.docs[docIndex]) ? nd.docs[docIndex] : (nd && nd.docs[nd.activeDocIdx || 0]);
    const isAppearanceDoc = !!(targetDoc && targetDoc.isAppearance);
    const fullName = (nd && nd.fullName) || `${(p.lastName || '').toUpperCase()} ${p.firstName || ''}`.trim() || 'cette personne';
    const actLabel = (targetDoc && targetDoc.actLabel) || (ACT_META[key] || ACT_META.other).label;
    const isLastCard = !nd || nd.docs.length <= 1;

    const msg = isLastCard
      ? `Supprimer définitivement la carte « ${actLabel} » de ${fullName}, ses documents et tous les liens qui la relient ?`
      : `Supprimer la carte « ${actLabel} » de ${fullName}, ses documents et les liens associés à cet acte ?`;

    if (typeof appleConfirm === 'function') {
      const ok = await appleConfirm(msg, {
        title: 'Supprimer la carte',
        confirmText: 'Supprimer',
        destructive: true
      });
      if (!ok) return;
    }

    if (isAppearanceDoc && Array.isArray(p.linkedAppearances)) {
      p.linkedAppearances = p.linkedAppearances.filter(a => !(a && a.docId === targetDoc.appDocId && a.roleKey === targetDoc.appRoleKey));
    } else {
      // 1. Supprimer le brouillon d'enquête de cet acte
      const dKey = (typeof getEnqueteDraftKey === 'function') ? getEnqueteDraftKey(personId, key) : `${personId}::${key}`;
      if (typeof enqueteDrafts !== 'undefined' && enqueteDrafts && enqueteDrafts[dKey]) {
        delete enqueteDrafts[dKey];
      }

      // 2. Supprimer tout événement correspondant à cet acte sur la personne (y compris fichiers joints et extraction)
      if (Array.isArray(p.events)) {
        const matchKey = (ev) => {
          if (!ev) return false;
          const t = String(ev.type || '').toLowerCase();
          const evKey = (t.includes('naiss') || t.includes('bapt')) ? 'birth'
            : (t.includes('mari') || t.includes('union')) ? 'marriage'
            : (t.includes('déc') || t.includes('dec') || t.includes('inhum') || t.includes('sépul')) ? 'death'
            : 'other';
          return evKey === key;
        };
        p.events = p.events.filter(ev => !matchKey(ev));
      }

      // 3. Nettoyer les liens associés à cet acte
      if (key === 'birth') {
        p.fatherId = null;
        p.motherId = null;
      } else if (key === 'marriage') {
        p.spouseIds = [];
        db.people.forEach((other) => {
          if (Array.isArray(other.spouseIds)) {
            other.spouseIds = other.spouseIds.filter(id => id !== personId);
          }
        });
      }
    }

    // 4. Si aucune autre carte ne reste pour cette personne, couper TOUS les liens dans les deux sens et retirer la fiche temporaire
    const remainingDocs = _collectPersonDocuments(p);
    if (remainingDocs.length === 0) {
      p.fatherId = null;
      p.motherId = null;
      p.spouseIds = [];
      p.linkedAppearances = [];
      db.people.forEach((other) => {
        if (other.fatherId === personId) other.fatherId = null;
        if (other.motherId === personId) other.motherId = null;
        if (Array.isArray(other.spouseIds)) {
          other.spouseIds = other.spouseIds.filter(id => id !== personId);
        }
        if (Array.isArray(other.linkedAppearances)) {
          other.linkedAppearances = other.linkedAppearances.filter(a => a && a.subjectPersonId !== personId);
        }
      });

      const isRoot = db.rootPersonId && db.rootPersonId === personId;
      const isAppOnlyPerson = !p.gedRef || p.dataOrigin === 'USER_UNVERIFIED' || p.isTemporary;
      if (!isRoot && isAppOnlyPerson) {
        db.people = db.people.filter(x => x.id !== personId);
      }
    }

    // 5. Persister et rafraîchir toutes les vues
    if (typeof rebuildGenealogicalEdgesFromPeople === 'function') rebuildGenealogicalEdgesFromPeople();
    if (typeof saveEnqueteDraftsToStorage === 'function') saveEnqueteDraftsToStorage();
    if (typeof syncDataToBackend === 'function') syncDataToBackend(true);

    buildSceneGraph();
    if (state.selectedNodeId === personId) {
      const updatedNode = state.nodes.find(n => n.id === personId);
      if (!updatedNode) {
        closeToMini();
      } else {
        renderPersonSheet();
      }
    }
    if (typeof renderSourcesView === 'function') renderSourcesView();
    if (typeof renderFicheDirectoryView === 'function') renderFicheDirectoryView();
    if (typeof renderPersonFiche === 'function' && typeof activeFichePersonId !== 'undefined' && activeFichePersonId) {
      if (activeFichePersonId === personId && !db.people.some(x => x.id === personId)) {
        if (typeof closePersonFiche === 'function') closePersonFiche();
      } else {
        renderPersonFiche();
      }
    }
    if (typeof renderTreeView === 'function' && typeof currentView !== 'undefined' && currentView === 'tree') {
      renderTreeView();
    }
    if (typeof showToast === 'function') showToast('Carte et liens supprimés');
  }

  function setShowFanLinks(enabled) {
    state.showFanLinks = !!enabled;
  }

  window.Futur3DEngine = {
    mount,
    unmount,
    refresh,
    resetCamera,
    focusNode,
    selectDocInRow,
    animateIncomingDocuments,
    toggleLegend,
    setShowFanLinks,
    closeLegend,
    toggleFilter,
    closeFilter,
    setScopeFilter,
    togglePersonVillageStudy,
    openLargeSearch,
    openSearchSheet: openLargeSearch,
    closeToMini,
    closeSearchSheet: closeToMini,
    handleSearchInput,
    clearSearchInput,
    selectSearchPerson,
    addMissingPersonFromSearch,
    clearSelection,
    openPerson,
    openAct,
    editExtraction,
    deleteCard,
    openSelectedFiche: () => openPerson(state.selectedNodeId),
    openSelectedAct: (actKey) => openAct(state.selectedNodeId, actKey)
  };
})();
