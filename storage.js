/* ==========================================================================
   Lignée Pro — Cross-Platform Storage Adapter (window.StorageAPI)
   - On desktop with app.py running: automatically uses HTTP + SQLite.
   - As an offline PWA (iOS / Android / macOS / Windows): automatically
     switches to IndexedDB with zero configuration.
   - For native wrappers (Tauri v2 / Capacitor): call StorageAPI.setDriver().
   ========================================================================== */
(function (global) {
  'use strict';

  /* ------------------------------------------------------------------------
     1. HTTP + SQLite Driver (local app.py backend)
     ------------------------------------------------------------------------ */
  function createHttpDriver(baseUrl = '') {
    const prefix = baseUrl ? baseUrl.replace(/\/+$/, '') : '';

    async function getJson(path) {
      const res = await fetch(prefix + path);
      if (!res.ok) return null;
      return res.json();
    }

    async function postJson(path, payload) {
      const body = typeof payload === 'string' ? payload : JSON.stringify(payload);
      const res = await fetch(prefix + path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body
      });
      if (!res.ok) return { ok: false, status: res.status };
      let data = null;
      try { data = await res.json(); } catch (_) {}
      return { ok: true, status: res.status, data };
    }

    return {
      name: 'http-sqlite',
      listTrees: () => getJson('/api/trees'),
      selectTree: (id) => postJson('/api/trees/select', { id }),
      createTree: (name) => postJson('/api/trees/create', { name }),
      renameTree: (id, name) => postJson('/api/trees/rename', { id, name }),
      deleteTree: (id) => postJson('/api/trees/delete', { id }),
      loadTree: () => getJson('/api/tree'),
      saveTree: (treeOrJson) => postJson('/api/tree', treeOrJson),
      setRootPerson: (personId) => postJson('/api/set-root-person', { personId }),
      uploadMedia: async (dataUrl, metadata) => {
        const res = await postJson('/api/upload-media', { dataUrl, metadata });
        return {
          ok: !!(res && res.ok),
          url: res && res.data ? res.data.url : null,
          filename: res && res.data ? res.data.filename : null,
          deduplicated: !!(res && res.data && res.data.deduplicated)
        };
      },
      loadMissions: () => getJson('/api/missions'),
      saveMission: (mission) => postJson('/api/missions', mission),
      deleteMission: (id) => postJson('/api/missions/delete', { id }),
      saveNegativeSearch: (payload) => postJson('/api/negative-searches', payload),
      deleteNegativeSearch: (id) => postJson('/api/negative-searches/delete', { id }),
      loadStaging: () => getJson('/api/staging'),
      saveStagingRecord: (record) => postJson('/api/staging/record', record),
      promoteStagingRecord: (payload) => postJson('/api/staging/promote', payload),
      discardStagingRecord: (id) => postJson('/api/staging/discard', { id }),
      promoteToFamily: (payload) => postJson('/api/promote-to-family', payload),
      saveProofVerdict: (payload) => postJson('/api/proof-verdict', payload)
    };
  }

  /* ------------------------------------------------------------------------
     2. IndexedDB Driver (100 % offline PWA for iOS, Android, macOS, Windows)
     Each tree/session uses its own completely isolated IndexedDB database.
     ------------------------------------------------------------------------ */
  function createIndexedDbDriver(defaultDbName = 'lignee_pro_offline_v1') {
    const REGISTRY_KEY = 'lignee_trees_registry_v1';
    let dbPromise = null;
    let openDbName = null;

    function loadRegistry() {
      try {
        const raw = localStorage.getItem(REGISTRY_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.trees) && parsed.trees.length > 0) {
            if (!parsed.activeTreeId || !parsed.trees.some((t) => t.id === parsed.activeTreeId)) {
              parsed.activeTreeId = parsed.trees[0].id;
            }
            return parsed;
          }
        }
      } catch (_) {}
      const initial = {
        activeTreeId: 'default',
        trees: [{ id: 'default', name: 'Arbre principal', createdAt: new Date().toISOString() }]
      };
      saveRegistry(initial);
      return initial;
    }

    function saveRegistry(reg) {
      try { localStorage.setItem(REGISTRY_KEY, JSON.stringify(reg)); } catch (_) {}
    }

    function dbNameForTree(treeId) {
      return !treeId || treeId === 'default' ? defaultDbName : `lignee_pro_tree_${treeId}`;
    }

    function resetConnection() {
      if (dbPromise) {
        dbPromise.then((idb) => { try { idb.close(); } catch (_) {} }).catch(() => {});
      }
      dbPromise = null;
      openDbName = null;
    }

    function openDb() {
      const reg = loadRegistry();
      const targetName = dbNameForTree(reg.activeTreeId);
      if (dbPromise && openDbName === targetName) return dbPromise;
      resetConnection();
      openDbName = targetName;
      dbPromise = new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined') {
          reject(new Error('IndexedDB unavailable'));
          return;
        }
        const req = indexedDB.open(targetName, 1);
        req.onupgradeneeded = () => {
          const idb = req.result;
          if (!idb.objectStoreNames.contains('kv')) idb.createObjectStore('kv');
          if (!idb.objectStoreNames.contains('media')) idb.createObjectStore('media');
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      return dbPromise;
    }

    async function kvGet(key, fallback = null) {
      const idb = await openDb();
      return new Promise((resolve, reject) => {
        const tx = idb.transaction('kv', 'readonly');
        const req = tx.objectStore('kv').get(key);
        req.onsuccess = () => resolve(req.result !== undefined ? req.result : fallback);
        req.onerror = () => reject(req.error);
      });
    }

    async function kvSet(key, value) {
      const idb = await openDb();
      return new Promise((resolve, reject) => {
        const tx = idb.transaction('kv', 'readwrite');
        tx.objectStore('kv').put(value, key);
        tx.oncomplete = () => resolve({ ok: true });
        tx.onerror = () => reject(tx.error);
      });
    }

    async function mediaPut(key, dataUrl) {
      const idb = await openDb();
      return new Promise((resolve, reject) => {
        const tx = idb.transaction('media', 'readwrite');
        tx.objectStore('media').put({ dataUrl, updatedAt: Date.now() }, key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      });
    }

    function upsertById(list, item) {
      const arr = Array.isArray(list) ? list.slice() : [];
      if (!item || !item.id) {
        arr.unshift(item);
        return arr;
      }
      const idx = arr.findIndex((x) => x && x.id === item.id);
      if (idx >= 0) arr[idx] = Object.assign({}, arr[idx], item);
      else arr.unshift(item);
      return arr;
    }

    return {
      name: 'indexeddb-offline',

      async listTrees() {
        return loadRegistry();
      },

      async selectTree(id) {
        const reg = loadRegistry();
        if (!reg.trees.some((t) => t.id === id)) {
          return { ok: false, status: 404, data: { error: 'Arbre introuvable' } };
        }
        reg.activeTreeId = id;
        saveRegistry(reg);
        resetConnection();
        return { ok: true, status: 200, data: { success: true, activeTreeId: reg.activeTreeId, trees: reg.trees } };
      },

      async createTree(name) {
        const cleanName = String(name || '').trim() || 'Nouvel arbre';
        const reg = loadRegistry();
        const newId = `tree_${Date.now()}`;
        const entry = { id: newId, name: cleanName, createdAt: new Date().toISOString() };
        reg.trees.push(entry);
        reg.activeTreeId = newId;
        saveRegistry(reg);
        resetConnection();
        // Seed a completely fresh, isolated starter tree (no data shared with other trees)
        const starterTree = {
          rootPersonId: 'p-1',
          selectedPersonId: 'p-1',
          people: [{
            id: 'p-1',
            sosa: 1,
            firstName: 'Sujet',
            lastName: cleanName,
            gender: 'M',
            occupation: '',
            fatherId: null,
            motherId: null,
            spouseIds: [],
            events: [],
            witnesses: [],
            notes: '',
            verificationStatus: 'IN_CONSTRUCTION'
          }],
          sources: [],
          genealogicalEdges: [],
          eventRoles: []
        };
        await kvSet('tree', starterTree);
        return { ok: true, status: 200, data: { success: true, tree: entry, activeTreeId: reg.activeTreeId, trees: reg.trees } };
      },

      async renameTree(id, name) {
        const cleanName = String(name || '').trim();
        if (!cleanName) return { ok: false, status: 400 };
        const reg = loadRegistry();
        const target = reg.trees.find((t) => t.id === id);
        if (!target) return { ok: false, status: 404 };
        target.name = cleanName;
        saveRegistry(reg);
        return { ok: true, status: 200, data: { success: true, activeTreeId: reg.activeTreeId, trees: reg.trees } };
      },

      async deleteTree(id) {
        const reg = loadRegistry();
        if (reg.trees.length <= 1) {
          return { ok: false, status: 400, data: { error: 'Impossible de supprimer le dernier arbre.' } };
        }
        const idx = reg.trees.findIndex((t) => t.id === id);
        if (idx < 0) return { ok: false, status: 404 };
        reg.trees.splice(idx, 1);
        if (reg.activeTreeId === id) {
          reg.activeTreeId = reg.trees[0].id;
          resetConnection();
        }
        saveRegistry(reg);
        if (typeof indexedDB !== 'undefined' && id !== 'default') {
          try { indexedDB.deleteDatabase(dbNameForTree(id)); } catch (_) {}
        }
        return { ok: true, status: 200, data: { success: true, activeTreeId: reg.activeTreeId, trees: reg.trees } };
      },

      async loadTree() {
        return kvGet('tree', null);
      },

      async saveTree(treeOrJson) {
        const obj = typeof treeOrJson === 'string' ? JSON.parse(treeOrJson) : treeOrJson;
        await kvSet('tree', obj);
        return { ok: true, status: 200, data: { success: true } };
      },

      async setRootPerson(personId) {
        const tree = await kvGet('tree', null);
        if (tree && typeof tree === 'object') {
          tree.rootPersonId = personId;
          await kvSet('tree', tree);
        }
        await kvSet('rootPersonId', personId);
        return { ok: true, status: 200, data: { success: true, rootPersonId: personId } };
      },

      async uploadMedia(dataUrl, metadata) {
        const name = (metadata && metadata.originalName) || `media_${Date.now()}`;
        try { await mediaPut(name, dataUrl); } catch (_) {}
        return { ok: true, url: dataUrl, filename: name, deduplicated: false };
      },

      async loadMissions() {
        const missions = await kvGet('missions', []);
        const negativeSearches = await kvGet('negativeSearches', []);
        const proofVerdicts = await kvGet('proofVerdicts', []);
        return { missions, negativeSearches, proofVerdicts };
      },

      async saveMission(mission) {
        const missions = await kvGet('missions', []);
        await kvSet('missions', upsertById(missions, mission));
        return { ok: true, status: 200, data: { success: true } };
      },

      async deleteMission(id) {
        const missions = await kvGet('missions', []);
        await kvSet('missions', missions.filter((m) => m && m.id !== id));
        return { ok: true, status: 200, data: { success: true } };
      },

      async saveNegativeSearch(payload) {
        const list = await kvGet('negativeSearches', []);
        await kvSet('negativeSearches', upsertById(list, payload));
        return { ok: true, status: 200, data: { success: true } };
      },

      async deleteNegativeSearch(id) {
        const list = await kvGet('negativeSearches', []);
        await kvSet('negativeSearches', list.filter((x) => x && x.id !== id));
        return { ok: true, status: 200, data: { success: true } };
      },

      async loadStaging() {
        const records = await kvGet('staging', []);
        return { records };
      },

      async saveStagingRecord(record) {
        const records = await kvGet('staging', []);
        await kvSet('staging', upsertById(records, record));
        return { ok: true, status: 200, data: { success: true } };
      },

      async promoteStagingRecord(payload) {
        const records = await kvGet('staging', []);
        const stgId = payload && (payload.stagedRecordId || payload.id);
        const updated = records.map((r) => (r && r.id === stgId ? Object.assign({}, r, { status: 'PROMOTED' }) : r));
        await kvSet('staging', updated);
        return { ok: true, status: 200, data: { success: true } };
      },

      async discardStagingRecord(id) {
        const records = await kvGet('staging', []);
        await kvSet('staging', records.filter((r) => r && r.id !== id));
        return { ok: true, status: 200, data: { success: true } };
      },

      async promoteToFamily(payload) {
        const list = await kvGet('familyPromotions', []);
        list.push(Object.assign({ createdAt: Date.now() }, payload));
        await kvSet('familyPromotions', list);
        return { ok: true, status: 200, data: { success: true } };
      },

      async saveProofVerdict(payload) {
        const verdicts = await kvGet('proofVerdicts', []);
        const item = Object.assign({ id: (payload && payload.id) || `v-${Date.now()}` }, payload);
        await kvSet('proofVerdicts', upsertById(verdicts, item));
        return { ok: true, status: 200, data: { success: true } };
      }
    };
  }

  /* ------------------------------------------------------------------------
     3. Auto-Detection & Public StorageAPI Facade
     ------------------------------------------------------------------------ */
  let activeDriver = null;
  let explicitDriver = false;
  let initPromise = null;

  function updateSidebarStorageBadge(driverName) {
    if (typeof document === 'undefined') return;
    const label = document.getElementById('folder-status-label');
    const dot = document.getElementById('folder-status-dot');
    const badge = label && label.nextElementSibling;
    if (driverName === 'indexeddb-offline') {
      if (label) label.textContent = 'Appareil (Offline)';
      if (dot) dot.className = 'w-2 h-2 rounded-full bg-[#34C759] shrink-0';
      if (badge && badge.classList.contains('sb-badge')) badge.textContent = 'PWA';
    }
  }

  async function detectBestDriver() {
    if (explicitDriver && activeDriver) return activeDriver;

    // Fast probe to check if local app.py SQLite server is running
    const isLocalHost =
      typeof location !== 'undefined' &&
      (location.hostname === 'localhost' || location.hostname === '127.0.0.1' || location.hostname === '');

    if (isLocalHost && typeof fetch === 'function') {
      try {
        const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = ctrl ? setTimeout(() => ctrl.abort(), 700) : null;
        const res = await fetch('/api/status', ctrl ? { signal: ctrl.signal } : undefined);
        if (timer) clearTimeout(timer);
        if (res && res.ok) {
          activeDriver = createHttpDriver('');
          return activeDriver;
        }
      } catch (_) {}
    }

    // Fallback to IndexedDB (hosted PWA on iOS, Android, macOS, Windows, or offline)
    if (typeof indexedDB !== 'undefined') {
      activeDriver = createIndexedDbDriver();
      updateSidebarStorageBadge(activeDriver.name);
      return activeDriver;
    }

    activeDriver = createHttpDriver('');
    return activeDriver;
  }

  function ready() {
    if (activeDriver) return Promise.resolve(activeDriver);
    if (!initPromise) initPromise = detectBestDriver();
    return initPromise;
  }

  async function call(method, ...args) {
    const drv = await ready();
    return drv[method](...args);
  }

  /* ------------------------------------------------------------------------
     4. Dedicated Unlimited IndexedDB Store for Enquête Drafts & PDFs
        (Avoids the ~5 MB localStorage ceiling on both Desktop & iOS Safari)
     ------------------------------------------------------------------------ */
  let draftsDbPromise = null;
  function openDraftsDb() {
    if (draftsDbPromise) return draftsDbPromise;
    draftsDbPromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open('empreinte_drafts_store', 1);
      req.onupgradeneeded = () => {
        const idb = req.result;
        if (!idb.objectStoreNames.contains('drafts')) idb.createObjectStore('drafts');
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        draftsDbPromise = null;
        reject(req.error);
      };
    });
    return draftsDbPromise;
  }

  async function saveDrafts(treeId, draftsObj) {
    try {
      const idb = await openDraftsDb();
      const key = String(treeId || 'default');
      return await new Promise((resolve, reject) => {
        const tx = idb.transaction('drafts', 'readwrite');
        tx.objectStore('drafts').put(draftsObj || {}, key);
        tx.oncomplete = () => resolve({ ok: true });
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {
      return { ok: false };
    }
  }

  async function loadDrafts(treeId) {
    try {
      const idb = await openDraftsDb();
      const key = String(treeId || 'default');
      return await new Promise((resolve, reject) => {
        const tx = idb.transaction('drafts', 'readonly');
        const req = tx.objectStore('drafts').get(key);
        req.onsuccess = () => resolve(req.result !== undefined ? req.result : null);
        req.onerror = () => reject(req.error);
      });
    } catch (_) {
      return null;
    }
  }

  const StorageAPI = {
    createHttpDriver,
    createIndexedDbDriver,
    ready,
    saveDrafts,
    loadDrafts,
    setDriver(driver) {
      if (!driver || typeof driver !== 'object') {
        throw new Error('StorageAPI.setDriver requires a valid driver object');
      }
      explicitDriver = true;
      activeDriver = driver;
      initPromise = Promise.resolve(driver);
      updateSidebarStorageBadge(driver.name);
    },
    getDriverName() {
      return (activeDriver && activeDriver.name) || 'auto';
    },

    listTrees: () => call('listTrees'),
    selectTree: (id) => call('selectTree', id),
    createTree: (name) => call('createTree', name),
    renameTree: (id, name) => call('renameTree', id, name),
    deleteTree: (id) => call('deleteTree', id),
    loadTree: () => call('loadTree'),
    saveTree: (treeOrJson) => call('saveTree', treeOrJson),
    setRootPerson: (personId) => call('setRootPerson', personId),
    uploadMedia: (dataUrl, metadata) => call('uploadMedia', dataUrl, metadata),
    loadMissions: () => call('loadMissions'),
    saveMission: (mission) => call('saveMission', mission),
    deleteMission: (id) => call('deleteMission', id),
    saveNegativeSearch: (payload) => call('saveNegativeSearch', payload),
    deleteNegativeSearch: (id) => call('deleteNegativeSearch', id),
    loadStaging: () => call('loadStaging'),
    saveStagingRecord: (record) => call('saveStagingRecord', record),
    promoteStagingRecord: (payload) => call('promoteStagingRecord', payload),
    discardStagingRecord: (id) => call('discardStagingRecord', id),
    promoteToFamily: (payload) => call('promoteToFamily', payload),
    saveProofVerdict: (payload) => call('saveProofVerdict', payload)
  };

  global.StorageAPI = StorageAPI;
})(typeof window !== 'undefined' ? window : globalThis);
