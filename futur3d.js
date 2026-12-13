/* ==========================================================================
   Empreinte — FUTUR : Vue 3D Plate & Profondeur Flottante — Moteur 120 FPS
   - Rendu 120 FPS garanti via sprites offscreen HiDPI pré-calculés (zéro
     shadowBlur / clip / measureText dans la boucle d'animation).
   - Plan avant (plat) : ascendance reliée + empilement en profondeur (axe Z).
   - Plan arrière (plus petit) : documents non encore reliés.
   - Clic sur une personne : déploie l'ensemble de ses documents de gauche à
     droite à l'écran avec interpolation fluide.
   - Animation d'import lente et soyeuse : fermeture vers le bas morphée en
     arrivée continue du document jusqu'à sa place finale.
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

  // Dimensions de base d'une carte et marge d'ombre pré-rendue dans le sprite
  const CARD_W = 128;
  const CARD_H = 172;
  const SPRITE_PAD = 26;
  const SPRITE_SCALE = 2;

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
    camDist: 900,
    targetCamDist: 900,
    panX: 0,
    panY: 0,
    targetPanX: 0,
    targetPanY: 0,
    dragTiltYaw: 0,
    dragTiltPitch: 0,

    // Graphe de scène
    nodes: [],
    links: [],
    hitRects: [],
    selectedNodeId: null,
    hoveredNodeId: null,

    // Animations d'import (lentes et ultra-fluides)
    incomingAnims: new Map(), // uid -> { startTime, duration, startX, startY, startZ }
    linkAnims: new Map(),     // from->to -> { startTime, duration }

    // Pointeur & Tactile
    dragging: false,
    dragMode: 'pan',
    dragMoved: false,
    lastX: 0,
    lastY: 0,
    lastTapTime: 0,
    activePointers: new Map(),
    pinchStartDist: 0,
    pinchStartCam: 900,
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

  function _getCachedImage(src) {
    if (!src || typeof src !== 'string') return null;
    if (!src.startsWith('data:image/') && !/\.(png|jpe?g|webp|gif)(\?|$)/i.test(src)) return null;
    let entry = state.imgCache.get(src);
    if (!entry) {
      const img = new Image();
      entry = { img, loaded: false, error: false };
      img.onload = () => {
        entry.loaded = true;
        // Invalider le sprite pour redessiner la carte avec la vraie miniature
        state.spriteCache.clear();
      };
      img.onerror = () => { entry.error = true; };
      img.src = src;
      state.imgCache.set(src, entry);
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

  // Pré-rend chaque carte en bitmap HiDPI avec ombre douce pré-calculée -> 120fps constant
  function _getCardSprite(doc, node, variant, showStackCount) {
    // variant: 'normal' | 'back' | 'selected' | 'hover'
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
    const isBack = variant === 'back';
    const x = SPRITE_PAD;
    const y = SPRITE_PAD;
    const radius = 14;

    // Ombre douce Apple HIG (pré-calculée une seule fois hors boucle 120fps !)
    ctx.save();
    ctx.shadowColor = isDark
      ? (isSelected ? 'rgba(0, 145, 255, 0.38)' : 'rgba(0, 0, 0, 0.50)')
      : (isSelected ? 'rgba(0, 136, 255, 0.28)' : 'rgba(15, 23, 42, 0.12)');
    ctx.shadowBlur = isSelected ? 22 : 16;
    ctx.shadowOffsetY = isSelected ? 8 : 6;

    _drawRoundedRect(ctx, x, y, CARD_W, CARD_H, radius);
    ctx.fillStyle = isDark
      ? (isBack ? '#222225' : '#28282B')
      : (isBack ? '#F8F8FA' : '#FFFFFF');
    ctx.fill();
    ctx.restore();

    // Bordure nette
    _drawRoundedRect(ctx, x, y, CARD_W, CARD_H, radius);
    ctx.lineWidth = isSelected ? 2.1 : (isHovered ? 1.5 : 0.9);
    ctx.strokeStyle = isSelected
      ? (isDark ? '#0091FF' : '#0088FF')
      : (isHovered
        ? (isDark ? 'rgba(255,255,255,0.34)' : 'rgba(0,136,255,0.42)')
        : (isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.09)'));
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
      ctx.fillStyle = isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)';
      ctx.fillRect(x, y, CARD_W, CARD_H * 0.58);
      const lineY0 = y + pad + pillH + 10;
      const lineGap = 9;
      ctx.fillStyle = isDark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.07)';
      [0.78, 0.92, 0.68, 0.85, 0.52].forEach((wf, li) => {
        const ly = lineY0 + li * lineGap;
        if (ly < y + CARD_H * 0.55) {
          _drawRoundedRect(ctx, x + pad, ly, (CARD_W - pad * 2) * wf, 3, 1.5);
          ctx.fill();
        }
      });
    }

    // Pill Type d'acte + Pastille GPS / Quarantaine
    ctx.font = '600 9.5px -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif';
    const lbl = doc.actLabel;
    const tw = ctx.measureText(lbl).width;
    const pw = Math.min(CARD_W - pad * 2 - 14, tw + 11);
    _drawRoundedRect(ctx, x + pad, y + pad * 0.85, pw, pillH, pillH * 0.5);
    ctx.fillStyle = isDark ? 'rgba(28,28,30,0.84)' : 'rgba(255,255,255,0.92)';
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
      ctx.fillStyle = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.06)';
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
      if (ln || fn) {
        return `${String(ln).trim().toUpperCase()} ${String(fn).trim()}`.trim();
      }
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
        const thumbSrc = (files.find(f => f && f.dataUrl && String(f.type || '').startsWith('image/')) || {}).dataUrl || verEv.mediaUrl || '';
        const invEntry = ext.aiActInventory && Array.isArray(ext.aiActInventory.listeTousLesActes) ? ext.aiActInventory.listeTousLesActes[0] : null;
        docs.push({
          uid: `${person.id}::${actKey}`,
          actKey,
          actLabel: (ACT_META[actKey] || ACT_META.other).label,
          docNature: ext.documentNature || '',
          date: ext.actDate || verEv.date || '',
          place: verEv.place || ext.communeModern || '',
          source: verEv.sources || ext.cote || '',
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
          const thumbSrc = (files.find(f => f && f.dataUrl && String(f.type || '').startsWith('image/')) || {}).dataUrl || draft.mediaUrl || '';
          const invEntry = ext.aiActInventory && Array.isArray(ext.aiActInventory.listeTousLesActes) ? ext.aiActInventory.listeTousLesActes[0] : null;
          docs.push({
            uid: `${person.id}::${actKey}`,
            actKey,
            actLabel: (ACT_META[actKey] || ACT_META.other).label,
            docNature: ext.documentNature || '',
            date: ext.actDate || draft.date || '',
            place: draft.place || ext.communeModern || '',
            source: draft.sources || ext.cote || '',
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
        const thumbSrc = (files.find(f => f && f.dataUrl && String(f.type || '').startsWith('image/')) || {}).dataUrl || ev.mediaUrl || '';
        const isVer = typeof isEnqueteEventVerified === 'function' ? isEnqueteEventVerified(ev) : (ev.proof === 'DIRECT' || ev.proof === 'PROVEN');
        docs.push({
          uid: `${person.id}::${actKey}`,
          actKey,
          actLabel: (ACT_META[actKey] || ACT_META.other).label,
          docNature: ev.type || '',
          date: ev.date || '',
          place: ev.place || '',
          source: ev.sources || ev.source || '',
          fileName: (files[0] && files[0].name) || '',
          thumbSrc,
          verified: !!isVer,
          stateLabel: isVer ? 'Vérifié GPS' : 'Document joint',
          order: ACT_ORDER[actKey] ?? 3
        });
        seenKeys.add(actKey);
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
    const people = (typeof db !== 'undefined' && db && Array.isArray(db.people)) ? db.people : [];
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
        fullName: _resolveNodeDisplayName(p, docs),
        x: 0, y: 0, z: 0,
        baseX: 0, baseY: 0, baseZ: 0,
        phase: (idx * 1.37) % (Math.PI * 2),
        connected: false,
        gen: 0
      };
      rawNodes.push(node);
      nodeById.set(p.id, node);
    });

    const links = [];
    const childrenOf = new Map();
    const parentsOf = new Map();

    rawNodes.forEach((childNode) => {
      const ch = childNode.person;
      const addParentLink = (pid, isFather) => {
        if (!pid || !nodeById.has(pid) || pid === ch.id) return;
        const parentNode = nodeById.get(pid);
        const status = _evaluateLinkStatus(parentNode.person, ch, isFather);
        links.push({ fromId: ch.id, toId: pid, status, isFather });
        childNode.connected = true;
        parentNode.connected = true;
        if (!childrenOf.has(pid)) childrenOf.set(pid, []);
        childrenOf.get(pid).push(ch.id);
        if (!parentsOf.has(ch.id)) parentsOf.set(ch.id, []);
        parentsOf.get(ch.id).push({ parentId: pid, isFather });
      };
      addParentLink(ch.fatherId, true);
      addParentLink(ch.motherId, false);
    });

    const connectedNodes = rawNodes.filter(n => n.connected);
    const backPlaneNodes = rawNodes.filter(n => !n.connected);

    // A) Plan AVANT (plat, Z = 0) : entités reliées en ascendance flottante
    if (connectedNodes.length > 0) {
      const roots = connectedNodes.filter(n => !childrenOf.has(n.id));
      const startRoots = roots.length > 0 ? roots : [connectedNodes[0]];
      const visited = new Set();
      const genBuckets = new Map();

      const assignGen = (rootNode) => {
        const queue = [{ id: rootNode.id, gen: 0, branchBias: 0 }];
        while (queue.length) {
          const { id, gen, branchBias } = queue.shift();
          if (visited.has(id)) continue;
          visited.add(id);
          const nd = nodeById.get(id);
          if (!nd) continue;
          nd.gen = gen;
          nd._bias = branchBias;
          if (!genBuckets.has(gen)) genBuckets.set(gen, []);
          genBuckets.get(gen).push(nd);

          const pars = parentsOf.get(id) || [];
          pars.forEach((pr) => {
            if (!visited.has(pr.parentId)) {
              const step = pr.isFather ? -1 : 1;
              queue.push({ id: pr.parentId, gen: gen + 1, branchBias: branchBias * 2 + step });
            }
          });
        }
      };

      startRoots.forEach(r => assignGen(r));
      connectedNodes.forEach(n => { if (!visited.has(n.id)) assignGen(n); });

      const maxGen = Math.max(0, ...Array.from(genBuckets.keys()));
      const rowHeight = 228;
      const baseSpacingX = 228;

      genBuckets.forEach((arr, g) => {
        arr.sort((a, b) => (a._bias || 0) - (b._bias || 0));
        const count = arr.length;
        const spacingX = Math.max(190, baseSpacingX - g * 10);
        const totalW = (count - 1) * spacingX;
        arr.forEach((nd, i) => {
          nd.baseX = -totalW / 2 + i * spacingX;
          nd.baseY = ((maxGen / 2) - g) * rowHeight;
          nd.baseZ = 0;
          nd.x = nd.baseX;
          nd.y = nd.baseY;
          nd.z = nd.baseZ;
        });
      });
    }

    // B) Plan ARRIÈRE (second plan plus petit mais toujours VISIBLE, jamais caché derrière le premier plan)
    if (backPlaneNodes.length > 0) {
      const hasFrontPlane = connectedNodes.length > 0;
      if (hasFrontPlane) {
        let frontMinX = 0;
        let frontMaxX = 0;
        connectedNodes.forEach((cn) => {
          if (cn.baseX < frontMinX) frontMinX = cn.baseX;
          if (cn.baseX > frontMaxX) frontMaxX = cn.baseX;
        });
        const backZ = -420;
        // Ratio de perspective pour que les ailes arrière dépassent nettement sur les côtés gauche et droit du plan avant
        const perspFactor = (900 - backZ) / 900; // ~1.47

        backPlaneNodes.forEach((nd, i) => {
          const side = (i % 2 === 0) ? -1 : 1; // alterne aile gauche / aile droite
          const wingIdx = Math.floor(i / 2);
          const colInWing = Math.floor(wingIdx / 3);
          const rowInWing = wingIdx % 3; // 0, 1, 2 -> centré verticalement
          const frontEdge = side < 0 ? Math.abs(frontMinX) : Math.abs(frontMaxX);
          const minClearX = (frontEdge + 185) * perspFactor;

          nd.baseX = side * (minClearX + colInWing * 225);
          nd.baseY = (rowInWing - 1) * 240 + (side > 0 ? 32 : -32);
          nd.baseZ = backZ - colInWing * 34;
          nd.x = nd.baseX;
          nd.y = nd.baseY;
          nd.z = nd.baseZ;
        });
      } else {
        const backZ = -300;
        const cols = Math.max(2, Math.min(5, Math.ceil(Math.sqrt(backPlaneNodes.length * 1.4))));
        const rows = Math.ceil(backPlaneNodes.length / cols);
        const cellW = 225;
        const cellH = 248;

        backPlaneNodes.forEach((nd, i) => {
          const col = i % cols;
          const row = Math.floor(i / cols);
          const rowCount = Math.min(cols, backPlaneNodes.length - row * cols);
          const totalRowW = (rowCount - 1) * cellW;
          const totalH = (rows - 1) * cellH;
          nd.baseX = -totalRowW / 2 + col * cellW;
          nd.baseY = -totalH / 2 + row * cellH;
          nd.baseZ = backZ - (i % 3) * 14;
          nd.x = nd.baseX;
          nd.y = nd.baseY;
          nd.z = nd.baseZ;
        });
      }
    }

    state.nodes = rawNodes;
    state.links = links;

    if (state.selectedNodeId && !nodeById.has(state.selectedNodeId)) {
      state.selectedNodeId = null;
      renderInspectorCard();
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
    const tx = wx - state.panX;
    const ty = wy - state.panY;
    const tz = wz;

    const effYaw = state.yaw + state.dragTiltYaw;
    const effPitch = state.pitch + state.dragTiltPitch;

    const cy = Math.cos(effYaw);
    const sy = Math.sin(effYaw);
    const rx = tx * cy - tz * sy;
    const rz1 = tx * sy + tz * cy;

    const cp = Math.cos(effPitch);
    const sp = Math.sin(effPitch);
    const ry = ty * cp - rz1 * sp;
    const rz = ty * sp + rz1 * cp;

    const focal = 860;
    const depth = state.camDist - rz;
    if (depth < 80) return null;
    const scale = focal / depth;
    return {
      sx: state.width * 0.5 + rx * scale,
      sy: state.height * 0.5 + ry * scale,
      scale,
      depth
    };
  }

  function _drawLinks3D(ctx, nodePosMap, isDark) {
    const hasSelection = !!state.selectedNodeId;
    state.links.forEach((lk, idx) => {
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

      const p1 = projectPoint(from.x, from.y - 78, from.z);
      const p2 = projectPoint(to.x, to.y + 78, to.z);
      const midX = (from.x + to.x) * 0.5;
      const midY = (from.y + to.y) * 0.5;
      const midZ = (from.z + to.z) * 0.5 + 22;
      const pm = projectPoint(midX, midY, midZ);
      if (!p1 || !p2 || !pm) return;

      const colorMap = {
        verified: isDark ? '#30D158' : '#34C759',
        draft:    isDark ? '#FF9230' : '#FF8D28',
        broken:   isDark ? '#FF4245' : '#FF383C',
        gedcom:   isDark ? 'rgba(0, 145, 255, 0.55)' : 'rgba(0, 136, 255, 0.45)'
      };
      const strokeColor = colorMap[lk.status] || colorMap.gedcom;
      const isHighlighted = state.selectedNodeId === lk.fromId || state.selectedNodeId === lk.toId;

      ctx.save();
      ctx.beginPath();
      if (drawFrac >= 0.999) {
        ctx.moveTo(p1.sx, p1.sy);
        ctx.quadraticCurveTo(pm.sx, pm.sy, p2.sx, p2.sy);
      } else {
        const steps = 22;
        ctx.moveTo(p1.sx, p1.sy);
        for (let s = 1; s <= steps; s++) {
          const t = (s / steps) * drawFrac;
          const inv = 1 - t;
          const bx = inv * inv * p1.sx + 2 * inv * t * pm.sx + t * t * p2.sx;
          const by = inv * inv * p1.sy + 2 * inv * t * pm.sy + t * t * p2.sy;
          ctx.lineTo(bx, by);
        }
      }
      ctx.lineWidth = Math.max(1.1, (isHighlighted ? 2.4 : 1.65) * Math.min(p1.scale, p2.scale));
      ctx.strokeStyle = strokeColor;
      ctx.globalAlpha = hasSelection ? (isHighlighted ? 0.55 : 0.16) : 0.72;
      if (lk.status === 'gedcom') ctx.setLineDash([5, 5]);
      ctx.stroke();

      ctx.setLineDash([]);
      const rDot = Math.max(2.1, 3.4 * Math.min(p1.scale, p2.scale));
      ctx.fillStyle = strokeColor;
      ctx.beginPath(); ctx.arc(p1.sx, p1.sy, rDot, 0, Math.PI * 2); ctx.fill();
      if (drawFrac >= 0.98) {
        ctx.beginPath(); ctx.arc(p2.sx, p2.sy, rDot, 0, Math.PI * 2); ctx.fill();
      }

      if (!state.reducedMotion && drawFrac >= 1 && !hasSelection && lk.status === 'verified') {
        const t = ((state.elapsed * 0.30 + idx * 0.23) % 1);
        const inv = 1 - t;
        const bx = inv * inv * p1.sx + 2 * inv * t * pm.sx + t * t * p2.sx;
        const by = inv * inv * p1.sy + 2 * inv * t * pm.sy + t * t * p2.sy;
        ctx.beginPath();
        ctx.arc(bx, by, Math.max(2.2, 3.8 * pm.scale), 0, Math.PI * 2);
        ctx.fillStyle = strokeColor;
        ctx.globalAlpha = 0.85;
        ctx.fill();
      }
      ctx.restore();
    });
  }

  function renderFrame(ts) {
    if (!state.active) return;
    state.rafId = requestAnimationFrame(renderFrame);

    // Delta temps indépendant de la fréquence (fluide natif 60 / 90 / 120 / 144 Hz)
    const dt = state.lastTime ? Math.min(0.05, Math.max(0.001, (ts - state.lastTime) / 1000)) : (1 / 120);
    state.lastTime = ts;
    state.elapsed += dt;

    const camEase = 1 - Math.exp(-9.5 * dt);
    state.yaw += (state.targetYaw - state.yaw) * camEase;
    state.pitch += (state.targetPitch - state.pitch) * camEase;
    state.camDist += (state.targetCamDist - state.camDist) * camEase;
    state.panX += (state.targetPanX - state.panX) * camEase;
    state.panY += (state.targetPanY - state.panY) * camEase;

    const tiltDecay = 1 - Math.exp(-7.5 * dt);
    state.dragTiltYaw += (0 - state.dragTiltYaw) * tiltDecay;
    state.dragTiltPitch += (0 - state.dragTiltPitch) * tiltDecay;

    const ctx = state.ctx;
    if (!ctx || !state.width || !state.height) return;

    const isDark = state.isDark;
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    ctx.fillStyle = state.bgColor;
    ctx.fillRect(0, 0, state.width, state.height);

    const nodePosMap = new Map();
    const bobAmp = state.reducedMotion ? 0 : 4.2;
    const fanEase = 1 - Math.exp(-9.0 * dt);
    const hasSelection = !!state.selectedNodeId;

    state.nodes.forEach((nd) => {
      const targetFan = (state.selectedNodeId === nd.id) ? 1 : 0;
      nd.fanT += (targetFan - nd.fanT) * fanEase;
      if (Math.abs(targetFan - nd.fanT) < 0.001) nd.fanT = targetFan;

      // Flottement doux réduit à 0 quand la rangée est déployée devant l'utilisateur
      const amp = bobAmp * (1 - nd.fanT * 0.65);
      const floatY = Math.sin(state.elapsed * 0.85 + nd.phase) * amp;
      const floatX = Math.cos(state.elapsed * 0.48 + nd.phase * 1.3) * (amp * 0.28);
      nd.x = nd.baseX + floatX;
      nd.y = nd.baseY + floatY;
      nd.z = nd.baseZ;
      nodePosMap.set(nd.id, nd);
    });

    const drawList = [];
    const spreadSpacing = 152;

    state.nodes.forEach((nd) => {
      const isNodeSelected = state.selectedNodeId === nd.id;
      const isNodeHovered = state.hoveredNodeId === nd.id;
      const isBackPlane = !nd.connected;
      const nDocs = nd.docs.length;
      const fan = _easeInOutCubic(nd.fanT);

      nd.docs.forEach((doc, docIdx) => {
        // Position empilée en profondeur Z (état repos)
        const stackedX = nd.x + docIdx * 4;
        const stackedY = nd.y - docIdx * 8;
        const stackedZ = nd.z - docIdx * 42;

        // Position déployée de GAUCHE À DROITE (au clic sur la fiche d'une personne)
        const spreadX = nd.x + (docIdx - (nDocs - 1) * 0.5) * spreadSpacing;
        const spreadY = nd.y;
        const spreadZ = nd.z + 96;

        let wx = stackedX + (spreadX - stackedX) * fan;
        let wy = stackedY + (spreadY - stackedY) * fan;
        let wz = stackedZ + (spreadZ - stackedZ) * fan;
        let extraScale = 1;
        let alphaBoost = 1;

        // Animation lente et fluide d'arrivée d'un nouveau document (depuis la fermeture vers le bas)
        const anim = state.incomingAnims.get(doc.uid);
        if (anim) {
          const rawT = (state.elapsed - anim.startTime) / anim.duration;
          if (rawT < 0) {
            return;
          } else if (rawT >= 1) {
            state.incomingAnims.delete(doc.uid);
          } else {
            const p = _easeOutQuint(rawT);
            // Légère courbe en arc vers l'avant pour une arrivée organique ultra-smooth
            const arcLift = Math.sin(p * Math.PI) * 55;
            wx = anim.startX + (wx - anim.startX) * p;
            wy = anim.startY + (wy - anim.startY) * p;
            wz = anim.startZ + (wz - anim.startZ) * p + arcLift;
            extraScale = 1.42 - 0.42 * p;
            alphaBoost = Math.min(1, rawT * 3.5);
          }
        }

        const proj = projectPoint(wx, wy, wz);
        if (!proj) return;

        const isActiveCard = isNodeSelected && docIdx === (nd.activeDocIdx || 0);
        const variant = isActiveCard
          ? 'selected'
          : (isNodeHovered && !hasSelection && docIdx === 0
            ? 'hover'
            : ((docIdx > 0 && fan < 0.25) ? 'back' : 'normal'));
        const showStackCount = (docIdx === 0 && fan < 0.25) ? nDocs : 0;

        let cardAlpha = alphaBoost;
        if (hasSelection && !isNodeSelected) {
          cardAlpha *= 0.26;
        } else if (isBackPlane && !isNodeSelected && !isNodeHovered) {
          cardAlpha *= 0.78;
        } else if (docIdx > 0 && fan < 0.99) {
          const stackFade = Math.max(0.70, 1 - docIdx * 0.08);
          cardAlpha *= (stackFade + (1 - stackFade) * fan);
        }

        drawList.push({
          proj,
          doc,
          docIdx,
          node: nd,
          variant,
          showStackCount,
          isBackPlane,
          isNodeSelected,
          extraScale,
          alpha: cardAlpha
        });
      });
    });

    // Tri Painter's algorithm : arrière-plan -> liens -> premier plan -> rangée sélectionnée au-dessus
    drawList.sort((a, b) => {
      if (a.isNodeSelected !== b.isNodeSelected) return a.isNodeSelected ? 1 : -1;
      return b.proj.depth - a.proj.depth;
    });

    const backItems = drawList.filter(it => it.isBackPlane && !it.isNodeSelected);
    const frontItems = drawList.filter(it => !it.isBackPlane || it.isNodeSelected);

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

      ctx.globalAlpha = item.alpha;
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
    ctx.save();
    backItems.forEach(drawSpriteItem);
    ctx.restore();

    _drawLinks3D(ctx, nodePosMap, isDark);

    ctx.save();
    frontItems.forEach(drawSpriteItem);
    ctx.restore();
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

  function focusNode(nodeId, preferredDocIdx = null) {
    const nd = state.nodes.find(n => n.id === nodeId);
    if (!nd) return;
    state.selectedNodeId = nd.id;
    if (typeof preferredDocIdx === 'number' && preferredDocIdx >= 0 && preferredDocIdx < nd.docs.length) {
      nd.activeDocIdx = preferredDocIdx;
    }

    // Cadrer parfaitement la rangée horizontale gauche -> droite selon la largeur d'écran
    const nDocs = nd.docs.length;
    const neededWorldW = Math.max(210, nDocs * 158 + 56);
    const availPxW = Math.max(280, state.width - 36);
    const focal = 860;
    const fitDist = (neededWorldW * focal) / availPxW;
    const baseDist = nd.connected ? 680 : 580;

    state.targetYaw = 0;
    state.targetPitch = 0;
    state.targetPanX = nd.baseX;
    // Remonter très légèrement le centre pour laisser de la place à la barre d'actions en bas
    state.targetPanY = nd.baseY + 28;
    state.targetCamDist = Math.max(480, Math.min(1800, Math.max(baseDist, fitDist) + (nd.baseZ + 96)));
    renderInspectorCard();
  }

  function selectDocInRow(docIndex) {
    const nd = state.nodes.find(n => n.id === state.selectedNodeId);
    if (!nd || docIndex < 0 || docIndex >= nd.docs.length) return;
    nd.activeDocIdx = docIndex;
    renderInspectorCard();
  }

  function renderInspectorCard() {
    const el = document.getElementById('futur-3d-inspector');
    if (!el) return;
    const nd = state.nodes.find(n => n.id === state.selectedNodeId);
    if (!nd) {
      el.classList.add('hidden');
      el.innerHTML = '';
      return;
    }

    const esc = (s) => (typeof escapeHtml === 'function' ? escapeHtml(String(s || '')) : String(s || ''));
    const activeDoc = nd.docs[nd.activeDocIdx || 0] || nd.docs[0];
    const safeId = esc(nd.id);
    const safeAct = esc(activeDoc ? activeDoc.actKey : 'birth');

    el.innerHTML = `
      <div class="futur-3d-inspector-head">
        <div class="min-w-0">
          <div class="futur-3d-inspector-name truncate">${esc(nd.fullName)}</div>
          <div class="futur-3d-inspector-sub">${esc(activeDoc.actLabel)}${activeDoc.date ? ` · ${esc(activeDoc.date)}` : ''} · ${nd.docs.length} document${nd.docs.length > 1 ? 's' : ''}</div>
        </div>
        <button type="button" onclick="event.stopPropagation(); Futur3DEngine.clearSelection()" class="futur-3d-icon-btn" aria-label="Fermer">
          <i data-lucide="x" class="w-4 h-4 stroke-[2.1]"></i>
        </button>
      </div>
      <div class="futur-3d-inspector-actions">
        <button type="button" onclick="event.stopPropagation(); Futur3DEngine.openAct('${safeId}', '${safeAct}')" class="futur-3d-btn-secondary">
          <i data-lucide="file-text" class="w-3.5 h-3.5 stroke-[2]"></i>
          <span>Ouvrir l'acte</span>
        </button>
        <button type="button" onclick="event.stopPropagation(); Futur3DEngine.openPerson('${safeId}')" class="futur-3d-btn-primary">
          <span>Voir la fiche</span>
        </button>
      </div>
    `;
    el.classList.remove('hidden');
    if (window.lucide) { try { lucide.createIcons({ root: el }); } catch (_) {} }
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
        state.pinchStartYaw = state.targetYaw;
        state.pinchStartPitch = state.targetPitch;
        state.dragging = false;
        return;
      }

      state.dragging = true;
      const isTouch = e.pointerType === 'touch' || _isTouchPrimary();
      state.dragMode = (!isTouch && (e.button === 2 || e.shiftKey)) ? 'orbit' : 'pan';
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

        if (state.pinchStartDist > 10) {
          const factor = state.pinchStartDist / Math.max(10, dist);
          state.targetCamDist = Math.max(280, Math.min(2400, state.pinchStartCam * factor));
        }
        const dMidX = midX - state.pinchMidX;
        const dMidY = midY - state.pinchMidY;
        state.targetYaw = Math.max(-1.05, Math.min(1.05, state.pinchStartYaw + dMidX * 0.0055));
        state.targetPitch = Math.max(-0.85, Math.min(0.85, state.pinchStartPitch + dMidY * 0.0055));
        state.dragMoved = true;
        return;
      }

      if (state.dragging) {
        const dx = e.clientX - state.lastX;
        const dy = e.clientY - state.lastY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) state.dragMoved = true;
        state.lastX = e.clientX;
        state.lastY = e.clientY;

        if (state.dragMode === 'orbit') {
          state.targetYaw = Math.max(-1.15, Math.min(1.15, state.targetYaw + dx * 0.006));
          state.targetPitch = Math.max(-0.9, Math.min(0.9, state.targetPitch + dy * 0.006));
        } else {
          const panScale = state.camDist / 860;
          state.targetPanX -= dx * panScale;
          state.targetPanY -= dy * panScale;
          state.dragTiltYaw = Math.max(-0.12, Math.min(0.12, state.dragTiltYaw + dx * 0.0008));
          state.dragTiltPitch = Math.max(-0.09, Math.min(0.09, state.dragTiltPitch + dy * 0.0008));
        }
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
      if (state.activePointers.size === 0) {
        state.dragging = false;
      }
      if (wasDragging && !moved && e.button !== 2) {
        const hit = _hitTest(e.clientX, e.clientY, isTouch);
        if (hit) {
          if (state.selectedNodeId === hit.nodeId) {
            const nd = state.nodes.find(n => n.id === hit.nodeId);
            if (nd && nd.activeDocIdx === hit.docIdx) {
              // Second clic sur la carte déjà sélectionnée dans la rangée -> ouvre l'acte directement !
              window.Futur3DEngine.openAct(hit.nodeId, hit.actKey);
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
            state.selectedNodeId = null;
            renderInspectorCard();
            state.lastTapTime = 0;
          } else {
            state.lastTapTime = now;
            if (state.selectedNodeId) {
              state.selectedNodeId = null;
              renderInspectorCard();
            }
          }
        }
      }
    };

    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', endPointer);
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const delta = e.deltaY * (e.deltaMode === 1 ? 26 : 1);
      state.targetCamDist = Math.max(280, Math.min(2400, state.targetCamDist * (1 + delta * 0.0012)));
    }, { passive: false });

    window.addEventListener('resize', () => {
      if (state.active) resizeCanvas();
    });
  }

  function resetCamera() {
    state.targetYaw = 0;
    state.targetPitch = 0;
    state.targetPanX = 0;
    state.targetPanY = 0;
    const hasFront = state.nodes.some(n => n.connected);
    const hasBack = state.nodes.some(n => !n.connected);
    state.targetCamDist = (hasFront && hasBack) ? 1040 : (state.nodes.length > 10 ? 1100 : 900);
  }

  // Animation d'import lente et soyeuse (120fps) synchronisée avec la fermeture vers le bas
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
      state.targetCamDist = focusTarget.connected ? 860 : 780;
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
    resizeCanvas();
    buildSceneGraph();
    resetCamera();
    renderInspectorCard();

    state.active = true;
    state.lastTime = 0;
    if (state.rafId) cancelAnimationFrame(state.rafId);
    state.rafId = requestAnimationFrame(renderFrame);
  }

  function unmount() {
    state.active = false;
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
  }

  function refresh() {
    _refreshThemeCache();
    if (!state.active) return;
    resizeCanvas();
    buildSceneGraph();
  }

  function clearSelection() {
    state.selectedNodeId = null;
    renderInspectorCard();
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

  window.Futur3DEngine = {
    mount,
    unmount,
    refresh,
    resetCamera,
    focusNode,
    selectDocInRow,
    animateIncomingDocuments,
    clearSelection,
    openPerson,
    openAct,
    openSelectedFiche: () => openPerson(state.selectedNodeId),
    openSelectedAct: (actKey) => openAct(state.selectedNodeId, actKey)
  };
})();
