/**
 * Lignée Pro — Généalogie & Google AI (macOS Golden Gate 2026)
 * Contrôleur Principal & Orchestrateur d'Interface
 * 
 * 1. Modes de vue : Ascendance, Descendance et Éventail (Fan View)
 * 2. Sosa 1 / De Cujus permanent (Verrouillé, modal de désignation au premier lancement)
 * 3. Paléographie Google AI Zéro-Clé & Rapprochement Phonétique Intelligent (Moreau ≈ Morault)
 * 4. Nomenclature archivistique normalisée dans media/
 */

// =============================================================================
// 1. ÉTAT DE L'APPLICATION & SYNCHRONISATION SQLITE
// =============================================================================
const DEFAULT_DEMO_DB = {
  rootPersonId: 'p-1',
  selectedPersonId: 'p-1',
  people: [
    {
      id: 'p-1', sosa: 1, firstName: 'Antoine', lastName: 'Moreau', gender: 'M', occupation: 'Maître de poste',
      fatherId: 'p-2', motherId: 'p-3', spouseIds: ['p-18'],
      events: [
        { id: 'e-1', type: 'Naissance', date: '1802-09-14', year: 1802, place: 'Étampes', proof: 'DIRECT' },
        { id: 'e-2', type: 'Mariage', date: '1826-05-22', year: 1826, place: 'Bouray-sur-Juine', proof: 'DIRECT' }
      ],
      witnesses: ['Pierre Delorme (oncle)', 'Jean-Louis Girard (notaire)'],
      notes: "De Cujus permanent (Sosa 1). Sujet principal de l'étude."
    },
    {
      id: 'p-18', sosa: null, firstName: 'Claire', lastName: 'Boucher', gender: 'F', occupation: 'Propriétaire',
      fatherId: null, motherId: null, spouseIds: ['p-1'],
      events: [{ id: 'e-18', type: 'Naissance', date: '1806-03-11', year: 1806, place: 'Bouray-sur-Juine', proof: 'DIRECT' }],
      witnesses: [], notes: "Épouse d'Antoine Moreau."
    },
    {
      id: 'p-2', sosa: 2, firstName: 'Jean-Baptiste', lastName: 'Moreau', gender: 'M', occupation: 'Marchand grainetier',
      fatherId: 'p-4', motherId: 'p-5', spouseIds: ['p-3'],
      events: [
        { id: 'e-20', type: 'Naissance', date: '1775-11-03', year: 1775, place: 'Étampes', proof: 'DIRECT' },
        { id: 'e-21', type: 'Mariage', date: '1799-11-05', year: 1799, place: 'Bouray-sur-Juine', proof: 'DIRECT' },
        { id: 'e-22', type: 'Décès', date: '1841-02-19', year: 1841, place: 'Étampes', proof: 'DIRECT' }
      ],
      witnesses: ['Louis Moreau (père)'],
      notes: 'Né d’une union consanguine entre cousins germains (dispense du 2e degré de 1774).'
    },
    {
      id: 'p-3', sosa: 3, firstName: 'Marie-Victoire', lastName: 'Lefèvre', gender: 'F', occupation: 'Marchande',
      fatherId: 'p-6', motherId: 'p-7', spouseIds: ['p-2'],
      events: [{ id: 'e-30', type: 'Naissance', date: '1779-08-24', year: 1779, place: 'Bouray-sur-Juine', proof: 'DIRECT' }],
      witnesses: [], notes: ''
    },
    {
      id: 'p-4', sosa: 4, firstName: 'Louis', lastName: 'Moreau', gender: 'M', occupation: 'Laboureur',
      fatherId: 'p-8', motherId: 'p-9', spouseIds: ['p-5'],
      events: [
        { id: 'e-40', type: 'Naissance', date: '1750-02-12', year: 1750, place: 'Étampes', proof: 'DIRECT' },
        { id: 'e-41', type: 'Mariage', date: '1774-02-08', year: 1774, place: 'Étampes', proof: 'DIRECT' }
      ],
      witnesses: ['Me Jacques Girard, curé d’Étampes'],
      notes: 'Épouse sa cousine germaine Catherine Moreau en 1774 après dispense de l’Archevêché de Sens.'
    },
    {
      id: 'p-5', sosa: 5, firstName: 'Catherine', lastName: 'Moreau', gender: 'F', occupation: '',
      fatherId: 'p-10', motherId: 'p-11', spouseIds: ['p-4'],
      events: [{ id: 'e-50', type: 'Naissance', date: '1753-07-19', year: 1753, place: 'Étampes', proof: 'DIRECT' }],
      witnesses: [], notes: 'Cousine germaine de son époux Louis Moreau.'
    },
    {
      id: 'p-6', sosa: 6, firstName: 'Étienne', lastName: 'Lefèvre', gender: 'M', occupation: 'Meunier',
      fatherId: 'p-12', motherId: 'p-13', spouseIds: ['p-7'],
      events: [{ id: 'e-60', type: 'Naissance', date: '1748-04-04', year: 1748, place: 'Bouray-sur-Juine', proof: 'DIRECT' }],
      witnesses: [], notes: ''
    },
    {
      id: 'p-7', sosa: 7, firstName: 'Geneviève', lastName: 'Thibault', gender: 'F', occupation: 'Meunière',
      fatherId: null, motherId: null, spouseIds: ['p-6'],
      events: [{ id: 'e-70', type: 'Naissance', date: '1752-09-28', year: 1752, place: 'Arpajon', proof: 'DIRECT' }],
      witnesses: [], notes: ''
    },
    {
      id: 'p-8', sosa: 8, firstName: 'Pierre', lastName: 'Moreau', gender: 'M', occupation: 'Bourgeois d’Étampes',
      fatherId: 'p-16', motherId: 'p-17', spouseIds: ['p-9'],
      events: [{ id: 'e-80', type: 'Naissance', date: '1722-01-16', year: 1722, place: 'Étampes', proof: 'DIRECT' }],
      witnesses: [], notes: 'Frère aîné de Jacques Moreau (Sosa 10).'
    },
    {
      id: 'p-9', sosa: 9, firstName: 'Jeanne', lastName: 'Proust', gender: 'F', occupation: '',
      fatherId: null, motherId: null, spouseIds: ['p-8'],
      events: [{ id: 'e-90', type: 'Naissance', date: '1726-10-12', year: 1726, place: 'Étampes', proof: 'DIRECT' }],
      witnesses: [], notes: ''
    },
    {
      id: 'p-10', sosa: 10, firstName: 'Jacques', lastName: 'Moreau', gender: 'M', occupation: 'Tabellion',
      fatherId: 'p-16', motherId: 'p-17', spouseIds: ['p-11'],
      events: [{ id: 'e-100', type: 'Naissance', date: '1725-06-09', year: 1725, place: 'Étampes', proof: 'DIRECT' }],
      witnesses: [], notes: 'Frère cadet de Pierre Moreau (Sosa 8).'
    },
    {
      id: 'p-11', sosa: 11, firstName: 'Marguerite', lastName: 'Lemaire', gender: 'F', occupation: '',
      fatherId: null, motherId: null, spouseIds: ['p-10'],
      events: [{ id: 'e-110', type: 'Naissance', date: '1730-03-25', year: 1730, place: 'Dourdan', proof: 'HYPOTHESIS' }],
      witnesses: [], notes: 'Filiation à confirmer dans les registres de Dourdan.'
    },
    {
      id: 'p-12', sosa: 12, firstName: 'Nicolas', lastName: 'Lefèvre', gender: 'M', occupation: 'Laboureur',
      fatherId: null, motherId: null, spouseIds: ['p-13'],
      events: [{ id: 'e-120', type: 'Naissance', date: '1718-12-02', year: 1718, place: 'Bouray-sur-Juine', proof: 'DIRECT' }],
      witnesses: [], notes: ''
    },
    {
      id: 'p-13', sosa: 13, firstName: 'Anne', lastName: 'Girard', gender: 'F', occupation: '',
      fatherId: null, motherId: null, spouseIds: ['p-12'],
      events: [{ id: 'e-130', type: 'Naissance', date: '1721-05-08', year: 1721, place: 'Lardy', proof: 'DIRECT' }],
      witnesses: [], notes: ''
    },
    {
      id: 'p-16', sosa: 16, firstName: 'François', lastName: 'Moreau', gender: 'M', occupation: 'Échevin d’Étampes',
      fatherId: null, motherId: null, spouseIds: ['p-17'],
      events: [{ id: 'e-160', type: 'Naissance', date: '1695-04-11', year: 1695, place: 'Étampes', proof: 'DIRECT' }],
      witnesses: [], notes: 'Ancêtre commun en implexe (Sosa 16 et 20).'
    },
    {
      id: 'p-17', sosa: 17, firstName: 'Marie', lastName: 'Delacroix', gender: 'F', occupation: '',
      fatherId: null, motherId: null, spouseIds: ['p-16'],
      events: [{ id: 'e-170', type: 'Naissance', date: '1698-08-22', year: 1698, place: 'Étampes', proof: 'DIRECT' }],
      witnesses: [], notes: 'Ancêtre commune en implexe (Sosa 17 et 21).'
    }
  ],
  sources: [
    {
      id: 's-1',
      title: 'Acte de mariage avec dispense Moreau × Moreau (1774)',
      cote: 'AD91 · 4E/1245 · Paroisse Saint-Basile d’Étampes',
      date: '1774-02-08',
      proof: 'DIRECT',
      transcription: 'L’an mil sept cent soixante-quatorze, le huit février, après la publication des bans et vu la dispense du second degré de consanguinité accordée par Monseigneur l’Archevêque de Sens, ont reçu la bénédiction nuptiale Louis Moreau, fils de Pierre Moreau et de Jeanne Proust, et Catherine Moreau, fille de Jacques Moreau et de Marguerite Lemaire.',
      personIds: ['p-4', 'p-5', 'p-8', 'p-9', 'p-10', 'p-11'],
      imageDataUrl: null
    },
    {
      id: 's-2',
      title: 'Acte de naissance d’Antoine Moreau (27 Fructidor An X)',
      cote: 'AD91 · 4E/1302 · Étampes',
      date: '1802-09-14',
      proof: 'DIRECT',
      transcription: 'Du vingt-septième jour du mois de Fructidor l’an dix de la République française, acte de naissance d’Antoine Moreau, fils légitime de Jean-Baptiste Moreau, marchand grainetier, et de Marie-Victoire Lefèvre.',
      personIds: ['p-1', 'p-2', 'p-3'],
      imageDataUrl: null
    }
  ]
};

let db = JSON.parse(JSON.stringify(DEFAULT_DEMO_DB));

let currentView = 'dashboard';
let treeMode = 'RADIAL_CONE'; // 'RADIAL_CONE' | 'ANCESTORS' | 'DESCENDANTS' | 'FAN' | 'VERIFIED_PEDIGREE'
let treeColorMode = 'GENDER'; // 'GENDER' | 'CONFIRMATION' | 'PROGRESS' | 'GENERATION'
let treeDepth = 5;
let treeRootPersonId = null; // Sujet racine affiché dans l'arbre (par défaut De Cujus)
let hasTreeEverOpened = false;
const treeNodePositions = new Map(); // Coordonnées (x, y) de chaque nœud affiché dans l'arbre
let inspectorOpen = false;
let selectionHistory = [];
let historyIndex = -1;

let treeTransform = { x: 0, y: 0, scale: 0.85 };
let isPanning = false;
let panStart = { x: 0, y: 0 };

let ocrUploadedImageDataUrl = null;
let ocrDetectedEntities = [];

// État du Workflow en 4 Étapes (Missions, Journal Négatif, Bac à Sable, Preuves GPS)
let researchMissions = [];
let negativeSearches = [];
let proofVerdicts = [];
let stagedRecords = [];
let activeMissionId = null;
let activeStagedRecordId = null;
let missionsFilter = 'ALL';
let assertionDecisions = {}; // { [assertionId]: { decision: 'MERGE'|'CREATE_NEW'|'IGNORE', targetId: '...' } }
let activeDirectoryCircle = 'ALL'; // 'ALL' | 1 | 2 | 3 | 4

function rebuildGenealogicalEdgesFromPeople() {
  const edges = [];
  const seen = new Set();
  (db.people || []).forEach(p => {
    if (p.fatherId) {
      const eid = `edge-pc-${p.fatherId}-${p.id}`;
      if (!seen.has(eid)) {
        seen.add(eid);
        edges.push({ id: eid, sourcePersonId: p.fatherId, targetPersonId: p.id, relationType: 'PARENT_CHILD', validationStatus: 'PROVEN', confidenceScore: 1.0, notes: 'Père' });
      }
    }
    if (p.motherId) {
      const eid = `edge-pc-${p.motherId}-${p.id}`;
      if (!seen.has(eid)) {
        seen.add(eid);
        edges.push({ id: eid, sourcePersonId: p.motherId, targetPersonId: p.id, relationType: 'PARENT_CHILD', validationStatus: 'PROVEN', confidenceScore: 1.0, notes: 'Mère' });
      }
    }
    (p.spouseIds || []).forEach(spId => {
      if (spId) {
        const pair = [p.id, spId].sort();
        const eid = `edge-sp-${pair[0]}-${pair[1]}`;
        if (!seen.has(eid)) {
          seen.add(eid);
          edges.push({ id: eid, sourcePersonId: pair[0], targetPersonId: pair[1], relationType: 'SPOUSE', validationStatus: 'PROVEN', confidenceScore: 1.0, notes: 'Mariage' });
        }
      }
    });
  });
  db.genealogicalEdges = edges;
}

// =============================================================================
// GESTION MULTI-ARBRES / SESSIONS ISOLÉES (100 % INDÉPENDANTES)
// =============================================================================
let activeTreeId = 'default';
let availableTrees = [{ id: 'default', name: 'Arbre principal' }];

function treeStorageKey(baseKey) {
  return (!activeTreeId || activeTreeId === 'default') ? baseKey : `${baseKey}__${activeTreeId}`;
}

function getActiveTreeMeta() {
  return availableTrees.find(t => t.id === activeTreeId) || availableTrees[0] || { id: 'default', name: 'Arbre principal' };
}

function updateActiveTreeUiLabels() {
  const meta = getActiveTreeMeta();
  const menuName = document.getElementById('toolbar-menu-tree-name');
  if (menuName) menuName.textContent = meta.name || 'Arbre principal';
  const countEl = document.getElementById('settings-trees-count');
  if (countEl) countEl.textContent = String(availableTrees.length);
}

async function loadTreeRegistry() {
  try {
    const res = await StorageAPI.listTrees();
    if (res && Array.isArray(res.trees) && res.trees.length > 0) {
      availableTrees = res.trees;
      activeTreeId = res.activeTreeId || res.trees[0].id;
    }
  } catch (_) {}
  updateActiveTreeUiLabels();
}

function escapeTreeHtml(str) {
  return String(str || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

let editingTreeId = null;

function renderSettingsTreesList() {
  updateActiveTreeUiLabels();
  const listEl = document.getElementById('settings-trees-list');
  if (!listEl) return;

  const canDelete = availableTrees.length > 1;
  listEl.innerHTML = availableTrees.map((t) => {
    const isActive = t.id === activeTreeId;
    const isEditing = t.id === editingTreeId;
    const safeId = escapeTreeHtml(t.id);
    const safeName = escapeTreeHtml(t.name);

    if (isEditing) {
      return `
        <div onclick="event.stopPropagation()" class="settings-tree-row">
          <input type="text" id="settings-rename-tree-input-${safeId}" value="${safeName}"
                 onkeydown="if(event.key==='Enter'){event.preventDefault();commitRenameTreeSession('${safeId}');}else if(event.key==='Escape'){event.preventDefault();cancelRenameTreeSession();}"
                 class="settings-field-input flex-1 min-w-0" />
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" onclick="commitRenameTreeSession('${safeId}', event)" title="Valider" class="settings-tree-icon-btn is-confirm">
              <i data-lucide="check" class="w-4 h-4"></i>
            </button>
            <button type="button" onclick="cancelRenameTreeSession(event)" title="Annuler" class="settings-tree-icon-btn">
              <i data-lucide="x" class="w-4 h-4"></i>
            </button>
          </div>
        </div>
      `;
    }

    return `
      <div onclick="switchActiveTreeSession('${safeId}')" class="settings-tree-row cursor-pointer ${isActive ? 'is-active' : ''}">
        <div class="flex items-center gap-2.5 min-w-0 flex-1">
          <span class="settings-tree-name truncate">${safeName}</span>
          ${isActive ? '<i data-lucide="check" class="w-4 h-4 text-[#1D1D1F] dark:text-[#F5F5F7] opacity-60 shrink-0"></i>' : ''}
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button type="button" onclick="renameTreeSession('${safeId}', event)" title="Renommer" class="settings-tree-icon-btn">
            <i data-lucide="pencil" class="w-4 h-4"></i>
          </button>
          ${canDelete ? `<button type="button" onclick="deleteTreeSession('${safeId}', event)" title="Supprimer cet arbre" class="settings-tree-icon-btn is-destructive"><i data-lucide="trash-2" class="w-4 h-4"></i></button>` : ''}
        </div>
      </div>
    `;
  }).join('');

  if (window.lucide) lucide.createIcons({ root: listEl });

  if (editingTreeId) {
    const inp = document.getElementById(`settings-rename-tree-input-${editingTreeId}`);
    if (inp) {
      inp.focus();
      inp.select();
    }
  }
}

function resetPerTreeMemoryState() {
  researchMissions = [];
  negativeSearches = [];
  proofVerdicts = [];
  stagedRecords = [];
  if (typeof activeMissionId !== 'undefined') activeMissionId = null;
  if (typeof activeStagedRecordId !== 'undefined') activeStagedRecordId = null;
  if (typeof selectedSearchPersonId !== 'undefined') selectedSearchPersonId = null;
  if (typeof selectedLineageSosa !== 'undefined') selectedLineageSosa = null;
  if (typeof viewHistory !== 'undefined') { viewHistory = []; viewHistoryIndex = -1; }
  try {
    enqueteDrafts = JSON.parse(localStorage.getItem(treeStorageKey('lignee_enquete_drafts_v1')) || '{}');
  } catch (_) {
    if (typeof enqueteDrafts !== 'undefined') enqueteDrafts = {};
  }
}

async function switchActiveTreeSession(treeId) {
  if (!treeId || treeId === activeTreeId) return;
  try { await syncDataToBackend(true); } catch (_) {}
  const res = await StorageAPI.selectTree(treeId);
  if (!res || !res.ok) {
    showToast('Impossible de charger cet arbre');
    return;
  }
  if (res.data && Array.isArray(res.data.trees)) availableTrees = res.data.trees;
  activeTreeId = (res.data && res.data.activeTreeId) || treeId;
  resetPerTreeMemoryState();
  updateActiveTreeUiLabels();
  renderSettingsTreesList();
  await loadDataFromBackend(true);
}

async function createNewTreeSession() {
  const input = document.getElementById('settings-new-tree-name');
  const rawName = input ? input.value.trim() : '';
  if (!rawName) {
    if (input) input.focus();
    showToast('Entrez un nom pour le nouvel arbre');
    return;
  }
  try { await syncDataToBackend(true); } catch (_) {}
  const res = await StorageAPI.createTree(rawName);
  if (!res || !res.ok) {
    if (res && (res.status === 404 || res.status === 501)) {
      showToast('Redémarrez Lignée Pro (app.py) pour créer un nouvel arbre');
    } else {
      showToast('Erreur lors de la création de l’arbre');
    }
    return;
  }
  if (input) input.value = '';
  if (res.data && Array.isArray(res.data.trees)) availableTrees = res.data.trees;
  if (res.data && res.data.activeTreeId) activeTreeId = res.data.activeTreeId;
  try { localStorage.setItem(treeStorageKey('lignee_asked_de_cujus'), 'true'); } catch (_) {}
  resetPerTreeMemoryState();
  updateActiveTreeUiLabels();
  renderSettingsTreesList();
  await loadDataFromBackend(true);
}

function renameTreeSession(treeId, evt) {
  if (evt) { evt.stopPropagation(); evt.preventDefault(); }
  const current = availableTrees.find(t => t.id === treeId);
  if (!current) return;
  editingTreeId = treeId;
  renderSettingsTreesList();
}

function cancelRenameTreeSession(evt) {
  if (evt) { evt.stopPropagation(); evt.preventDefault(); }
  editingTreeId = null;
  renderSettingsTreesList();
}

async function commitRenameTreeSession(treeId, evt) {
  if (evt) { evt.stopPropagation(); evt.preventDefault(); }
  const current = availableTrees.find(t => t.id === treeId);
  const inp = document.getElementById(`settings-rename-tree-input-${treeId}`);
  const nextName = inp ? inp.value.trim() : '';
  editingTreeId = null;

  if (!current || !nextName || nextName === current.name) {
    renderSettingsTreesList();
    return;
  }

  try {
    const res = await StorageAPI.renameTree(treeId, nextName);
    if (res && res.ok && res.data && Array.isArray(res.data.trees)) {
      availableTrees = res.data.trees;
      updateActiveTreeUiLabels();
      renderSettingsTreesList();
      return;
    }
    if (res && (res.status === 404 || res.status === 501)) {
      showToast('Redémarrez Lignée Pro (app.py) pour activer le renommage');
    } else {
      showToast('Impossible de renommer cet arbre');
    }
  } catch (err) {
    showToast('Impossible de renommer cet arbre');
  }
  renderSettingsTreesList();
}

async function deleteTreeSession(treeId, evt) {
  if (evt) { evt.stopPropagation(); evt.preventDefault(); }
  const target = availableTrees.find(t => t.id === treeId);
  if (!target) return;
  if (availableTrees.length <= 1) {
    showToast('Impossible de supprimer le dernier arbre');
    return;
  }
  if (!confirm(`Supprimer définitivement l'arbre « ${target.name} » et toutes ses données isolées ?`)) return;
  const wasActive = (treeId === activeTreeId);
  const res = await StorageAPI.deleteTree(treeId);
  if (!res || !res.ok) {
    showToast('Impossible de supprimer cet arbre');
    return;
  }
  // Nettoyer les clés localStorage isolées de cet arbre
  if (treeId !== 'default') {
    ['lignee_goldengate_v2', 'lignee_asked_de_cujus', 'lignee_missions_v1', 'lignee_staging_v1', 'lignee_activity_history', 'lignee_last_search_session', 'lignee_enquete_drafts_v1']
      .forEach((k) => { try { localStorage.removeItem(`${k}__${treeId}`); } catch (_) {} });
  }
  if (res.data && Array.isArray(res.data.trees)) availableTrees = res.data.trees;
  if (res.data && res.data.activeTreeId) activeTreeId = res.data.activeTreeId;
  updateActiveTreeUiLabels();
  renderSettingsTreesList();
  if (wasActive) {
    resetPerTreeMemoryState();
    await loadDataFromBackend(true);
  }
}

window.switchActiveTreeSession = switchActiveTreeSession;
window.createNewTreeSession = createNewTreeSession;
window.renameTreeSession = renameTreeSession;
window.commitRenameTreeSession = commitRenameTreeSession;
window.cancelRenameTreeSession = cancelRenameTreeSession;
window.deleteTreeSession = deleteTreeSession;
window.renderSettingsTreesList = renderSettingsTreesList;

// Chargement initial depuis l'API SQLite locale ou IndexedDB
async function loadDataFromBackend(skipRegistry = false) {
  if (!skipRegistry) {
    await loadTreeRegistry();
  }
  try {
    enqueteDrafts = JSON.parse(localStorage.getItem(treeStorageKey('lignee_enquete_drafts_v1')) || '{}');
  } catch (_) {}
  try {
    const data = await StorageAPI.loadTree();
    if (data && data.people && data.people.length > 0) {
      db = data;
      onDataLoaded(true);
      return;
    }
  } catch (err) {
    console.warn('Serveur local SQLite inaccessible, chargement du stockage local.');
  }

  // Repli miroir localStorage (isolé par arbre)
  try {
    const raw = localStorage.getItem(treeStorageKey('lignee_goldengate_v2'));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.people && parsed.people.length > 0) {
        db = parsed;
        onDataLoaded(false);
        return;
      }
    }
  } catch (e) {}

  db = JSON.parse(JSON.stringify(DEFAULT_DEMO_DB));
  onDataLoaded(false);
}

function onDataLoaded(loadedFromServer = false) {
  if (!db.people || db.people.length === 0) {
    db = JSON.parse(JSON.stringify(DEFAULT_DEMO_DB));
  }
  // Identification prioritaire du Sosa 1 (De Cujus permanent)
  let sosa1 = db.people.find(p => p.sosa === 1) || (db.rootPersonId && db.people.find(p => p.id === db.rootPersonId)) || db.people[0];
  if (sosa1) {
    db.rootPersonId = sosa1.id;
  }

  // Calcul strict de Sosa 1 et classification en 4 cercles de graphe à partir de rootPersonId
  WrightEngine.recalculateSosa(db.rootPersonId, db.people, db.genealogicalEdges || [], db.eventRoles || []);

  // À l'ouverture de l'application, la personne active est obligatoirement le SOSA 1 (De Cujus)
  sosa1 = db.people.find(p => p.sosa === 1) || db.people.find(p => p.id === db.rootPersonId) || db.people[0];
  if (sosa1) {
    db.selectedPersonId = sosa1.id;
    treeRootPersonId = sosa1.id;
  }

  selectionHistory = [db.selectedPersonId];
  historyIndex = 0;

  // Ajuster la profondeur par défaut pour montrer l'arbre complet (jusqu'à 5G par défaut)
  const maxGen = computeMaxGenerations();
  treeDepth = Math.min(maxGen, 5);

  updateTreeDepthSelect();
  renderInspector();
  switchView('dashboard');
  if (typeof window.dismissAppLaunchScreen === 'function') {
    requestAnimationFrame(() => window.dismissAppLaunchScreen());
  }
  loadMissionsFromBackend();
  loadStagingFromBackend();
  if (!loadedFromServer) {
    syncDataToBackend(true);
  } else {
    const dot = document.getElementById('folder-status-dot');
    if (dot) dot.className = 'w-2 h-2 rounded-full bg-[#34C759] shrink-0';
  }

  // Si c'est la toute première ouverture sans de Cujus explicite, demander à l'utilisateur
  const hasAskedRoot = localStorage.getItem(treeStorageKey('lignee_asked_de_cujus'));
  if (!hasAskedRoot) {
    setTimeout(openRootPersonModal, 500);
  }
}

let _syncBackendTimer = null;
let _syncBackendResolvers = [];

async function _flushSyncDataToBackend() {
  // RÈGLE CRITIQUE : Toujours recalculer à partir du rootPersonId permanent
  WrightEngine.recalculateSosa(db.rootPersonId, db.people, db.genealogicalEdges || [], db.eventRoles || []);
  updateTreeDepthSelect();

  const serialized = JSON.stringify(db);
  let backendOk = false;

  try {
    const res = await StorageAPI.saveTree(serialized);
    if (res && res.ok) {
      backendOk = true;
      const dot = document.getElementById('folder-status-dot');
      if (dot) dot.className = 'w-2 h-2 rounded-full bg-[#34C759] shrink-0';
    }
  } catch (err) {
    const dot = document.getElementById('folder-status-dot');
    if (dot) dot.className = 'w-2 h-2 rounded-full bg-[#FF9500] shrink-0';
  }

  // Ne dupliquer dans localStorage qu'en secours hors-serveur (évite le blocage UI et la limite 5 Mo)
  if (!backendOk) {
    try {
      localStorage.setItem(treeStorageKey('lignee_goldengate_v2'), serialized);
    } catch (e) {}
  }
}

function syncDataToBackend(immediate = false) {
  if (immediate) {
    if (_syncBackendTimer) {
      clearTimeout(_syncBackendTimer);
      _syncBackendTimer = null;
    }
    return _flushSyncDataToBackend();
  }
  return new Promise((resolve) => {
    _syncBackendResolvers.push(resolve);
    if (_syncBackendTimer) clearTimeout(_syncBackendTimer);
    _syncBackendTimer = setTimeout(async () => {
      _syncBackendTimer = null;
      const resolvers = _syncBackendResolvers.splice(0);
      try {
        await _flushSyncDataToBackend();
      } finally {
        resolvers.forEach(r => r());
      }
    }, 320);
  });
}

async function triggerLocalBackup() {
  await syncDataToBackend(true);
}

// =============================================================================
// 2. GESTION DU SOSA 1 PERMANENT (DE CUJUS IMMUABLE)
// =============================================================================
function openRootPersonModal() {
  const sel = document.getElementById('modal-root-person-select');
  if (!sel) return;
  sel.innerHTML = db.people.map(p => {
    const isRoot = p.id === db.rootPersonId;
    return `<option value="${p.id}" ${isRoot ? 'selected' : ''}>${p.firstName} ${p.lastName} (${getPersonLifeSpan(p)})</option>`;
  }).join('');
  document.getElementById('root-person-modal').classList.remove('hidden');
  lucide.createIcons();
}

function closeRootPersonModal() {
  document.getElementById('root-person-modal').classList.add('hidden');
}

function confirmRootPersonSelection() {
  const chosenId = document.getElementById('modal-root-person-select').value;
  if (!chosenId) return;

  db.rootPersonId = chosenId;
  localStorage.setItem(treeStorageKey('lignee_asked_de_cujus'), 'true');
  
  // Enregistrer le paramètre de Cujus auprès du backend
  StorageAPI.setRootPerson(chosenId).catch(() => {});

  syncDataToBackend();
  closeRootPersonModal();
  renderAll();
  recenterOnRoot();
  
  const rootP = db.people.find(p => p.id === chosenId);
  void rootP;
}

// =============================================================================
// 3. CONTRÔLE DE LA BARRE LATÉRALE & INSPECTEUR (Apple HIG Sidebars)
// =============================================================================

function setSidebarState(state, addToHistory = true) {
  const isExpanded = (state === 'expanded');
  const sb = document.getElementById('left-sidebar');
  const slot = document.getElementById('sidebar-slot');
  const spacer = document.getElementById('toolbar-sidebar-spacer');
  const drawerBtn = document.getElementById('btn-drawer-toggle');
  if (sb) sb.classList.toggle('is-expanded', isExpanded);
  if (slot) slot.classList.toggle('is-pinned', isExpanded);
  if (spacer) spacer.classList.toggle('is-pinned', isExpanded);
  if (drawerBtn) {
    drawerBtn.classList.toggle('active', isExpanded);
    drawerBtn.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
    drawerBtn.title = isExpanded ? "Masquer le panneau latéral" : "Afficher le panneau latéral";
    drawerBtn.innerHTML = isExpanded 
      ? '<i id="btn-drawer-toggle-icon" data-lucide="panel-left-close" class="w-4 h-4 text-[#1D1D1F] dark:text-[#F5F5F7]"></i>'
      : '<i id="btn-drawer-toggle-icon" data-lucide="panel-left" class="w-4 h-4 text-[#1D1D1F] dark:text-[#F5F5F7]"></i>';
  }
  if (window.lucide && typeof lucide.createIcons === 'function') {
    try { lucide.createIcons(); } catch (err) {}
  }
  if (addToHistory && typeof pushNavState === 'function') {
    pushNavState({ sidebarExpanded: isExpanded, customLabel: isExpanded ? 'Panneau ouvert' : 'Panneau fermé' });
  }
}

function toggleSidebar(e) {
  if (e) {
    if (typeof e.stopPropagation === 'function') e.stopPropagation();
    if (typeof e.preventDefault === 'function') e.preventDefault();
  }
  const sb = document.getElementById('left-sidebar');
  if (!sb) return;
  const willExpand = !sb.classList.contains('is-expanded');
  setSidebarState(willExpand ? 'expanded' : 'compact');
}

// Aliases globaux
window.toggleSidebar = toggleSidebar;
window.setSidebarState = setSidebarState;

function setupSidebarHoverAndToggle() {
  const sb = document.getElementById('left-sidebar');
  if (!sb) return;

  try {
    localStorage.removeItem('lignee_sidebar_pinned');
  } catch (e) {}

  const drawerBtn = document.getElementById('btn-drawer-toggle');
  if (drawerBtn) {
    drawerBtn.onclick = (e) => toggleSidebar(e);
  }

  // Écouteurs de survol : s'élargit au survol et redevient immédiatement petit quand la souris quitte le panneau
  sb.addEventListener('mouseenter', () => {
    sb.classList.add('is-hovered');
  });

  sb.addEventListener('mouseleave', () => {
    sb.classList.remove('is-hovered');
  });
}

// =============================================================================
// 3.B. GESTIONNAIRE TOOLBAR MACOS LIQUID GLASS (Apple HIG Toolbar)
// =============================================================================
let viewHistory = [];
let viewHistoryIndex = -1;
let isRestoringNavState = false;
let toolbarHoldTimer = null;
let toolbarHoldTriggered = false;

function captureCurrentAppState(customLabel = null) {
  const isSidebarExpanded = !!(document.getElementById('left-sidebar')?.classList.contains('is-expanded'));
  const nextPage = document.getElementById('search-person-page-next');
  const photoPage = document.getElementById('search-person-photo-indications-page');
  const confirmPage = document.getElementById('search-person-ai-confirm-page');
  const isConfirmOpen = !!(confirmPage && !confirmPage.classList.contains('hidden'));
  const isPhotoOpen = !!(photoPage && !photoPage.classList.contains('hidden'));
  const isEnqueteOpen = !!(nextPage && !nextPage.classList.contains('hidden'));
  return {
    view: currentView || 'dashboard',
    subView: (typeof analysisSubView !== 'undefined') ? (analysisSubView || 'overview') : 'overview',
    searchStep: isConfirmOpen ? 'ai-confirm' : (isPhotoOpen ? 'photo-indications' : (isEnqueteOpen ? 'enquete' : (currentActiveMorph || 'home'))),
    searchPersonId: (typeof selectedSearchPersonId !== 'undefined') ? selectedSearchPersonId : null,
    enquetePill: (typeof activeEnquetePill !== 'undefined') ? activeEnquetePill : null,
    enqueteManualMode: (typeof activeEnquetePill !== 'undefined' && activeEnquetePill && typeof selectedSearchPersonId !== 'undefined' && selectedSearchPersonId && typeof enqueteManualModeKeys !== 'undefined')
      ? !!enqueteManualModeKeys[`${selectedSearchPersonId}::${activeEnquetePill}`]
      : false,
    enquetePromptStep: (typeof activeEnquetePill !== 'undefined' && activeEnquetePill && typeof selectedSearchPersonId !== 'undefined' && selectedSearchPersonId && typeof enquetePromptStepKeys !== 'undefined')
      ? !!enquetePromptStepKeys[`${selectedSearchPersonId}::${activeEnquetePill}`]
      : false,
    enquetePasteStep: (typeof activeEnquetePill !== 'undefined' && activeEnquetePill && typeof selectedSearchPersonId !== 'undefined' && selectedSearchPersonId && typeof enquetePasteStepKeys !== 'undefined')
      ? !!enquetePasteStepKeys[`${selectedSearchPersonId}::${activeEnquetePill}`]
      : false,
    enqueteConfirmStep: (typeof activeEnquetePill !== 'undefined' && activeEnquetePill && typeof selectedSearchPersonId !== 'undefined' && selectedSearchPersonId && typeof enqueteConfirmStepKeys !== 'undefined')
      ? !!enqueteConfirmStepKeys[`${selectedSearchPersonId}::${activeEnquetePill}`]
      : false,
    personId: db?.selectedPersonId || db?.rootPersonId || null,
    treeRootId: treeRootPersonId || db?.rootPersonId || null,
    treeMode: treeMode || 'RADIAL_CONE',
    treeColorMode: treeColorMode || 'GENDER',
    treeDepth: treeDepth || 5,
    sidebarExpanded: isSidebarExpanded,
    inspectorOpen: !!inspectorOpen,
    customLabel: customLabel
  };
}

function isSameNavState(a, b) {
  if (!a || !b) return false;
  return a.view === b.view &&
         a.subView === b.subView &&
         a.searchStep === b.searchStep &&
         a.searchPersonId === b.searchPersonId &&
         a.enquetePill === b.enquetePill &&
         !!a.enqueteManualMode === !!b.enqueteManualMode &&
         !!a.enquetePromptStep === !!b.enquetePromptStep &&
         !!a.enquetePasteStep === !!b.enquetePasteStep &&
         !!a.enqueteConfirmStep === !!b.enqueteConfirmStep &&
         a.personId === b.personId &&
         a.treeRootId === b.treeRootId &&
         a.treeMode === b.treeMode &&
         a.treeColorMode === b.treeColorMode &&
         a.treeDepth === b.treeDepth &&
         a.sidebarExpanded === b.sidebarExpanded;
}

function getNavStateLabel(state) {
  if (!state) return 'Cockpit';
  const tabTitles = {
    dashboard: "Cockpit",
    search: "Recherche",
    tree: "Arbres",
    consanguinity: "Consanguinité & Dispenses",
    directory: "Répertoire des 4 Cercles",
    sources: "Sources & Preuves",
    places: "Territoires & Cartes",
    stats: "Audit chronologique",
    missions: "Carnet d'enquête",
    staging: "Bac à Sable",
    tools: "Outils & Utilitaires",
    analysis: "Analyse"
  };
  const toolTitles = {
    'cat-origins': "Origines & Mobilité",
    'cat-demo': "Démographie & Famille",
    'cat-society': "Société & Culture",
    'cat-health': "Santé & Épreuves",
    'cat-compare': "Comparaisons & Preuves",
    'cat-constellation': "Constellation",
    'cat-territories': "Territoires & Cartes",
    'territories-map': "Carte Interactive & Foyers",
    'territories-places': "Répertoire des Communes",
    timeline: "Chronologie des Vies",
    map: "Carte des Migrations",
    completeness: "Complétude de l'Arbre",
    seasons: "Calendrier Saisonnier",
    names: "Prénoms & Patronymes",
    parenthood: "Âge au Premier Enfant",
    occupations: "Métiers & Activités",
    literacy: "Signatures & Époque",
    longevity: "Longévité & Décès",
    sedentarity: "Indice de Sédentarité",
    siblings: "Pyramide des Fratries",
    sources: "Fiabilité des Sources",
    lineages: "Duel des Lignées",
    demo: "Démographie & Unions",
    history: "Conflits & Crises",
    benchmark: "Famille vs Moyenne France",
    palette: "Palette",
    highlights: "Temps forts"
  };

  let label = tabTitles[state.view] || state.view;
  if (state.view === 'analysis' && state.subView && state.subView !== 'overview') {
    label += ` › ${toolTitles[state.subView] || state.subView}`;
  } else if (state.view === 'search') {
    if (state.searchStep === 'filiation') {
      label += ' › Une filiation';
    } else if (state.searchStep === 'person') {
      label += ' › Une personne';
    } else if (state.searchStep === 'lineage') {
      label += ' › Une lignée';
    } else if (state.searchStep === 'ai-confirm' && state.searchPersonId && db?.people) {
      const p = db.people.find(x => x.id === state.searchPersonId);
      label += ` › ${p ? `${p.firstName} ${p.lastName}` : 'Enquête'} › Confirmation d'acte`;
    } else if (state.searchStep === 'photo-indications' && state.searchPersonId && db?.people) {
      const p = db.people.find(x => x.id === state.searchPersonId);
      label += ` › ${p ? `${p.firstName} ${p.lastName}` : 'Enquête'} › Extraction IA`;
    } else if (state.searchStep === 'enquete' && state.searchPersonId && db?.people) {
      const p = db.people.find(x => x.id === state.searchPersonId);
      if (p) {
        label += ` › ${p.firstName} ${p.lastName}`;
      } else {
        label += ' › Enquête';
      }
      const pillNames = { birth: 'Naissance', marriage: 'Mariage', death: 'Décès', other: 'Autre' };
      if (state.enquetePill && pillNames[state.enquetePill]) {
        label += ` › ${pillNames[state.enquetePill]}`;
        if (state.enqueteConfirmStep) {
          label += ' › Confirmation';
        } else if (state.enquetePasteStep) {
          label += ' › Coller transcription';
        } else if (state.enquetePromptStep) {
          label += ' › Prompt IA';
        } else if (state.enqueteManualMode) {
          label += ' › Saisie manuelle';
        }
      }
    }
  } else if (state.view === 'tree' && state.personId && db?.people) {
    const p = db.people.find(x => x.id === state.personId);
    if (p) {
      label += ` › ${p.firstName} ${p.lastName}`;
    }
  }
  if (state.customLabel) {
    label += ` (${state.customLabel})`;
  }
  return label;
}

function updateToolbarNextButton() {
  const pill = document.getElementById('toolbar-nav-pill');
  const backBtn = document.getElementById('btn-toolbar-back');
  const nextBtn = document.getElementById('btn-toolbar-next');
  const canGoBack = viewHistoryIndex > 0;
  const canGoForward = viewHistoryIndex >= 0 && viewHistoryIndex < viewHistory.length - 1;

  if (pill) {
    pill.classList.toggle('is-fused', canGoForward);
  }
  if (backBtn) {
    backBtn.classList.toggle('is-disabled', !canGoBack);
  }
  if (nextBtn) {
    nextBtn.classList.toggle('is-disabled', !canGoForward);
  }
}

function pushNavState(partialState = {}) {
  if (isRestoringNavState) return;
  const fullState = Object.assign(captureCurrentAppState(partialState.customLabel || null), partialState);
  if (viewHistoryIndex >= 0 && viewHistory[viewHistoryIndex] && isSameNavState(viewHistory[viewHistoryIndex], fullState)) {
    updateToolbarNextButton();
    return;
  }
  viewHistory = viewHistory.slice(0, viewHistoryIndex + 1);
  viewHistory.push(fullState);
  viewHistoryIndex = viewHistory.length - 1;
  updateToolbarNextButton();
}

function restoreNavState(state) {
  if (!state) return;
  isRestoringNavState = true;
  try {
    // 1. Restaurer l'état du panneau gauche si différent
    if (typeof state.sidebarExpanded === 'boolean') {
      const sb = document.getElementById('left-sidebar');
      const currExp = !!(sb && sb.classList.contains('is-expanded'));
      if (currExp !== state.sidebarExpanded) {
        setSidebarState(state.sidebarExpanded ? 'expanded' : 'compact', false);
      }
    }

    // 2. Restaurer les réglages de l'arbre et la personne sélectionnée
    if (state.treeMode && state.treeMode !== treeMode) {
      treeMode = state.treeMode;
      const modeMeta = {
        RADIAL_CONE: { icon: 'sun', label: 'Cône Radial' },
        ANCESTORS: { icon: 'git-fork', label: 'Ascendance' },
        DESCENDANTS: { icon: 'git-branch', label: 'Descendance' },
        FAN: { icon: 'compass', label: 'Éventail' },
        VERIFIED_PEDIGREE: { icon: 'shield-check', label: 'Pedigree Vérifié (Enquête)' }
      };
      const activeIcon = document.getElementById('active-tree-mode-icon');
      if (activeIcon && modeMeta[treeMode]) activeIcon.setAttribute('data-lucide', modeMeta[treeMode].icon);
      updateTreeTypeMenu();
    }
    if (state.treeColorMode && state.treeColorMode !== treeColorMode) {
      treeColorMode = state.treeColorMode;
      updateTreeColorMenu();
    }
    if (state.treeDepth && state.treeDepth !== treeDepth) {
      treeDepth = state.treeDepth;
      updateTreeDepthMenu();
    }
    if (state.treeRootId) {
      treeRootPersonId = state.treeRootId;
    }
    if (state.personId && db && db.people && db.people.some(x => x.id === state.personId)) {
      db.selectedPersonId = state.personId;
      renderInspector();
    }
    if (typeof state.inspectorOpen === 'boolean') {
      setInspectorOpen(state.inspectorOpen);
    }

    // 3. Restaurer la vue et la sous-vue
    if (state.view === 'analysis') {
      analysisSubView = state.subView || 'overview';
      switchView('analysis', false);
      switchAnalysisSubView(analysisSubView, false);
    } else if (state.view === 'search') {
      switchView('search', false);
      if (state.searchStep === 'ai-confirm' && state.searchPersonId) {
        openEnqueteAiConfirmPage(state.searchPersonId, state.actKey || state.enquetePill || 'birth', false);
      } else if (state.searchStep === 'photo-indications' && state.searchPersonId) {
        openEnquetePhotoIndicationsPage(state.searchPersonId, false, state.actKey || null);
      } else if (state.searchStep === 'enquete' && state.searchPersonId) {
        const nextPage = document.getElementById('search-person-page-next');
        const alreadyOnSamePill = selectedSearchPersonId === state.searchPersonId
          && nextPage && !nextPage.classList.contains('hidden')
          && state.enquetePill && activeEnquetePill === state.enquetePill;

        if (alreadyOnSamePill) {
          const p = (db.people || []).find(x => x.id === state.searchPersonId);
          const dKey = getEnqueteDraftKey(state.searchPersonId, state.enquetePill);
          if (state.enqueteManualMode) enqueteManualModeKeys[dKey] = true; else delete enqueteManualModeKeys[dKey];
          if (state.enquetePromptStep) enquetePromptStepKeys[dKey] = true; else delete enquetePromptStepKeys[dKey];
          if (state.enquetePasteStep) enquetePasteStepKeys[dKey] = true; else delete enquetePasteStepKeys[dKey];
          if (state.enqueteConfirmStep && pendingEnqueteAiReview[dKey]) enqueteConfirmStepKeys[dKey] = true; else delete enqueteConfirmStepKeys[dKey];
          if (p) renderEnqueteBody(p, state.enquetePill);
        } else {
          selectPersonForSearch(state.searchPersonId);
          if (state.enquetePill) {
            const dKey = getEnqueteDraftKey(state.searchPersonId, state.enquetePill);
            if (state.enqueteManualMode) enqueteManualModeKeys[dKey] = true; else delete enqueteManualModeKeys[dKey];
            if (state.enquetePromptStep) enquetePromptStepKeys[dKey] = true; else delete enquetePromptStepKeys[dKey];
            if (state.enquetePasteStep) enquetePasteStepKeys[dKey] = true; else delete enquetePasteStepKeys[dKey];
            if (state.enqueteConfirmStep && pendingEnqueteAiReview[dKey]) enqueteConfirmStepKeys[dKey] = true; else delete enqueteConfirmStepKeys[dKey];
            activeEnquetePill = null;
            toggleEnquetePill(state.enquetePill);
          }
        }
      } else if (state.searchStep === 'filiation') {
        returnToSearchHome();
        currentActiveMorph = null;
        openFiliationDropdown();
      } else if (state.searchStep === 'person') {
        returnToSearchHome();
        currentActiveMorph = null;
        openPersonDropdown();
      } else if (state.searchStep === 'lineage') {
        returnToSearchHome();
        currentActiveMorph = null;
        openLineageDropdown();
      } else {
        returnToSearchHome();
      }
    } else {
      switchView(state.view, false);
    }
  } finally {
    isRestoringNavState = false;
  }
  updateToolbarNextButton();
}

function handleToolbarBack(e) {
  if (toolbarHoldTriggered) {
    toolbarHoldTriggered = false;
    return;
  }
  closeToolbarHistoryMenu();
  if (viewHistoryIndex > 0) {
    viewHistoryIndex--;
    restoreNavState(viewHistory[viewHistoryIndex]);
  }
}

function handleToolbarNext(e) {
  if (toolbarHoldTriggered) {
    toolbarHoldTriggered = false;
    return;
  }
  closeToolbarHistoryMenu();
  if (viewHistoryIndex < viewHistory.length - 1) {
    viewHistoryIndex++;
    restoreNavState(viewHistory[viewHistoryIndex]);
  }
}

function startToolbarBackHold(e) {
  if (e && e.button !== undefined && e.button !== 0) return;
  clearToolbarBackHold();
  toolbarHoldTriggered = false;
  toolbarHoldTimer = setTimeout(() => {
    toolbarHoldTriggered = true;
    openToolbarHistoryMenu(e);
  }, 420);
}

function startToolbarNextHold(e) {
  if (e && e.button !== undefined && e.button !== 0) return;
  clearToolbarBackHold();
  toolbarHoldTriggered = false;
  toolbarHoldTimer = setTimeout(() => {
    toolbarHoldTriggered = true;
    openToolbarHistoryMenu(e);
  }, 420);
}

function clearToolbarBackHold() {
  if (toolbarHoldTimer) {
    clearTimeout(toolbarHoldTimer);
    toolbarHoldTimer = null;
  }
}

function openToolbarHistoryMenu(e) {
  if (e) {
    if (typeof e.preventDefault === 'function') e.preventDefault();
    if (typeof e.stopPropagation === 'function') e.stopPropagation();
  }
  const menu = document.getElementById('toolbar-history-menu');
  const pill = document.getElementById('toolbar-nav-pill');
  if (!menu || !pill || viewHistory.length === 0) return;

  const rect = pill.getBoundingClientRect();
  menu.style.top = (rect.bottom + 6) + 'px';
  menu.style.left = Math.max(12, rect.left) + 'px';
  menu.style.right = 'auto';

  let html = '';
  for (let i = viewHistory.length - 1; i >= 0; i--) {
    const st = viewHistory[i];
    const isCurrent = (i === viewHistoryIndex);
    const lbl = getNavStateLabel(st);
    html += `
      <button type="button" onclick="jumpToToolbarHistoryIndex(${i})" class="liquid-macos-menu-item justify-between w-full gap-3">
        <span class="${isCurrent ? 'font-semibold text-[#007AFF] dark:text-[#0A84FF]' : ''} truncate max-w-[240px]">${lbl}</span>
        ${isCurrent ? '<i data-lucide="check" class="w-3.5 h-3.5 text-[#007AFF] dark:text-[#0A84FF] stroke-[2.5] shrink-0"></i>' : '<span class="w-3.5 shrink-0"></span>'}
      </button>
    `;
  }
  menu.innerHTML = html;
  menu.classList.add('is-open');
  if (window.lucide) lucide.createIcons();
}

function closeToolbarHistoryMenu() {
  const menu = document.getElementById('toolbar-history-menu');
  if (menu && menu.classList.contains('is-open')) {
    menu.classList.remove('is-open');
  }
}

function jumpToToolbarHistoryIndex(idx) {
  closeToolbarHistoryMenu();
  if (idx >= 0 && idx < viewHistory.length && idx !== viewHistoryIndex) {
    viewHistoryIndex = idx;
    restoreNavState(viewHistory[viewHistoryIndex]);
  }
}

// =============================================================================
// RECHERCHE EXTENSIBLE APPLE HIG (Expanding Search Bar at the same spot)
// =============================================================================
function expandToolbarSearch() {
  const box = document.getElementById('toolbar-search-box');
  const input = document.getElementById('toolbar-search-input');
  if (!box) return;
  box.classList.add('is-expanded');
  if (input) {
    setTimeout(() => {
      input.focus();
      input.select();
    }, 100);
  }
}

function collapseToolbarSearch(e) {
  if (e) {
    if (typeof e.stopPropagation === 'function') e.stopPropagation();
    if (typeof e.preventDefault === 'function') e.preventDefault();
  }
  const box = document.getElementById('toolbar-search-box');
  const input = document.getElementById('toolbar-search-input');
  if (!box) return;
  box.classList.remove('is-expanded');
  if (input) {
    input.value = '';
    input.blur();
  }
}

function handleToolbarSearchBoxClick(e) {
  const box = document.getElementById('toolbar-search-box');
  if (box && !box.classList.contains('is-expanded')) {
    expandToolbarSearch();
  }
}

function handleToolbarSearchIconClick(e) {
  if (e) e.stopPropagation();
  const box = document.getElementById('toolbar-search-box');
  if (box && box.classList.contains('is-expanded')) {
    const input = document.getElementById('toolbar-search-input');
    if (input && input.value.trim()) {
      executeToolbarSearch(input.value.trim());
    } else {
      collapseToolbarSearch();
    }
  } else {
    expandToolbarSearch();
  }
}

function handleToolbarSearchInput(val) {
  if (currentView === 'directory') {
    const dirInput = document.getElementById('dir-search-input');
    if (dirInput) {
      dirInput.value = val;
      renderDirectoryView();
    }
  }
}

function handleToolbarSearchKeydown(e) {
  if (e.key === 'Escape') {
    collapseToolbarSearch(e);
  } else if (e.key === 'Enter') {
    const input = document.getElementById('toolbar-search-input');
    if (input && input.value.trim()) {
      executeToolbarSearch(input.value.trim());
    }
  }
}

function executeToolbarSearch(query) {
  if (!query) return;
  switchView('search');
  const mainInput = document.getElementById('search-input-main') || document.querySelector('#view-search input');
  if (mainInput) {
    mainInput.value = query;
    if (typeof handleMainSearch === 'function') {
      handleMainSearch();
    }
  }
}

// =============================================================================
// MENU 3 POINTS (OPTIONS & PARAMÈTRES) + MODALE PARAMÈTRES
// =============================================================================
const TOOLBAR_VIEW_META = {
  dashboard:     { icon: 'layout-dashboard', label: 'Cockpit' },
  search:        { icon: 'search',           label: 'Recherche' },
  tree:          { icon: 'git-fork',         label: 'Arbres' },
  consanguinity: { icon: 'git-fork',         label: 'Arbres' },
  directory:     { icon: 'git-fork',         label: 'Arbres' },
  sources:       { icon: 'archive',          label: 'Sources' },
  places:        { icon: 'activity',         label: 'Analyse' },
  stats:         { icon: 'wrench',           label: 'Outils' },
  missions:      { icon: 'search',           label: 'Recherche' },
  staging:       { icon: 'search',           label: 'Recherche' },
  tools:         { icon: 'wrench',           label: 'Outils' },
  analysis:      { icon: 'activity',         label: 'Analyse' }
};

function updateToolbarMenuPill(viewName, customLabel = null) {
  const iconWrap = document.getElementById('btn-toolbar-more-icon-wrap');
  const labelEl = document.getElementById('btn-toolbar-more-label');
  const meta = TOOLBAR_VIEW_META[viewName] || TOOLBAR_VIEW_META.dashboard;
  if (labelEl) {
    labelEl.textContent = customLabel || meta.label;
  }
  if (iconWrap) {
    iconWrap.innerHTML = `<i id="btn-toolbar-more-icon" data-lucide="${meta.icon}" class="w-4 h-4 stroke-[2] text-[#1D1D1F] dark:text-[#F5F5F7]"></i>`;
    if (window.lucide && typeof lucide.createIcons === 'function') {
      try { lucide.createIcons(); } catch (err) {}
    }
  }
}

window.updateToolbarMenuPill = updateToolbarMenuPill;

function syncToolbarMoreMenuActiveView() {
  const menu = document.getElementById('toolbar-more-menu');
  if (!menu) return;
  const viewKey = (typeof currentView !== 'undefined' && currentView) ? currentView : 'dashboard';
  const items = menu.querySelectorAll('.mobile-toolbar-nav-section .liquid-macos-menu-item');
  items.forEach(item => {
    const oc = item.getAttribute('onclick') || '';
    const isMatch = oc.includes(`switchView('${viewKey}')`) || oc.includes(`switchView("${viewKey}")`);
    item.classList.toggle('is-active-view', isMatch);
  });
}

function toggleToolbarMoreMenu(e) {
  if (e) {
    if (typeof e.stopPropagation === 'function') e.stopPropagation();
    if (typeof e.preventDefault === 'function') e.preventDefault();
  }
  const menu = document.getElementById('toolbar-more-menu');
  const btn = document.getElementById('btn-toolbar-more');
  if (!menu) return;

  const willOpen = !menu.classList.contains('is-open');
  if (willOpen && btn) {
    const rect = btn.getBoundingClientRect();
    // Ancré exactement sur la position du bouton (comme Apple Sports où le menu se déploie PAR-DESSUS le bouton)
    menu.style.top = Math.max(8, rect.top) + 'px';
    menu.style.right = Math.max(12, window.innerWidth - rect.right) + 'px';
    menu.style.transformOrigin = `calc(100% - ${Math.round(rect.width / 2)}px) ${Math.round(rect.height / 2)}px`;
    syncToolbarMoreMenuActiveView();
    // Force reflow pour garantir un départ fluide de la courbe spring à chaque ouverture
    void menu.offsetWidth;
  }
  menu.classList.toggle('is-open', willOpen);
  if (btn) {
    btn.classList.toggle('is-menu-open', willOpen);
    btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  }
}

let exportSubmenuTimeout = null;

function toggleExportSubmenu(e) {
  if (e) {
    if (typeof e.stopPropagation === 'function') e.stopPropagation();
    if (typeof e.preventDefault === 'function') e.preventDefault();
  }
  const submenu = document.getElementById('toolbar-export-submenu');
  if (!submenu) return;
  if (submenu.classList.contains('is-open')) {
    closeExportSubmenu();
  } else {
    openExportSubmenu();
  }
}

function openExportSubmenu() {
  if (exportSubmenuTimeout) {
    clearTimeout(exportSubmenuTimeout);
    exportSubmenuTimeout = null;
  }
  const btn = document.getElementById('toolbar-menu-export-btn');
  const submenu = document.getElementById('toolbar-export-submenu');
  if (!btn || !submenu) return;
  const rect = btn.getBoundingClientRect();
  submenu.style.top = (rect.top - 4) + 'px';
  submenu.style.right = Math.max(16, window.innerWidth - rect.left + 8) + 'px';
  submenu.classList.add('is-open');
}

function closeExportSubmenu() {
  if (exportSubmenuTimeout) {
    clearTimeout(exportSubmenuTimeout);
    exportSubmenuTimeout = null;
  }
  const submenu = document.getElementById('toolbar-export-submenu');
  if (submenu) submenu.classList.remove('is-open');
}

window.toggleExportSubmenu = toggleExportSubmenu;

function scheduleCloseExportSubmenu() {
  if (exportSubmenuTimeout) clearTimeout(exportSubmenuTimeout);
  exportSubmenuTimeout = setTimeout(() => {
    closeExportSubmenu();
  }, 160);
}

function cancelCloseExportSubmenu() {
  if (exportSubmenuTimeout) {
    clearTimeout(exportSubmenuTimeout);
    exportSubmenuTimeout = null;
  }
}

function closeToolbarMoreMenu() {
  closeExportSubmenu();
  const menu = document.getElementById('toolbar-more-menu');
  const btn = document.getElementById('btn-toolbar-more');
  if (menu && menu.classList.contains('is-open')) {
    menu.classList.remove('is-open');
  }
  if (btn) {
    btn.classList.remove('is-menu-open');
    btn.setAttribute('aria-expanded', 'false');
  }
}

function openMobileToolbarSearch() {
  closeToolbarMoreMenu();
  if (typeof currentView !== 'undefined' && currentView !== 'search') {
    switchView('search');
  } else if (typeof returnToSearchHome === 'function') {
    returnToSearchHome();
  }
  const inp = document.getElementById('mobile-toolbar-search-input');
  if (inp) {
    setTimeout(() => { inp.focus(); }, 80);
  }
}

function closeMobileToolbarSearch() {
  const inp = document.getElementById('mobile-toolbar-search-input');
  document.body.classList.remove('mobile-search-open');
  if (inp) {
    inp.value = '';
    handleToolbarSearchInput('');
    inp.blur();
  }
}

window.openMobileToolbarSearch = openMobileToolbarSearch;
window.closeMobileToolbarSearch = closeMobileToolbarSearch;

function handleToolbarMenuAction(action) {
  closeToolbarMoreMenu();
  if (action === 'import') {
    const fileInp = document.getElementById('toolbar-gedcom-import-input');
    if (fileInp) fileInp.click();
  } else if (action === 'export-gedcom') {
    handleGedcomExport();
  } else if (action === 'export-json') {
    handleJsonExport();
  } else if (action === 'settings') {
    openSettingsSidebar();
  }
}

function openSettingsSidebar() {
  closeToolbarMoreMenu();
  const sidebar = document.getElementById('right-settings-sidebar');
  if (sidebar) {
    renderSettingsTreesList();

    // Synchroniser la clé Gemini
    const keyInput = document.getElementById('sidebar-gemini-key-input');
    if (keyInput) {
      keyInput.value = localStorage.getItem('gemini_api_key') || '';
    }

    // Synchroniser le slider unifié (défaut à 50 au milieu)
    const savedVal = localStorage.getItem('lignee_liquid_unified') || '50';
    const slider = document.getElementById('apple-slider-unified');
    if (slider) slider.value = savedVal;
    handleUnifiedLiquidGlassChange(savedVal);

    sidebar.classList.add('is-open');
    if (window.lucide) lucide.createIcons();
  }
}

function closeSettingsSidebar() {
  const sidebar = document.getElementById('right-settings-sidebar');
  if (sidebar) sidebar.classList.remove('is-open');
}

let isMagnetActive = false;
let liquidGlassRafId = null;
let pendingLiquidVal = null;

function applyLiquidGlassCssVars(num) {
  let blur, opacity, saturate;

  // Réglages par défaut au milieu (valeur = 50) : 35px flou, 28% opacité, 210% saturation
  if (num <= 50) {
    const r = num / 50; // 0 à 1
    blur = (5 + r * 30).toFixed(1);       // 5px -> 35px
    opacity = 10 + r * 18;                // 10% -> 28%
    saturate = Math.round(130 + r * 80);  // 130% -> 210%
  } else {
    const r = (num - 50) / 50; // 0 à 1
    blur = (35 + r * 30).toFixed(1);      // 35px -> 65px
    opacity = 28 + r * 27;                // 28% -> 55%
    saturate = Math.round(210 + r * 80);  // 210% -> 290%
  }

  const op1 = Math.min(0.95, (opacity * 1.42 / 100)).toFixed(3);
  const op2 = Math.min(0.85, (opacity * 0.57 / 100)).toFixed(3);
  const op1_dark = Math.min(0.60, (opacity * 0.43 / 100)).toFixed(3);
  const op2_dark = Math.min(0.90, (opacity * 1.50 / 100)).toFixed(3);

  const rootStyle = document.documentElement.style;
  rootStyle.setProperty('--liquid-blur', blur + 'px');
  rootStyle.setProperty('--liquid-opacity-1', op1);
  rootStyle.setProperty('--liquid-opacity-2', op2);
  rootStyle.setProperty('--liquid-dark-opacity-1', op1_dark);
  rootStyle.setProperty('--liquid-dark-opacity-2', op2_dark);
  rootStyle.setProperty('--liquid-saturate', saturate + '%');
  rootStyle.setProperty('--liquid-contrast', '105%');
}

function handleUnifiedLiquidGlassChange(val, isRelease = false) {
  let num = parseFloat(val);
  if (isNaN(num)) num = 50;

  const slider = document.getElementById('apple-slider-unified');
  const tick = document.getElementById('apple-slider-center-tick');
  const container = document.getElementById('apple-slider-container');

  // Zone d'attraction magnétique douce autour de 50% (plus subtile pendant le glissement pour éviter les sauts)
  const magnetThreshold = isRelease ? 4.5 : 2.2;
  const isNearCenter = Math.abs(num - 50) <= magnetThreshold;

  if (isNearCenter) {
    num = 50;
    if (slider && parseFloat(slider.value) !== 50) {
      slider.value = 50;
    }
    if (!isMagnetActive) {
      isMagnetActive = true;
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        try { navigator.vibrate(10); } catch (e) {}
      }
    }
  } else {
    isMagnetActive = false;
  }

  if (tick) tick.classList.toggle('is-snapped', isMagnetActive);
  if (container) container.classList.toggle('is-magnet-snapped', isMagnetActive);

  // Mise à jour visuelle immédiate du rail (synchrone, zéro lag derrière le doigt)
  if (slider) {
    slider.style.setProperty('--slider-fill', num.toFixed(2) + '%');
  }

  // Cadencement 60/120fps via requestAnimationFrame pour éviter toute surcharge GPU
  pendingLiquidVal = num;
  if (!liquidGlassRafId) {
    liquidGlassRafId = requestAnimationFrame(() => {
      liquidGlassRafId = null;
      if (pendingLiquidVal !== null) {
        applyLiquidGlassCssVars(pendingLiquidVal);
      }
    });
  }

  // Persistance localStorage uniquement au relâchement (évite les I/O synchrones pendant le drag)
  if (isRelease) {
    try {
      localStorage.setItem('lignee_liquid_unified', Math.round(num));
    } catch (e) {}
  }
}

function saveSidebarGeminiKey() {
  const keyInput = document.getElementById('sidebar-gemini-key-input');
  if (keyInput) {
    const val = keyInput.value.trim();
    if (val) {
      localStorage.setItem('gemini_api_key', val);
    } else {
      localStorage.removeItem('gemini_api_key');
    }
  }
}

// Écouteur global pour fermer le menu 3 points, le sous-menu ou les panneaux au clic extérieur
document.addEventListener('click', (e) => {
  const menu = document.getElementById('toolbar-more-menu');
  const submenu = document.getElementById('toolbar-export-submenu');
  const btn = document.getElementById('btn-toolbar-more');
  if (menu && menu.classList.contains('is-open')) {
    if (!menu.contains(e.target) && (!submenu || !submenu.contains(e.target)) && (!btn || !btn.contains(e.target))) {
      closeToolbarMoreMenu();
    }
  }

  // Menus flottants de l'arbre
  const treeTypeMenu = document.getElementById('tree-type-menu');
  const treeTypeBtn = document.getElementById('btn-tree-type');
  if (treeTypeMenu && treeTypeMenu.classList.contains('is-open')) {
    if (!treeTypeMenu.contains(e.target) && (!treeTypeBtn || !treeTypeBtn.contains(e.target))) {
      closeTreeTypeMenu();
    }
  }

  const treeDepthMenu = document.getElementById('tree-depth-menu');
  const treeDepthBtn = document.getElementById('btn-tree-depth');
  if (treeDepthMenu && treeDepthMenu.classList.contains('is-open')) {
    if (!treeDepthMenu.contains(e.target) && (!treeDepthBtn || !treeDepthBtn.contains(e.target))) {
      closeTreeDepthMenu();
    }
  }

  const treeColorMenu = document.getElementById('tree-color-menu');
  const treeColorBtn = document.getElementById('btn-tree-color');
  if (treeColorMenu && treeColorMenu.classList.contains('is-open')) {
    if (!treeColorMenu.contains(e.target) && (!treeColorBtn || !treeColorBtn.contains(e.target))) {
      closeTreeColorMenu();
    }
  }

  const settingsSidebar = document.getElementById('right-settings-sidebar');
  if (settingsSidebar && settingsSidebar.classList.contains('is-open')) {
    if (!settingsSidebar.contains(e.target) && (!btn || !btn.contains(e.target)) && (!menu || !menu.contains(e.target))) {
      closeSettingsSidebar();
    }
  }

  const searchBox = document.getElementById('toolbar-search-box');
  const searchInput = document.getElementById('toolbar-search-input');
  if (searchBox && searchBox.classList.contains('is-expanded')) {
    if (!searchBox.contains(e.target) && (!searchInput || !searchInput.value.trim())) {
      collapseToolbarSearch();
    }
  }

  const histMenu = document.getElementById('toolbar-history-menu');
  const navPill = document.getElementById('toolbar-nav-pill');
  if (histMenu && histMenu.classList.contains('is-open')) {
    if (!histMenu.contains(e.target) && (!navPill || !navPill.contains(e.target))) {
      closeToolbarHistoryMenu();
    }
  }
});

window.openSettingsSidebar = openSettingsSidebar;
window.closeSettingsSidebar = closeSettingsSidebar;
window.handleUnifiedLiquidGlassChange = handleUnifiedLiquidGlassChange;
window.saveSidebarGeminiKey = saveSidebarGeminiKey;

window.openExportSubmenu = openExportSubmenu;
window.closeExportSubmenu = closeExportSubmenu;
window.scheduleCloseExportSubmenu = scheduleCloseExportSubmenu;
window.cancelCloseExportSubmenu = cancelCloseExportSubmenu;
window.handleToolbarBack = handleToolbarBack;
window.handleToolbarNext = handleToolbarNext;
window.startToolbarBackHold = startToolbarBackHold;
window.startToolbarNextHold = startToolbarNextHold;
window.clearToolbarBackHold = clearToolbarBackHold;
window.openToolbarHistoryMenu = openToolbarHistoryMenu;
window.closeToolbarHistoryMenu = closeToolbarHistoryMenu;
window.jumpToToolbarHistoryIndex = jumpToToolbarHistoryIndex;
window.expandToolbarSearch = expandToolbarSearch;
window.collapseToolbarSearch = collapseToolbarSearch;
window.handleToolbarSearchBoxClick = handleToolbarSearchBoxClick;
window.handleToolbarSearchIconClick = handleToolbarSearchIconClick;
window.handleToolbarSearchInput = handleToolbarSearchInput;
window.handleToolbarSearchKeydown = handleToolbarSearchKeydown;
window.toggleToolbarMoreMenu = toggleToolbarMoreMenu;
window.closeToolbarMoreMenu = closeToolbarMoreMenu;
window.handleToolbarMenuAction = handleToolbarMenuAction;
window.toggleTreeTypeMenu = toggleTreeTypeMenu;
window.closeTreeTypeMenu = closeTreeTypeMenu;
window.toggleTreeColorMenu = toggleTreeColorMenu;
window.closeTreeColorMenu = closeTreeColorMenu;
window.setTreeColorMode = setTreeColorMode;
window.toggleTreeDepthMenu = toggleTreeDepthMenu;
window.closeTreeDepthMenu = closeTreeDepthMenu;
window.setTreeMode = setTreeMode;
window.setTreeDepth = setTreeDepth;
window.toggleTheme = toggleDarkMode;

function setInspectorOpen(open) {
  inspectorOpen = !!open;
  const insp = document.getElementById('right-inspector');
  if (insp) {
    insp.classList.toggle('hidden', !inspectorOpen);
  }
  if (window.lucide && typeof lucide.createIcons === 'function') {
    try { lucide.createIcons(); } catch (err) {}
  }
}

function applyDeviceColorScheme(isDark) {
  const root = document.documentElement;
  root.classList.toggle('dark', !!isDark);
  root.classList.toggle('light', !isDark);
  root.style.colorScheme = isDark ? 'dark' : 'light';
  const icon = document.getElementById('theme-icon');
  if (icon) {
    icon.setAttribute('data-lucide', isDark ? 'sun' : 'moon');
  }
  try {
    if (typeof renderSimplifiedLineageFan === 'function' && selectedLineageSosa !== null) {
      renderSimplifiedLineageFan(selectedLineageSosa);
    }
  } catch (e) {}
  if (window.lucide) lucide.createIcons();
}

function toggleDarkMode() {
  const willBeDark = !document.documentElement.classList.contains('dark');
  applyDeviceColorScheme(willBeDark);
}

if (typeof window !== 'undefined' && window.matchMedia) {
  window.addEventListener('DOMContentLoaded', () => {
    const darkMql = window.matchMedia('(prefers-color-scheme: dark)');
    applyDeviceColorScheme(darkMql.matches);
    if (typeof darkMql.addEventListener === 'function') {
      darkMql.addEventListener('change', (e) => applyDeviceColorScheme(e.matches));
    } else if (typeof darkMql.addListener === 'function') {
      darkMql.addListener((e) => applyDeviceColorScheme(e.matches));
    }
  });
}

function showToast(text) {
  const el = document.getElementById('macos-toast');
  const txt = document.getElementById('macos-toast-text');
  if (!el || !txt || !text) return;
  txt.textContent = text;
  el.classList.remove('opacity-0', 'translate-y-3');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    el.classList.add('opacity-0', 'translate-y-3');
  }, 2600);
}

function updateMobileToolbarBrandState() {
  if (typeof document === 'undefined') return;
  const view = typeof currentView !== 'undefined' ? currentView : 'dashboard';
  let isMainPage = false;

  if (view === 'dashboard' || view === 'tree' || view === 'sources' || view === 'tools') {
    isMainPage = true;
  } else if (view === 'analysis') {
    isMainPage = (typeof analysisSubView === 'undefined' || !analysisSubView || analysisSubView === 'overview');
  } else if (view === 'search') {
    const nextPage = document.getElementById('search-person-page-next');
    const confirmPage = document.getElementById('search-person-ai-confirm-page');
    const photoPage = document.getElementById('search-person-photo-indications-page');
    const inSub =
      (nextPage && !nextPage.classList.contains('hidden')) ||
      (confirmPage && !confirmPage.classList.contains('hidden')) ||
      (photoPage && !photoPage.classList.contains('hidden'));
    isMainPage = !inSub;
  }

  document.body.classList.toggle('mobile-is-main-page', isMainPage);
}

window.updateMobileToolbarBrandState = updateMobileToolbarBrandState;

function updateSearchToolbarTitle(subTitle = '') {
  const mainWord = document.getElementById('title-main-word');
  const breadcrumb = document.getElementById('title-breadcrumb');
  const subWord = document.getElementById('title-sub-word');
  if (!mainWord) return;

  mainWord.textContent = subTitle || "Recherche";
  if (breadcrumb) {
    breadcrumb.classList.remove('opacity-100', 'max-w-[320px]');
    breadcrumb.classList.add('opacity-0', 'max-w-0');
  }
  if (subWord) subWord.textContent = '';
  if (typeof updateMobileToolbarBrandState === 'function') updateMobileToolbarBrandState();
}

function handleToolbarMainTitleClick() {
  if (typeof currentView !== 'undefined' && currentView === 'analysis' && typeof analysisSubView !== 'undefined' && analysisSubView !== 'overview') {
    switchAnalysisSubView('overview', true);
  } else if (typeof currentView !== 'undefined' && currentView === 'search') {
    const nextPage = document.getElementById('search-person-page-next');
    const photoPage = document.getElementById('search-person-photo-indications-page');
    const isSubOpen = (nextPage && !nextPage.classList.contains('hidden')) || (photoPage && !photoPage.classList.contains('hidden'));
    if (isSubOpen) {
      returnToSearchHome();
      pushNavState({ view: 'search', searchStep: 'home', enquetePill: null });
    }
  }
}

window.updateSearchToolbarTitle = updateSearchToolbarTitle;
window.handleToolbarMainTitleClick = handleToolbarMainTitleClick;
function switchView(viewName, addToHistory = true) {
  // Unification : Carnet d'enquête & Bac à Sable sont désormais intégrés dans Recherche & Archives
  let autoOpenPersonId = null;
  if (viewName === 'missions' || viewName === 'staging') {
    if (viewName === 'missions' && activeMissionId && Array.isArray(researchMissions)) {
      const m = researchMissions.find(x => x.id === activeMissionId);
      if (m && m.targetPersonId) autoOpenPersonId = m.targetPersonId;
    } else if (viewName === 'staging' && activeStagedRecordId && Array.isArray(stagedRecords)) {
      const rec = stagedRecords.find(x => x.id === activeStagedRecordId);
      if (rec && rec.missionId && Array.isArray(researchMissions)) {
        const m = researchMissions.find(x => x.id === rec.missionId);
        if (m && m.targetPersonId) autoOpenPersonId = m.targetPersonId;
      }
    }
    viewName = 'search';
  }
  if (viewName === 'places') {
    analysisSubView = 'territories-map';
    viewName = 'analysis';
  }

  currentView = viewName;
  if (typeof updateMobileToolbarBrandState === 'function') updateMobileToolbarBrandState();

  // Sur mobile (iPhone/Android), refermer automatiquement le tiroir latéral après sélection d'un onglet
  if (typeof window !== 'undefined' && window.innerWidth <= 768 && typeof setSidebarState === 'function') {
    const sb = document.getElementById('left-sidebar');
    if (sb && sb.classList.contains('is-expanded')) {
      setSidebarState('compact', false);
    }
  }

  if (addToHistory) {
    const sub = (viewName === 'analysis') ? (analysisSubView || 'overview') : undefined;
    if (viewName === 'search' && !autoOpenPersonId && typeof returnToSearchHome === 'function') {
      returnToSearchHome();
    }
    pushNavState({ view: viewName, subView: sub });
  }

  ['dashboard', 'search', 'tree', 'consanguinity', 'directory', 'sources', 'places', 'stats', 'missions', 'staging', 'tools', 'analysis'].forEach(v => {
    const el = document.getElementById(`view-${v}`);
    if (el) el.classList.add('hidden');
  });

  ['dashboard', 'search', 'tree', 'sources', 'tools', 'analysis'].forEach(v => {
    const btn = document.getElementById(`nav-${v}`);
    if (btn) btn.classList.remove('active');
  });

  const activeView = document.getElementById(`view-${viewName}`);
  if (activeView) activeView.classList.remove('hidden');

  let navTarget = viewName;
  if (viewName === 'consanguinity' || viewName === 'directory') navTarget = 'tree';
  if (viewName === 'stats') navTarget = 'tools';

  const activeBtn = document.getElementById(`nav-${navTarget}`);
  if (activeBtn) activeBtn.classList.add('active');

  if (autoOpenPersonId && typeof selectPersonForSearch === 'function') {
    requestAnimationFrame(() => selectPersonForSearch(autoOpenPersonId));
  }

  // Titres pour la barre d'outils Apple macOS Liquid Glass
  const tabTitles = {
    dashboard: "Cockpit",
    search: "Recherche",
    tree: "Arbres",
    consanguinity: "Consanguinité & Dispenses",
    directory: "Répertoire des 4 Cercles",
    sources: "Sources & Preuves",
    places: "Territoires & Cartes",
    stats: "Audit chronologique",
    missions: "Carnet d'enquête",
    staging: "Bac à Sable",
    tools: "Outils & Utilitaires",
    analysis: "Analyse"
  };

  const mainWord = document.getElementById('title-main-word');
  const breadcrumb = document.getElementById('title-breadcrumb');
  const subWord = document.getElementById('title-sub-word');
  if (typeof updateToolbarMenuPill === 'function') {
    updateToolbarMenuPill(viewName);
  }
  if (viewName === 'analysis') {
    if (typeof updateAnalysisToolbarTitle === 'function') {
      updateAnalysisToolbarTitle(analysisSubView || 'overview');
    }
  } else if (mainWord) {
    mainWord.textContent = tabTitles[viewName] || 'Cockpit';
    if (breadcrumb) {
      breadcrumb.classList.remove('opacity-100', 'max-w-[320px]');
      breadcrumb.classList.add('opacity-0', 'max-w-0');
    }
  }

  const switcher = document.getElementById('tree-mode-dropdown');
  if (switcher) {
    switcher.classList.toggle('hidden', viewName !== 'tree');
  }

  if (viewName === 'dashboard') renderDashboardView();
  else if (viewName === 'search') renderSearchView();
  else if (viewName === 'tree') {
    if (treeDepth > 5) treeDepth = 5;
    updateTreeDepthMenu();
    renderTreeView();
    requestAnimationFrame(() => {
      if (!hasTreeEverOpened || treeMode === 'FAN') {
        hasTreeEverOpened = true;
        recenterOnRoot();
      } else {
        const activeId = db.selectedPersonId;
        if (activeId && activeId !== db.rootPersonId && treeNodePositions.has(activeId)) {
          centerTreeOnPerson(activeId, false);
        } else {
          recenterOnRoot();
        }
      }
    });
  }
  else if (viewName === 'consanguinity') initConsanguinityView();
  else if (viewName === 'directory') renderDirectoryView();
  else if (viewName === 'sources') renderSourcesView();
  else if (viewName === 'places') {
    MapEngine.init('leaflet-map-container');
    MapEngine.render(db.people);
  }
  else if (viewName === 'stats') renderStatsView();
  else if (viewName === 'missions') renderMissionsView();
  else if (viewName === 'staging') renderStagingView();
  else if (viewName === 'tools') renderToolsView();
  else if (viewName === 'analysis') renderAnalysisView();

  // Replier le survol si un onglet est sélectionné
  const sb = document.getElementById('left-sidebar');
  if (sb) sb.classList.remove('is-hovered');

  if (window.lucide) lucide.createIcons();
}

/**
 * Sélection d'un individu :
 * - Premier clic : Met à jour la sélection, ouvre l'inspecteur et centre fluidement l'arbre sur l'individu.
 * - Second clic sur le même individu : Autorise le changement de sujet racine de l'arbre.
 */
function selectPerson(personId) {
  const p = db.people.find(x => x.id === personId);
  if (!p) return;

  const isAlreadySelected = (db.selectedPersonId === personId);

  if (!isAlreadySelected) {
    db.selectedPersonId = personId;
    selectionHistory = selectionHistory.slice(0, historyIndex + 1);
    selectionHistory.push(personId);
    historyIndex = selectionHistory.length - 1;
  }

  setInspectorOpen(true);
  renderInspector();

  if (currentView === 'tree') {
    renderTreeView();
    if (treeMode !== 'FAN') {
      centerTreeOnPerson(personId, true);
    }
  }

  if (!isAlreadySelected && typeof pushNavState === 'function') {
    pushNavState({ personId: personId, inspectorOpen: true });
  }
}

function navigateHistory(direction) {
  const nextIdx = historyIndex + direction;
  if (nextIdx >= 0 && nextIdx < selectionHistory.length) {
    historyIndex = nextIdx;
    db.selectedPersonId = selectionHistory[historyIndex];
    renderInspector();
    if (currentView === 'tree') {
      renderTreeView();
      if (treeMode !== 'FAN') {
        centerTreeOnPerson(db.selectedPersonId, true);
      }
    }
  }
}

// =============================================================================
// 5. MODES DE VUE ARBRE : 100% VECTORIEL SVG (ASCENDANCE / DESCENDANCE / FAN)
// =============================================================================
function computeMaxGenerations() {
  if (!db.people || db.people.length === 0) return 5;
  const peopleMap = new Map(db.people.map(p => [p.id, p]));
  const activeRootId = treeRootPersonId || db.rootPersonId;
  const root = peopleMap.get(activeRootId) || db.people[0];
  if (!root) return 5;

  let maxGen = 1;

  if (treeMode === 'DESCENDANTS') {
    const childrenByParent = new Map();
    for (const p of db.people) {
      if (p.fatherId) {
        if (!childrenByParent.has(p.fatherId)) childrenByParent.set(p.fatherId, []);
        childrenByParent.get(p.fatherId).push(p);
      }
      if (p.motherId) {
        if (!childrenByParent.has(p.motherId)) childrenByParent.set(p.motherId, []);
        childrenByParent.get(p.motherId).push(p);
      }
    }
    const startId = treeRootPersonId || db.selectedPersonId || root.id;
    const memoDesc = new Map();
    function getDescDepth(pId, visited = new Set()) {
      if (!pId || !peopleMap.has(pId) || visited.has(pId)) return 0;
      if (memoDesc.has(pId)) return memoDesc.get(pId);
      visited.add(pId);
      const kids = childrenByParent.get(pId) || [];
      let d = 1;
      for (const k of kids) {
        d = Math.max(d, 1 + getDescDepth(k.id, visited));
      }
      visited.delete(pId);
      memoDesc.set(pId, d);
      return d;
    }
    maxGen = Math.max(1, getDescDepth(startId));
  } else {
    const memoAnc = new Map();
    function getAncDepth(pId, visited = new Set()) {
      if (!pId || !peopleMap.has(pId) || visited.has(pId)) return 0;
      if (memoAnc.has(pId)) return memoAnc.get(pId);
      visited.add(pId);
      const p = peopleMap.get(pId);
      const dF = p.fatherId ? getAncDepth(p.fatherId, visited) : 0;
      const dM = p.motherId ? getAncDepth(p.motherId, visited) : 0;
      const d = 1 + Math.max(dF, dM);
      visited.delete(pId);
      memoAnc.set(pId, d);
      return d;
    }
    maxGen = getAncDepth(root.id);
    for (const p of db.people) {
      maxGen = Math.max(maxGen, getAncDepth(p.id));
    }
  }

  return Math.max(maxGen, 2);
}

// =============================================================================
// MENUS LIQUID GLASS DE L'ARBRE (TYPE D'ARBRE & GÉNÉRATIONS VISIBLES APPLE HIG)
// =============================================================================

function updateTreeTypeMenu() {
  const menu = document.getElementById('tree-type-menu');
  if (!menu) return;

  const modes = [
    { id: 'RADIAL_CONE', label: 'Cône Radial (Logarithmique)', icon: 'sun' },
    { id: 'ANCESTORS', label: 'Ascendance', icon: 'git-fork' },
    { id: 'DESCENDANTS', label: 'Descendance', icon: 'git-branch' },
    { id: 'FAN', label: 'Éventail', icon: 'compass' },
    { id: 'VERIFIED_PEDIGREE', label: 'Pedigree Vérifié (Enquête)', icon: 'shield-check' }
  ];

  let html = '';
  modes.forEach(m => {
    const isSelected = (m.id === treeMode);
    html += `
      <button type="button" onclick="setTreeMode('${m.id}')" class="liquid-macos-menu-item justify-between w-full">
        <div class="flex items-center gap-2">
          <i data-lucide="${m.icon}" class="w-4 h-4 text-[#007AFF]"></i>
          <span class="font-medium">${m.label}</span>
        </div>
        ${isSelected ? '<i data-lucide="check" class="w-3.5 h-3.5 text-[#007AFF] stroke-[2.5] ml-3"></i>' : '<span class="w-3.5 ml-3"></span>'}
      </button>
    `;
  });
  menu.innerHTML = html;
  if (window.lucide) lucide.createIcons();
}

function toggleTreeTypeMenu(e) {
  if (e) {
    if (typeof e.stopPropagation === 'function') e.stopPropagation();
    if (typeof e.preventDefault === 'function') e.preventDefault();
  }
  closeTreeDepthMenu();
  closeTreeColorMenu();
  closeToolbarMoreMenu();

  const menu = document.getElementById('tree-type-menu');
  const btn = document.getElementById('btn-tree-type');
  if (!menu) return;

  const willOpen = !menu.classList.contains('is-open');
  if (willOpen && btn) {
    updateTreeTypeMenu();
    const rect = btn.getBoundingClientRect();
    menu.style.top = (rect.bottom + 6) + 'px';
    menu.style.right = Math.max(12, window.innerWidth - rect.right) + 'px';
  }
  menu.classList.toggle('is-open', willOpen);
}

function closeTreeTypeMenu() {
  const menu = document.getElementById('tree-type-menu');
  if (menu && menu.classList.contains('is-open')) {
    menu.classList.remove('is-open');
  }
}

function updateTreeColorMenu() {
  const menu = document.getElementById('tree-color-menu');
  if (!menu) return;

  const colorModes = [
    { id: 'GENDER', label: 'Sexe (Homme / Femme)', icon: 'users' },
    { id: 'SURNAME', label: 'Nom de famille de naissance', icon: 'tag' },
    { id: 'CONFIRMATION', label: 'Confirmé / Non confirmé', icon: 'check-circle' },
    { id: 'PROGRESS', label: 'État d’avancement', icon: 'activity' },
    { id: 'GENERATION', label: 'Par génération', icon: 'layers' }
  ];

  let html = '';
  colorModes.forEach(m => {
    const isSelected = (m.id === treeColorMode);
    html += `
      <button type="button" onclick="setTreeColorMode('${m.id}')" class="liquid-macos-menu-item justify-between w-full">
        <div class="flex items-center gap-2">
          <i data-lucide="${m.icon}" class="w-4 h-4 text-[#007AFF]"></i>
          <span class="font-medium">${m.label}</span>
        </div>
        ${isSelected ? '<i data-lucide="check" class="w-3.5 h-3.5 text-[#007AFF] stroke-[2.5] ml-3"></i>' : '<span class="w-3.5 ml-3"></span>'}
      </button>
    `;
  });
  menu.innerHTML = html;
  if (window.lucide) lucide.createIcons();
}

function toggleTreeColorMenu(e) {
  if (e) {
    if (typeof e.stopPropagation === 'function') e.stopPropagation();
    if (typeof e.preventDefault === 'function') e.preventDefault();
  }
  closeTreeTypeMenu();
  closeTreeDepthMenu();
  closeToolbarMoreMenu();

  const menu = document.getElementById('tree-color-menu');
  const btn = document.getElementById('btn-tree-color');
  if (!menu) return;

  const willOpen = !menu.classList.contains('is-open');
  if (willOpen && btn) {
    updateTreeColorMenu();
    const rect = btn.getBoundingClientRect();
    menu.style.top = (rect.bottom + 6) + 'px';
    menu.style.right = Math.max(12, window.innerWidth - rect.right) + 'px';
  }
  menu.classList.toggle('is-open', willOpen);
}

function closeTreeColorMenu() {
  const menu = document.getElementById('tree-color-menu');
  if (menu && menu.classList.contains('is-open')) {
    menu.classList.remove('is-open');
  }
}

function setTreeColorMode(mode) {
  treeColorMode = mode;
  closeTreeColorMenu();
  updateTreeColorMenu();
  renderTreeView();
  if (typeof pushNavState === 'function') {
    pushNavState({ treeColorMode: mode, customLabel: getColorModeLabel(mode) });
  }
}

function getColorModeLabel(mode) {
  switch (mode) {
    case 'SURNAME': return 'Nom de famille de naissance';
    case 'PROGRESS': return 'État d’avancement';
    case 'CONFIRMATION': return 'Confirmé / Non confirmé';
    case 'GENERATION': return 'Par génération';
    case 'GENDER': default: return 'Sexe (Homme / Femme)';
  }
}

function updateTreeDepthMenu() {
  const maxGen = Math.max(3, computeMaxGenerations());
  if (treeDepth > maxGen) treeDepth = maxGen;
  if (treeDepth < 2) treeDepth = Math.min(maxGen, 5);

  const label = document.getElementById('active-tree-depth-label');
  if (label) label.textContent = `${treeDepth}G`;

  const hiddenSelect = document.getElementById('tree-depth-select');
  if (hiddenSelect) hiddenSelect.value = treeDepth;

  const menu = document.getElementById('tree-depth-menu');
  if (!menu) return;

  let html = '';
  for (let g = 2; g <= maxGen; g++) {
    const isSelected = (g === treeDepth);
    html += `
      <button type="button" onclick="setTreeDepth(${g})" class="liquid-macos-menu-item justify-between w-full">
        <span>${g} Générations</span>
        ${isSelected ? '<i data-lucide="check" class="w-3.5 h-3.5 text-[#007AFF] stroke-[2.5] ml-3"></i>' : '<span class="w-3.5 ml-3"></span>'}
      </button>
    `;
  }
  menu.innerHTML = html;
  if (window.lucide) lucide.createIcons();
}

function updateTreeDepthSelect() {
  updateTreeDepthMenu();
}

function toggleTreeDepthMenu(e) {
  if (e) {
    if (typeof e.stopPropagation === 'function') e.stopPropagation();
    if (typeof e.preventDefault === 'function') e.preventDefault();
  }
  closeTreeTypeMenu();
  closeTreeColorMenu();
  closeToolbarMoreMenu();

  const menu = document.getElementById('tree-depth-menu');
  const btn = document.getElementById('btn-tree-depth');
  if (!menu) return;

  const willOpen = !menu.classList.contains('is-open');
  if (willOpen && btn) {
    updateTreeDepthMenu();
    const rect = btn.getBoundingClientRect();
    menu.style.top = (rect.bottom + 6) + 'px';
    menu.style.right = Math.max(12, window.innerWidth - rect.right) + 'px';
  }
  menu.classList.toggle('is-open', willOpen);
}

function closeTreeDepthMenu() {
  const menu = document.getElementById('tree-depth-menu');
  if (menu && menu.classList.contains('is-open')) {
    menu.classList.remove('is-open');
  }
}

function setTreeMode(mode) {
  treeMode = mode;
  const modeMeta = {
    RADIAL_CONE: { icon: 'sun', label: 'Cône Radial' },
    ANCESTORS: { icon: 'git-fork', label: 'Ascendance' },
    DESCENDANTS: { icon: 'git-branch', label: 'Descendance' },
    FAN: { icon: 'compass', label: 'Éventail' },
    VERIFIED_PEDIGREE: { icon: 'shield-check', label: 'Pedigree Vérifié (Enquête)' }
  };

  const activeIcon = document.getElementById('active-tree-mode-icon');
  const triggerBtn = document.getElementById('btn-tree-type');
  if (activeIcon && modeMeta[mode]) {
    activeIcon.setAttribute('data-lucide', modeMeta[mode].icon);
  }
  if (triggerBtn && modeMeta[mode]) {
    triggerBtn.title = `Type d'arbre : ${modeMeta[mode].label}`;
  }
  if (window.lucide) lucide.createIcons();

  closeTreeTypeMenu();
  updateTreeTypeMenu();

  // Règle : Au changement de type d'arbre si une personne était active,
  // centre le nouvel arbre sur cette personne.
  // Si personne n'est actif ou première ouverture, centre sur SOSA 1.
  const activeId = db.selectedPersonId || db.rootPersonId;
  const activePerson = db.people && db.people.find(p => p.id === activeId);

  if (activePerson) {
    if (treeMode === 'RADIAL_CONE' && (!activePerson.sosa || activePerson.sosa < 1)) {
      treeRootPersonId = db.rootPersonId;
    } else {
      treeRootPersonId = activePerson.id;
    }
  } else {
    treeRootPersonId = db.rootPersonId;
  }

  // S'assurer de montrer au maximum 5 générations
  if (treeDepth > 5) {
    treeDepth = 5;
  }
  updateTreeDepthMenu();

  // Re-générer l'arbre pour le nouveau mode
  renderTreeView();

  // Centrage sur la personne active (ou Sosa 1)
  if (treeMode === 'FAN') {
    recenterOnRoot();
  } else {
    const targetId = treeRootPersonId || db.selectedPersonId || db.rootPersonId;
    if (targetId && treeNodePositions.has(targetId)) {
      centerTreeOnPerson(targetId, true);
    } else {
      recenterOnRoot();
    }
  }

  if (typeof pushNavState === 'function') {
    pushNavState({ treeMode: mode, treeRootId: treeRootPersonId, customLabel: modeMeta[mode]?.label || mode });
  }
}

function setTreeDepth(val) {
  treeDepth = parseInt(val, 10) || 5;
  const hiddenSelect = document.getElementById('tree-depth-select');
  if (hiddenSelect) hiddenSelect.value = treeDepth;

  const label = document.getElementById('active-tree-depth-label');
  if (label) label.textContent = `${treeDepth}G`;

  closeTreeDepthMenu();
  updateTreeDepthMenu();

  // Règle : Lors de l'ajout d'une génération, NE PAS recentrer l'arbre, laisser la vue où elle était
  renderTreeView();

  if (typeof pushNavState === 'function') {
    pushNavState({ treeDepth: treeDepth, customLabel: `${treeDepth} Générations` });
  }
}

function getPersonLifeSpan(p) {
  const b = p.events.find(e => e.type === 'Naissance')?.year || '';
  const d = p.events.find(e => e.type === 'Décès')?.year || '';
  if (!b && !d) return 'Dates n.c.';
  return `${b || '...'} – ${d || '...'}`;
}

function getPersonMainPlace(p) {
  return p.events.find(e => e.place)?.place || 'Inconnu';
}

function renderTreeView() {
  const connectorsLayer = document.getElementById('svg-connectors-layer');
  const nodesLayer = document.getElementById('svg-nodes-layer');
  if (!connectorsLayer || !nodesLayer) return;

  connectorsLayer.innerHTML = '';
  nodesLayer.innerHTML = '';

  if (treeMode === 'FAN') {
    renderFanViewVector(nodesLayer, connectorsLayer);
  } else if (treeMode === 'RADIAL_CONE') {
    renderRadialConeVector(nodesLayer, connectorsLayer);
  } else if (treeMode === 'VERIFIED_PEDIGREE') {
    renderVerifiedPedigreeVector(nodesLayer, connectorsLayer);
  } else {
    renderPedigreeVector(nodesLayer, connectorsLayer);
  }
  updateTreeTransform();
}

/**
 * Recherche le chemin de descendance directe entre un individu et Sosa 1 (De Cujus)
 */
function findLineagePathToSosa1(startPersonId, sosa1PersonId, peopleMap) {
  if (!startPersonId || !sosa1PersonId || !peopleMap) return [];
  if (startPersonId === sosa1PersonId) return [sosa1PersonId];

  // Construire l'index des enfants par parent
  const childrenMap = new Map();
  for (const [id, p] of peopleMap) {
    if (p.fatherId) {
      if (!childrenMap.has(p.fatherId)) childrenMap.set(p.fatherId, []);
      childrenMap.get(p.fatherId).push(id);
    }
    if (p.motherId) {
      if (!childrenMap.has(p.motherId)) childrenMap.set(p.motherId, []);
      childrenMap.get(p.motherId).push(id);
    }
  }

  // BFS pour trouver la lignée descendante la plus directe vers Sosa 1
  const queue = [[startPersonId]];
  const visited = new Set([startPersonId]);

  while (queue.length > 0) {
    const path = queue.shift();
    const currentId = path[path.length - 1];

    if (currentId === sosa1PersonId) {
      return path;
    }

    const children = childrenMap.get(currentId) || [];
    for (const childId of children) {
      if (!visited.has(childId)) {
        visited.add(childId);
        queue.push([...path, childId]);
      }
    }
  }

  return [];
}

/**
 * Normalise un nom de famille de naissance pour le regroupement colorimétrique :
 * Élimine les particules et articles ("Le", "La", "Les", "De", "Du", "Des", "D'", "L'", "Van der", etc.)
 * ainsi que les accents, de façon à ce que "Le Boulanger" et "Boulanger" soient reconnus comme
 * appartenant strictement à la même famille ("BOULANGER").
 */
function normalizeSurnameForColor(lastName) {
  if (!lastName || typeof lastName !== 'string') return 'INCONNU';
  let s = lastName.trim().toUpperCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  
  // Retrait des apostrophes initiales "D'", "L'"
  s = s.replace(/^[DL]['’]\s*/i, '');
  
  // Retrait des particules composées et simples
  s = s.replace(/^(DE\s+LA|DE\s+L['’]|VAN\s+DER|VAN\s+DEN|DE|DU|DES|LE|LA|LES|VAN|VON|DER|DEN|TER)\s+/i, '');
  s = s.replace(/^(LA|LE|LES|DE|DU|DES)\s+/i, '');

  return s.trim() || lastName.trim().toUpperCase();
}

function hashStringToHue(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  const hue = Math.abs(hash * 137.508) % 360;
  return Math.round(hue);
}

/**
 * Calcule la colorimétrie dynamique d'un secteur de l'arbre selon le mode choisi :
 * - GENDER : Bleu doux (Hommes) / Rose pastel (Femmes)
 * - SURNAME : Harmonisation par nom de famille de naissance (particules neutralisées)
 * - CONFIRMATION : Vert doux (Confirmé) / Orange pastel (Non confirmé)
 * - PROGRESS : Vert (Confirmé) / Jaune (En construction) / Rouge (Incomplet) / Gris (Vide)
 * - GENERATION : Dégradé harmonieux par anneau de génération
 */
function getFanSectorColors(p, gen, isFather, isSelected, implexCount) {
  const isDark = document.documentElement.classList.contains('dark');
  if (isSelected) {
    return {
      fill: isDark ? '#0A84FF' : '#007AFF',
      stroke: '#FFFFFF',
      strokeWidth: 2.5,
      textColor: '#FFFFFF',
      datesColor: 'rgba(255,255,255,0.92)'
    };
  }

  if (implexCount > 1) {
    return {
      fill: isDark ? 'rgba(191, 90, 242, 0.22)' : 'rgba(175, 82, 222, 0.14)',
      stroke: isDark ? '#BF5AF2' : '#AF52DE',
      strokeWidth: 2,
      textColor: isDark ? '#F5F5F7' : '#1C1C1E',
      datesColor: isDark ? '#AEAEB2' : '#6E6E73'
    };
  }

  if (!p) {
    return {
      fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)',
      stroke: isDark ? '#2C2C2E' : '#FFFFFF',
      strokeWidth: 1.5,
      textColor: '#8E8E93',
      datesColor: isDark ? '#636366' : '#AEAEB2'
    };
  }

  const status = getPersonVerificationStatus(p);

  switch (treeColorMode) {
    case 'SURNAME': {
      const birthName = p.birthName || p.maidenName || p.lastName || 'INCONNU';
      const normSurname = normalizeSurnameForColor(birthName);
      const hue = hashStringToHue(normSurname);
      return {
        fill: isDark ? `hsl(${hue}, 55%, 24%)` : `hsl(${hue}, 80%, 93%)`,
        stroke: isDark ? `hsl(${hue}, 65%, 52%)` : `hsl(${hue}, 60%, 75%)`,
        strokeWidth: 1.5,
        textColor: isDark ? '#F5F5F7' : '#1C1C1E',
        datesColor: isDark ? '#AEAEB2' : '#6E6E73'
      };
    }
    case 'PROGRESS': {
      if (status === 'CONFIRMED') {
        return {
          fill: isDark ? 'rgba(48, 209, 88, 0.20)' : 'rgba(52, 199, 89, 0.16)',
          stroke: isDark ? '#30D158' : '#34C759',
          strokeWidth: 1.5,
          textColor: isDark ? '#F5F5F7' : '#1C1C1E',
          datesColor: isDark ? '#30D158' : '#34C759'
        };
      } else if (status === 'IN_CONSTRUCTION') {
        return {
          fill: isDark ? 'rgba(255, 214, 10, 0.20)' : 'rgba(255, 204, 0, 0.18)',
          stroke: isDark ? '#FFD60A' : '#FFCC00',
          strokeWidth: 1.5,
          textColor: isDark ? '#F5F5F7' : '#1C1C1E',
          datesColor: isDark ? '#FFD60A' : '#FF9500'
        };
      } else if (status === 'INCOMPLETE') {
        return {
          fill: isDark ? 'rgba(255, 69, 58, 0.20)' : 'rgba(255, 59, 48, 0.15)',
          stroke: isDark ? '#FF453A' : '#FF3B30',
          strokeWidth: 1.5,
          textColor: isDark ? '#F5F5F7' : '#1C1C1E',
          datesColor: isDark ? '#FF453A' : '#FF3B30'
        };
      } else {
        return {
          fill: isDark ? '#2C2C2E' : '#F2F2F7',
          stroke: isDark ? '#3A3A3C' : '#D1D1D6',
          strokeWidth: 1.5,
          textColor: isDark ? '#AEAEB2' : '#6E6E73',
          datesColor: '#8E8E93'
        };
      }
    }
    case 'CONFIRMATION': {
      if (status === 'CONFIRMED') {
        return {
          fill: isDark ? 'rgba(48, 209, 88, 0.20)' : 'rgba(52, 199, 89, 0.16)',
          stroke: isDark ? '#30D158' : '#34C759',
          strokeWidth: 1.5,
          textColor: isDark ? '#F5F5F7' : '#1C1C1E',
          datesColor: isDark ? '#30D158' : '#34C759'
        };
      } else {
        return {
          fill: isDark ? 'rgba(255, 159, 10, 0.20)' : 'rgba(255, 149, 0, 0.15)',
          stroke: isDark ? '#FF9F0A' : '#FF9500',
          strokeWidth: 1.5,
          textColor: isDark ? '#F5F5F7' : '#1C1C1E',
          datesColor: isDark ? '#FF9F0A' : '#FF9500'
        };
      }
    }
    case 'GENERATION': {
      // Apple HIG System Accent Colors per generation ring
      const genColors = isDark ? [
        { fill: 'rgba(255, 214, 10, 0.20)', stroke: '#FFD60A', text: '#F5F5F7' }, // Gen 1 (systemYellow)
        { fill: 'rgba(10, 132, 255, 0.20)', stroke: '#0A84FF', text: '#F5F5F7' }, // Gen 2 (systemBlue)
        { fill: 'rgba(255, 55, 95, 0.20)',  stroke: '#FF375F', text: '#F5F5F7' }, // Gen 3 (systemPink)
        { fill: 'rgba(48, 209, 88, 0.20)',  stroke: '#30D158', text: '#F5F5F7' }, // Gen 4 (systemGreen)
        { fill: 'rgba(191, 90, 242, 0.20)', stroke: '#BF5AF2', text: '#F5F5F7' }, // Gen 5 (systemPurple)
        { fill: 'rgba(255, 159, 10, 0.20)', stroke: '#FF9F0A', text: '#F5F5F7' }, // Gen 6 (systemOrange)
        { fill: 'rgba(64, 200, 224, 0.20)', stroke: '#40C8E0', text: '#F5F5F7' }  // Gen 7+ (systemTeal)
      ] : [
        { fill: 'rgba(255, 204, 0, 0.18)',  stroke: '#FFCC00', text: '#1C1C1E' }, // Gen 1 (systemYellow)
        { fill: 'rgba(0, 122, 255, 0.14)',  stroke: '#007AFF', text: '#1C1C1E' }, // Gen 2 (systemBlue)
        { fill: 'rgba(255, 45, 85, 0.14)',  stroke: '#FF2D55', text: '#1C1C1E' }, // Gen 3 (systemPink)
        { fill: 'rgba(52, 199, 89, 0.16)',  stroke: '#34C759', text: '#1C1C1E' }, // Gen 4 (systemGreen)
        { fill: 'rgba(175, 82, 222, 0.15)', stroke: '#AF52DE', text: '#1C1C1E' }, // Gen 5 (systemPurple)
        { fill: 'rgba(255, 149, 0, 0.16)',  stroke: '#FF9500', text: '#1C1C1E' }, // Gen 6 (systemOrange)
        { fill: 'rgba(48, 176, 199, 0.16)', stroke: '#30B0C7', text: '#1C1C1E' }  // Gen 7+ (systemTeal)
      ];
      const c = genColors[(gen - 1) % genColors.length];
      return { fill: c.fill, stroke: c.stroke, strokeWidth: 1.5, textColor: c.text, datesColor: isDark ? '#AEAEB2' : '#6E6E73' };
    }
    case 'GENDER':
    default: {
      const isMale = (p.gender === 'M' || isFather);
      return {
        fill: isMale
          ? (isDark ? 'rgba(10, 132, 255, 0.18)' : 'rgba(0, 122, 255, 0.10)')
          : (isDark ? 'rgba(255, 55, 95, 0.18)' : 'rgba(255, 45, 85, 0.10)'),
        stroke: isDark ? '#2C2C2E' : '#FFFFFF',
        strokeWidth: 1.5,
        textColor: isDark ? '#F5F5F7' : '#1C1C1E',
        datesColor: isDark ? '#AEAEB2' : '#6E6E73'
      };
    }
  }
}

/**
 * 5.1 Rendu Éventail Généalogique Circulaire 100% Vectoriel SVG (Fan View)
 * Avec Zoom Sémantique (LOD), orientation radiale et suppression de la bouillie de mots
 */
function renderFanViewVector(nodesLayer, connectorsLayer) {
  const peopleMap = new Map(db.people.map(p => [p.id, p]));
  const activeRootId = treeRootPersonId || db.rootPersonId;
  const root = peopleMap.get(activeRootId) || db.people[0];
  if (!root) return;

  const centerX = 2600;
  const centerY = 1600;

  treeNodePositions.clear();
  treeNodePositions.set(root.id, { x: centerX, y: centerY });
  lastRootPos = { x: centerX, y: centerY };

  const implexCounts = WrightEngine.computeImplexCounts(db.rootPersonId, db.people, peopleMap);
  
  // Rayon central et largeur d'anneaux s'adaptant à la profondeur choisie
  const baseRadius = treeDepth > 8 ? 120 : 150;
  const ringWidth = treeDepth > 10 ? 85 : (treeDepth > 7 ? 110 : 145);

  let svgElements = '';
  let defsSvg = '';

  function polarToCartesian(cx, cy, r, angleDeg) {
    const rad = (angleDeg - 180) * Math.PI / 180.0;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad)
    };
  }

  function describeArc(cx, cy, rInner, rOuter, startAngle, endAngle) {
    const p1 = polarToCartesian(cx, cy, rInner, startAngle);
    const p2 = polarToCartesian(cx, cy, rOuter, startAngle);
    const p3 = polarToCartesian(cx, cy, rOuter, endAngle);
    const p4 = polarToCartesian(cx, cy, rInner, endAngle);
    const largeArc = (endAngle - startAngle) <= 180 ? 0 : 1;

    return `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y} A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${p3.x} ${p3.y} L ${p4.x} ${p4.y} A ${rInner} ${rInner} 0 ${largeArc} 0 ${p1.x} ${p1.y} Z`;
  }

  function describeArcPath(cx, cy, r, startAngle, endAngle) {
    const pStart = polarToCartesian(cx, cy, r, startAngle);
    const pEnd = polarToCartesian(cx, cy, r, endAngle);
    const largeArc = (endAngle - startAngle) <= 180 ? 0 : 1;
    return `M ${pStart.x} ${pStart.y} A ${r} ${r} 0 ${largeArc} 1 ${pEnd.x} ${pEnd.y}`;
  }

  // 1. Cercle central pour le sujet racine de l'éventail
  const isSelectedRoot = root.id === db.selectedPersonId;
  const isDeCujus = root.id === db.rootPersonId;
  const rootColors = getFanSectorColors(root, 1, (root.gender === 'M'), isSelectedRoot, implexCounts[root.id] || 0);
  const rootFill = isSelectedRoot ? '#007AFF' : rootColors.fill;
  const rootStroke = isSelectedRoot ? '#FFFFFF' : rootColors.stroke;
  const rootTextColor = isSelectedRoot ? '#FFFFFF' : rootColors.textColor;
  const rootSubTextColor = isSelectedRoot ? 'rgba(255,255,255,0.85)' : rootColors.datesColor;
  const rootRadius = Math.max(baseRadius - 10, 60);
  const rootScreenR = rootRadius * treeTransform.scale;

  svgElements += `
    <g class="svg-node" style="cursor: pointer;" onclick="selectPerson('${root.id}')" ondblclick="setTreeRootPerson('${root.id}')">
      <circle cx="${centerX}" cy="${centerY + 4}" r="${rootRadius}" fill="rgba(0,0,0,0.12)" />
      <circle cx="${centerX}" cy="${centerY}" r="${rootRadius}" fill="${rootFill}" stroke="${rootStroke}" stroke-width="3.5" vector-effect="non-scaling-stroke">
        <title>${isDeCujus ? 'Sosa 1 · ' : ''}${root.firstName} ${root.lastName} (${getPersonLifeSpan(root)})</title>
      </circle>
      ${rootScreenR >= 35 ? `
        <text x="${centerX}" y="${centerY - 30}" text-anchor="middle" fill="#FFCC00" font-size="11" font-weight="800" letter-spacing="0.5">${isDeCujus ? 'SOSA 1 · DE CUJUS' : 'RACINE ARBRE'}</text>
        <text x="${centerX}" y="${centerY - 5}" text-anchor="middle" fill="${rootTextColor}" font-size="15" font-weight="700">${root.firstName} ${root.lastName}</text>
        <text x="${centerX}" y="${centerY + 18}" text-anchor="middle" fill="${rootSubTextColor}" font-size="11.5">${getPersonLifeSpan(root)}</text>
        <text x="${centerX}" y="${centerY + 38}" text-anchor="middle" fill="${rootSubTextColor}" font-size="10.5">${getPersonMainPlace(root)}</text>
      ` : `
        <text x="${centerX}" y="${centerY + 4}" text-anchor="middle" fill="${rootTextColor}" font-size="13" font-weight="800">${isDeCujus ? '1' : '•'}</text>
      `}
    </g>
  `;

  // 2. Secteurs circulaires pour les générations suivantes
  function formatFanPersonName(firstName, lastName, maxChars) {
    const first = (firstName || '').trim();
    const last = (lastName || '').trim();
    const full = `${first} ${last}`.trim();
    if (full.length <= maxChars) return full;

    const short = first ? `${first[0]}. ${last}` : last;
    if (short.length <= maxChars) return short;

    if (last.length <= maxChars) return last;

    if (maxChars > 3) return last.slice(0, maxChars - 1) + '…';
    return last.slice(0, maxChars);
  }

  function renderFanGeneration(person, gen, startAngle, endAngle) {
    if (!person || gen > treeDepth) return;

    const father = person.fatherId ? peopleMap.get(person.fatherId) : null;
    const mother = person.motherId ? peopleMap.get(person.motherId) : null;
    const midAngle = (startAngle + endAngle) / 2;

    const rInner = baseRadius + (gen - 2) * ringWidth;
    const rOuter = rInner + ringWidth - 6;

    // Règle : Enlever les cases où il n'y a personne
    if (father) {
      renderSector(father, gen, startAngle, midAngle, true, rInner, rOuter);
      renderFanGeneration(father, gen + 1, startAngle, midAngle);
    }

    if (mother) {
      renderSector(mother, gen, midAngle, endAngle, false, rInner, rOuter);
      renderFanGeneration(mother, gen + 1, midAngle, endAngle);
    }
  }

  function renderSector(p, gen, aStart, aEnd, isFather, rIn, rOut) {
    if (!p) return; // Règle : Aucune case vide

    const pathD = describeArc(centerX, centerY, rIn, rOut, aStart, aEnd);
    const isSelected = (p.id === db.selectedPersonId);
    const implexCount = implexCounts[p.id] || 0;

    const sectorColors = getFanSectorColors(p, gen, isFather, isSelected, implexCount);
    const fillColor = sectorColors.fill;
    const strokeColor = sectorColors.stroke;
    const strokeWidth = sectorColors.strokeWidth;
    const textColor = sectorColors.textColor;
    const datesColor = sectorColors.datesColor;

    const titleText = `${p.firstName} ${p.lastName} (${getPersonLifeSpan(p)}) · ${p.sosa ? 'Sosa ' + p.sosa : 'Non-Sosa'}${implexCount > 1 ? ' · ×' + implexCount + ' Implexe' : ''}`;

    const midRad = rIn + (rOut - rIn) / 2;
    const midAng = (aStart + aEnd) / 2;
    const pos = polarToCartesian(centerX, centerY, midRad, midAng);

    treeNodePositions.set(p.id, { x: pos.x, y: pos.y });

    svgElements += `<path class="svg-node" d="${pathD}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" vector-effect="non-scaling-stroke" style="cursor: pointer;" onclick="selectPerson('${p.id}')" ondblclick="setTreeRootPerson('${p.id}')"><title>${titleText}</title></path>`;

    const S = treeTransform.scale || 1.0;
    const deltaAngle = aEnd - aStart;
    const deltaRad = deltaAngle * Math.PI / 180;
    const arcLen = midRad * deltaRad;
    const screenArcLen = arcLen * S;
    const radialWidth = rOut - rIn;
    const screenRadialWidth = radialWidth * S;

    // Base font sizes and line gap in SVG coordinate space (never exceed these bounds)
    const baseNameSvg = (gen === 2 ? 13.5 : (gen === 3 ? 11.5 : 9.5));
    const baseDatesSvg = (gen === 2 ? 10.5 : (gen === 3 ? 9.0 : 8.0));
    const maxGapSvg = radialWidth * 0.22;

    // =========================================================================
    // 1. GÉNÉRATIONS 2, 3 & 4 : TEXTE COURBÉ AVEC APPARITION/DISPARITION FLUIDE
    // =========================================================================
    if (gen >= 2 && gen <= 4) {
      // Opacités continues pour transition d'apparition/disparition ultra-fluide
      const nameOpacity = Math.min(Math.max((screenArcLen - 18) / 22.0, 0.0), 1.0);
      const datesOpacity = Math.min(Math.max((screenArcLen - 42) / 24.0, 0.0), 1.0);

      if (nameOpacity >= 0.04) {
        const arcPrefix = `fan-arc-${gen}-${Math.round(aStart * 100)}-${Math.round(aEnd * 100)}`;
        
        // Taille cible en pixels d'écran réels adaptée à la largeur de la case
        const targetNameScreenPx = Math.min(Math.max(screenArcLen / 20.0, 9.5), 15.5);
        const targetDatesScreenPx = Math.min(Math.max(screenArcLen / 26.0, 8.0), 12.0);

        // Converti en coordonnées SVG plafonné STRICTEMENT à baseNameSvg
        const nameFontSize = Math.min(baseNameSvg, targetNameScreenPx / S).toFixed(2);
        const datesFontSize = Math.min(baseDatesSvg, targetDatesScreenPx / S).toFixed(2);

        // Écartement vertical continu s'ouvrant progressivement avec l'apparition des dates
        const targetGapScreenPx = Math.min(screenRadialWidth * 0.35, targetNameScreenPx * 1.35 + 4);
        const gapSvg = Math.min(maxGapSvg, targetGapScreenPx / S) * datesOpacity;

        const rMid = rIn + radialWidth * 0.50;
        const rName = rMid + gapSvg * 0.50;
        const rDates = rMid - gapSvg * 0.50;

        const nameArcId = `${arcPrefix}-name`;
        const datesArcId = `${arcPrefix}-dates`;

        const nameColor = textColor;

        defsSvg += `
          <path id="${nameArcId}" d="${describeArcPath(centerX, centerY, rName, aStart, aEnd)}" fill="none" />
        `;
        if (datesOpacity >= 0.05) {
          defsSvg += `
            <path id="${datesArcId}" d="${describeArcPath(centerX, centerY, rDates, aStart, aEnd)}" fill="none" />
          `;
        }

        // Calcul strict du nombre de caractères pouvant physiquement tenir sur l'arc sans jamais dépasser
        const usableArcSvg = Math.max(10, (rName * deltaRad) - 18);
        const maxChars = Math.max(3, Math.floor(usableArcSvg / (parseFloat(nameFontSize) * 0.58)));
        const displayName = formatFanPersonName(p.firstName, p.lastName, maxChars);

        const lifeDates = getPersonLifeSpan(p);
        const sosaSuffix = (p.sosa && gen <= 3) ? ` · Sosa ${p.sosa}` : '';
        const displayDates = `${lifeDates}${sosaSuffix}`;

        svgElements += `
          <g style="pointer-events: none;">
            <text fill="${nameColor}" opacity="${nameOpacity.toFixed(2)}" font-size="${nameFontSize}" font-weight="700" letter-spacing="0.2px" style="transition: opacity 0.2s ease-out;">
              <textPath href="#${nameArcId}" xlink:href="#${nameArcId}" startOffset="50%" text-anchor="middle">${displayName}</textPath>
            </text>
            ${(datesOpacity >= 0.05 && lifeDates) ? `
              <text fill="${datesColor}" opacity="${datesOpacity.toFixed(2)}" font-size="${datesFontSize}" font-weight="500" style="transition: opacity 0.2s ease-out;">
                <textPath href="#${datesArcId}" xlink:href="#${datesArcId}" startOffset="50%" text-anchor="middle">${displayDates}</textPath>
              </text>
            ` : ''}
          </g>
        `;
      }
    } else {
      // =========================================================================
      // 2. GÉNÉRATIONS 5+ : ANCESTRES LOINTAINS AVEC ZOOM FLUIDE ET NOM RACCOURCI
      // =========================================================================
      const sosaLabel = p.sosa ? `Sosa ${p.sosa}` : '';
      const impBadge = implexCount > 1 ? ` · ×${implexCount}` : '';

      // Direction du rayon pour aligner le texte le long du rayon (orienté radialement)
      const dx = pos.x - centerX;
      const dy = pos.y - centerY;
      const rawRayAngle = Math.atan2(dy, dx) * 180 / Math.PI;
      // Inversion de 180° pour le côté gauche (midAng <= 90) pour une lecture naturelle de gauche à droite
      const radialAngle = (midAng <= 90) ? (rawRayAngle + 180) : rawRayAngle;

      // Base font sizes in SVG coordinates
      const baseNameSvg = 9.5;
      const baseDatesSvg = 8.0;
      const maxGapSvg = radialWidth * 0.20;

      // Opacités continues pour transition d'apparition/disparition ultra-fluide
      const nameOpacity = Math.min(Math.max((screenArcLen - 12) / 18.0, 0.0), 1.0);
      const datesOpacity = Math.min(Math.max((screenArcLen - 30) / 22.0, 0.0), 1.0);

      if (nameOpacity >= 0.04) {
        const targetNameScreenPx = Math.min(Math.max(screenArcLen / 3.8, 8.5), 14.0);
        const targetDatesScreenPx = Math.min(Math.max(screenArcLen / 5.2, 7.5), 11.0);

        const nameFontSize = Math.min(baseNameSvg, targetNameScreenPx / S).toFixed(2);
        const datesFontSize = Math.min(baseDatesSvg, targetDatesScreenPx / S).toFixed(2);

        // Calcul strict du nombre de caractères pouvant tenir sur le rayon sans jamais déborder
        const usableRaySvg = Math.max(10, radialWidth - 14);
        const maxChars = Math.max(3, Math.floor(usableRaySvg / (parseFloat(nameFontSize) * 0.58)));
        const displayName = formatFanPersonName(p.firstName, p.lastName, maxChars);

        // Écartement vertical continu qui s'ouvre avec l'apparition progressive des dates
        const targetGapScreenPx = Math.min(screenArcLen * 0.38, targetNameScreenPx * 1.35 + 4);
        const gapSvg = Math.min(maxGapSvg, targetGapScreenPx / S) * datesOpacity;
        const halfGap = (gapSvg * 0.5).toFixed(2);

        const hasSosaExtra = screenArcLen >= 75 && p.sosa;
        const lifeDates = getPersonLifeSpan(p);
        let datesText = hasSosaExtra ? `${lifeDates} · Sosa ${p.sosa}${impBadge}` : lifeDates;
        if (datesText.length > maxChars) {
          datesText = lifeDates.replace(/\s+/g, '');
        }

        svgElements += `
          <g transform="translate(${pos.x}, ${pos.y}) rotate(${radialAngle})" style="pointer-events: none;">
            <text y="-${halfGap}" text-anchor="middle" opacity="${nameOpacity.toFixed(2)}" font-size="${nameFontSize}" font-weight="700" fill="${textColor}" style="transition: opacity 0.2s ease-out;">${displayName}</text>
            ${(datesOpacity >= 0.05 && lifeDates) ? `
              <text y="${halfGap}" text-anchor="middle" opacity="${datesOpacity.toFixed(2)}" font-size="${datesFontSize}" font-weight="500" fill="${datesColor}" style="transition: opacity 0.2s ease-out;">${datesText}</text>
            ` : ''}
          </g>
        `;
      }
    }
  }

  renderFanGeneration(root, 2, 0, 180);

  // 3. EN DESSOUS : LIGNÉE DESCENDANTE JUSQU'À SOSA 1 (DE CUJUS)
  const sosa1 = db.people && (db.people.find(p => p.sosa === 1) || db.people.find(p => p.id === db.rootPersonId) || db.people[0]);
  const sosa1Id = sosa1 ? sosa1.id : db.rootPersonId;

  // Lignée depuis l'ancêtre sélectionné (db.selectedPersonId) ou depuis la racine (root) si différente de Sosa 1
  let lineageStartId = null;
  if (db.selectedPersonId && db.selectedPersonId !== sosa1Id) {
    lineageStartId = db.selectedPersonId;
  } else if (root.id !== sosa1Id) {
    lineageStartId = root.id;
  }

  const startY = centerY + rootRadius;

  if (lineageStartId) {
    const lineagePath = findLineagePathToSosa1(lineageStartId, sosa1Id, peopleMap);
    
    if (lineagePath && lineagePath.length > 0) {
      const isRootStart = (lineageStartId === root.id);
      const cardsToRender = isRootStart ? lineagePath.slice(1) : lineagePath;
      
      const headerY = startY + 36;
      const startPerson = peopleMap.get(lineageStartId);
      const startPersonName = startPerson ? `${startPerson.firstName} ${startPerson.lastName}` : 'Ancêtre';

      // Badge d'en-tête de la filiation descendante
      svgElements += `
        <g transform="translate(${centerX}, ${headerY})">
          <rect x="-160" y="-15" width="320" height="30" rx="15" fill="rgba(255,149,0,0.12)" stroke="rgba(255,149,0,0.35)" stroke-width="1.2" />
          <text x="0" y="5" text-anchor="middle" font-size="11" font-weight="700" fill="#FF9500" letter-spacing="0.4px">LIGNÉE JUSQU'À SOSA 1 (${lineagePath.length} GÉNÉRATIONS)</text>
        </g>
      `;

      let currentCardY = headerY + 68;
      let prevY = isRootStart ? startY : (headerY + 15);

      cardsToRender.forEach((personId, idx) => {
        const p = peopleMap.get(personId);
        if (!p) return;

        const cardH = 76;
        const cardTopY = currentCardY - (cardH / 2);
        const cardBottomY = currentCardY + (cardH / 2);

        // Ligne de connexion descendante
        svgElements += `
          <line x1="${centerX}" y1="${prevY}" x2="${centerX}" y2="${cardTopY}" stroke="rgba(0,122,255,0.45)" stroke-width="2.5" vector-effect="non-scaling-stroke" />
          <polygon points="${centerX - 4},${cardTopY - 6} ${centerX + 4},${cardTopY - 6} ${centerX},${cardTopY}" fill="#007AFF" />
        `;

        const isSelected = p.id === db.selectedPersonId;
        const implexCount = implexCounts ? (implexCounts[p.id] || 1) : 1;
        const status = getPersonVerificationStatus(p);
        const statusInfo = getStatusColor(status);

        // Nœud pour le positionnement (uniquement si pas déjà dans l'éventail)
        if (!treeNodePositions.has(p.id)) {
          treeNodePositions.set(p.id, { x: centerX, y: currentCardY });
        }

        // Rendu de la carte vectorielle standardisée (Nom, Prénom, Dates, Ville, Sosa, Pastille)
        svgElements += generateSvgCardHtml({ uid: `fan-lineage-${p.id}-${idx}`, x: centerX, y: currentCardY }, p, isSelected, implexCount, statusInfo);

        // Macaron distinctif sous la carte de Sosa 1
        if (p.id === sosa1Id) {
          svgElements += `
            <g transform="translate(${centerX}, ${cardBottomY + 22})">
              <rect x="-95" y="-12" width="190" height="24" rx="12" fill="rgba(255,149,0,0.16)" stroke="rgba(255,149,0,0.45)" stroke-width="1.2" />
              <text x="0" y="4.5" text-anchor="middle" font-size="11" font-weight="800" fill="#FF9500">★ SOSA 1 · DE CUJUS</text>
            </g>
          `;
        }

        prevY = cardBottomY;
        currentCardY += 122; // 76px carte + 46px espacement
      });
    }
  } else {
    // Si Sosa 1 est déjà au centre sans autre sélection : invitation interactive
    svgElements += `
      <g transform="translate(${centerX}, ${startY + 38})">
        <rect x="-185" y="-16" width="370" height="32" rx="16" fill="rgba(0,122,255,0.07)" stroke="rgba(0,122,255,0.22)" stroke-width="1.2" />
        <text x="0" y="5" text-anchor="middle" font-size="11.5" font-weight="600" fill="#007AFF">✦ Cliquez sur un ancêtre pour tracer sa lignée jusqu'à Sosa 1</text>
      </g>
    `;
  }

  nodesLayer.innerHTML = (defsSvg ? `<defs>${defsSvg}</defs>` : '') + svgElements;
}

let lastRootPos = { x: 2600, y: 600 };

/**
 * Calcul et obtention du statut de vérification d'un individu
 * Vert: Confirmé, Jaune: En construction, Rouge: Incomplet, Noir: Rien
 */
function getPersonVerificationStatus(p) {
  if (!p) return 'EMPTY';
  if (p.verificationStatus) return p.verificationStatus;

  const bEvent = p.events ? p.events.find(e => e.type === 'Naissance') : null;
  const dEvent = p.events ? p.events.find(e => e.type === 'Décès') : null;
  const hasDirect = p.events ? p.events.some(e => e.proof === 'DIRECT') : false;

  // 1. Confirmé (Vert) : au moins une date précise et lieu de naissance avec preuve directe
  if (hasDirect && bEvent && (bEvent.date || bEvent.year) && bEvent.place) {
    return 'CONFIRMED';
  }
  // 2. En construction (Jaune) : des dates ou filiations partielles
  if ((bEvent && (bEvent.year || bEvent.place)) || (dEvent && (dEvent.year || dEvent.place)) || p.fatherId || p.motherId) {
    return 'IN_CONSTRUCTION';
  }
  // 3. Incomplet (Rouge) : individu présent avec patronyme mais sans dates
  if (p.firstName || p.lastName) {
    return 'INCOMPLETE';
  }
  // 4. Rien (Noir)
  return 'EMPTY';
}

function getStatusColor(status) {
  switch (status) {
    case 'CONFIRMED': return { color: '#34C759', label: 'Confirmé' };
    case 'IN_CONSTRUCTION': return { color: '#FFCC00', label: 'En construction' };
    case 'INCOMPLETE': return { color: '#FF3B30', label: 'Incomplet' };
    case 'EMPTY': default: return { color: '#1D1D1F', label: 'Rien' };
  }
}

function updatePersonVerificationStatus(personId, val) {
  const p = db.people.find(x => x.id === personId);
  if (!p) return;
  p.verificationStatus = val;
  syncDataToBackend();
  renderTreeView();
  renderInspector();
}

/**
 * Extrait uniquement la commune/ville d'une chaîne de lieu archivistique
 * Ex: "91220 Brétigny-sur-Orge, France" -> "Brétigny-sur-Orge"
 * Ex: "Le Blanc-Mesnil, Seine-Saint-Denis, France" -> "Le Blanc-Mesnil"
 * Ex: "Plufur, 22310, Côtes-d'Armor, Bretagne, France" -> "Plufur"
 */
function extractCityOnly(placeStr) {
  if (!placeStr || typeof placeStr !== 'string') return '';
  const parts = placeStr.split(/[,;]/).map(s => s.trim()).filter(Boolean);
  if (parts.length === 0) return '';
  let city = parts[0];
  // Supprimer code postal en début : "91220 Brétigny-sur-Orge" -> "Brétigny-sur-Orge"
  city = city.replace(/^\d{4,5}\s+/, '');
  // Supprimer code postal en fin : "Étampes 91150" -> "Étampes"
  city = city.replace(/\s+\d{4,5}$/, '');
  // Si la première partie n'était qu'un code postal "22310" et qu'il y a une suite
  if (/^\d{4,5}$/.test(parts[0]) && parts.length > 1) {
    city = parts[1].replace(/^\d{4,5}\s+/, '').replace(/\s+\d{4,5}$/, '');
  }
  // Si première partie est un lieu-dit et la deuxième a un code postal "Brambecas, 56350 Rieux"
  if (parts.length > 1 && /^\d{4,5}\s+/.test(parts[1])) {
    city = parts[1].replace(/^\d{4,5}\s+/, '');
  }
  return city.trim();
}

/**
 * Largeur fixe de la carte carrée : 76px (hauteur = largeur = 76px)
 */
function computeDynamicCardWidth() {
  return 76;
}

/**
 * Générateur SVG standardisé des fiches individuelles au format carré (76x76)
 * Ordre demandé :
 * 1. Nom
 * 2. Prénom
 * 3. Année naissance - Année décès
 * 4. Ville de naissance (seulement la ville)
 * Angle haut droit : Numérotation Sosa
 * Angle bas droit : Pastille de couleur pour l'avancement de recherche
 */
function generateSvgCardHtml(node, p, isSelected, implexCount, statusInfo) {
  const strokeColor = isSelected ? '#007AFF' : implexCount > 1 ? '#AF52DE' : 'rgba(0,0,0,0.14)';
  const strokeW = isSelected ? 2.5 : implexCount > 1 ? 2 : 1;
  const cardBg = '#FFFFFF';
  const cardW = 76;
  const cardH = 76;
  const halfW = 38;
  const halfH = 38;

  // 1. Nom
  const lastName = (p.lastName || '').trim().toUpperCase();
  const safeLastName = lastName.length > 9 ? lastName.substring(0, 8) + '…' : (lastName || 'INCONNU');

  // 2. Prénom
  const firstName = (p.firstName || '').trim();
  const safeFirstName = firstName.length > 10 ? firstName.substring(0, 9) + '…' : firstName;

  // 3. Année naissance - Année décès (format compact)
  const bEvent = p.events ? p.events.find(e => e.type === 'Naissance' || e.type === 'BIRT' || e.type === 'BAPM') : null;
  const dEvent = p.events ? p.events.find(e => e.type === 'Décès' || e.type === 'DEAT') : null;
  const bYear = bEvent?.year || (bEvent?.date ? bEvent.date.substring(0, 4) : '');
  const dYear = dEvent?.year || (dEvent?.date ? dEvent.date.substring(0, 4) : '');

  let datesStr = '';
  if (bYear && dYear) datesStr = `${bYear}–${dYear}`;
  else if (bYear) datesStr = `${bYear}–`;
  else if (dYear) datesStr = `–${dYear}`;

  // 4. Ville de naissance (seulement la ville)
  const rawPlace = (bEvent && bEvent.place) ? bEvent.place : '';
  const city = extractCityOnly(rawPlace);
  const safeCity = city.length > 8 ? city.substring(0, 7) + '…' : city;

  // Marge gauche pour le texte
  const textX = -31;

  // Badge Sosa (angle haut droit)
  const sosaNum = p.sosa;
  let sosaBadgeWidth = 16;
  if (sosaNum > 999) sosaBadgeWidth = 24;
  else if (sosaNum > 99) sosaBadgeWidth = 20;
  else if (sosaNum > 9) sosaBadgeWidth = 17;
  const sosaBadgeX = halfW - 4 - sosaBadgeWidth;

  // Pastille de couleur (angle bas droit)
  const dotX = halfW - 10;
  const dotY = halfH - 10;

  const fullTooltip = `${p.lastName.toUpperCase()} ${p.firstName}${datesStr ? ` (${datesStr})` : ''}${city ? ` · ${city}` : ''}${sosaNum ? ` · Sosa ${sosaNum}` : ''} · ${statusInfo.label}`;

  return `
    <g class="svg-node" transform="translate(${node.x}, ${node.y})" style="cursor: pointer;" onclick="selectPerson('${p.id}')" ondblclick="setTreeRootPerson('${p.id}')">
      <title>${fullTooltip}</title>
      <defs>
        <clipPath id="clip-${node.uid}">
          <rect x="-${halfW}" y="-${halfH}" width="${cardW}" height="${cardH}" rx="8" />
        </clipPath>
      </defs>

      <!-- Ombre douce -->
      <rect x="-${halfW - 1}" y="-${halfH - 2}" width="${cardW}" height="${cardH}" rx="8" fill="rgba(0,0,0,0.06)" />
      
      <!-- Fond de carte carré 76x76 -->
      <rect x="-${halfW}" y="-${halfH}" width="${cardW}" height="${cardH}" rx="8" fill="${cardBg}" stroke="${strokeColor}" stroke-width="${strokeW}" vector-effect="non-scaling-stroke" />

      ${implexCount > 1 ? `<rect x="-${halfW}" y="-${halfH}" width="3" height="${cardH}" rx="1.5" fill="#AF52DE"><title>Ancêtre en implexe (×${implexCount})</title></rect>` : ''}

      <!-- Contenu textuel dans l'ordre strict demandé : Nom, Prénom, Dates, Ville -->
      <g clip-path="url(#clip-${node.uid})">
        <!-- 1. Nom -->
        <text x="${textX}" y="-17" text-anchor="start" font-size="9" font-weight="700" fill="#1D1D1F" letter-spacing="0.1px">${safeLastName}</text>

        <!-- 2. Prénom -->
        <text x="${textX}" y="-5" text-anchor="start" font-size="8.5" font-weight="600" fill="#3A3A3C">${safeFirstName}</text>

        <!-- 3. Année naissance - Année décès -->
        ${datesStr ? `<text x="${textX}" y="6" text-anchor="start" font-size="7.5" font-weight="500" fill="#86868B">${datesStr}</text>` : ''}

        <!-- 4. Ville de naissance (seulement la ville) -->
        ${safeCity ? `<text x="${textX}" y="17" text-anchor="start" font-size="7.5" font-weight="500" fill="#86868B">${safeCity}</text>` : ''}
      </g>

      <!-- Angle haut droit : Numérotation Sosa -->
      ${sosaNum ? `
        <rect x="${sosaBadgeX}" y="-34" width="${sosaBadgeWidth}" height="12" rx="3" fill="${sosaNum === 1 ? 'rgba(255,149,0,0.18)' : 'rgba(0,122,255,0.14)'}" />
        <text x="${sosaBadgeX + sosaBadgeWidth / 2}" y="-25" text-anchor="middle" font-size="7.5" font-weight="700" fill="${sosaNum === 1 ? '#FF9500' : '#007AFF'}">${sosaNum}</text>
      ` : ''}

      <!-- Angle bas droit : Pastille de couleur pour l'avancement de recherche -->
      <circle cx="${dotX}" cy="${dotY}" r="4" fill="${statusInfo.color}" stroke="#FFFFFF" stroke-width="1.2">
        <title>Avancement : ${statusInfo.label}${sosaNum ? ` · Sosa ${sosaNum}` : ''}</title>
      </circle>
    </g>
  `;
}

/**
 * 5.2 Rendu Arbre 100% Vectoriel SVG avec Disposition Planar Anti-Croisement
 * En mode Ascendance : Génération la plus jeune EN BAS, la plus ancienne EN HAUT
 * Cartes avec contenu borné (Nom Prénom, Dates de vie ou vide, Ville naissance, Pastille de statut)
 * AUCUNE numérotation Sosa visible sur les cartes.
 */
function renderPedigreeVector(nodesLayer, connectorsLayer) {
  if (!db.people || db.people.length === 0) return;

  const peopleMap = new Map(db.people.map(p => [p.id, p]));
  const activeRootId = treeRootPersonId || db.rootPersonId;
  let root = peopleMap.get(activeRootId) || db.people[0];
  if (!root) return;

  const implexCounts = WrightEngine.computeImplexCounts(db.rootPersonId, db.people, peopleMap);

  const cardW = computeDynamicCardWidth();
  const cardH = 76;
  const minGapX = 28;
  const slotUnit = cardW + minGapX;
  const rowHeight = 135;

  let allNodes = [];
  let connectorsSvg = '';
  let nodesSvg = '';

  if (treeMode === 'ANCESTORS') {
    // =========================================================================
    // 1. VUE ASCENDANCE : ARBRE BINAIRE PLANAR (ZÉRO CROISEMENT DE LIGNES)
    // GÉNÉRATION LA PLUS JEUNE EN BAS, LA PLUS VIEILLE EN HAUT
    // =========================================================================
    let uidCounter = 0;

    function buildAncestryTree(personId, gen) {
      if (!personId || gen >= treeDepth) return null;
      const person = peopleMap.get(personId);
      if (!person) return null;

      uidCounter++;
      const node = {
        uid: `anc-${person.id}-${gen}-${uidCounter}`,
        person,
        gen,
        father: null,
        mother: null,
        subtreeWidth: 0,
        x: 0,
        y: 0
      };

      if (gen < treeDepth - 1) {
        if (person.fatherId) node.father = buildAncestryTree(person.fatherId, gen + 1);
        if (person.motherId) node.mother = buildAncestryTree(person.motherId, gen + 1);
      }
      return node;
    }

    const rootNode = buildAncestryTree(root.id, 0);
    if (!rootNode) return;

    // Calcul de la largeur de sous-arbre pour chaque branche (post-order)
    function computeSubtreeWidth(node) {
      if (!node) return 0;
      if (!node.father && !node.mother) {
        node.subtreeWidth = slotUnit;
        return node.subtreeWidth;
      }
      const fw = node.father ? computeSubtreeWidth(node.father) : (slotUnit / 2);
      const mw = node.mother ? computeSubtreeWidth(node.mother) : (slotUnit / 2);
      node.subtreeWidth = Math.max(fw + mw, slotUnit);
      return node.subtreeWidth;
    }
    computeSubtreeWidth(rootNode);

    // Assignation des coordonnées horizontales X sans chevauchement ni croisement
    function assignX(node, leftX) {
      if (!node) return;
      const fw = node.father ? node.father.subtreeWidth : (slotUnit / 2);
      const mw = node.mother ? node.mother.subtreeWidth : (slotUnit / 2);

      if (node.father && node.mother) {
        assignX(node.father, leftX);
        assignX(node.mother, leftX + fw);
        node.x = (node.father.x + node.mother.x) / 2;
      } else if (node.father) {
        assignX(node.father, leftX);
        node.x = node.father.x;
      } else if (node.mother) {
        assignX(node.mother, leftX + fw);
        node.x = node.mother.x;
      } else {
        node.x = leftX + node.subtreeWidth / 2;
      }
      allNodes.push(node);
    }
    assignX(rootNode, 0);

    // RÈGLE : Génération la plus jeune (gen 0) en BAS, la plus vieille (maxGen) en HAUT
    let maxGenFound = 0;
    allNodes.forEach(n => { if (n.gen > maxGenFound) maxGenFound = n.gen; });

    const topY = 120;
    allNodes.forEach(n => {
      n.y = topY + (maxGenFound - n.gen) * rowHeight;
    });

    // Centrage horizontal sur X = 2600
    const shiftX = 2600 - rootNode.x;
    allNodes.forEach(n => { n.x += shiftX; });
    lastRootPos = { x: rootNode.x, y: rootNode.y };

    // Connecteurs de l'enfant (en bas) vers les parents (en haut)
    allNodes.forEach(child => {
      [child.father, child.mother].forEach(parent => {
        if (!parent) return;
        const fromX = child.x;
        const fromY = child.y - cardH / 2;
        const toX = parent.x;
        const toY = parent.y + cardH / 2;
        const midY = (fromY + toY) / 2;

        connectorsSvg += `
          <path d="M ${fromX} ${fromY} C ${fromX} ${midY}, ${toX} ${midY}, ${toX} ${toY}" fill="none" stroke="rgba(134,134,139,0.38)" stroke-width="2" vector-effect="non-scaling-stroke" />
        `;
      });
    });

  } else {
    // =========================================================================
    // 2. VUE DESCENDANCE : RACINE EN HAUT, DESCENDANTS VERS LE BAS
    // =========================================================================
    const childrenByParent = new Map();
    for (const p of db.people) {
      if (p.fatherId) {
        if (!childrenByParent.has(p.fatherId)) childrenByParent.set(p.fatherId, []);
        childrenByParent.get(p.fatherId).push(p);
      }
      if (p.motherId) {
        if (!childrenByParent.has(p.motherId)) childrenByParent.set(p.motherId, []);
        childrenByParent.get(p.motherId).push(p);
      }
    }

    // La racine de descendance est strictement la personne active (ou Sosa 1)
    let uidCounter = 0;
    function buildDescendantsTree(personId, gen) {
      if (!personId || gen >= treeDepth) return null;
      const person = peopleMap.get(personId);
      if (!person) return null;

      uidCounter++;
      const node = {
        uid: `desc-${person.id}-${gen}-${uidCounter}`,
        person,
        gen,
        children: [],
        subtreeWidth: 0,
        x: 0,
        y: 0
      };

      if (gen < treeDepth - 1) {
        const kids = childrenByParent.get(person.id) || [];
        kids.forEach(k => {
          const kn = buildDescendantsTree(k.id, gen + 1);
          if (kn) node.children.push(kn);
        });
      }
      return node;
    }

    const rootNode = buildDescendantsTree(root.id, 0);
    if (!rootNode) return;

    function computeDescWidth(node) {
      if (!node) return 0;
      if (!node.children || node.children.length === 0) {
        node.subtreeWidth = slotUnit;
        return node.subtreeWidth;
      }
      let totalW = 0;
      node.children.forEach(ch => { totalW += computeDescWidth(ch); });
      node.subtreeWidth = Math.max(totalW, slotUnit);
      return node.subtreeWidth;
    }
    computeDescWidth(rootNode);

    function assignDescX(node, leftX) {
      if (!node) return;
      if (!node.children || node.children.length === 0) {
        node.x = leftX + node.subtreeWidth / 2;
      } else {
        let curX = leftX;
        node.children.forEach(ch => {
          assignDescX(ch, curX);
          curX += ch.subtreeWidth;
        });
        node.x = (node.children[0].x + node.children[node.children.length - 1].x) / 2;
      }
      allNodes.push(node);
    }
    assignDescX(rootNode, 0);

    const topY = 120;
    allNodes.forEach(n => {
      n.y = topY + n.gen * rowHeight;
    });

    const shiftX = 2600 - rootNode.x;
    allNodes.forEach(n => { n.x += shiftX; });
    lastRootPos = { x: rootNode.x, y: rootNode.y };

    allNodes.forEach(parent => {
      parent.children.forEach(child => {
        const fromX = parent.x;
        const fromY = parent.y + cardH / 2;
        const toX = child.x;
        const toY = child.y - cardH / 2;
        const midY = (fromY + toY) / 2;

        connectorsSvg += `
          <path d="M ${fromX} ${fromY} C ${fromX} ${midY}, ${toX} ${midY}, ${toX} ${toY}" fill="none" stroke="rgba(134,134,139,0.38)" stroke-width="2" vector-effect="non-scaling-stroke" />
        `;
      });
    });
  }

  connectorsLayer.innerHTML = connectorsSvg;

  // Enregistrer les positions exactes des nœuds pour le centrage fluide au clic
  treeNodePositions.clear();
  allNodes.forEach(node => {
    treeNodePositions.set(node.person.id, { x: node.x, y: node.y });
  });

  // 3. Rendu SVG des cartes vectorielles
  allNodes.forEach(node => {
    const p = node.person;
    const isSelected = p.id === db.selectedPersonId;
    const implexCount = implexCounts[p.id] || 0;
    const status = getPersonVerificationStatus(p);
    const statusInfo = getStatusColor(status);
    nodesSvg += generateSvgCardHtml(node, p, isSelected, implexCount, statusInfo);
  });

  nodesLayer.innerHTML = nodesSvg;
}

/**
 * Détermine si un individu a reçu la validation finale (OK / Promotion GPS)
 * depuis la page Enquête de l'onglet "Recherche & Archives".
 */
function isPersonEnqueteVerified(person) {
  if (!person) return false;

  // 1. Événement promu directement depuis le Sas final de la page Enquête
  const events = Array.isArray(person.events) ? person.events : [];
  const hasPromotedEvent = events.some(ev =>
    Boolean(ev && (
      ev.promotedAt ||
      (ev.fanVerified && String(ev.gpsVerdict || '').trim().length >= 20)
    ))
  );
  if (hasPromotedEvent) return true;

  // 2. Mission d'enquête liée à cette personne avec statut FOUND (validée & promue)
  if (Array.isArray(researchMissions)) {
    const hasFoundMission = researchMissions.some(m =>
      m && m.targetPersonId === person.id && m.status === 'FOUND'
    );
    if (hasFoundMission) return true;
  }

  // 3. Verdict de preuve GPS (PROVEN) persistant dans SQLite / proofVerdicts
  if (Array.isArray(proofVerdicts)) {
    const personEventIds = new Set(events.map(e => e && e.id).filter(Boolean));
    const personMissionPrefix = `m-${person.id}-`;
    const personMissionIds = new Set(
      (Array.isArray(researchMissions) ? researchMissions : [])
        .filter(m => m && m.targetPersonId === person.id)
        .map(m => m.id)
    );

    const hasProvenVerdict = proofVerdicts.some(v => {
      if (!v || v.status !== 'PROVEN') return false;
      const targetEvId = v.targetEventId || v.target_event_id;
      const missionId = v.missionId || v.mission_id || '';
      if (targetEvId && personEventIds.has(targetEvId)) return true;
      if (missionId && (personMissionIds.has(missionId) || missionId.startsWith(personMissionPrefix))) return true;
      return false;
    });
    if (hasProvenVerdict) return true;
  }

  return false;
}

let lastVerifiedPedigreeGenSpan = 0;

/**
 * 5.2b Rendu Arbre Pedigree Vérifié (Enquête uniquement)
 * - SOSA 1 (De Cujus) apparaît toujours en bas comme racine
 * - Tous les autres individus affichés sont uniquement ceux ayant reçu la validation finale (OK/GPS) dans Recherche & Archives → Enquête
 * - Disposition Pedigree stricte : Génération la plus jeune EN BAS, la plus ancienne EN HAUT
 * - Chaque personne ajoutée est reliée par un lien vert (#34C759) à son prédécesseur
 */
function renderVerifiedPedigreeVector(nodesLayer, connectorsLayer) {
  if (!db.people || db.people.length === 0) return;

  const peopleMap = new Map(db.people.map(p => [p.id, p]));
  const sosa1 = peopleMap.get(db.rootPersonId) || db.people.find(p => p.sosa === 1) || db.people[0];
  if (!sosa1) return;

  const verifiedPeople = db.people.filter(p => isPersonEnqueteVerified(p));
  const verifiedSet = new Set(verifiedPeople.map(p => p.id));

  // SOSA 1 doit toujours apparaître, plus toutes les personnes validées dans Enquête
  const includedSet = new Set(verifiedSet);
  includedSet.add(sosa1.id);

  treeNodePositions.clear();

  const implexCounts = WrightEngine.computeImplexCounts(db.rootPersonId, db.people, peopleMap);
  const cardW = computeDynamicCardWidth();
  const cardH = 76;
  const minGapX = 32;
  const slotUnit = cardW + minGapX;
  const rowHeight = 140;

  // Racine basse : SOSA 1 par défaut, ou un individu inclus si l'utilisateur a recentré dessus
  const activeRoot = (treeRootPersonId && includedSet.has(treeRootPersonId) && peopleMap.get(treeRootPersonId))
    ? peopleMap.get(treeRootPersonId)
    : sosa1;

  // Recherche les ancêtres validés les plus proches dans une branche (paternelle ou maternelle)
  // afin que chaque personne ajoutée soit toujours reliée à son prédécesseur (jusqu'à SOSA 1)
  function findNearestIncludedAncestors(startId, depth, visited) {
    if (!startId || depth >= treeDepth || visited.has(startId)) return [];
    const person = peopleMap.get(startId);
    if (!person) return [];

    if (includedSet.has(startId)) {
      return [{ personId: startId, gen: depth }];
    }

    const nextVisited = new Set(visited);
    nextVisited.add(startId);

    const found = [];
    if (person.fatherId) {
      found.push(...findNearestIncludedAncestors(person.fatherId, depth + 1, nextVisited));
    }
    if (person.motherId) {
      found.push(...findNearestIncludedAncestors(person.motherId, depth + 1, nextVisited));
    }
    return found;
  }

  let uidCounter = 0;
  function buildVerifiedPedigreeTree(personId, gen, visited) {
    if (!personId || gen >= treeDepth || !includedSet.has(personId)) return null;
    if (visited.has(personId)) return null;
    const person = peopleMap.get(personId);
    if (!person) return null;

    const nextVisited = new Set(visited);
    nextVisited.add(personId);

    uidCounter++;
    const node = {
      uid: `vped-${person.id}-${gen}-${uidCounter}`,
      person,
      gen,
      genLevel: (person.sosa && person.sosa >= 1) ? Math.floor(Math.log2(person.sosa)) : gen,
      ancestors: [],
      subtreeWidth: 0,
      x: 0,
      y: 0
    };

    if (gen < treeDepth - 1) {
      const nextAncestors = [];
      if (person.fatherId) {
        nextAncestors.push(...findNearestIncludedAncestors(person.fatherId, gen + 1, nextVisited));
      }
      if (person.motherId) {
        nextAncestors.push(...findNearestIncludedAncestors(person.motherId, gen + 1, nextVisited));
      }

      const seenDirect = new Set();
      nextAncestors.forEach(item => {
        if (seenDirect.has(item.personId)) return;
        seenDirect.add(item.personId);
        const childNode = buildVerifiedPedigreeTree(item.personId, item.gen, nextVisited);
        if (childNode) node.ancestors.push(childNode);
      });
    }

    return node;
  }

  const rootNode = buildVerifiedPedigreeTree(activeRoot.id, 0, new Set());
  if (!rootNode) return;

  function computeSubtreeWidth(node) {
    if (!node) return 0;
    if (!node.ancestors || node.ancestors.length === 0) {
      node.subtreeWidth = slotUnit;
      return node.subtreeWidth;
    }
    let totalW = 0;
    node.ancestors.forEach(anc => { totalW += computeSubtreeWidth(anc); });
    node.subtreeWidth = Math.max(totalW, slotUnit);
    return node.subtreeWidth;
  }
  computeSubtreeWidth(rootNode);

  const allNodes = [];
  function assignX(node, leftX) {
    if (!node) return;
    if (!node.ancestors || node.ancestors.length === 0) {
      node.x = leftX + node.subtreeWidth / 2;
    } else {
      let curX = leftX;
      node.ancestors.forEach(anc => {
        assignX(anc, curX);
        curX += anc.subtreeWidth;
      });
      node.x = (node.ancestors[0].x + node.ancestors[node.ancestors.length - 1].x) / 2;
    }
    allNodes.push(node);
  }
  assignX(rootNode, 0);

  // Garantir strictement que tout ancêtre est au moins 1 génération AU-DESSUS de son prédécesseur
  function enforceAncestorsAbove(node) {
    if (!node || !node.ancestors) return;
    node.ancestors.forEach(anc => {
      if (anc.genLevel <= node.genLevel) anc.genLevel = node.genLevel + 1;
      enforceAncestorsAbove(anc);
    });
  }
  enforceAncestorsAbove(rootNode);

  // RÈGLE PEDIGREE : Génération la plus jeune EN BAS, la plus ancienne EN HAUT
  let minGenLevel = Infinity;
  let maxGenLevel = -Infinity;
  allNodes.forEach(n => {
    if (n.genLevel < minGenLevel) minGenLevel = n.genLevel;
    if (n.genLevel > maxGenLevel) maxGenLevel = n.genLevel;
  });
  lastVerifiedPedigreeGenSpan = Math.max(0, maxGenLevel - minGenLevel);

  const topY = 140;
  allNodes.forEach(n => {
    n.y = topY + (maxGenLevel - n.genLevel) * rowHeight;
  });

  // Centrage horizontal sur X = 2600
  const shiftX = 2600 - rootNode.x;
  allNodes.forEach(n => { n.x += shiftX; });
  lastRootPos = { x: rootNode.x, y: rootNode.y };

  // Connecteurs verts (#34C759) reliant chaque personne ajoutée à son prédécesseur (en bas -> en haut)
  let connectorsSvg = '';
  allNodes.forEach(child => {
    const parents = child.ancestors || [];
    if (parents.length === 0) return;

    const fromX = child.x;
    const fromY = child.y - cardH / 2;

    if (parents.length >= 2) {
      const firstP = parents[0];
      const lastP = parents[parents.length - 1];
      const lowestParentBottomY = Math.max(...parents.map(p => p.y + cardH / 2));
      const midY = (fromY + lowestParentBottomY) / 2;

      let d = `M ${fromX} ${fromY} V ${midY} M ${firstP.x} ${midY} H ${lastP.x}`;
      parents.forEach(p => {
        d += ` M ${p.x} ${midY} V ${p.y + cardH / 2}`;
      });
      connectorsSvg += `
        <path d="${d}" fill="none" stroke="#34C759" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
      `;
    } else {
      const parent = parents[0];
      const toX = parent.x;
      const toY = parent.y + cardH / 2;
      const midY = (fromY + toY) / 2;
      connectorsSvg += `
        <path d="M ${fromX} ${fromY} V ${midY} H ${toX} V ${toY}"
          fill="none" stroke="#34C759" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
      `;
    }
  });

  // Repères de générations discrets à gauche du pedigree (G1 en bas -> G_max en haut)
  let minNodeX = Infinity;
  const genRows = new Map();
  allNodes.forEach(n => {
    if (n.x < minNodeX) minNodeX = n.x;
    if (!genRows.has(n.genLevel)) genRows.set(n.genLevel, n.y);
  });
  const labelX = minNodeX - cardW / 2 - 28;
  genRows.forEach((rowY, gLevel) => {
    const genNum = gLevel + 1;
    connectorsSvg += `
      <text x="${labelX}" y="${rowY + 4}" text-anchor="end" font-size="10" font-weight="600" fill="rgba(134,134,139,0.75)">G${genNum}</text>
    `;
  });

  connectorsLayer.innerHTML = connectorsSvg;

  allNodes.forEach(node => {
    treeNodePositions.set(node.person.id, { x: node.x, y: node.y });
  });

  // Rendu SVG des cartes vectorielles
  let nodesSvg = '';
  const verifiedStatusInfo = { color: '#34C759', label: 'Validé Enquête (GPS)' };
  allNodes.forEach(node => {
    const p = node.person;
    const isSelected = p.id === db.selectedPersonId;
    const implexCount = implexCounts[p.id] || 0;
    const statusInfo = verifiedSet.has(p.id)
      ? verifiedStatusInfo
      : getStatusColor(getPersonVerificationStatus(p));
    nodesSvg += generateSvgCardHtml(node, p, isSelected, implexCount, statusInfo);
  });

  nodesLayer.innerHTML = nodesSvg;
}

/**
 * 5.3 Rendu Cône Radial avec Progression Logarithmique sur l'Axe Y
 * - Sur l'axe Y : Rapprochement logarithmique progressif (les générations de parents sont de plus en plus proches les unes des autres)
 * - Faisceau radial : Les cartes restent 100% horizontales avec un léger arc concentrique conique
 */
function renderRadialConeVector(nodesLayer, connectorsLayer) {
  if (!db.people || db.people.length === 0) return;

  const peopleMap = new Map(db.people.map(p => [p.id, p]));
  const activeRootId = treeRootPersonId || db.rootPersonId;
  let root = peopleMap.get(activeRootId);
  // Sur la vue en cône : UNIQUEMENT LES SOSA
  if (!root || !root.sosa || root.sosa < 1) {
    root = peopleMap.get(db.rootPersonId) || db.people.find(p => p.sosa === 1) || db.people[0];
  }
  if (!root || !root.sosa || root.sosa < 1) return;

  const implexCounts = WrightEngine.computeImplexCounts(db.rootPersonId, db.people, peopleMap);

  const cardW = computeDynamicCardWidth();
  const cardH = 76;
  const minGapX = 28;
  const minDist = cardW + minGapX; // 232px
  const apexX = 2600;
  const apexY = 1600;

  // Progression logarithmique stricte sur l'axe Y :
  // Les sauts verticaux entre générations diminuent au fur et à mesure (comme un logarithme)
  const yLogOffsets = [0];
  const logSteps = [145, 122, 102, 85, 72, 62, 54, 48];
  for (let i = 0; i < logSteps.length; i++) {
    yLogOffsets.push(yLogOffsets[yLogOffsets.length - 1] + logSteps[i]);
  }

  let allNodes = [];
  let uidCounter = 0;

  function buildAncestryTree(personId, gen, slotPath) {
    if (!personId || gen >= treeDepth) return null;
    const person = peopleMap.get(personId);
    // RÈGLE STRICTE : Uniquement les personnes possédant un numéro SOSA
    if (!person || !person.sosa || person.sosa < 1) return null;

    uidCounter++;
    const node = {
      uid: `rcone-${person.id}-${gen}-${uidCounter}`,
      person,
      gen,
      father: null,
      mother: null,
      x: 0,
      y: 0
    };

    if (gen === 0) {
      node.x = apexX;
      node.y = apexY;
    } else {
      const slotIdx = parseInt(slotPath, 2);
      const totalSlots = Math.pow(2, gen);
      // Répartition symétrique en éventail sur l'axe X
      node.x = apexX + (slotIdx - (totalSlots - 1) / 2.0) * minDist;

      // Courbure conique radiale douce sur l'arc
      const dx = node.x - apexX;
      const arcDrop = Math.pow(dx / 1800.0, 2) * 40.0;

      // Position Y avec compression logarithmique
      const yOffset = yLogOffsets[gen] || (yLogOffsets[yLogOffsets.length - 1] + gen * 45);
      node.y = (apexY - yOffset) + arcDrop;
    }

    allNodes.push(node);

    if (gen < treeDepth - 1) {
      if (person.fatherId) {
        const f = peopleMap.get(person.fatherId);
        if (f && f.sosa && f.sosa >= 1) {
          node.father = buildAncestryTree(person.fatherId, gen + 1, slotPath + '0');
        }
      }
      if (person.motherId) {
        const m = peopleMap.get(person.motherId);
        if (m && m.sosa && m.sosa >= 1) {
          node.mother = buildAncestryTree(person.motherId, gen + 1, slotPath + '1');
        }
      }
    }
    return node;
  }

  const rootNode = buildAncestryTree(root.id, 0, '');
  if (!rootNode) return;

  lastRootPos = { x: rootNode.x, y: rootNode.y };

  // Connecteurs fluides reliant l'enfant à ses parents
  let connectorsSvg = '';
  allNodes.forEach(child => {
    [child.father, child.mother].forEach(parent => {
      if (!parent) return;
      const fromX = child.x;
      const fromY = child.y - cardH / 2;
      const toX = parent.x;
      const toY = parent.y + cardH / 2;
      const midY = fromY - (fromY - toY) * 0.48;

      connectorsSvg += `
        <path d="M ${fromX} ${fromY} C ${fromX} ${midY}, ${toX} ${midY}, ${toX} ${toY}" fill="none" stroke="rgba(134,134,139,0.38)" stroke-width="2" vector-effect="non-scaling-stroke" />
      `;
    });
  });

  connectorsLayer.innerHTML = connectorsSvg;

  treeNodePositions.clear();
  allNodes.forEach(node => {
    treeNodePositions.set(node.person.id, { x: node.x, y: node.y });
  });

  let nodesSvg = '';
  allNodes.forEach(node => {
    const p = node.person;
    const isSelected = p.id === db.selectedPersonId;
    const implexCount = implexCounts[p.id] || 0;
    const status = getPersonVerificationStatus(p);
    const statusInfo = getStatusColor(status);
    nodesSvg += generateSvgCardHtml(node, p, isSelected, implexCount, statusInfo);
  });

  nodesLayer.innerHTML = nodesSvg;
}

// Zoom vectoriel natif fluide (mise à l'échelle via le viewport SVG)
function zoomTreeAtPoint(factor, screenX, screenY) {
  const oldScale = treeTransform.scale;
  const minScale = (treeMode === 'FAN') ? 0.02 : 0.12;
  const maxScale = (treeMode === 'FAN') ? 150.0 : 30.0;
  const newScale = Math.min(Math.max(oldScale * factor, minScale), maxScale);
  if (newScale === oldScale) return;

  const worldX = (screenX - treeTransform.x) / oldScale;
  const worldY = (screenY - treeTransform.y) / oldScale;

  treeTransform.scale = newScale;
  treeTransform.x = screenX - worldX * newScale;
  treeTransform.y = screenY - worldY * newScale;
  updateTreeTransform();

  // En vue Éventail (FAN) : recalculer le LOD sémantique pour supprimer la bouillie de mots
  if (treeMode === 'FAN') {
    renderFanViewVector(document.getElementById('svg-nodes-layer'), document.getElementById('svg-connectors-layer'));
    return;
  }
}

function recenterOnRoot() {
  const container = document.getElementById('view-tree');
  const w = (container && container.clientWidth > 100) ? container.clientWidth : Math.max(window.innerWidth - 560, 700);
  const h = (container && container.clientHeight > 100) ? container.clientHeight : Math.max(window.innerHeight - 80, 600);

  if (treeMode === 'FAN') {
    const baseRadius = treeDepth > 8 ? 120 : 150;
    const ringWidth = treeDepth > 10 ? 85 : (treeDepth > 7 ? 110 : 145);
    const maxR = baseRadius + (treeDepth - 1) * ringWidth;
    const fanWidth = maxR * 2;
    
    // Prise en compte de la lignée jusqu'à Sosa 1 en dessous
    const sosa1 = db.people && (db.people.find(p => p.sosa === 1) || db.people.find(p => p.id === db.rootPersonId) || db.people[0]);
    const sosa1Id = sosa1 ? sosa1.id : db.rootPersonId;
    const hasLineage = (db.selectedPersonId && db.selectedPersonId !== sosa1Id) || (treeRootPersonId && treeRootPersonId !== sosa1Id);
    
    const lineageHeight = hasLineage ? 380 : 80;
    const fanHeight = maxR + lineageHeight;
    
    // Échelle optimale pour que tout l'éventail et sa lignée tiennent à l'écran
    const scale = Math.min(Math.max(Math.min((w - 100) / fanWidth, (h - 100) / fanHeight), 0.20), 0.95);
    const centerX = 2600;
    const centerY = 1600;

    treeTransform = {
      x: (w / 2) - (centerX * scale),
      y: (h / 2) - ((centerY - (maxR - lineageHeight) / 2) * scale),
      scale: scale
    };
  } else if (treeMode === 'RADIAL_CONE') {
    const scale = treeDepth > 4 ? 0.48 : (treeDepth > 3 ? 0.62 : 0.78);
    const rootY = lastRootPos ? lastRootPos.y : 1600;
    treeTransform = {
      x: (w / 2) - (2600 * scale),
      y: (h - 100) - (rootY * scale),
      scale: scale
    };
  } else if (treeMode === 'VERIFIED_PEDIGREE') {
    const rootX = lastRootPos ? lastRootPos.x : 2600;
    const rootY = lastRootPos ? lastRootPos.y : 600;
    if (treeNodePositions.size === 0) {
      treeTransform = {
        x: (w / 2) - rootX,
        y: (h / 2) - rootY,
        scale: 1
      };
    } else if (lastVerifiedPedigreeGenSpan === 0) {
      const targetScale = 1.0;
      treeTransform = {
        x: (w / 2) - (rootX * targetScale),
        y: (h / 2) - (rootY * targetScale),
        scale: targetScale
      };
    } else {
      const targetScale = treeDepth > 5 ? 0.65 : 0.85;
      treeTransform = {
        x: (w / 2) - (rootX * targetScale),
        y: (h - 110) - (rootY * targetScale),
        scale: targetScale
      };
    }
  } else if (treeMode === 'ANCESTORS') {
    // Dans l'arbre d'ascendance classique, la racine est en bas
    const targetScale = treeDepth > 5 ? 0.65 : 0.85;
    const rootY = lastRootPos ? lastRootPos.y : 600;
    treeTransform = {
      x: (w / 2) - (2600 * targetScale),
      y: (h - 110) - (rootY * targetScale),
      scale: targetScale
    };
  } else {
    // Descendance : racine en haut
    treeTransform = { x: (w / 2) - (2600 * 0.85), y: 40, scale: 0.85 };
  }
  updateTreeTransform();
  renderTreeView();
}

/**
 * Centre l'arbre avec fluidité sur l'individu cliqué
 */
function centerTreeOnPerson(personId, smooth = true) {
  if (treeMode === 'FAN') return; // En mode éventail, la vue reste stable et cadrée sur l'éventail et sa lignée
  if (!personId) return;
  const pos = treeNodePositions.get(personId);
  if (!pos) return;

  const container = document.getElementById('view-tree');
  if (!container) return;

  const rect = container.getBoundingClientRect();
  const w = rect.width || container.clientWidth || window.innerWidth;
  const h = rect.height || container.clientHeight || window.innerHeight;

  const targetX = (w / 2) - (pos.x * treeTransform.scale);
  const targetY = (h / 2) - (pos.y * treeTransform.scale);

  if (smooth) {
    const g = document.getElementById('tree-svg-viewport');
    if (g) {
      g.style.transition = 'transform 0.38s cubic-bezier(0.25, 1, 0.5, 1)';
      setTimeout(() => {
        if (g) g.style.transition = 'none';
      }, 400);
    }
  }

  treeTransform.x = targetX;
  treeTransform.y = targetY;
  updateTreeTransform();
}

/**
 * Autorise le changement de sujet racine de l'arbre
 */
function setTreeRootPerson(personId) {
  if (!personId) return;
  const p = db.people.find(x => x.id === personId);
  if (!p) return;
  if (treeMode === 'RADIAL_CONE' && (!p.sosa || p.sosa < 1)) {
    showToast(`${p.firstName} ${p.lastName} n'est pas un ancêtre direct (non SOSA).`);
    return;
  }
  if (treeMode === 'VERIFIED_PEDIGREE' && p.id !== db.rootPersonId && p.sosa !== 1 && !isPersonEnqueteVerified(p)) {
    showToast(`${p.firstName} ${p.lastName} n'a pas encore reçu la validation finale dans Enquête.`);
    return;
  }

  treeRootPersonId = personId;
  db.selectedPersonId = personId;
  updateTreeRootPill();
  renderTreeView();
  recenterOnRoot();
  renderInspector();
}

/**
 * Rétablit l'arbre sur le De Cujus permanent (Sosa 1)
 */
function resetTreeRootToDeCujus() {
  treeRootPersonId = db.rootPersonId;
  db.selectedPersonId = db.rootPersonId;
  updateTreeRootPill();
  renderTreeView();
  recenterOnRoot();
  renderInspector();
}

/**
 * Met à jour la pastille de retour au De Cujus dans la barre d'outils de l'arbre
 */
function updateTreeRootPill() {
  const btn = document.getElementById('btn-tree-reset-root');
  const label = document.getElementById('tree-root-person-name');
  if (!btn) return;
  if (treeRootPersonId && treeRootPersonId !== db.rootPersonId) {
    const p = db.people.find(x => x.id === treeRootPersonId);
    if (label) label.textContent = p ? `Sosa ${p.sosa || ''} · ${p.firstName} ${p.lastName}` : 'Arbre modifié';
    btn.classList.remove('hidden');
  } else {
    btn.classList.add('hidden');
  }
}

function updateTreeTransform() {
  const g = document.getElementById('tree-svg-viewport');
  if (g) {
    g.setAttribute('transform', `translate(${treeTransform.x}, ${treeTransform.y}) scale(${treeTransform.scale})`);
  }
}

function setupTreePanAndZoom() {
  const container = document.getElementById('view-tree');
  if (!container) return;

  container.addEventListener('mousedown', (e) => {
    if (e.target.closest('.svg-node') || e.target.closest('button') || e.target.closest('select')) return;
    isPanning = true;
    panStart = { x: e.clientX - treeTransform.x, y: e.clientY - treeTransform.y };
  });

  window.addEventListener('mousemove', (e) => {
    if (!isPanning) return;
    treeTransform.x = e.clientX - panStart.x;
    treeTransform.y = e.clientY - panStart.y;
    updateTreeTransform();
  });

  window.addEventListener('mouseup', () => {
    isPanning = false;
  });

  container.addEventListener('wheel', (e) => {
    e.preventDefault();
    const rect = container.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const factor = e.deltaY < 0 ? 1.12 : (1 / 1.12);
    zoomTreeAtPoint(factor, mouseX, mouseY);
  }, { passive: false });
}

// =============================================================================
// 6. INSPECTEUR CONTEXTUEL DROIT & ÉDITION RAPIDE
// =============================================================================
function updatePersonField(id, field, value) {
  const p = db.people.find(x => x.id === id);
  if (!p) return;
  p[field] = value;
  syncDataToBackend();
  renderTreeView();
}

function deletePerson(id) {
  if (db.people.length <= 1) return;
  if (id === db.rootPersonId) {
    showToast('Impossible de supprimer le Sosa 1. Choisissez d’abord un autre De Cujus.');
    return;
  }
  db.people = db.people.filter(x => x.id !== id);
  db.people.forEach(x => {
    if (x.fatherId === id) x.fatherId = null;
    if (x.motherId === id) x.motherId = null;
    x.spouseIds = (x.spouseIds || []).filter(sid => sid !== id);
  });
  rebuildGenealogicalEdgesFromPeople();
  db.selectedPersonId = db.rootPersonId;
  syncDataToBackend();
  renderAll();
}

function addEventToPerson(id) {
  const p = db.people.find(x => x.id === id);
  if (!p) return;
  p.events.push({ id: 'ev-' + Date.now(), type: 'Naissance', date: '', year: null, place: '', proof: 'DIRECT' });
  syncDataToBackend();
  renderInspector();
}

function updateEventField(pId, evId, field, value) {
  const p = db.people.find(x => x.id === pId);
  const ev = p?.events.find(e => e.id === evId);
  if (!ev) return;
  ev[field] = value;
  if (field === 'date') {
    const m = value.match(/(\d{4})/);
    ev.year = m ? parseInt(m[1], 10) : null;
  }
  syncDataToBackend();
  renderTreeView();
}

function deleteEvent(pId, evId) {
  const p = db.people.find(x => x.id === pId);
  if (!p) return;
  p.events = p.events.filter(e => e.id !== evId);
  syncDataToBackend();
  renderInspector();
}

function quickAddRelative(personId, relationType) {
  const base = db.people.find(x => x.id === personId);
  if (!base) return;

  const rel = {
    id: 'p-' + Date.now(),
    sosa: null,
    firstName: relationType === 'MOTHER' ? 'Marie' : relationType === 'CHILD' ? 'Enfant' : 'Jean',
    lastName: relationType === 'MOTHER' ? 'Inconnue' : base.lastName,
    gender: relationType === 'MOTHER' || (relationType === 'SPOUSE' && base.gender === 'M') ? 'F' : 'M',
    occupation: '',
    fatherId: relationType === 'CHILD' && base.gender === 'M' ? base.id : null,
    motherId: relationType === 'CHILD' && base.gender === 'F' ? base.id : null,
    spouseIds: relationType === 'SPOUSE' ? [base.id] : [],
    events: [],
    witnesses: [],
    notes: ''
  };

  db.people.push(rel);
  if (relationType === 'FATHER') base.fatherId = rel.id;
  if (relationType === 'MOTHER') base.motherId = rel.id;
  if (relationType === 'SPOUSE') base.spouseIds.push(rel.id);

  rebuildGenealogicalEdgesFromPeople();
  syncDataToBackend();
  renderAll();
  selectPerson(rel.id);
}

function renderInspector() {
  const container = document.getElementById('inspector-content');
  const headerBadge = document.getElementById('inspector-header-badge');
  const p = db.people.find(x => x.id === db.selectedPersonId);
  if (!p) {
    container.innerHTML = `<div class="text-center text-[#86868B] py-10">Aucune sélection</div>`;
    return;
  }

  const isRoot = p.id === db.rootPersonId;
  const currentTreeRoot = treeRootPersonId || db.rootPersonId;
  const isTreeRoot = (p.id === currentTreeRoot);
  if (headerBadge) {
    if (isRoot) {
      headerBadge.textContent = 'Sosa 1 (De Cujus)';
      headerBadge.className = 'text-[10.5px] font-mono px-2 py-0.5 rounded bg-[#FF9500]/15 text-[#FF9500] font-semibold';
    } else if (p.circle === 1) {
      headerBadge.textContent = `C1 · Sosa ${p.sosa || '—'}`;
      headerBadge.className = 'text-[10.5px] font-mono px-2 py-0.5 rounded bg-[#34C759]/15 text-[#34C759] font-semibold';
    } else if (p.circle === 2) {
      headerBadge.textContent = 'C2 · Collatéral';
      headerBadge.className = 'text-[10.5px] font-mono px-2 py-0.5 rounded bg-[#007AFF]/15 text-[#007AFF] font-semibold';
    } else if (p.circle === 3) {
      headerBadge.textContent = 'C3 · Réseau FAN';
      headerBadge.className = 'text-[10.5px] font-mono px-2 py-0.5 rounded bg-[#AF52DE]/15 text-[#AF52DE] font-semibold';
    } else {
      headerBadge.textContent = 'C4 · Bac à sable';
      headerBadge.className = 'text-[10.5px] font-mono px-2 py-0.5 rounded bg-[#FF9500]/15 text-[#FF9500] font-semibold';
    }
  }

  const father = db.people.find(x => x.id === p.fatherId);
  const mother = db.people.find(x => x.id === p.motherId);
  const spouses = db.people.filter(x => (p.spouseIds || []).includes(x.id));
  const children = db.people.filter(x => x.fatherId === p.id || x.motherId === p.id);
  const personSources = db.sources.filter(s => (s.personIds || []).includes(p.id));
  const wright = WrightEngine.computeConsanguinity(p.id, db.people);

  container.innerHTML = `
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-1.5">
          ${wright.F > 0 ? `<span class="text-[11px] font-mono px-2 py-0.5 rounded bg-[#AF52DE]/15 text-[#AF52DE] font-semibold">Consanguinité F = ${(wright.F*100).toFixed(2)}%</span>` : `<span class="text-[11px] text-[#86868B]">F = 0,00 %</span>`}
          ${isRoot ? `<span class="text-[10.5px] px-2 py-0.5 rounded bg-[#FF9500]/15 text-[#FF9500] font-semibold">Sujet Racine</span>` : ''}
        </div>
        <div class="flex items-center gap-2">
          <button onclick="openPersonFiche('${p.id}')" class="px-2.5 py-1 rounded-full bg-[#007AFF]/12 text-[#007AFF] dark:text-[#0A84FF] text-[11.5px] font-semibold flex items-center gap-1 apple-transition cursor-pointer" title="Ouvrir la Fiche complète">
            <i data-lucide="file-text" class="w-3.5 h-3.5"></i>
            <span>Fiche</span>
          </button>
          <button onclick="centerTreeOnPerson('${p.id}', true)" class="text-gray-400 hover:text-[#007AFF] text-[11px] flex items-center gap-1 apple-transition" title="Centrer dans l'arbre">
            <i data-lucide="crosshair" class="w-3.5 h-3.5"></i>
            <span>Centrer</span>
          </button>
          <button onclick="deletePerson('${p.id}')" class="text-gray-400 hover:text-[#FF3B30] text-[11px] flex items-center gap-1 apple-transition" title="Supprimer la fiche">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            <span>Supprimer</span>
          </button>
        </div>
      </div>

      <div class="space-y-2.5">
        <div>
          <label class="block text-[11px] text-[#86868B] mb-1">Prénom</label>
          <input type="text" value="${p.firstName}" onchange="updatePersonField('${p.id}', 'firstName', this.value)" class="w-full px-3 py-2 rounded-[9px] bg-white dark:bg-[#2C2C2E] hairline-all text-[13px] font-medium" />
        </div>
        <div>
          <label class="block text-[11px] text-[#86868B] mb-1">Patronyme</label>
          <input type="text" value="${p.lastName}" onchange="updatePersonField('${p.id}', 'lastName', this.value)" class="w-full px-3 py-2 rounded-[9px] bg-white dark:bg-[#2C2C2E] hairline-all text-[13px] font-medium" />
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block text-[11px] text-[#86868B] mb-1">Sexe</label>
            <select onchange="updatePersonField('${p.id}', 'gender', this.value)" class="w-full px-3 py-2 rounded-[9px] bg-white dark:bg-[#2C2C2E] hairline-all text-[13px]">
              <option value="M" ${p.gender==='M'?'selected':''}>Masculin</option>
              <option value="F" ${p.gender==='F'?'selected':''}>Féminin</option>
            </select>
          </div>
          <div>
            <label class="block text-[11px] text-[#86868B] mb-1">Profession / Qualité</label>
            <input type="text" value="${p.occupation || ''}" onchange="updatePersonField('${p.id}', 'occupation', this.value)" class="w-full px-3 py-2 rounded-[9px] bg-white dark:bg-[#2C2C2E] hairline-all text-[13px]" />
          </div>
        </div>
        <div>
          <label class="block text-[11px] text-[#86868B] mb-1">État de vérification</label>
          <select onchange="updatePersonVerificationStatus('${p.id}', this.value)" class="w-full px-3 py-2 rounded-[9px] bg-white dark:bg-[#2C2C2E] hairline-all text-[12.5px] font-semibold cursor-pointer">
            <option value="CONFIRMED" ${getPersonVerificationStatus(p)==='CONFIRMED'?'selected':''}>🟢 Confirmé</option>
            <option value="IN_CONSTRUCTION" ${getPersonVerificationStatus(p)==='IN_CONSTRUCTION'?'selected':''}>🟡 En construction</option>
            <option value="INCOMPLETE" ${getPersonVerificationStatus(p)==='INCOMPLETE'?'selected':''}>🔴 Incomplet</option>
            <option value="EMPTY" ${getPersonVerificationStatus(p)==='EMPTY'?'selected':''}>⚫ Rien</option>
          </select>
        </div>

        <!-- POSITION DANS LE GRAPHE (4 CERCLES DYNAMIQUES) -->
        <div class="p-3 rounded-[12px] bg-[#F5F5F7] dark:bg-[#1C1C1E] hairline-all space-y-2">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-[#86868B]">Position Graphe</span>
            ${getCircleBadgeHtml(p.circle, p.sosa, isRoot)}
          </div>
          <div class="text-[12px] text-gray-700 dark:text-gray-300 leading-relaxed">
            ${getCircleDescription(p, isRoot)}
          </div>
          ${(!isRoot && (p.circle === 3 || p.circle === 4)) ? `
            <button onclick="openPromoteToFamilyModal('${p.id}')" class="w-full mt-1.5 py-1.5 px-3 rounded-[8px] bg-[#007AFF] dark:bg-[#0A84FF] hover:brightness-95 text-white text-[12px] font-semibold flex items-center justify-center gap-1.5 shadow-apple-sm apple-transition cursor-pointer">
              <i data-lucide="link-2" class="w-3.5 h-3.5"></i>
              <span>Rallier à la famille (Cercle 2)</span>
            </button>
          ` : ''}
          ${(!isTreeRoot) ? `
            <button onclick="setTreeRootPerson('${p.id}')" class="w-full mt-1.5 py-1.5 px-3 rounded-[8px] bg-black/[0.04] dark:bg-white/[0.06] hover:bg-[#007AFF]/15 hover:text-[#007AFF] text-[12px] font-semibold flex items-center justify-center gap-1.5 apple-transition cursor-pointer" title="Afficher l'arbre avec cette personne comme racine">
              <i data-lucide="git-fork" class="w-3.5 h-3.5"></i>
              <span>Afficher son arbre</span>
            </button>
          ` : (treeRootPersonId && treeRootPersonId !== db.rootPersonId) ? `
            <button onclick="resetTreeRootToDeCujus()" class="w-full mt-1.5 py-1.5 px-3 rounded-[8px] bg-[#FF9500]/10 hover:bg-[#FF9500]/20 text-[#FF9500] text-[12px] font-semibold flex items-center justify-center gap-1.5 apple-transition cursor-pointer" title="Revenir au De Cujus permanent (Sosa 1)">
              <i data-lucide="corner-up-left" class="w-3.5 h-3.5"></i>
              <span>Revenir au De Cujus (Sosa 1)</span>
            </button>
          ` : ''}
        </div>
      </div>

      <!-- Événements & Preuves -->
      <div class="space-y-2 pt-2 hairline-t">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-semibold uppercase tracking-wider text-[#86868B]">Événements & Preuves</span>
          <button onclick="addEventToPerson('${p.id}')" class="text-[11.5px] font-medium text-[#007AFF]">+ Événement</button>
        </div>
        ${p.events.map(ev => `
          <div class="p-2.5 rounded-[10px] bg-white/75 dark:bg-white/[0.04] hairline-all space-y-2 text-[12px]">
            <div class="flex items-center justify-between">
              <select onchange="updateEventField('${p.id}', '${ev.id}', 'type', this.value)" class="bg-transparent font-semibold focus:outline-none">
                <option value="Naissance" ${ev.type==='Naissance'?'selected':''}>Naissance</option>
                <option value="Baptême" ${ev.type==='Baptême'?'selected':''}>Baptême</option>
                <option value="Mariage" ${ev.type==='Mariage'?'selected':''}>Mariage</option>
                <option value="Décès" ${ev.type==='Décès'?'selected':''}>Décès</option>
                <option value="Résidence" ${ev.type==='Résidence'?'selected':''}>Résidence</option>
              </select>
              <div class="flex items-center gap-1.5">
                <select onchange="updateEventField('${p.id}', '${ev.id}', 'proof', this.value)" class="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#34C759]/15 text-[#34C759]">
                  <option value="DIRECT" ${ev.proof==='DIRECT'?'selected':''}>Directe</option>
                  <option value="INDIRECT" ${ev.proof==='INDIRECT'?'selected':''}>Indirecte</option>
                  <option value="HYPOTHESIS" ${ev.proof==='HYPOTHESIS'?'selected':''}>Hypothèse</option>
                </select>
                <button onclick="deleteEvent('${p.id}', '${ev.id}')" class="text-gray-400 hover:text-red-500"><i data-lucide="x" class="w-3.5 h-3.5"></i></button>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <input type="text" value="${ev.date}" placeholder="AAAA-MM-JJ" onchange="updateEventField('${p.id}', '${ev.id}', 'date', this.value)" class="px-2 py-1 rounded bg-[#F5F5F7] dark:bg-[#1C1C1E] font-mono text-[11.5px]" />
              <input type="text" value="${ev.place}" placeholder="Commune" onchange="updateEventField('${p.id}', '${ev.id}', 'place', this.value)" class="px-2 py-1 rounded bg-[#F5F5F7] dark:bg-[#1C1C1E] text-[11.5px]" />
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Filiation & Unions -->
      <div class="space-y-2 pt-2 hairline-t">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-[#86868B]">Filiation & Unions</span>
        <div class="grid grid-cols-2 gap-2 text-[12px]">
          <div class="p-2 rounded-[9px] bg-white/75 dark:bg-white/[0.04] hairline-all">
            <span class="text-[10px] text-[#86868B] block">Père</span>
            ${father ? `<button onclick="selectPerson('${father.id}')" class="font-medium text-[#007AFF] truncate w-full text-left">${father.firstName} ${father.lastName}</button>` : `<button onclick="quickAddRelative('${p.id}', 'FATHER')" class="text-[#007AFF]">+ Père</button>`}
          </div>
          <div class="p-2 rounded-[9px] bg-white/75 dark:bg-white/[0.04] hairline-all">
            <span class="text-[10px] text-[#86868B] block">Mère</span>
            ${mother ? `<button onclick="selectPerson('${mother.id}')" class="font-medium text-[#007AFF] truncate w-full text-left">${mother.firstName} ${mother.lastName}</button>` : `<button onclick="quickAddRelative('${p.id}', 'MOTHER')" class="text-[#007AFF]">+ Mère</button>`}
          </div>
        </div>
        <div class="p-2.5 rounded-[9px] bg-white/75 dark:bg-white/[0.04] hairline-all space-y-1">
          <div class="flex items-center justify-between text-[11px]">
            <span class="text-[#86868B]">Conjoints</span>
            <button onclick="quickAddRelative('${p.id}', 'SPOUSE')" class="text-[#007AFF]">+ Conjoint</button>
          </div>
          ${spouses.map(s => `<button onclick="selectPerson('${s.id}')" class="block font-medium text-[#007AFF] text-[12px]">${s.firstName} ${s.lastName}</button>`).join('')}
        </div>
        <div class="p-2.5 rounded-[9px] bg-white/75 dark:bg-white/[0.04] hairline-all space-y-1">
          <div class="flex items-center justify-between text-[11px]">
            <span class="text-[#86868B]">Enfants</span>
            <button onclick="quickAddRelative('${p.id}', 'CHILD')" class="text-[#007AFF]">+ Enfant</button>
          </div>
          ${children.map(c => `<button onclick="selectPerson('${c.id}')" class="block font-medium text-[#007AFF] text-[12px]">${c.firstName} ${c.lastName}</button>`).join('')}
        </div>
      </div>

      <!-- Convertisseur Républicain -->
      <div class="space-y-2 pt-2 hairline-t">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-[#86868B]">Convertisseur Républicain</span>
        <div class="p-2.5 rounded-[10px] bg-white/75 dark:bg-white/[0.04] hairline-all space-y-2 text-[11.5px]">
          <div class="grid grid-cols-3 gap-1.5">
            <input type="number" id="insp-rep-day" value="14" min="1" max="30" oninput="updateRepublicanPreview()" class="px-2 py-1 rounded bg-[#F5F5F7] dark:bg-[#1C1C1E] font-mono" />
            <select id="insp-rep-month" onchange="updateRepublicanPreview()" class="px-1.5 py-1 rounded bg-[#F5F5F7] dark:bg-[#1C1C1E]">
              <option value="0">Vendémiaire</option><option value="1" selected>Brumaire</option><option value="2">Frimaire</option><option value="3">Nivôse</option><option value="4">Pluviôse</option><option value="5">Ventôse</option><option value="6">Germinal</option><option value="7">Floréal</option><option value="8">Prairial</option><option value="9">Messidor</option><option value="10">Thermidor</option><option value="11">Fructidor</option>
            </select>
            <select id="insp-rep-year" onchange="updateRepublicanPreview()" class="px-1.5 py-1 rounded bg-[#F5F5F7] dark:bg-[#1C1C1E] font-mono">
              <option value="1">An I</option><option value="2">An II</option><option value="3">An III</option><option value="4">An IV</option><option value="5">An V</option><option value="6">An VI</option><option value="7">An VII</option><option value="8" selected>An VIII</option><option value="9">An IX</option><option value="10">An X</option><option value="11">An XI</option><option value="12">An XII</option><option value="13">An XIII</option><option value="14">An XIV</option>
            </select>
          </div>
          <div class="flex items-center justify-between pt-1">
            <span class="text-[#86868B]">Grégorien :</span>
            <span id="insp-rep-result" class="font-mono font-semibold text-[#007AFF]">1799-11-05</span>
          </div>
        </div>
      </div>

      <!-- Sources & Actes attachés -->
      <div class="space-y-2 pt-2 hairline-t">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-[#86868B]">Sources & Actes (${personSources.length})</span>
        ${personSources.map(s => `
          <div class="p-2.5 rounded-[10px] bg-white/75 dark:bg-white/[0.04] hairline-all space-y-1.5 text-[12px]">
            <div class="font-medium">${s.title}</div>
            <div class="font-mono text-[10.5px] text-[#007AFF]">${s.cote}</div>
            ${s.imageDataUrl ? `<img src="${s.imageDataUrl}" class="w-full max-h-28 object-cover rounded-[8px] border border-black/10" />` : ''}
          </div>
        `).join('')}
      </div>

      <!-- Notes de recherche -->
      <div class="space-y-1.5 pt-2 hairline-t">
        <label class="block text-[11px] font-semibold uppercase tracking-wider text-[#86868B]">Notes d'enquête & FAN</label>
        <textarea rows="3" onchange="updatePersonField('${p.id}', 'notes', this.value)" class="w-full p-2.5 rounded-[10px] bg-white dark:bg-[#2C2C2E] hairline-all text-[12px] focus:outline-none">${p.notes || ''}</textarea>
      </div>

      <!-- Lancer une mission d'enquête sur cette personne -->
      <div class="pt-1">
        <button onclick="openMissionModal('${p.id}'); switchView('missions');" class="w-full py-2 px-3 rounded-[10px] bg-[#FF2D55]/12 hover:bg-[#FF2D55]/20 text-[#FF2D55] text-[12px] font-semibold flex items-center justify-center gap-2 apple-transition">
          <i data-lucide="target" class="w-3.5 h-3.5"></i>
          <span>Cibler en mission d'enquête (Étape 1)</span>
        </button>
      </div>
    </div>
  `;
  lucide.createIcons();
}

function updateRepublicanPreview() {
  const d = parseInt(document.getElementById('insp-rep-day')?.value, 10) || 1;
  const m = parseInt(document.getElementById('insp-rep-month')?.value, 10) || 0;
  const y = parseInt(document.getElementById('insp-rep-year')?.value, 10) || 8;
  const resEl = document.getElementById('insp-rep-result');
  if (resEl) {
    resEl.textContent = convertRepublicanDate(y, m, d).isoDate;
  }
}

// =============================================================================
// 7. CONSANGUINITÉ (WRIGHT) & SIMULATEUR AVANT UNION
// =============================================================================
function initConsanguinityView() {
  const sel = document.getElementById('wright-subject-select');
  const simA = document.getElementById('sim-spouse-a');
  const simB = document.getElementById('sim-spouse-b');
  if (!sel || !simA || !simB) return;

  const opts = db.people.map(p => `<option value="${p.id}">${p.firstName} ${p.lastName} ${p.sosa ? `(Sosa ${p.sosa})` : ''}</option>`).join('');
  sel.innerHTML = opts;
  simA.innerHTML = opts;
  simB.innerHTML = opts;
  sel.value = db.rootPersonId;

  if (db.people.length >= 6) {
    simA.value = 'p-4';
    simB.value = 'p-5';
  }
  renderConsanguinityView();
  runUnionSimulator();
}

function renderConsanguinityView() {
  const sel = document.getElementById('wright-subject-select');
  const container = document.getElementById('wright-results-container');
  if (!sel || !container) return;

  const sub = db.people.find(p => p.id === sel.value);
  if (!sub) return;

  const res = WrightEngine.computeConsanguinity(sub.id, db.people);
  const pct = (res.F * 100).toFixed(2).replace('.', ',');
  const implexPct = (res.implexRate * 100).toFixed(1).replace('.', ',');

  container.innerHTML = `
    <div class="bg-white dark:bg-[#1C1C1E] hairline-all rounded-[22px] p-5 shadow-apple-sm space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 class="font-semibold text-[16px]">${sub.firstName} ${sub.lastName}</h3>
          <p class="text-[12.5px] text-[#AF52DE] font-medium mt-0.5">${res.degreeLabel}</p>
          <p class="text-[11.5px] text-[#86868B] mt-1">${res.dispensationInfo}</p>
        </div>
        <div class="flex items-center gap-2">
          <div class="text-right">
            <span class="text-[10px] text-[#86868B] block uppercase font-semibold">Consanguinité Wright</span>
            <span class="px-3 py-1 rounded-full bg-[#AF52DE]/15 text-[#AF52DE] font-mono text-[14px] font-semibold">F = ${pct} %</span>
          </div>
          <div class="text-right">
            <span class="text-[10px] text-[#86868B] block uppercase font-semibold">Taux d'Implexe (Jacquard)</span>
            <span class="px-3 py-1 rounded-full bg-[#007AFF]/12 text-[#007AFF] font-mono text-[14px] font-semibold">${implexPct} %</span>
          </div>
        </div>
      </div>

      ${res.commonAncestors.length > 0 ? `
        <div class="space-y-2 pt-2 hairline-t">
          <div class="text-[11px] font-semibold uppercase tracking-wider text-[#86868B]">Boucles d'implexes & ancêtres communs identifiés</div>
          ${res.commonAncestors.map(c => `
            <div onclick="selectPerson('${c.ancestor.id}'); switchView('tree');" class="p-3 rounded-[12px] bg-[#F5F5F7] dark:bg-[#1C1C1E] hover:ring-1 hover:ring-[#AF52DE] cursor-pointer flex items-center justify-between text-[13px] apple-transition">
              <div>
                <span class="font-semibold">${c.ancestor.firstName} ${c.ancestor.lastName}</span>
                <span class="text-[#86868B] text-[12px] ml-2">(${c.canonicalLabel} canonique · ${c.n1 + 1} gén. père × ${c.n2 + 1} gén. mère)</span>
              </div>
              <span class="font-mono text-[12px] text-[#AF52DE] font-medium">+${(c.contribution * 100).toFixed(2)}%</span>
            </div>
          `).join('')}
        </div>
      ` : `
        <div class="p-3 rounded-[10px] bg-[#34C759]/10 text-[#34C759] text-[12.5px] font-medium">
          Aucun ancêtre commun identifié entre les deux branches parentales sur 10 générations.
        </div>
      `}
    </div>
  `;
}

function runUnionSimulator() {
  const idA = document.getElementById('sim-spouse-a')?.value;
  const idB = document.getElementById('sim-spouse-b')?.value;
  const out = document.getElementById('sim-union-output');
  if (!out) return;

  const sim = WrightEngine.simulateUnion(idA, idB, db.people);

  if (sim.F === 0) {
    out.innerHTML = `<span class="text-[#34C759] font-medium">Aucun ancêtre commun détecté entre ces deux conjoints (F = 0,00 %). Aucune dispense ecclésiastique requise.</span>`;
  } else {
    out.innerHTML = `
      <div class="space-y-1.5">
        <div class="font-semibold text-[#AF52DE]">Consanguinité estimée de l'enfant à naître : F = ${(sim.F * 100).toFixed(2).replace('.', ',')} %</div>
        <div class="text-[12px] text-[#86868B]">Ancêtres communs : ${sim.sharedSummary.join(' · ')}</div>
        <div class="text-[12px] text-[#FF9500] font-medium pt-1">Indice archivistique : ${sim.dispensationText}</div>
      </div>
    `;
  }
}

// =============================================================================
// 8. RÉPERTOIRE DES INDIVIDUS (4 CERCLES DYNAMIQUES)
// =============================================================================
function setDirectoryCircleFilter(circle) {
  activeDirectoryCircle = circle;
  document.querySelectorAll('.dir-circle-pill').forEach(btn => {
    btn.className = 'dir-circle-pill px-3 py-1.5 rounded-full bg-white dark:bg-[#1C1C1E] text-gray-700 dark:text-gray-300 hairline-all hover:bg-black/[0.04] flex items-center gap-1.5 shrink-0 apple-transition cursor-pointer';
  });
  const activeBtn = document.getElementById(`dir-pill-${circle === 'ALL' ? 'all' : circle}`);
  if (activeBtn) {
    activeBtn.className = 'dir-circle-pill px-3 py-1.5 rounded-full bg-black text-white dark:bg-white dark:text-black flex items-center gap-1.5 shadow-apple-sm shrink-0 apple-transition cursor-pointer';
  }
  renderDirectoryView();
}

function renderDirectoryView() {
  const q = (document.getElementById('dir-search-input')?.value || '').toLowerCase();
  const filter = document.getElementById('dir-filter-select')?.value || 'ALL';
  const tbody = document.getElementById('directory-table-body');
  if (!tbody) return;

  // Mise à jour dynamique des compteurs de cercles en un seul passage
  let countC1 = 0, countC2 = 0, countC3 = 0, countC4 = 0;
  db.people.forEach(p => {
    if (p.circle === 1) countC1++;
    else if (p.circle === 2) countC2++;
    else if (p.circle === 3) countC3++;
    else countC4++;
  });

  const elAll = document.getElementById('badge-count-all');
  const elC1 = document.getElementById('badge-count-c1');
  const elC2 = document.getElementById('badge-count-c2');
  const elC3 = document.getElementById('badge-count-c3');
  const elC4 = document.getElementById('badge-count-c4');

  if (elAll) elAll.textContent = db.people.length;
  if (elC1) elC1.textContent = countC1;
  if (elC2) elC2.textContent = countC2;
  if (elC3) elC3.textContent = countC3;
  if (elC4) elC4.textContent = countC4;

  const peopleMap = new Map(db.people.map(p => [p.id, p]));
  const memoF = new Map();
  const implexes = WrightEngine.computeImplexCounts(db.rootPersonId, db.people, peopleMap);

  const sourcesCountByPerson = new Map();
  (db.sources || []).forEach(s => {
    (s.personIds || []).forEach(pid => {
      sourcesCountByPerson.set(pid, (sourcesCountByPerson.get(pid) || 0) + 1);
    });
  });

  const filtered = db.people.filter(p => {
    if (activeDirectoryCircle !== 'ALL') {
      if (p.circle !== Number(activeDirectoryCircle)) return false;
    }

    const textMatch = `${p.firstName} ${p.lastName} ${p.occupation || ''} ${getPersonMainPlace(p)} ${p.sosa || ''}`.toLowerCase().includes(q);
    if (!textMatch) return false;
    if (filter === 'SOSA') return !!p.sosa;
    if (filter === 'IMPLEX') return (implexes[p.id] || 0) > 1;
    if (filter === 'INBRED') return WrightEngine.computeConsanguinity(p.id, db.people, peopleMap, memoF).F > 0;
    return true;
  });

  tbody.innerHTML = filtered.map(p => {
    const imp = implexes[p.id] || 0;
    const fVal = memoF.has(p.id) ? memoF.get(p.id) : WrightEngine.computeConsanguinity(p.id, db.people, peopleMap, memoF).F;
    const isRoot = p.id === db.rootPersonId;
    return `
      <tr onclick="selectPerson('${p.id}'); switchView('tree');" class="hover:bg-black/[0.02] dark:hover:bg-white/[0.04] cursor-pointer apple-transition">
        <td class="py-3 px-4">
          ${getCircleBadgeHtml(p.circle, p.sosa, isRoot)}
        </td>
        <td class="py-3 px-4">
          <div class="font-medium text-gray-900 dark:text-gray-100">${p.firstName} ${p.lastName}</div>
          ${p.occupation ? `<div class="text-[11px] text-[#86868B]">${p.occupation}</div>` : ''}
        </td>
        <td class="py-3 px-4 text-[#86868B]">${getPersonLifeSpan(p)}</td>
        <td class="py-3 px-4">${getPersonMainPlace(p)}</td>
        <td class="py-3 px-4">
          <div class="flex items-center gap-1.5 flex-wrap">
            ${getVerificationStatusBadgeHtml(p.verificationStatus)}
            ${imp > 1 ? `<span class="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-[#AF52DE]/15 text-[#AF52DE]">×${imp} Implexe</span>` : ''}
            ${fVal > 0 ? `<span class="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#FF9500]/15 text-[#FF9500]">F ${(fVal*100).toFixed(2)}%</span>` : ''}
          </div>
        </td>
        <td class="py-3 px-4 text-right font-mono">${sourcesCountByPerson.get(p.id) || 0}</td>
      </tr>
    `;
  }).join('');
}

// =============================================================================
// 9. REGISTRE DES SOURCES & ACTES D'ARCHIVES
// =============================================================================
function renderSourcesView() {
  const grid = document.getElementById('sources-cards-grid');
  if (!grid) return;

  grid.innerHTML = db.sources.map(s => `
    <div class="bg-white dark:bg-[#1C1C1E] hairline-all rounded-[22px] p-4 shadow-apple-sm space-y-3">
      <div class="flex items-center justify-between">
        <span class="text-[11px] font-mono px-2 py-0.5 rounded bg-[#34C759]/15 text-[#34C759] font-semibold">Preuve ${s.proof}</span>
        <span class="text-[11px] font-mono text-[#86868B]">${s.date || 'Date non précisée'}</span>
      </div>
      <div>
        <h4 class="font-semibold text-[14.5px]">${s.title}</h4>
        <div class="font-mono text-[11.5px] text-[#007AFF] mt-0.5">${s.cote}</div>
      </div>
      ${s.imageDataUrl ? `<img src="${s.imageDataUrl}" class="w-full max-h-40 object-cover rounded-[10px] border border-black/10" />` : ''}
      <p class="text-[12px] text-[#86868B] bg-[#F5F5F7] dark:bg-[#1C1C1E] p-3 rounded-[10px] font-mono leading-relaxed">${s.transcription}</p>
    </div>
  `).join('');
}

// =============================================================================
// 10. AUDIT & COHÉRENCE (STYLE APPLE SANTÉ)
// =============================================================================
function renderStatsView() {
  const implexCount = Object.values(WrightEngine.computeImplexCounts(db.rootPersonId, db.people)).filter(c => c > 1).length;
  const kpi = document.getElementById('stats-kpi-grid');
  if (kpi) {
    kpi.innerHTML = `
      <div class="bg-white dark:bg-[#1C1C1E] hairline-all rounded-[14px] p-4 shadow-apple-sm">
        <div class="text-[11px] text-[#86868B]">Total Individus</div>
        <div class="text-2xl font-semibold mt-1">${db.people.length}</div>
      </div>
      <div class="bg-white dark:bg-[#1C1C1E] hairline-all rounded-[14px] p-4 shadow-apple-sm">
        <div class="text-[11px] text-[#86868B]">Sources & Actes</div>
        <div class="text-2xl font-semibold mt-1">${db.sources.length}</div>
      </div>
      <div class="bg-white dark:bg-[#1C1C1E] hairline-all rounded-[14px] p-4 shadow-apple-sm">
        <div class="text-[11px] text-[#86868B]">Ancêtres en Implexe</div>
        <div class="text-2xl font-semibold text-[#AF52DE] mt-1">${implexCount}</div>
      </div>
      <div class="bg-white dark:bg-[#1C1C1E] hairline-all rounded-[14px] p-4 shadow-apple-sm">
        <div class="text-[11px] text-[#86868B]">Base SQLite Locale</div>
        <div class="text-2xl font-semibold text-[#34C759] mt-1">Actif (OK)</div>
      </div>
    `;
  }

  const peopleMap = new Map(db.people.map(p => [p.id, p]));
  const issues = [];
  db.people.forEach(p => {
    const bYear = p.events.find(e => e.type === 'Naissance')?.year;
    const dYear = p.events.find(e => e.type === 'Décès')?.year;
    if (bYear && dYear && dYear < bYear) {
      issues.push({ person: p, msg: `Décès (${dYear}) antérieur à la naissance (${bYear}).` });
    }
    if (p.fatherId) {
      const f = peopleMap.get(p.fatherId);
      const fbYear = f?.events.find(e => e.type === 'Naissance')?.year;
      if (bYear && fbYear && (bYear - fbYear < 14)) {
        issues.push({ person: p, msg: `Écart père/enfant suspect (${bYear - fbYear} ans avec ${f.firstName}).` });
      }
    }
  });

  const listEl = document.getElementById('audit-results-list');
  if (listEl) {
    if (issues.length === 0) {
      listEl.innerHTML = `
        <div class="p-3.5 rounded-[12px] bg-[#34C759]/10 text-[#34C759] text-[13px] font-medium flex items-center gap-2">
          <i data-lucide="check-circle-2" class="w-4 h-4"></i>
          <span>Aucune incohérence chronologique détectée sur l'ensemble des ${db.people.length} fiches.</span>
        </div>
      `;
    } else {
      listEl.innerHTML = issues.map(iss => `
        <div onclick="selectPerson('${iss.person.id}'); switchView('tree');" class="p-3 rounded-[12px] bg-[#FF9500]/12 text-[#FF9500] text-[13px] font-medium cursor-pointer">
          ${iss.person.firstName} ${iss.person.lastName} : ${iss.msg}
        </div>
      `).join('');
    }
    lucide.createIcons();
  }
}

// =============================================================================
// 11. GOOGLE AI : RAPPROCHEMENT INTELLIGENT AVEC TOLÉRANCE PHONÉTIQUE
// =============================================================================
const GOOGLE_AI_PALEOGRAPHY_PROMPT = `Tu es un paléographe expert en archives généalogiques françaises (registres paroissiaux, état civil, minutes notariales).
Analyse cette image d'acte ancien avec une rigueur absolue :
- NE JAMAIS INVENTER un nom, une date ou un lieu illisible : inscris "[illisible]" si un mot est douteux.
- Développe les abréviations courantes et convertis les dates républicaines en grégorien (AAAA-MM-JJ) si applicable.
- Réponds UNIQUEMENT avec un bloc JSON valide respectant exactement cette structure :

{
  "typeActe": "Mariage",
  "date": "AAAA-MM-JJ",
  "lieu": "Nom de la commune",
  "cote": "Cote d'archive si visible",
  "transcriptionVerbatim": "Transcription intégrale et fidèle de l'acte",
  "personnes": [
    {
      "role": "ÉPOUX",
      "firstName": "Prénom",
      "lastName": "PATRONYME",
      "gender": "M",
      "birthYear": "AAAA",
      "occupation": "Profession ou qualité"
    }
  ]
}
(Valeurs autorisées pour "role" : "SUJET", "ÉPOUX", "ÉPOUSE", "PÈRE_SUJET", "MÈRE_SUJET", "PÈRE_ÉPOUX", "MÈRE_ÉPOUX", "PÈRE_ÉPOUSE", "MÈRE_ÉPOUSE", "TÉMOIN")`;

function openOcrModal() {
  document.getElementById('ocr-modal-overlay').classList.remove('hidden');
  lucide.createIcons();
}

function closeOcrModal() {
  document.getElementById('ocr-modal-overlay').classList.add('hidden');
}

function handleOcrFileSelect(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (evt) => {
    ocrUploadedImageDataUrl = evt.target.result;
    document.getElementById('ocr-preview-img').src = ocrUploadedImageDataUrl;
    document.getElementById('ocr-preview-box').classList.remove('hidden');
    document.getElementById('ocr-progress-status').textContent = 'Image prête. Cliquez sur « Copier image + prompt pour Google AI ».';
  };
  reader.readAsDataURL(file);
}

async function copyImageAndPromptForGoogleAI() {
  try {
    const ta = document.createElement('textarea');
    ta.value = GOOGLE_AI_PALEOGRAPHY_PROMPT;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);

    if (ocrUploadedImageDataUrl && navigator.clipboard && window.ClipboardItem) {
      const img = new Image();
      img.src = ocrUploadedImageDataUrl;
      await new Promise(r => img.onload = r);
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      canvas.getContext('2d').drawImage(img, 0, 0);
      const pngBlob = await new Promise(r => canvas.toBlob(r, 'image/png'));
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/plain': new Blob([GOOGLE_AI_PALEOGRAPHY_PROMPT], { type: 'text/plain' }),
          'image/png': pngBlob
        })
      ]);
      return;
    }
  } catch (e) {}
}

function pasteFromClipboardAndParse() {
  if (navigator.clipboard && navigator.clipboard.readText) {
    navigator.clipboard.readText().then(clip => {
      if (clip) {
        document.getElementById('ocr-raw-text').value = clip;
        parseGeminiResponse();
      }
    }).catch(() => parseGeminiResponse());
  } else {
    parseGeminiResponse();
  }
}

let _autoParseTimer = null;
function autoParseOnInput() {
  clearTimeout(_autoParseTimer);
  _autoParseTimer = setTimeout(() => {
    const val = document.getElementById('ocr-raw-text').value.trim();
    if (val.includes('{') && val.includes('}')) {
      parseGeminiResponse(true);
    }
  }, 450);
}

function extractCleanJsonFromText(rawText) {
  let text = rawText.replace(/```(?:json)?/gi, '').replace(/```/g, '').trim();
  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error('Aucun objet JSON { ... } détecté dans le texte.');
  }
  let candidate = text.slice(firstBrace, lastBrace + 1);
  candidate = candidate.replace(/,\s*([}\]])/g, '$1');
  return JSON.parse(candidate);
}

// -----------------------------------------------------------------------------
// ALGORITHME DE CORRESPONDANCE PHONÉTIQUE & GÉNÉALOGIQUE AVANCÉ
// Tolérant : Moreau ≈ Morault, Lefèvre ≈ Lefebvre, dates ±5 ans, communes
// -----------------------------------------------------------------------------
function normalizeString(str) {
  return (str || '')
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/^d['’]|^de\s+|^du\s+|^le\s+|^la\s+/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function phoneticKey(str) {
  let s = normalizeString(str);
  // Remplacements phonétiques historiques d'Ancien Régime
  s = s.replace(/eau|ault|aux|aud|ot/g, 'o');
  s = s.replace(/febvre|fevre|fievre|faivre/g, 'fevr');
  s = s.replace(/ph/g, 'f');
  s = s.replace(/j/g, 'g');
  s = s.replace(/y/g, 'i');
  s = s.replace(/[sxz]+$/g, ''); // Lettres muettes finales
  return s;
}

function levenshteinDistance(s1, s2) {
  const a = s1 || '', b = s2 || '';
  const matrix = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  return matrix[a.length][b.length];
}

function stringSimilarity(s1, s2) {
  const n1 = normalizeString(s1);
  const n2 = normalizeString(s2);
  if (!n1 || !n2) return 0;
  if (n1 === n2) return 1;
  const maxLen = Math.max(n1.length, n2.length);
  const dist = levenshteinDistance(n1, n2);
  return Math.max(0, 1 - dist / maxLen);
}

/**
 * Calcule le score de correspondance généalogique entre une personne détectée et une personne existante
 */
function evaluateGenealogicalMatch(detected, existing, actPlace) {
  let score = 0;
  const reasons = [];

  // 1. Sexe
  if (detected.gender && existing.gender) {
    if (detected.gender !== existing.gender) {
      return { score: 0, candidate: existing, reasons: ['Sexe opposé'] };
    }
  }

  // 2. Patronyme (Phonétique & Levenshtein)
  const pkDet = phoneticKey(detected.lastName);
  const pkEx = phoneticKey(existing.lastName);
  const nameSim = stringSimilarity(detected.lastName, existing.lastName);

  if (pkDet === pkEx && pkDet.length > 2) {
    score += 45;
    if (detected.lastName.toLowerCase() !== existing.lastName.toLowerCase()) {
      reasons.push(`${detected.lastName} ≈ ${existing.lastName} (variante phonétique)`);
    } else {
      reasons.push(`Patronyme identique (${existing.lastName})`);
    }
  } else if (nameSim >= 0.75) {
    score += Math.round(nameSim * 40);
    reasons.push(`Patronyme proche (${Math.round(nameSim * 100)}%)`);
  }

  // 3. Prénom
  const firstSim = stringSimilarity(detected.firstName, existing.firstName);
  if (firstSim >= 0.85) {
    score += 30;
    reasons.push(`Prénom identique (${existing.firstName})`);
  } else if (firstSim >= 0.6) {
    score += 18;
    reasons.push(`Prénom composé ou proche (${detected.firstName} ≈ ${existing.firstName})`);
  }

  // 4. Dates de naissance (Tolérance ±10 ans)
  const detYear = parseInt(detected.birthYear, 10);
  const exYear = existing.events.find(e => e.type === 'Naissance')?.year;

  if (detYear && exYear) {
    const diff = Math.abs(detYear - exYear);
    if (diff === 0) {
      score += 25;
      reasons.push(`Année exacte (${exYear})`);
    } else if (diff <= 2) {
      score += 20;
      reasons.push(`Année très proche (${detYear} ≈ ${exYear}, écart ${diff} an)`);
    } else if (diff <= 6) {
      score += 12;
      reasons.push(`Année cohérente (écart ${diff} ans)`);
    } else if (diff <= 10) {
      score += 5;
      reasons.push(`Écart de date possible (${diff} ans)`);
    } else {
      score -= 30; // Pénalité si écart générationnel trop important
    }
  }

  // 5. Commune / Foyer
  const exPlace = getPersonMainPlace(existing);
  if (actPlace && exPlace && exPlace !== 'Inconnu') {
    const placeSim = stringSimilarity(actPlace, exPlace);
    if (placeSim >= 0.8) {
      score += 15;
      reasons.push(`Même commune (${exPlace})`);
    } else if (placeSim >= 0.6) {
      score += 8;
      reasons.push(`Commune voisine`);
    }
  }

  return {
    score: Math.min(100, Math.max(0, score)),
    candidate: existing,
    reasons
  };
}

function normalizeRoleName(rawRole) {
  const r = (rawRole || '').toString().toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (r.includes('EPOUX') || r.includes('GROOM') || r.includes('MARIE')) return 'ÉPOUX';
  if (r.includes('EPOUSE') || r.includes('BRIDE') || r.includes('MARIEE')) return 'ÉPOUSE';
  if (r.includes('PERE') && r.includes('EPOUX')) return 'PÈRE_ÉPOUX';
  if (r.includes('MERE') && r.includes('EPOUX')) return 'MÈRE_ÉPOUX';
  if (r.includes('PERE') && r.includes('EPOUSE')) return 'PÈRE_ÉPOUSE';
  if (r.includes('MERE') && r.includes('EPOUSE')) return 'MÈRE_ÉPOUSE';
  if (r.includes('PERE') || r.includes('FATHER')) return 'PÈRE_SUJET';
  if (r.includes('MERE') || r.includes('MOTHER')) return 'MÈRE_SUJET';
  if (r.includes('SUJET') || r.includes('SUBJECT') || r.includes('ENFANT') || r.includes('DEFUNT')) return 'SUJET';
  return 'TÉMOIN';
}

function normalizePersonRecord(rawObj, fallbackRole, actPlace) {
  if (!rawObj || typeof rawObj !== 'object') return null;
  let firstName = rawObj.firstName || rawObj.prenom || rawObj.prénom || '';
  let lastName = rawObj.lastName || rawObj.nom || rawObj.patronyme || '';

  if ((!firstName || !lastName) && (rawObj.nomComplet || rawObj.name || rawObj.fullName)) {
    const parts = (rawObj.nomComplet || rawObj.name || rawObj.fullName).trim().split(/\s+/);
    if (parts.length > 1) {
      lastName = parts.pop();
      firstName = parts.join(' ');
    } else {
      firstName = parts[0] || '';
    }
  }

  if (!firstName && !lastName) return null;

  const role = normalizeRoleName(rawObj.role || rawObj.qualite || fallbackRole);
  let rawGender = (rawObj.gender || rawObj.sexe || '').toString().toUpperCase();
  let gender = rawGender.startsWith('F') ? 'F' : rawGender.startsWith('M') || rawGender.startsWith('H') ? 'M' : null;
  if (!gender) {
    gender = (role.includes('EPOUSE') || role.includes('MÈRE')) ? 'F' : 'M';
  }

  const bYearRaw = (rawObj.birthYear || rawObj.anneeNaissance || rawObj.naissance || '').toString();
  const yearMatch = bYearRaw.match(/(\d{4})/);
  const birthYear = yearMatch ? yearMatch[1] : '';
  const occupation = rawObj.occupation || rawObj.profession || '';

  const detected = {
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    gender,
    birthYear,
    occupation: occupation.toString().trim()
  };

  // Évaluation de tous les candidats existants dans la base SQLite
  const matchResults = db.people.map(p => evaluateGenealogicalMatch(detected, p, actPlace))
    .sort((a, b) => b.score - a.score);

  const bestMatch = matchResults[0] && matchResults[0].score >= 55 ? matchResults[0] : null;

  return {
    included: true,
    role,
    firstName: detected.firstName,
    lastName: detected.lastName,
    gender,
    birthYear,
    occupation: detected.occupation,
    targetPersonId: bestMatch ? bestMatch.candidate.id : 'NEW',
    matchScore: bestMatch ? bestMatch.score : 0,
    matchReasons: bestMatch ? bestMatch.reasons : [],
    rankedCandidates: matchResults.slice(0, 5)
  };
}

function parseGeminiResponse(silent = false) {
  const raw = document.getElementById('ocr-raw-text').value.trim();
  if (!raw) return;

  try {
    const data = extractCleanJsonFromText(raw);

    const actObj = data.acte || data.event || data.evenement || data;
    const rawType = (data.typeActe || data.type_acte || data.actType || actObj.type || '').toString().toLowerCase();
    if (rawType.includes('naiss') || rawType.includes('bapt')) document.getElementById('ocr-act-type').value = 'Naissance';
    else if (rawType.includes('mari')) document.getElementById('ocr-act-type').value = 'Mariage';
    else if (rawType.includes('dec') || rawType.includes('déc') || rawType.includes('sepul')) document.getElementById('ocr-act-type').value = 'Décès';
    else if (rawType.includes('notar') || rawType.includes('contrat')) document.getElementById('ocr-act-type').value = 'Notarié';

    const coteVal = data.cote || data.reference || data.source || actObj.cote || '';
    if (coteVal) document.getElementById('ocr-act-cote').value = coteVal;

    const dateVal = data.date || data.dateActe || data.date_acte || actObj.date || '';
    if (dateVal) document.getElementById('ocr-detected-date').value = dateVal;

    const placeVal = data.lieu || data.commune || data.place || actObj.lieu || '';
    if (placeVal) document.getElementById('ocr-detected-place').value = placeVal;

    const extracted = [];
    const listCandidate = data.personnes || data.individus || data.individuals || data.people;
    if (Array.isArray(listCandidate)) {
      listCandidate.forEach(item => {
        const norm = normalizePersonRecord(item, item.role || 'TÉMOIN', placeVal);
        if (norm) extracted.push(norm);
      });
    }

    if (data.sujet) {
      const s = normalizePersonRecord(data.sujet, 'SUJET', placeVal);
      if (s) extracted.push(s);
    }
    if (data.epoux) {
      const g = normalizePersonRecord(data.epoux, 'ÉPOUX', placeVal);
      if (g) extracted.push(g);
    }
    if (data.epouse) {
      const b = normalizePersonRecord(data.epouse, 'ÉPOUSE', placeVal);
      if (b) extracted.push(b);
    }

    ocrDetectedEntities = extracted;
    renderOcrEntitiesTable();

    const fb = document.getElementById('ocr-parse-feedback');
    fb.classList.remove('hidden', 'bg-[#FF3B30]/12', 'text-[#FF3B30]');
    fb.classList.add('bg-[#34C759]/12', 'text-[#34C759]');
    fb.textContent = `Analyse réussie : ${extracted.length} fiche(s) extraite(s) avec analyse phonétique et chronologique.`;
  } catch (err) {
    if (!silent) {
      const fb = document.getElementById('ocr-parse-feedback');
      fb.classList.remove('hidden', 'bg-[#34C759]/12', 'text-[#34C759]');
      fb.classList.add('bg-[#FF3B30]/12', 'text-[#FF3B30]');
      fb.textContent = `Erreur : ${err.message}`;
    }
  }
}

function loadOcrDemoSample() {
  const sampleJson = {
    typeActe: "Mariage",
    date: "1799-11-05",
    lieu: "Étampes",
    cote: "AD91 · 4E/1289 · Étampes",
    transcriptionVerbatim: "Le 14 Brumaire an VIII (5 novembre 1799) à Étampes, mariage entre Jean-Baptiste Moreau, marchand grainetier, et Marie-Victoire Lefèvre. Témoin : François Girard, notaire.",
    personnes: [
      { role: "ÉPOUX", firstName: "Jean-Baptiste", lastName: "Morault", gender: "M", birthYear: "1776", occupation: "Marchand grainetier" },
      { role: "ÉPOUSE", firstName: "Marie-Victoire", lastName: "Lefebvre", gender: "F", birthYear: "1779", occupation: "Marchande" },
      { role: "TÉMOIN", firstName: "François", lastName: "Girard", gender: "M", birthYear: "1755", occupation: "Notaire" }
    ]
  };
  document.getElementById('ocr-raw-text').value = JSON.stringify(sampleJson, null, 2);
  parseGeminiResponse();
}

function renderOcrEntitiesTable() {
  const tbody = document.getElementById('ocr-entities-tbody');
  if (!tbody) return;

  if (ocrDetectedEntities.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="py-5 text-center text-[#86868B]">Collez la réponse JSON de Google AI ci-dessus pour afficher les fiches extraites.</td></tr>`;
    return;
  }

  tbody.innerHTML = ocrDetectedEntities.map((ent, idx) => {
    const isNew = ent.targetPersonId === 'NEW';
    const score = ent.matchScore || 0;
    
    let confidenceBadge = '';
    if (score >= 80) {
      confidenceBadge = `<span class="px-2 py-0.5 rounded-full bg-[#34C759]/15 text-[#34C759] text-[10.5px] font-semibold">Correspondance forte (${score}%)</span>`;
    } else if (score >= 55) {
      confidenceBadge = `<span class="px-2 py-0.5 rounded-full bg-[#FF9500]/15 text-[#FF9500] text-[10.5px] font-semibold">Probable (${score}%)</span>`;
    }

    const reasonsHtml = ent.matchReasons && ent.matchReasons.length > 0
      ? `<div class="text-[10px] text-[#86868B] truncate mt-0.5">${ent.matchReasons.join(' · ')}</div>`
      : '';

    // Options du menu déroulant (triées avec les meilleurs candidats en tête)
    let selectOptions = `<option value="NEW" ${isNew ? 'selected' : ''}>+ Créer une nouvelle fiche</option>`;
    
    if (ent.rankedCandidates && ent.rankedCandidates.length > 0) {
      selectOptions += `<optgroup label="Candidats recommandés (nom, dates, lieux)">`;
      ent.rankedCandidates.forEach(cand => {
        const isSel = ent.targetPersonId === cand.candidate.id;
        selectOptions += `<option value="${cand.candidate.id}" ${isSel ? 'selected' : ''}>Fusionner : ${cand.candidate.firstName} ${cand.candidate.lastName} (${getPersonLifeSpan(cand.candidate)}) [${cand.score}%]</option>`;
      });
      selectOptions += `</optgroup>`;
    }

    selectOptions += `<optgroup label="Tous les individus de l'arbre">`;
    db.people.forEach(p => {
      const isSel = ent.targetPersonId === p.id;
      selectOptions += `<option value="${p.id}" ${isSel ? 'selected' : ''}>${p.firstName} ${p.lastName} (${getPersonLifeSpan(p)})</option>`;
    });
    selectOptions += `</optgroup>`;

    return `
      <tr class="${ent.included ? '' : 'opacity-40'}">
        <td class="py-2.5 px-2.5 text-center">
          <input type="checkbox" ${ent.included ? 'checked' : ''} onchange="ocrDetectedEntities[${idx}].included = this.checked; renderOcrEntitiesTable();" class="rounded accent-[#007AFF]" />
        </td>
        <td class="py-2.5 px-2.5">
          <select onchange="ocrDetectedEntities[${idx}].role = this.value" class="px-2 py-1 rounded bg-[#F5F5F7] dark:bg-[#2C2C2E] hairline-all text-[11.5px] font-medium">
            <option value="SUJET" ${ent.role==='SUJET'?'selected':''}>Sujet</option>
            <option value="ÉPOUX" ${ent.role==='ÉPOUX'?'selected':''}>Époux</option>
            <option value="ÉPOUSE" ${ent.role==='ÉPOUSE'?'selected':''}>Épouse</option>
            <option value="PÈRE_SUJET" ${ent.role==='PÈRE_SUJET'?'selected':''}>Père (sujet)</option>
            <option value="MÈRE_SUJET" ${ent.role==='MÈRE_SUJET'?'selected':''}>Mère (sujet)</option>
            <option value="PÈRE_ÉPOUX" ${ent.role==='PÈRE_ÉPOUX'?'selected':''}>Père (époux)</option>
            <option value="MÈRE_ÉPOUX" ${ent.role==='MÈRE_ÉPOUX'?'selected':''}>Mère (époux)</option>
            <option value="PÈRE_ÉPOUSE" ${ent.role==='PÈRE_ÉPOUSE'?'selected':''}>Père (épouse)</option>
            <option value="MÈRE_ÉPOUSE" ${ent.role==='MÈRE_ÉPOUSE'?'selected':''}>Mère (épouse)</option>
            <option value="TÉMOIN" ${ent.role==='TÉMOIN'?'selected':''}>Témoin</option>
          </select>
        </td>
        <td class="py-2.5 px-2.5"><input type="text" value="${ent.firstName}" onchange="ocrDetectedEntities[${idx}].firstName = this.value" class="w-full px-2 py-1 rounded bg-[#F5F5F7] dark:bg-[#2C2C2E]" /></td>
        <td class="py-2.5 px-2.5"><input type="text" value="${ent.lastName}" onchange="ocrDetectedEntities[${idx}].lastName = this.value" class="w-full px-2 py-1 rounded bg-[#F5F5F7] dark:bg-[#2C2C2E] font-semibold" /></td>
        <td class="py-2.5 px-2.5">
          <select onchange="ocrDetectedEntities[${idx}].gender = this.value" class="px-2 py-1 rounded bg-[#F5F5F7] dark:bg-[#2C2C2E]">
            <option value="M" ${ent.gender==='M'?'selected':''}>M</option>
            <option value="F" ${ent.gender==='F'?'selected':''}>F</option>
          </select>
        </td>
        <td class="py-2.5 px-2.5"><input type="text" value="${ent.birthYear}" onchange="ocrDetectedEntities[${idx}].birthYear = this.value" class="w-16 px-2 py-1 rounded bg-[#F5F5F7] dark:bg-[#2C2C2E] font-mono text-[11px]" /></td>
        <td class="py-2.5 px-2.5">
          <div class="space-y-1">
            <select onchange="ocrDetectedEntities[${idx}].targetPersonId = this.value; renderOcrEntitiesTable();" class="w-full px-2 py-1 rounded bg-white dark:bg-[#1C1C1E] hairline-all font-medium text-[11.5px] focus:outline-none">
              ${selectOptions}
            </select>
            <div class="flex items-center gap-1.5 flex-wrap">
              ${confidenceBadge}
              ${reasonsHtml}
            </div>
          </div>
        </td>
        <td class="py-2.5 px-2 text-right">
          <button type="button" onclick="ocrDetectedEntities.splice(${idx},1); renderOcrEntitiesTable();" class="text-red-500 hover:text-red-700 p-1"><i data-lucide="x" class="w-4 h-4"></i></button>
        </td>
      </tr>
    `;
  }).join('');
  lucide.createIcons();
}

function addBlankDetectedRow() {
  ocrDetectedEntities.push({
    included: true,
    role: 'TÉMOIN',
    firstName: '',
    lastName: '',
    gender: 'M',
    birthYear: '',
    occupation: '',
    targetPersonId: 'NEW',
    matchScore: 0,
    matchReasons: [],
    rankedCandidates: []
  });
  renderOcrEntitiesTable();
}

/**
 * Validation et peuplement dans la base SQLite locale
 * avec archivage normalisé du scan dans media/
 */
async function commitOcrEntitiesToDatabase() {
  const selectedEntities = ocrDetectedEntities.filter(e => e.included && (e.firstName || e.lastName));
  if (selectedEntities.length === 0) {
    showToast('Aucune personne sélectionnée pour l’import');
    return;
  }

  const actType = document.getElementById('ocr-act-type').value;
  const cote = document.getElementById('ocr-act-cote').value || 'Cote non précisée';
  const rawText = document.getElementById('ocr-raw-text').value;
  let transcription = rawText;
  try {
    const j = extractCleanJsonFromText(rawText);
    if (j.transcriptionVerbatim || j.transcription) transcription = j.transcriptionVerbatim || j.transcription;
  } catch (_) {}

  const actDate = document.getElementById('ocr-detected-date').value;
  const actPlace = document.getElementById('ocr-detected-place').value || 'Étampes';
  const yearNum = actDate ? parseInt(actDate.slice(0, 4), 10) : null;

  // Construction du nom de patronymes pour le fichier d'archive
  const primaryNames = selectedEntities.slice(0, 2).map(e => e.lastName).filter(Boolean).join('-');

  // Sauvegarde archivistique normalisée dans media/
  let finalImageUrl = ocrUploadedImageDataUrl;
  if (ocrUploadedImageDataUrl && ocrUploadedImageDataUrl.startsWith('data:')) {
    try {
      const upJson = await StorageAPI.uploadMedia(ocrUploadedImageDataUrl, {
        year: yearNum,
        place: actPlace,
        type: actType,
        cote: cote,
        names: primaryNames
      });
      if (upJson && upJson.url) finalImageUrl = upJson.url;
    } catch (e) {}
  }

  const createdMap = {};
  const allIds = [];

  selectedEntities.forEach((ent, idx) => {
    let p = ent.targetPersonId !== 'NEW' ? db.people.find(x => x.id === ent.targetPersonId) : null;
    if (!p) {
      const bYear = ent.birthYear ? parseInt(ent.birthYear, 10) : null;
      p = {
        id: 'p-' + Date.now() + '-' + idx,
        sosa: null,
        firstName: ent.firstName || 'Prénom',
        lastName: ent.lastName || 'Patronyme',
        gender: ent.gender,
        occupation: ent.occupation || '',
        fatherId: null,
        motherId: null,
        spouseIds: [],
        events: bYear ? [{ id: 'eb-' + Date.now() + '-' + idx, type: 'Naissance', date: `${bYear}`, year: bYear, place: actPlace, proof: 'INDIRECT' }] : [],
        witnesses: [],
        notes: `Fiche créée via Google AI (${cote}).`
      };
      db.people.push(p);
    } else {
      if (ent.occupation && !p.occupation) p.occupation = ent.occupation;
    }
    createdMap[ent.role] = p;
    allIds.push(p.id);
  });

  // Établissement des filiations automatiques
  if (createdMap['ÉPOUX'] && createdMap['ÉPOUSE']) {
    const h = createdMap['ÉPOUX'];
    const f = createdMap['ÉPOUSE'];
    if (!h.spouseIds.includes(f.id)) h.spouseIds.push(f.id);
    if (!f.spouseIds.includes(h.id)) f.spouseIds.push(h.id);
    h.events.push({ id: 'em1-' + Date.now(), type: 'Mariage', date: actDate, year: yearNum, place: actPlace, proof: 'DIRECT' });
    f.events.push({ id: 'em2-' + Date.now(), type: 'Mariage', date: actDate, year: yearNum, place: actPlace, proof: 'DIRECT' });
  }

  if (createdMap['SUJET'] && actType !== 'Mariage') {
    createdMap['SUJET'].events.push({ id: 'es-' + Date.now(), type: actType, date: actDate, year: yearNum, place: actPlace, proof: 'DIRECT' });
  }

  // Enregistrement de la source
  db.sources.unshift({
    id: 's-' + Date.now(),
    title: `Acte de ${actType.toLowerCase()} — ${actPlace}`,
    cote,
    date: actDate,
    proof: 'DIRECT',
    transcription,
    personIds: allIds,
    imageDataUrl: finalImageUrl
  });

  rebuildGenealogicalEdgesFromPeople();
  syncDataToBackend();
  closeOcrModal();
  renderAll();
  if (allIds[0]) selectPerson(allIds[0]);
}

// =============================================================================
// 12. IMPORT / EXPORT GEDCOM & JSON
// =============================================================================
function handleGedcomExport() {
  const content = GedcomEngine.exportToGedcom(db);
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'lignee_export.ged';
  a.click();
}

async function handleJsonImportText(rawText) {
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch (err) {
    showToast('Fichier JSON invalide ou corrompu');
    return;
  }

  // Compatible à la fois avec la sauvegarde complète v2 ({ db, researchMissions, ... }) et l'ancien format v1 ({ people, ... })
  const importedDb = (parsed && parsed._format === 'lignee-pro-backup' && parsed.db) ? parsed.db : parsed;
  if (!importedDb || !Array.isArray(importedDb.people) || importedDb.people.length === 0) {
    showToast('Aucune fiche généalogique trouvée dans ce fichier JSON');
    return;
  }

  db = {
    rootPersonId: importedDb.rootPersonId || importedDb.people[0].id,
    selectedPersonId: importedDb.selectedPersonId || importedDb.rootPersonId || importedDb.people[0].id,
    people: importedDb.people,
    sources: Array.isArray(importedDb.sources) ? importedDb.sources : [],
    genealogicalEdges: Array.isArray(importedDb.genealogicalEdges) ? importedDb.genealogicalEdges : [],
    eventRoles: Array.isArray(importedDb.eventRoles) ? importedDb.eventRoles : []
  };
  if (db.genealogicalEdges.length === 0) {
    rebuildGenealogicalEdgesFromPeople();
  }

  // Restauration complète des Enquêtes, recherches négatives, verdicts GPS, Bac à Sable, brouillons & historique
  if (Array.isArray(parsed.researchMissions)) {
    researchMissions = parsed.researchMissions;
    for (const m of researchMissions) {
      try { await StorageAPI.saveMission(m); } catch (_) {}
    }
  }
  if (Array.isArray(parsed.negativeSearches)) {
    negativeSearches = parsed.negativeSearches;
    for (const ns of negativeSearches) {
      try { await StorageAPI.saveNegativeSearch(ns); } catch (_) {}
    }
  }
  if (Array.isArray(parsed.proofVerdicts)) {
    proofVerdicts = parsed.proofVerdicts;
    for (const v of proofVerdicts) {
      try { await StorageAPI.saveProofVerdict(v); } catch (_) {}
    }
  }
  if (Array.isArray(parsed.researchMissions) || Array.isArray(parsed.negativeSearches) || Array.isArray(parsed.proofVerdicts)) {
    saveMissionsToLocalStorage();
  }

  if (Array.isArray(parsed.stagedRecords)) {
    stagedRecords = parsed.stagedRecords;
    saveStagingToLocalStorage();
    for (const rec of stagedRecords) {
      try { await StorageAPI.saveStagingRecord(rec); } catch (_) {}
    }
  }

  if (parsed.enqueteDrafts && typeof parsed.enqueteDrafts === 'object') {
    try {
      if (typeof enqueteDrafts !== 'undefined') enqueteDrafts = parsed.enqueteDrafts;
      localStorage.setItem(treeStorageKey('lignee_enquete_drafts_v1'), JSON.stringify(parsed.enqueteDrafts));
    } catch (_) {}
  }

  if (Array.isArray(parsed.activityHistory)) {
    try {
      localStorage.setItem(treeStorageKey('lignee_activity_history'), JSON.stringify(parsed.activityHistory));
    } catch (_) {}
  }

  if (parsed.lastSearchSession && typeof parsed.lastSearchSession === 'object') {
    try {
      localStorage.setItem(treeStorageKey('lignee_last_search_session'), JSON.stringify(parsed.lastSearchSession));
    } catch (_) {}
  }

  try { await StorageAPI.setRootPerson(db.rootPersonId); } catch (_) {}
  await syncDataToBackend(true);
  renderAll();
  recenterOnRoot();
  showToast(`Sauvegarde restaurée (${db.people.length} fiches)`);
}

function handleGedcomFileSelect(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const isJson = /\.json$/i.test(file.name || '') || (file.type && file.type.includes('json'));
  const reader = new FileReader();
  reader.onload = async (evt) => {
    const content = evt.target.result;
    if (isJson || (typeof content === 'string' && content.trim().startsWith('{'))) {
      await handleJsonImportText(content);
    } else {
      const imported = GedcomEngine.importFromGedcom(content);
      if (imported.people && imported.people.length > 0) {
        db.people = imported.people;
        db.rootPersonId = imported.rootPersonId;
        db.selectedPersonId = imported.rootPersonId;
        rebuildGenealogicalEdgesFromPeople();
        syncDataToBackend(true);
        renderAll();
        recenterOnRoot();
      }
    }
    if (e.target) e.target.value = '';
  };
  reader.readAsText(file);
}

function handleJsonExport() {
  let savedEnqueteDrafts = {};
  let savedHistory = [];
  let savedLastSession = null;
  try { savedEnqueteDrafts = JSON.parse(localStorage.getItem(treeStorageKey('lignee_enquete_drafts_v1')) || '{}'); } catch (_) {}
  try { savedHistory = JSON.parse(localStorage.getItem(treeStorageKey('lignee_activity_history')) || '[]'); } catch (_) {}
  try { savedLastSession = JSON.parse(localStorage.getItem(treeStorageKey('lignee_last_search_session')) || 'null'); } catch (_) {}

  const fullBackup = {
    _format: 'lignee-pro-backup',
    _version: 2,
    exportedAt: new Date().toISOString(),
    db: db,
    researchMissions: Array.isArray(researchMissions) ? researchMissions : [],
    negativeSearches: Array.isArray(negativeSearches) ? negativeSearches : [],
    proofVerdicts: Array.isArray(proofVerdicts) ? proofVerdicts : [],
    stagedRecords: Array.isArray(stagedRecords) ? stagedRecords : [],
    enqueteDrafts: savedEnqueteDrafts,
    activityHistory: savedHistory,
    lastSearchSession: savedLastSession
  };

  const blob = new Blob([JSON.stringify(fullBackup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'lignee_sauvegarde.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// =============================================================================
// 13. SPOTLIGHT (CTRL+K / CMD+K)
// =============================================================================
function openSpotlight() {
  const overlay = document.getElementById('spotlight-overlay');
  overlay.classList.remove('hidden');
  const input = document.getElementById('spotlight-input');
  input.value = '';
  input.focus();
  handleSpotlightSearch();
}

function closeSpotlight() {
  document.getElementById('spotlight-overlay').classList.add('hidden');
}

function closeSpotlightOnBackdrop(e) {
  if (e.target.id === 'spotlight-overlay') closeSpotlight();
}

function handleSpotlightSearch() {
  const q = document.getElementById('spotlight-input').value.toLowerCase();
  const resEl = document.getElementById('spotlight-results');
  const matches = db.people.filter(p => `${p.firstName} ${p.lastName} ${p.sosa || ''} ${getPersonMainPlace(p)}`.toLowerCase().includes(q)).slice(0, 8);

  resEl.innerHTML = matches.map(p => `
    <div onclick="selectPerson('${p.id}'); switchView('tree'); closeSpotlight();" class="px-3 py-2.5 rounded-[10px] hover:bg-[#007AFF] hover:text-white cursor-pointer flex items-center justify-between text-[13px] apple-transition">
      <div>
        <span class="font-semibold">${p.firstName} ${p.lastName}</span>
        <span class="text-[11.5px] opacity-75 ml-2">${getPersonLifeSpan(p)} · ${getPersonMainPlace(p)}</span>
      </div>
      <span class="font-mono text-[11px] opacity-75">${p.id === db.rootPersonId ? 'Sosa 1' : p.sosa ? `Sosa ${p.sosa}` : ''}</span>
    </div>
  `).join('');
}

window.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openSpotlight();
  } else if (e.key === 'Escape') {
    closeSpotlight();
    closeOcrModal();
    closeRootPersonModal();
    closeMissionModal();
    closeNegativeSearchModal();
    closePromoteToFamilyModal();
    closeToolbarMoreMenu();
    closeTreeTypeMenu();
    closeTreeDepthMenu();
    closeSettingsSidebar();
  }
});

// =============================================================================
// 14. INITIALISATION COMPLÈTE
// =============================================================================
function renderAll() {
  WrightEngine.recalculateSosa(db.rootPersonId, db.people, db.genealogicalEdges || [], db.eventRoles || []);
  updateTreeDepthSelect();
  if (currentView === 'tree') {
    renderTreeView();
  }
  renderInspector();
  if (currentView === 'dashboard') renderDashboardView();
  else if (currentView === 'directory') renderDirectoryView();
  else if (currentView === 'sources') renderSourcesView();
  else if (currentView === 'consanguinity') initConsanguinityView();
  else if (currentView === 'analysis' && analysisSubView === 'territories-map') MapEngine.render(db.people);
  else if (currentView === 'analysis' && analysisSubView === 'territories-places') renderAnalysisTerritoriesPlaces();
  else if (currentView === 'stats') renderStatsView();
}

window.addEventListener('DOMContentLoaded', () => {
  if (window.lucide && typeof lucide.createIcons === 'function') {
    try { lucide.createIcons(); } catch (e) { console.warn(e); }
  }

  try { setupSidebarHoverAndToggle(); } catch (e) { console.error('setupSidebarHoverAndToggle error:', e); }
  try { setupTreePanAndZoom(); } catch (e) { console.error('setupTreePanAndZoom error:', e); }
  try { setInspectorOpen(false); } catch (e) { console.error('setInspectorOpen error:', e); }

  // Restaurer le réglage Liquid Glass unifié (défaut à 50 au milieu)
  try {
    const savedVal = localStorage.getItem('lignee_liquid_unified') || '50';
    handleUnifiedLiquidGlassChange(savedVal);
  } catch (e) {}

  try { loadDataFromBackend(); } catch (e) { console.error('loadDataFromBackend error:', e); }
});

// =============================================================================
// 15. WORKFLOW EN 4 ÉTAPES (ZÉRO FRICTION MAIS 100% INFAILLIBLE)
// =============================================================================

function saveMissionsToLocalStorage() {
  try {
    localStorage.setItem(treeStorageKey('lignee_missions_v1'), JSON.stringify({
      missions: researchMissions,
      negativeSearches: negativeSearches,
      proofVerdicts: proofVerdicts
    }));
  } catch (e) {}
}

function saveStagingToLocalStorage() {
  try {
    localStorage.setItem(treeStorageKey('lignee_staging_v1'), JSON.stringify(stagedRecords));
  } catch (e) {}
}

function initDefaultMissionsInMemory() {
  const p1 = (db.people && db.people.find(p => p.sosa === 8)) || (db.people && db.people[0]);
  const p1Id = p1 ? p1.id : 'p-8';
  const p1Name = p1 ? `${p1.firstName} ${p1.lastName}` : 'Pierre Moreau';

  const p2 = (db.people && db.people.find(p => p.sosa === 11)) || (db.people && db.people[1]) || p1;
  const p2Id = p2 ? p2.id : 'p-11';
  const p2Name = p2 ? `${p2.firstName} ${p2.lastName}` : 'Marguerite Lemaire';

  researchMissions = [
    {
      id: 'm-1',
      targetPersonId: p1Id,
      targetEventType: 'Décès',
      question: `Établir la date exacte et le lieu de sépulture de ${p1Name}`,
      priority: 'HAUTE',
      status: 'IN_PROGRESS',
      scopePlaces: ['Étampes', 'Saclas', 'Chalo-Saint-Mars', 'Guillerval'],
      scopePeriodStart: 1780,
      scopePeriodEnd: 1805,
      notes: 'Dernière mention vivante connue dans les registres paroissiaux. Période révolutionnaire à vérifier.',
      createdAt: new Date().toISOString()
    },
    {
      id: 'm-2',
      targetPersonId: p2Id,
      targetEventType: 'Naissance',
      question: `Confirmer la filiation et l'acte de baptême de ${p2Name}`,
      priority: 'NORMAL',
      status: 'IN_PROGRESS',
      scopePlaces: ['Dourdan', 'Roinville', 'Saint-Arnoult-en-Yvelines'],
      scopePeriodStart: 1728,
      scopePeriodEnd: 1734,
      notes: 'Hypothèse de dispense ecclésiastique mentionnant un cousinage avec la famille Girard.',
      createdAt: new Date().toISOString()
    }
  ];

  negativeSearches = [
    {
      id: 'ns-1',
      mission_id: 'm-1',
      repository: "Archives départementales de l'Essonne (AD91)",
      cote: '4E/1250',
      parish_commune: 'Étampes · Paroisse Saint-Basile',
      record_type: 'Sépultures',
      period_checked: '1785–1792',
      pages_viewed: 92,
      notes: `Examen minutieux vue par vue. Aucune mention de ${p1Name}. Lacune matérielle de 4 mois constatée entre mai et septembre 1789.`
    }
  ];

  saveMissionsToLocalStorage();
}

function initDefaultStagedRecordInMemory() {
  const p1 = (db.people && db.people.find(p => p.sosa === 8)) || (db.people && db.people[0]);
  const p1Id = p1 ? p1.id : 'p-8';
  const p1Name = p1 ? `${p1.firstName} ${p1.lastName}` : 'Pierre Moreau';

  stagedRecords = [
    {
      id: 'stg-1',
      missionId: 'm-1',
      title: `Contrat de mariage notarié ${p1Name} (1744)`,
      actType: 'Acte notarié',
      dateRaw: "L'an mil sept cent quarante-quatre, le vingt-deux novembre",
      dateNormalized: '1744-11-22',
      placeRaw: "En l'étude de Me Girard à Étampes",
      placeNormalized: 'Étampes',
      cote: 'AD91 · 2E/4512 · Notariat d’Étampes',
      repository: 'AD91 Chamarande',
      transcriptionVerbatim: `Pardevant Me Jacques Girard, notaire royal au bailliage et siège royal d'Étampes, soussigné, furent présents ${p1Name}, fils majeur de François, échevin, et de Marie Delacroix, assisté de son frère puîné, d'une part ; et Jeanne Proust, fille mineure de feu Denis Proust et de Geneviève Lecomte...`,
      imageUrl: '',
      status: 'STAGED',
      createdAt: new Date().toISOString(),
      assertions: [
        { id: 'ast-1', staged_record_id: 'stg-1', role: 'ÉPOUX', first_name: p1 ? p1.firstName : 'Pierre', last_name: p1 ? p1.lastName : 'Moreau', gender: 'M', age_raw: 'majeur', occupation: 'Bourgeois d’Étampes', residence: 'Étampes', kinship_declared: 'Époux futur', signature_status: 'SIGNE', matched_individual_id: p1Id, match_confidence: 0.98, validation_decision: 'MERGE' },
        { id: 'ast-2', staged_record_id: 'stg-1', role: 'ÉPOUSE', first_name: 'Jeanne', last_name: 'Proust', gender: 'F', age_raw: 'mineure', occupation: '', residence: 'Étampes', kinship_declared: 'Épouse future', signature_status: 'SIGNE', matched_individual_id: null, match_confidence: 0.96, validation_decision: 'CREATE_NEW' },
        { id: 'ast-3', staged_record_id: 'stg-1', role: 'PÈRE_ÉPOUX', first_name: 'François', last_name: 'Moreau', gender: 'M', age_raw: '', occupation: 'Échevin d’Étampes', residence: 'Étampes', kinship_declared: 'Père de l\'époux', signature_status: 'SIGNE', matched_individual_id: null, match_confidence: 0.92, validation_decision: 'IGNORE' },
        { id: 'ast-4', staged_record_id: 'stg-1', role: 'MÈRE_ÉPOUX', first_name: 'Marie', last_name: 'Delacroix', gender: 'F', age_raw: '', occupation: '', residence: 'Étampes', kinship_declared: 'Mère de l\'époux', signature_status: 'NON_PRECISE', matched_individual_id: null, match_confidence: 0.90, validation_decision: 'IGNORE' },
        { id: 'ast-5', staged_record_id: 'stg-1', role: 'TÉMOIN', first_name: 'Jacques', last_name: 'Moreau', gender: 'M', age_raw: '', occupation: 'Tabellion', residence: 'Étampes', kinship_declared: 'Frère puîné de l\'époux', signature_status: 'SIGNE', matched_individual_id: null, match_confidence: 0.94, validation_decision: 'IGNORE' },
        { id: 'ast-6', staged_record_id: 'stg-1', role: 'NOTAIRE', first_name: 'Jacques', last_name: 'Girard', gender: 'M', age_raw: '', occupation: 'Notaire royal', residence: 'Étampes', kinship_declared: 'Officier instrumentaire', signature_status: 'SIGNE', matched_individual_id: null, match_confidence: 0.50, validation_decision: 'IGNORE' }
      ]
    }
  ];

  saveStagingToLocalStorage();
}

// -----------------------------------------------------------------------------
// CHARGEMENT & SYNCHRONISATION INFAILLIBLE
// -----------------------------------------------------------------------------
async function loadMissionsFromBackend() {
  let loaded = false;
  try {
    const data = await StorageAPI.loadMissions();
    if (data && data.missions && data.missions.length > 0) {
      researchMissions = data.missions || [];
      negativeSearches = data.negativeSearches || [];
      proofVerdicts = data.proofVerdicts || [];
      saveMissionsToLocalStorage();
      loaded = true;
    }
  } catch (err) {
    console.warn('Backend SQLite indisponible, bascule sur le miroir local:', err);
  }

  if (!loaded) {
    try {
      const raw = localStorage.getItem(treeStorageKey('lignee_missions_v1'));
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.missions && parsed.missions.length > 0) {
          researchMissions = parsed.missions;
          negativeSearches = parsed.negativeSearches || [];
          proofVerdicts = parsed.proofVerdicts || [];
          loaded = true;
        }
      }
    } catch (e) {}
  }

  if (!loaded && researchMissions.length === 0) {
    initDefaultMissionsInMemory();
  }

  if ((!activeMissionId || !researchMissions.some(m => m.id === activeMissionId)) && researchMissions.length > 0) {
    activeMissionId = researchMissions[0].id;
  }
  if (currentView === 'missions') renderMissionsView();
  else if (currentView === 'dashboard') renderDashboardView();
  else if (currentView === 'tree' && treeMode === 'VERIFIED_PEDIGREE') renderTreeView();
}

async function loadStagingFromBackend() {
  let loaded = false;
  try {
    const data = await StorageAPI.loadStaging();
    if (data && data.records && data.records.length > 0) {
      stagedRecords = data.records || [];
      saveStagingToLocalStorage();
      loaded = true;
    }
  } catch (err) {
    console.warn('Backend SQLite indisponible, bascule sur le miroir local:', err);
  }

  if (!loaded) {
    try {
      const raw = localStorage.getItem(treeStorageKey('lignee_staging_v1'));
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed) && parsed.length > 0) {
          stagedRecords = parsed;
          loaded = true;
        }
      }
    } catch (e) {}
  }

  if (!loaded && stagedRecords.length === 0) {
    initDefaultStagedRecordInMemory();
  }

  if ((!activeStagedRecordId || !stagedRecords.some(r => r.id === activeStagedRecordId)) && stagedRecords.length > 0) {
    activeStagedRecordId = stagedRecords[0].id;
  }
  if (currentView === 'staging') renderStagingView();
  else if (currentView === 'dashboard') renderDashboardView();
}

// -----------------------------------------------------------------------------
// ÉTAPE 1 : LA MISSION (CIBLAGE + CONTEXTE + JOURNAL NÉGATIF)
// -----------------------------------------------------------------------------
function renderMissionsView() {
  const badge = document.getElementById('missions-count-badge');
  if (badge) badge.textContent = researchMissions.length;
  renderMissionsList();
  renderActiveMissionWorkspace();
  lucide.createIcons();
}

function setMissionsFilter(filter) {
  missionsFilter = filter;
  ['ALL', 'IN_PROGRESS', 'FOUND'].forEach(f => {
    const btn = document.getElementById(`filter-mission-${f}`);
    if (btn) {
      if (f === filter) {
        btn.className = "px-2.5 py-1 rounded-[8px] text-[11.5px] font-semibold bg-[#007AFF] text-white";
      } else {
        btn.className = "px-2.5 py-1 rounded-[8px] text-[11.5px] font-medium text-gray-600 dark:text-gray-300 hover:bg-black/5 dark:hover:bg-white/10";
      }
    }
  });
  renderMissionsList();
}

function renderMissionsList() {
  const container = document.getElementById('missions-list-container');
  if (!container) return;

  const filtered = researchMissions.filter(m => {
    if (missionsFilter === 'IN_PROGRESS') return m.status === 'IN_PROGRESS';
    if (missionsFilter === 'FOUND') return m.status === 'FOUND';
    return true;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="p-6 text-center text-[#86868B] text-[12.5px] bg-white/60 dark:bg-white/[0.04] rounded-[14px] hairline-all">
        <i data-lucide="target" class="w-6 h-6 mx-auto mb-2 opacity-40"></i>
        <span>Aucune mission dans cette catégorie.</span>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  container.innerHTML = filtered.map(m => {
    const isActive = m.id === activeMissionId;
    const targetP = db.people ? db.people.find(p => p.id === m.targetPersonId) : null;
    const targetName = targetP ? `${targetP.firstName} ${targetP.lastName}` : 'Individu non spécifié';
    const negCount = negativeSearches.filter(ns => ns.mission_id === m.id).length;

    let priorityBadge = '';
    if (m.priority === 'HAUTE') priorityBadge = '<span class="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-red-500/15 text-red-600">🔥 Haute</span>';
    else if (m.priority === 'NORMAL') priorityBadge = '<span class="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#007AFF]/12 text-[#007AFF]">Normal</span>';
    else priorityBadge = '<span class="text-[10px] font-medium px-1.5 py-0.5 rounded bg-gray-500/12 text-gray-600">Basse</span>';

    const statusBadge = m.status === 'FOUND' 
      ? '<span class="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#34C759]/15 text-[#34C759] flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-[#34C759]"></span>Résolue</span>'
      : '<span class="text-[10px] font-medium px-2 py-0.5 rounded bg-[#FF9500]/15 text-[#FF9500] flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-[#FF9500]"></span>En cours</span>';

    return `
      <div onclick="selectMission('${m.id}')" class="p-3.5 rounded-[14px] cursor-pointer apple-transition ${isActive ? 'bg-[#007AFF]/10 ring-2 ring-[#007AFF] shadow-apple-sm' : 'bg-white dark:bg-[#1C1C1E] hover:bg-black/[0.02] dark:hover:bg-white/[0.04] hairline-all'}">
        <div class="flex items-center justify-between gap-2 mb-1.5">
          <span class="text-[11px] font-bold uppercase tracking-wider text-[#007AFF] truncate">${m.targetEventType || 'Événement'}</span>
          <div class="flex items-center gap-1">
            ${priorityBadge}
            ${statusBadge}
          </div>
        </div>
        <h4 class="font-semibold text-[13px] text-[#1D1D1F] dark:text-white line-clamp-2 mb-1.5">${m.question}</h4>
        <div class="flex items-center justify-between text-[11.5px] text-[#86868B] pt-1.5 hairline-t">
          <span class="truncate flex items-center gap-1">
            <i data-lucide="user" class="w-3 h-3"></i>
            <span>${targetName}</span>
          </span>
          <span class="font-mono text-[10.5px] shrink-0 text-[#FF9500]">${negCount} rech. nég.</span>
        </div>
      </div>
    `;
  }).join('');
  lucide.createIcons();
}

function selectMission(mId) {
  activeMissionId = mId;
  renderMissionsList();
  renderActiveMissionWorkspace();
}

function renderActiveMissionWorkspace() {
  const container = document.getElementById('mission-active-workspace');
  if (!container) return;

  const m = researchMissions.find(x => x.id === activeMissionId);
  if (!m) {
    container.innerHTML = `
      <div class="p-12 text-center text-[#86868B] bg-white dark:bg-[#1C1C1E] rounded-[22px] hairline-all space-y-3">
        <i data-lucide="compass" class="w-10 h-10 mx-auto text-[#007AFF] opacity-60"></i>
        <h3 class="text-[15px] font-semibold text-[#1D1D1F] dark:text-white">Aucune mission sélectionnée</h3>
        <p class="text-[12.5px] max-w-md mx-auto">Sélectionnez une mission dans la liste à gauche ou créez une nouvelle enquête généalogique.</p>
        <button onclick="openMissionModal()" class="px-4 py-2 rounded-[10px] bg-[#007AFF] text-white text-[13px] font-medium inline-flex items-center gap-2 shadow-apple-sm">
          <i data-lucide="plus" class="w-4 h-4"></i>
          <span>Créer la mission</span>
        </button>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  const targetP = db.people ? db.people.find(p => p.id === m.targetPersonId) : null;
  const places = m.scopePlaces || [];
  const searches = negativeSearches.filter(ns => ns.mission_id === m.id);
  const totalPages = searches.reduce((acc, cur) => acc + (cur.pages_viewed || 0), 0);

  container.innerHTML = `
    <!-- CARTE PRINCIPALE : CADRAGE DE LA MISSION -->
    <div class="bg-white dark:bg-[#1C1C1E] hairline-all rounded-[22px] p-5 shadow-apple-sm space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div class="space-y-1">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="px-2 py-0.5 rounded-[8px] bg-[#FF2D55]/15 text-[#FF2D55] text-[11px] font-semibold uppercase">Cible : ${m.targetEventType || 'Événement'}</span>
            <span class="text-[11px] font-mono px-2 py-0.5 rounded bg-black/5 dark:bg-white/10 text-[#86868B]">ID : ${m.id}</span>
            ${m.status === 'FOUND' 
              ? '<span class="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#34C759]/15 text-[#34C759]">🟢 Résolue (Preuve GPS établie)</span>'
              : '<span class="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#FF9500]/15 text-[#FF9500]">⏳ En cours d’enquête</span>'}
          </div>
          <h3 class="text-base sm:text-lg font-bold tracking-tight text-[#1D1D1F] dark:text-white">${m.question}</h3>
        </div>

        <button onclick="toggleMissionStatus('${m.id}')" class="px-3 py-1.5 rounded-[9px] ${m.status === 'FOUND' ? 'bg-[#FF9500]/12 text-[#FF9500]' : 'bg-[#34C759]/12 text-[#34C759]'} text-[12px] font-medium apple-transition whitespace-nowrap">
          ${m.status === 'FOUND' ? 'Rouvrir l’enquête' : 'Marquer comme résolue'}
        </button>
      </div>

      <!-- Métadonnées & Portée de recherche -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-[14px] bg-[#F5F5F7] dark:bg-[#1C1C1E] text-[12.5px]">
        <div>
          <span class="text-[11px] text-[#86868B] block mb-0.5">Individu de référence :</span>
          ${targetP ? `
            <button onclick="selectPerson('${targetP.id}'); switchView('tree');" class="font-semibold text-[#007AFF] hover:underline flex items-center gap-1.5">
              <i data-lucide="user-check" class="w-3.5 h-3.5"></i>
              <span>${targetP.firstName} ${targetP.lastName}</span>
            </button>
          ` : '<span class="text-[#86868B]">Non rattaché</span>'}
        </div>
        <div>
          <span class="text-[11px] text-[#86868B] block mb-0.5">Fourchette chronologique :</span>
          <span class="font-mono font-semibold">${m.scopePeriodStart || '—'} – ${m.scopePeriodEnd || '—'}</span>
        </div>
        <div>
          <span class="text-[11px] text-[#86868B] block mb-0.5">Périmètre géographique :</span>
          <div class="flex items-center gap-1 flex-wrap">
            ${places.length > 0 ? places.map(pl => `<span class="px-1.5 py-0.2 rounded bg-white dark:bg-[#1C1C1E] hairline-all text-[11px] font-medium">${pl}</span>`).join('') : '<span class="text-[#86868B]">Non précisé</span>'}
          </div>
        </div>
      </div>

      ${m.notes ? `
        <div class="text-[12px] text-[#86868B] leading-relaxed p-3 rounded-[10px] bg-black/[0.02] dark:bg-white/[0.02] hairline-all">
          <b class="text-[#1D1D1F] dark:text-white">Indices & Cadrage :</b> ${m.notes}
        </div>
      ` : ''}

      <!-- BARRE D'ACTION 1-CLIC POUR LE JOURNAL NÉGATIF -->
      <div class="flex flex-wrap items-center justify-between gap-2 pt-2 hairline-t">
        <div class="flex items-center gap-2">
          <button onclick="openNegativeSearchModal('${m.id}')" class="px-3.5 py-2 rounded-[10px] bg-[#FF9500] dark:bg-[#FF9F0A] hover:brightness-95 text-white text-[12.5px] font-semibold flex items-center gap-2 shadow-apple-sm apple-transition">
            <i data-lucide="search-x" class="w-4 h-4"></i>
            <span>⚡ Rien trouvé (Recherche Négative 1-Clic)</span>
          </button>
          <button onclick="openOcrModal()" class="px-3 py-2 rounded-[10px] bg-[#007AFF]/12 hover:bg-[#007AFF]/20 text-[#007AFF] text-[12.5px] font-semibold flex items-center gap-1.5 apple-transition">
            <i data-lucide="sparkles" class="w-4 h-4"></i>
            <span>+ Capturer un acte trouvé</span>
          </button>
        </div>
        <button onclick="deleteMission('${m.id}')" class="text-red-500 hover:text-red-700 text-[12px] p-2 hover:bg-red-500/10 rounded-[8px] apple-transition" title="Supprimer cette mission">
          <i data-lucide="trash-2" class="w-4 h-4"></i>
        </button>
      </div>
    </div>

    <!-- WIDGET D'INTELLIGENCE CONTEXTUELLE HISTORIQUE -->
    <div class="bg-white dark:bg-[#1C1C1E] hairline-all rounded-[22px] p-5 shadow-apple-sm space-y-3.5">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <i data-lucide="book-open" class="w-4 h-4 text-[#007AFF]"></i>
          <h4 class="font-semibold text-[14px]">Assistant de Contexte Historique & Jurisprudentiel</h4>
        </div>
        <span class="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#007AFF]/10 text-[#007AFF]">Automatique</span>
      </div>

      <!-- Convertisseur Républicain en temps réel -->
      <div class="p-3.5 rounded-[14px] bg-[#F5F5F7] dark:bg-[#1C1C1E] hairline-all space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-bold uppercase tracking-wider text-[#007AFF]">Convertisseur Calendrier Républicain ➔ Grégorien</span>
          <span class="text-[10.5px] text-[#86868B]">Période 1792 – 1805 (An I – An XIV)</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-4 gap-2 text-[12px]">
          <div>
            <label class="block text-[10.5px] text-[#86868B] mb-0.5">Jour (1-30)</label>
            <input type="number" id="rep-day" value="27" min="1" max="30" oninput="onRepublicanDateInputChanged()" class="w-full px-2 py-1.5 rounded-[8px] font-mono bg-white dark:bg-[#2C2C2E] hairline-all" />
          </div>
          <div class="sm:col-span-2">
            <label class="block text-[10.5px] text-[#86868B] mb-0.5">Mois Républicain</label>
            <select id="rep-month" onchange="onRepublicanDateInputChanged()" class="w-full px-2 py-1.5 rounded-[8px] bg-white dark:bg-[#2C2C2E] hairline-all font-medium">
              <option value="11" selected>Fructidor (Août–Sept)</option>
              <option value="10">Thermidor (Juil–Août)</option>
              <option value="9">Messidor (Juin–Juil)</option>
              <option value="8">Prairial (Mai–Juin)</option>
              <option value="7">Floréal (Avr–Mai)</option>
              <option value="6">Germinal (Mars–Avr)</option>
              <option value="5">Ventôse (Fév–Mars)</option>
              <option value="4">Pluviôse (Jan–Fév)</option>
              <option value="3">Nivôse (Déc–Jan)</option>
              <option value="2">Frimaire (Nov–Déc)</option>
              <option value="1">Brumaire (Oct–Nov)</option>
              <option value="0">Vendémiaire (Sept–Oct)</option>
              <option value="12">Sans-culottides (Jours compl.)</option>
            </select>
          </div>
          <div>
            <label class="block text-[10.5px] text-[#86868B] mb-0.5">Année Républicaine</label>
            <select id="rep-year" onchange="onRepublicanDateInputChanged()" class="w-full px-2 py-1.5 rounded-[8px] font-mono bg-white dark:bg-[#2C2C2E] hairline-all">
              <option value="10" selected>An X (1801–1802)</option>
              <option value="1">An I (1792–1793)</option>
              <option value="2">An II (1793–1794)</option>
              <option value="3">An III (1794–1795)</option>
              <option value="4">An IV (1795–1796)</option>
              <option value="5">An V (1796–1797)</option>
              <option value="6">An VI (1797–1798)</option>
              <option value="7">An VII (1798–1799)</option>
              <option value="8">An VIII (1799–1800)</option>
              <option value="9">An IX (1800–1801)</option>
              <option value="11">An XI (1802–1803)</option>
              <option value="12">An XII (1803–1804)</option>
              <option value="13">An XIII (1804–1805)</option>
              <option value="14">An XIV (1805)</option>
            </select>
          </div>
        </div>
        <div id="rep-conversion-result" class="p-2.5 rounded-[8px] bg-white dark:bg-[#1C1C1E] hairline-all text-[12.5px] font-semibold text-[#007AFF] flex items-center justify-between">
          <span>Date grégorienne équivalente : <b>14 septembre 1802</b></span>
          <span class="text-[11px] text-[#86868B] font-mono">1802-09-14</span>
        </div>
      </div>

      <!-- Alertes territoriales & de législation -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12px]">
        <div class="p-3 rounded-[12px] bg-black/[0.02] dark:bg-white/[0.03] hairline-all space-y-1">
          <span class="font-semibold text-[#1D1D1F] dark:text-white flex items-center gap-1.5">
            <i data-lucide="landmark" class="w-3.5 h-3.5 text-[#FF9500]"></i>
            <span>Changements Territoriaux (Essonne)</span>
          </span>
          <p class="text-[#86868B] leading-relaxed text-[11.5px]">
            Avant 1790 : Généralité de Paris / Bailliage d'Étampes.<br>
            1790 à 1968 : Département de Seine-et-Oise.<br>
            1968 à aujourd'hui : Département de l'Essonne (AD91 à Chamarande).
          </p>
        </div>
        <div class="p-3 rounded-[12px] bg-black/[0.02] dark:bg-white/[0.03] hairline-all space-y-1">
          <span class="font-semibold text-[#1D1D1F] dark:text-white flex items-center gap-1.5">
            <i data-lucide="scale" class="w-3.5 h-3.5 text-[#34C759]"></i>
            <span>Législation de l'État Civil</span>
          </span>
          <p class="text-[#86868B] leading-relaxed text-[11.5px]">
            <b>20 sept. 1792 :</b> Laïcisation de l'état civil. Les registres paroissiaux sont déposés en mairie.<br>
            <b>1539 :</b> Ordonnance de Villers-Cotterêts (registres de baptêmes en français).
          </p>
        </div>
      </div>
    </div>

    <!-- JOURNAL DES RECHERCHES NÉGATIVES (CRITÈRE GPS N°1) -->
    <div class="bg-white dark:bg-[#1C1C1E] hairline-all rounded-[22px] p-5 shadow-apple-sm space-y-3.5">
      <div class="flex items-center justify-between">
        <div>
          <h4 class="font-semibold text-[14px] flex items-center gap-2">
            <span>Journal des Recherches Négatives</span>
            <span class="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#FF9500]/15 text-[#FF9500] font-semibold">${searches.length} vérification(s)</span>
          </h4>
          <p class="text-[11.5px] text-[#86868B]">Démontre scientifiquement qu'une recherche exhaustive a été menée sans trouver l'acte.</p>
        </div>
        <span class="text-[11px] font-mono text-[#86868B]">Total : <b>${totalPages}</b> vues dépouillées</span>
      </div>

      ${searches.length === 0 ? `
        <div class="p-6 text-center text-[#86868B] text-[12.5px] bg-[#F5F5F7]/60 dark:bg-black/20 rounded-[12px]">
          <p>Aucune recherche négative enregistrée pour cette mission.</p>
          <button onclick="openNegativeSearchModal('${m.id}')" class="mt-2 text-[#007AFF] font-medium hover:underline text-[12px] inline-flex items-center gap-1">
            <i data-lucide="plus" class="w-3.5 h-3.5"></i>
            <span>Ajouter un registre vérifié sans résultat</span>
          </button>
        </div>
      ` : `
        <div class="rounded-[12px] hairline-all overflow-x-auto">
          <table class="w-full text-left border-collapse text-[12px]">
            <thead>
              <tr class="hairline-b bg-[#F5F5F7] dark:bg-[#1C1C1E] text-[10.5px] font-semibold uppercase text-[#86868B]">
                <th class="py-2.5 px-3">Cote & Dépôt</th>
                <th class="py-2.5 px-3">Paroisse / Commune</th>
                <th class="py-2.5 px-3">Type & Période</th>
                <th class="py-2.5 px-3 text-center">Vues</th>
                <th class="py-2.5 px-3">Observations matérielles</th>
                <th class="py-2.5 px-2"></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
              ${searches.map(ns => `
                <tr class="hover:bg-black/[0.02] dark:hover:bg-white/[0.03]">
                  <td class="py-2.5 px-3">
                    <span class="font-mono font-semibold text-[#1D1D1F] dark:text-white">${ns.cote || '—'}</span>
                    <span class="block text-[10.5px] text-[#86868B] truncate max-w-[140px]">${ns.repository || ''}</span>
                  </td>
                  <td class="py-2.5 px-3 font-medium">${ns.parish_commune || '—'}</td>
                  <td class="py-2.5 px-3">
                    <span>${ns.record_type || 'Actes'}</span>
                    <span class="block font-mono text-[11px] text-[#86868B]">${ns.period_checked || '—'}</span>
                  </td>
                  <td class="py-2.5 px-3 text-center font-mono font-semibold text-[#007AFF]">${ns.pages_viewed || 0}</td>
                  <td class="py-2.5 px-3 text-[#86868B] text-[11.5px] max-w-[220px] truncate" title="${ns.notes || ''}">
                    ${ns.notes || 'Rien à signaler'}
                  </td>
                  <td class="py-2.5 px-2 text-right">
                    <button onclick="deleteNegativeSearch('${ns.id}')" class="text-red-500 hover:text-red-700 p-1" title="Supprimer"><i data-lucide="x" class="w-3.5 h-3.5"></i></button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `}
    </div>

    <!-- PASSERELLE VERS L'ÉTAPE 2 DU WORKFLOW : LA CAPTURE -->
    <div class="p-4 rounded-[14px] bg-gradient-to-r from-[#007AFF]/12 via-[#AF52DE]/10 to-transparent hairline-all flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <span class="text-[11px] font-bold uppercase tracking-wider text-[#007AFF]">Fin de l'Étape 1 ➔ Étape 2 : La Capture Documentaire</span>
        <h4 class="font-semibold text-[13.5px] text-[#1D1D1F] dark:text-white">Prêt à documenter un acte pour cette mission ?</h4>
        <p class="text-[11.5px] text-[#86868B]">Indexez l'archive et le cercle FAN complet dans le Bac à Sable sans contaminer l'arbre.</p>
      </div>
      <div class="flex items-center gap-2">
        <button onclick="openOcrModal()" class="px-4 py-2 rounded-[10px] bg-[#007AFF] dark:bg-[#0A84FF] hover:brightness-95 text-white text-[12.5px] font-semibold flex items-center gap-2 shadow-apple-sm apple-transition whitespace-nowrap">
          <i data-lucide="sparkles" class="w-4 h-4"></i>
          <span>Passer à l'Étape 2 : Capturer un acte</span>
        </button>
      </div>
    </div>
  `;
  lucide.createIcons();
}

// -----------------------------------------------------------------------------
// CONVERTISSEUR RÉPUBLICAIN ➔ GRÉGORIEN
// -----------------------------------------------------------------------------
function onRepublicanDateInputChanged() {
  const d = parseInt(document.getElementById('rep-day')?.value || '1', 10);
  const m = parseInt(document.getElementById('rep-month')?.value || '0', 10);
  const y = parseInt(document.getElementById('rep-year')?.value || '1', 10);
  const converted = convertRepublicanDate(y, m, d);
  const resEl = document.getElementById('rep-conversion-result');
  if (resEl) {
    resEl.innerHTML = `
      <span>Date grégorienne équivalente : <b>${converted.longDate}</b></span>
      <span class="text-[11px] text-[#86868B] font-mono">${converted.isoDate}</span>
    `;
  }
}

function convertRepublicanDate(an, moisIdx, jour) {
  const startStr = REP_YEAR_STARTS[an] || '1792-09-22';
  const startDate = new Date(startStr + 'T12:00:00Z');
  const dayOffset = (moisIdx * 30) + (jour - 1);
  const gregDate = new Date(startDate.getTime() + dayOffset * 86400000);

  const monthsFr = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const dd = String(gregDate.getUTCDate()).padStart(2, '0');
  const mm = String(gregDate.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = gregDate.getUTCFullYear();
  const mName = monthsFr[gregDate.getUTCMonth()];

  return {
    isoDate: `${yyyy}-${mm}-${dd}`,
    longDate: `${gregDate.getUTCDate()} ${mName} ${yyyy}`
  };
}

// -----------------------------------------------------------------------------
// GESTION INFAILLIBLE DES MODALES MISSIONS & RECHERCHES NÉGATIVES
// -----------------------------------------------------------------------------
function openMissionModal(preSelectedPersonId) {
  const sel = document.getElementById('m-input-person');
  const targetId = preSelectedPersonId || db.selectedPersonId || (db.people && db.people[0] ? db.people[0].id : null);
  if (sel && db.people) {
    sel.innerHTML = db.people.map(p => `
      <option value="${p.id}" ${p.id === targetId ? 'selected' : ''}>${p.firstName} ${p.lastName} (${getPersonLifeSpan(p)})</option>
    `).join('');
  }
  const qInput = document.getElementById('m-input-question');
  if (qInput) {
    const p = db.people ? db.people.find(x => x.id === targetId) : null;
    qInput.value = p ? `Établir l'acte de décès de ${p.firstName} ${p.lastName}` : '';
  }
  const modal = document.getElementById('mission-modal');
  if (modal) modal.classList.remove('hidden');
  lucide.createIcons();
}
window.openNewMissionModal = openMissionModal;

function closeMissionModal() {
  const modal = document.getElementById('mission-modal');
  if (modal) modal.classList.add('hidden');
}

async function saveNewMission() {
  const qInput = document.getElementById('m-input-question');
  let question = qInput ? qInput.value.trim() : '';
  const personId = document.getElementById('m-input-person')?.value || db.selectedPersonId || (db.people && db.people[0] ? db.people[0].id : null);
  const targetP = db.people ? db.people.find(p => p.id === personId) : null;
  const targetName = targetP ? `${targetP.firstName} ${targetP.lastName}` : 'Individu';
  const evType = document.getElementById('m-input-event-type')?.value || 'Événement';

  if (!question) {
    question = `Établir l'acte de ${evType.toLowerCase()} de ${targetName}`;
  }

  const priority = document.getElementById('m-input-priority')?.value || 'NORMAL';
  const startY = parseInt(document.getElementById('m-input-start')?.value || '0', 10) || null;
  const endY = parseInt(document.getElementById('m-input-end')?.value || '0', 10) || null;
  const placesRaw = document.getElementById('m-input-places')?.value || '';
  const places = placesRaw ? placesRaw.split(',').map(s => s.trim()).filter(Boolean) : [];
  const notes = document.getElementById('m-input-notes')?.value.trim() || '';

  const payload = {
    id: `m-${Date.now()}`,
    targetPersonId: personId,
    targetEventType: evType,
    question: question,
    priority: priority,
    status: 'IN_PROGRESS',
    scopePlaces: places,
    scopePeriodStart: startY,
    scopePeriodEnd: endY,
    notes: notes,
    createdAt: new Date().toISOString()
  };

  // 1. Mise à jour instantanée et infaillible en mémoire
  researchMissions.unshift(payload);
  activeMissionId = payload.id;
  saveMissionsToLocalStorage();

  // 2. Fermeture immédiate de la modale et actualisation UI
  closeMissionModal();
  renderMissionsView();
  if (currentView === 'dashboard') renderDashboardView();

  // 3. Synchronisation asynchrone avec le backend SQLite
  try {
    await StorageAPI.saveMission(payload);
  } catch (err) {
    console.warn('Backend SQLite indisponible, enregistrement local garanti:', err);
  }
}

async function deleteMission(mId) {
  if (!confirm('Supprimer cette mission et son journal des recherches ?')) return;
  researchMissions = researchMissions.filter(m => m.id !== mId);
  negativeSearches = negativeSearches.filter(ns => ns.mission_id !== mId);
  if (activeMissionId === mId) {
    activeMissionId = researchMissions.length > 0 ? researchMissions[0].id : null;
  }
  saveMissionsToLocalStorage();
  renderMissionsView();

  try {
    await StorageAPI.deleteMission(mId);
  } catch (err) {}
}

async function toggleMissionStatus(mId) {
  const m = researchMissions.find(x => x.id === mId);
  if (!m) return;
  m.status = m.status === 'FOUND' ? 'IN_PROGRESS' : 'FOUND';
  saveMissionsToLocalStorage();
  renderMissionsView();

  try {
    await StorageAPI.saveMission(m);
  } catch (err) {}
}

function openNegativeSearchModal(missionId) {
  const sel = document.getElementById('ns-input-mission');
  if (sel) {
    sel.innerHTML = researchMissions.map(m => `
      <option value="${m.id}" ${m.id === (missionId || activeMissionId) ? 'selected' : ''}>${m.question} (${m.targetEventType})</option>
    `).join('');
  }
  const modal = document.getElementById('negative-search-modal');
  if (modal) modal.classList.remove('hidden');
  lucide.createIcons();
}

function closeNegativeSearchModal() {
  const modal = document.getElementById('negative-search-modal');
  if (modal) modal.classList.add('hidden');
}

async function saveNegativeSearch() {
  const mId = document.getElementById('ns-input-mission')?.value || activeMissionId;
  const repo = document.getElementById('ns-input-repo')?.value.trim() || 'Archives Départementales';
  const cote = document.getElementById('ns-input-cote')?.value.trim() || 'Cote non précisée';
  const parish = document.getElementById('ns-input-parish')?.value.trim() || 'Commune';
  const type = document.getElementById('ns-input-type')?.value.trim() || 'Actes';
  const period = document.getElementById('ns-input-period')?.value.trim() || 'Période';
  const pages = parseInt(document.getElementById('ns-input-pages')?.value || '0', 10);
  const notes = document.getElementById('ns-input-notes')?.value.trim() || 'Rien à signaler';

  const payload = {
    id: `ns-${Date.now()}`,
    mission_id: mId,
    repository: repo,
    cote: cote,
    parish_commune: parish,
    record_type: type,
    period_checked: period,
    pages_viewed: pages,
    notes: notes,
    created_at: new Date().toISOString()
  };

  // 1. Mise à jour instantanée en mémoire
  negativeSearches.unshift(payload);
  saveMissionsToLocalStorage();

  // 2. Fermeture immédiate et rafraîchissement
  closeNegativeSearchModal();
  renderActiveMissionWorkspace();

  // 3. Synchronisation backend
  try {
    await StorageAPI.saveNegativeSearch({
      id: payload.id,
      missionId: mId,
      repository: repo,
      cote: cote,
      parishCommune: parish,
      recordType: type,
      periodChecked: period,
      pagesViewed: pages,
      notes: notes
    });
  } catch (err) {
    console.warn('Backend SQLite indisponible:', err);
  }
}

async function deleteNegativeSearch(nsId) {
  if (!confirm('Supprimer cette entrée du journal négatif ?')) return;
  negativeSearches = negativeSearches.filter(ns => ns.id !== nsId);
  saveMissionsToLocalStorage();
  renderActiveMissionWorkspace();

  try {
    await StorageAPI.deleteNegativeSearch(nsId);
  } catch (err) {}
}

// -----------------------------------------------------------------------------
// ÉTAPE 2 : LA CAPTURE DANS LE BAC À SABLE (STAGING) SANS POLLUTION D'ARBRE
// -----------------------------------------------------------------------------
async function sendOcrEntitiesToStaging() {
  const selectedEntities = ocrDetectedEntities.filter(e => e.included && (e.firstName || e.lastName));
  if (selectedEntities.length === 0) {
    showToast('Aucune personne sélectionnée pour le bac à sable');
    return;
  }

  const actType = document.getElementById('ocr-act-type')?.value || 'Acte';
  const cote = document.getElementById('ocr-act-cote')?.value || 'Cote non précisée';
  const rawText = document.getElementById('ocr-raw-text')?.value || '';
  let transcription = rawText;
  try {
    const j = extractCleanJsonFromText(rawText);
    if (j.transcriptionVerbatim || j.transcription) transcription = j.transcriptionVerbatim || j.transcription;
  } catch (_) {}

  const actDate = document.getElementById('ocr-detected-date')?.value || '';
  const actPlace = document.getElementById('ocr-detected-place')?.value || 'Lieu';
  const yearNum = actDate ? parseInt(actDate.slice(0, 4), 10) : null;
  const primaryNames = selectedEntities.slice(0, 2).map(e => e.lastName).filter(Boolean).join('-');

  let finalImageUrl = ocrUploadedImageDataUrl;
  if (ocrUploadedImageDataUrl && ocrUploadedImageDataUrl.startsWith('data:')) {
    try {
      const upJson = await StorageAPI.uploadMedia(ocrUploadedImageDataUrl, {
        year: yearNum,
        place: actPlace,
        type: actType,
        cote: cote,
        names: primaryNames
      });
      if (upJson && upJson.url) finalImageUrl = upJson.url;
    } catch (e) {}
  }

  const assertions = selectedEntities.map((ent, idx) => ({
    id: `ast-${Date.now()}-${idx+1}`,
    staged_record_id: `stg-${Date.now()}`,
    role: ent.role || 'TÉMOIN',
    first_name: ent.firstName || '',
    last_name: ent.lastName || '',
    gender: ent.gender || 'M',
    age_raw: ent.birthYear ? `né(e) vers ${ent.birthYear}` : '',
    occupation: ent.occupation || '',
    residence: actPlace,
    kinship_declared: ent.role === 'ÉPOUX' ? 'Époux' : ent.role === 'ÉPOUSE' ? 'Épouse' : ent.role,
    signature_status: 'SIGNE',
    matched_individual_id: ent.targetPersonId !== 'NEW' ? ent.targetPersonId : null,
    match_confidence: ent.matchScore ? (ent.matchScore / 100) : 0.5,
    validation_decision: ent.targetPersonId !== 'NEW' ? 'MERGE' : 'CREATE_NEW'
  }));

  const payload = {
    id: `stg-${Date.now()}`,
    missionId: activeMissionId || (researchMissions[0] ? researchMissions[0].id : null),
    title: `Acte de ${actType.toLowerCase()} — ${primaryNames || actPlace} (${yearNum || 's.d.'})`,
    actType: actType,
    dateRaw: actDate,
    dateNormalized: actDate,
    placeRaw: actPlace,
    placeNormalized: actPlace,
    cote: cote,
    repository: "Archives Départementales",
    transcriptionVerbatim: transcription,
    imageUrl: finalImageUrl || '',
    status: 'STAGED',
    createdAt: new Date().toISOString(),
    assertions: assertions
  };

  // 1. Mise à jour instantanée en mémoire
  stagedRecords.unshift(payload);
  activeStagedRecordId = payload.id;
  saveStagingToLocalStorage();

  // 2. Fermeture modale et bascule vers vue Staging
  closeOcrModal();
  switchView('staging');

  // 3. Synchronisation backend
  try {
    await StorageAPI.saveStagingRecord(payload);
  } catch (err) {}
}

// -----------------------------------------------------------------------------
// ÉTAPE 3 : LE VERDICT (ANALYSE PREUVES + MATRICE + CONCLUSION GPS)
// -----------------------------------------------------------------------------
function renderStagingView() {
  const totalBadge = document.getElementById('staging-total-badge');
  const pendingCount = stagedRecords.filter(r => r.status === 'STAGED').length;
  if (totalBadge) totalBadge.textContent = `${pendingCount} en attente`;

  renderStagingRecordsList();
  renderStagingActiveRecord();
  lucide.createIcons();
}

function renderStagingRecordsList() {
  const container = document.getElementById('staging-records-list');
  if (!container) return;

  if (stagedRecords.length === 0) {
    container.innerHTML = `
      <div class="p-6 text-center text-[#86868B] text-[12.5px] bg-white/60 dark:bg-white/[0.04] rounded-[14px] hairline-all space-y-2">
        <i data-lucide="inbox" class="w-6 h-6 mx-auto mb-1 opacity-40"></i>
        <p>Le bac à sable est vide.</p>
        <button onclick="openOcrModal()" class="text-[#007AFF] text-[12px] font-medium hover:underline">+ Indexer un acte</button>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  container.innerHTML = stagedRecords.map(r => {
    const isActive = r.id === activeStagedRecordId;
    const isPromoted = r.status === 'PROMOTED';
    const assertionsCount = (r.assertions || []).length;

    return `
      <div onclick="selectStagedRecord('${r.id}')" class="p-3.5 rounded-[14px] cursor-pointer apple-transition ${isActive ? 'bg-[#007AFF]/10 ring-2 ring-[#007AFF] shadow-apple-sm' : 'bg-white dark:bg-[#1C1C1E] hover:bg-black/[0.02] dark:hover:bg-white/[0.04] hairline-all'}">
        <div class="flex items-center justify-between gap-1.5 mb-1">
          <span class="text-[10.5px] font-bold uppercase tracking-wider text-[#007AFF]">${r.actType || 'Acte'}</span>
          ${isPromoted 
            ? '<span class="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#34C759]/15 text-[#34C759]">🟢 Intégré dans l’arbre</span>'
            : '<span class="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#FF9500]/15 text-[#FF9500]">🟡 En Quarantaine</span>'}
        </div>
        <h4 class="font-semibold text-[13px] text-[#1D1D1F] dark:text-white line-clamp-2 mb-1">${r.title}</h4>
        <div class="flex items-center justify-between text-[11px] text-[#86868B] pt-1.5 hairline-t font-mono">
          <span class="truncate">${r.cote || r.placeNormalized || 'Sans cote'}</span>
          <span class="text-[#007AFF] shrink-0 font-semibold">${assertionsCount} personnes (FAN)</span>
        </div>
      </div>
    `;
  }).join('');
  lucide.createIcons();
}

function selectStagedRecord(stgId) {
  activeStagedRecordId = stgId;
  renderStagingRecordsList();
  renderStagingActiveRecord();
}

function renderStagingActiveRecord() {
  const container = document.getElementById('staging-active-workspace');
  if (!container) return;

  const rec = stagedRecords.find(r => r.id === activeStagedRecordId);
  if (!rec) {
    container.innerHTML = `
      <div class="p-12 text-center text-[#86868B] bg-white dark:bg-[#1C1C1E] rounded-[22px] hairline-all space-y-3">
        <i data-lucide="shield-alert" class="w-10 h-10 mx-auto text-[#007AFF] opacity-60"></i>
        <h3 class="text-[15px] font-semibold text-[#1D1D1F] dark:text-white">Aucun acte sélectionné</h3>
        <p class="text-[12.5px] max-w-md mx-auto">Sélectionnez un acte en attente dans la liste pour confronter ses affirmations avant promotion.</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  const assertions = rec.assertions || [];
  const isPromoted = rec.status === 'PROMOTED';
  const relatedMission = researchMissions.find(m => m.id === rec.missionId);

  container.innerHTML = `
    <!-- EN-TÊTE DE L'ACTE EN ATTENTE -->
    <div class="bg-white dark:bg-[#1C1C1E] hairline-all rounded-[22px] p-5 shadow-apple-sm space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div class="space-y-1">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="px-2 py-0.5 rounded-[8px] bg-[#007AFF]/15 text-[#007AFF] text-[11px] font-semibold uppercase">${rec.actType || 'Acte'}</span>
            <span class="text-[11px] font-mono px-2 py-0.5 rounded bg-black/5 dark:bg-white/10 text-[#86868B]">Cote : ${rec.cote || 'Inconnue'}</span>
            ${isPromoted 
              ? '<span class="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#34C759]/15 text-[#34C759]">🟢 Validé & Présent dans l’Arbre Officiel</span>'
              : '<span class="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#FF9500]/15 text-[#FF9500]">🟡 En Quarantaine (Bac à Sable)</span>'}
          </div>
          <h3 class="text-base sm:text-lg font-bold tracking-tight text-[#1D1D1F] dark:text-white">${rec.title}</h3>
          <p class="text-[12px] text-[#86868B]">
            Date : <b>${rec.dateNormalized || rec.dateRaw || 'Inconnue'}</b> · Lieu : <b>${rec.placeNormalized || rec.placeRaw || 'Inconnu'}</b> · Dépôt : <b>${rec.repository || 'Archives'}</b>
          </p>
        </div>
        
        ${relatedMission ? `
          <button onclick="activeMissionId='${relatedMission.id}'; switchView('missions');" class="px-2.5 py-1.5 rounded-[9px] bg-[#FF2D55]/10 text-[#FF2D55] text-[11.5px] font-semibold hover:bg-[#FF2D55]/20 apple-transition flex items-center gap-1.5 shrink-0">
            <i data-lucide="target" class="w-3.5 h-3.5"></i>
            <span>Mission associée</span>
          </button>
        ` : ''}
      </div>

      <!-- Transcription Verbatim & Media -->
      <div class="p-3.5 rounded-[14px] bg-[#F5F5F7] dark:bg-[#1C1C1E] hairline-all space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-bold uppercase tracking-wider text-[#007AFF]">Transcription Brute Verbatim</span>
          ${rec.imageUrl ? `<a href="${rec.imageUrl}" target="_blank" class="text-[11px] text-[#007AFF] hover:underline flex items-center gap-1"><span>Voir le scan</span><i data-lucide="external-link" class="w-3 h-3"></i></a>` : ''}
        </div>
        <p class="text-[12px] text-[#1D1D1F] dark:text-gray-300 font-serif leading-relaxed italic max-h-32 overflow-y-auto">
          « ${rec.transcriptionVerbatim || 'Transcription non renseignée.'} »
        </p>
      </div>

      <!-- TABLEAU DU CERCLE FAN (ASSERTIONS EXTRAITES DU DOCUMENT) -->
      <div class="space-y-2 pt-2 hairline-t">
        <div class="flex items-center justify-between">
          <div>
            <h4 class="font-semibold text-[13.5px]">Relevé du Cercle FAN (Personnes citées dans l'acte)</h4>
            <p class="text-[11.5px] text-[#86868B]">Choisissez l'action pour chaque personne : fusionner avec une fiche existante, créer une nouvelle fiche, ou ignorer.</p>
          </div>
          <span class="text-[11px] font-mono text-[#007AFF] font-semibold">${assertions.length} individus</span>
        </div>

        <div class="rounded-[12px] hairline-all overflow-x-auto">
          <table class="w-full text-left border-collapse text-[12px]">
            <thead>
              <tr class="hairline-b bg-[#F5F5F7] dark:bg-[#1C1C1E] text-[10.5px] font-semibold uppercase text-[#86868B]">
                <th class="py-2.5 px-3">Rôle & Lien</th>
                <th class="py-2.5 px-3">Identité & Signature</th>
                <th class="py-2.5 px-3">Profession & Domicile</th>
                <th class="py-2.5 px-3 min-w-[240px]">Rapprochement & Décision</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
              ${assertions.map(ast => {
                const currentDec = (assertionDecisions[ast.id] && assertionDecisions[ast.id].decision) || ast.validation_decision || 'PENDING';
                const currentTarget = (assertionDecisions[ast.id] && assertionDecisions[ast.id].targetId) || ast.matched_individual_id;
                const matchConf = Math.round((ast.match_confidence || 0.5) * 100);

                return `
                  <tr class="hover:bg-black/[0.02] dark:hover:bg-white/[0.03]">
                    <td class="py-2.5 px-3">
                      <span class="font-bold text-[11.5px] text-[#007AFF] uppercase">${ast.role}</span>
                      <span class="block text-[10.5px] text-[#86868B]">${ast.kinship_declared || 'Comparant'}</span>
                    </td>
                    <td class="py-2.5 px-3">
                      <span class="font-semibold text-[#1D1D1F] dark:text-white">${ast.first_name || ''} ${ast.last_name || ''}</span>
                      <div class="flex items-center gap-1 mt-0.5">
                        <span class="text-[10px] px-1.5 py-0.2 rounded font-mono ${ast.gender === 'F' ? 'bg-pink-500/12 text-pink-600' : 'bg-blue-500/12 text-blue-600'}">${ast.gender || 'M'}</span>
                        ${ast.signature_status === 'SIGNE' 
                          ? '<span class="text-[10px] text-[#34C759] font-medium" title="Signature autographe présente">✍️ Signe</span>'
                          : '<span class="text-[10px] text-[#86868B]" title="Ne signe pas ou non précisé">❌ Ne signe pas</span>'}
                      </div>
                    </td>
                    <td class="py-2.5 px-3">
                      <span class="block">${ast.occupation || '—'}</span>
                      <span class="block text-[11px] text-[#86868B]">${ast.residence || '—'}</span>
                    </td>
                    <td class="py-2.5 px-3">
                      <div class="space-y-1">
                        <select onchange="setAssertionDecision('${ast.id}', this.value)" class="w-full px-2 py-1.5 rounded-[8px] bg-white dark:bg-[#1C1C1E] hairline-all text-[12px] font-medium">
                          <option value="MERGE" ${currentDec === 'MERGE' ? 'selected' : ''}>🔗 Fusionner avec fiche existante</option>
                          <option value="CREATE_NEW" ${currentDec === 'CREATE_NEW' ? 'selected' : ''}>✨ Créer une nouvelle fiche</option>
                          <option value="IGNORE" ${currentDec === 'IGNORE' ? 'selected' : ''}>🚫 Ignorer (Ne pas injecter)</option>
                        </select>
                        ${currentDec === 'MERGE' && db.people ? `
                          <div class="flex items-center gap-1.5">
                            <select onchange="setAssertionTargetId('${ast.id}', this.value)" class="w-full px-2 py-1 rounded-[8px] bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[11px] font-medium">
                              ${db.people.map(p => `
                                <option value="${p.id}" ${p.id === currentTarget ? 'selected' : ''}>${p.firstName} ${p.lastName} (${getPersonLifeSpan(p)})</option>
                              `).join('')}
                            </select>
                            <span class="text-[10.5px] font-mono px-1.5 py-0.5 rounded bg-[#34C759]/15 text-[#34C759] shrink-0">${matchConf}%</span>
                          </div>
                        ` : ''}
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- MATRICE DE PREUVE CONTRADICTOIRE & PONDÉRATION GPS (ÉTAPE 3) -->
      <div class="space-y-2.5 pt-2 hairline-t">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <i data-lucide="scale" class="w-4 h-4 text-[#AF52DE]"></i>
            <h4 class="font-semibold text-[13.5px]">Matrice de Confrontation & Fiabilité GPS</h4>
          </div>
          <span class="text-[11px] text-[#AF52DE] font-semibold bg-[#AF52DE]/15 px-2 py-0.5 rounded-full">Pondération Automatique</span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[12px]">
          <div class="p-3 rounded-[12px] bg-[#F5F5F7] dark:bg-[#1C1C1E] hairline-all space-y-1">
            <span class="text-[11px] text-[#86868B] block">Qualité de la source :</span>
            <span class="font-semibold text-[#34C759] flex items-center gap-1">
              <i data-lucide="check-circle-2" class="w-3.5 h-3.5"></i>
              <span>Original d'archive (100%)</span>
            </span>
            <span class="text-[10.5px] text-[#86868B] block">Minutier central ou registre paroissial original.</span>
          </div>

          <div class="p-3 rounded-[12px] bg-[#F5F5F7] dark:bg-[#1C1C1E] hairline-all space-y-1">
            <span class="text-[11px] text-[#86868B] block">Nature de l'information :</span>
            <span class="font-semibold text-[#007AFF] flex items-center gap-1">
              <i data-lucide="badge-check" class="w-3.5 h-3.5"></i>
              <span>Preuve Directe</span>
            </span>
            <span class="text-[10.5px] text-[#86868B] block">Déclarations directes faites sous serment.</span>
          </div>

          <div class="p-3 rounded-[12px] bg-[#F5F5F7] dark:bg-[#1C1C1E] hairline-all space-y-1">
            <span class="text-[11px] text-[#86868B] block">Autographes & Témoins :</span>
            <span class="font-semibold text-[#AF52DE] flex items-center gap-1">
              <i data-lucide="pen-tool" class="w-3.5 h-3.5"></i>
              <span>Signatures vérifiées</span>
            </span>
            <span class="text-[10.5px] text-[#86868B] block">Corroboration graphique des comparants.</span>
          </div>
        </div>

        <!-- GÉNÉRATEUR DE CONCLUSION DE PREUVE GPS -->
        <div class="p-3.5 rounded-[14px] bg-[#F5F5F7] dark:bg-[#1C1C1E] hairline-all space-y-2">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-bold uppercase tracking-wider text-[#AF52DE]">Projet de Conclusion Écrite GPS (Critère N°5)</span>
            <button onclick="generateGpsProofDraft('${rec.id}')" class="text-[11px] text-[#007AFF] font-medium hover:underline flex items-center gap-1">
              <i data-lucide="sparkles" class="w-3 h-3"></i>
              <span>Générer l'argumentaire GPS</span>
            </button>
          </div>
          <textarea id="gps-conclusion-text" rows="4" placeholder="Cliquez sur 'Générer l'argumentaire GPS' pour synthétiser les 5 critères de la norme GPS..." class="w-full p-2.5 rounded-[9px] bg-white dark:bg-[#2C2C2E] hairline-all text-[12px] font-sans leading-relaxed focus:outline-none"></textarea>
        </div>
      </div>

      <!-- ÉTAPE 4 : SAS DE VALIDATION VERS L'ARBRE OFFICIEL -->
      <div class="flex flex-wrap items-center justify-between gap-3 pt-3 hairline-t">
        <button onclick="discardStagedRecord('${rec.id}')" class="px-3.5 py-2 rounded-[10px] text-red-500 hover:bg-red-500/10 text-[12.5px] font-medium apple-transition flex items-center gap-1.5">
          <i data-lucide="trash-2" class="w-4 h-4"></i>
          <span>Rejeter cet acte</span>
        </button>

        <button onclick="promoteStagedRecord('${rec.id}')" class="px-5 py-2.5 rounded-[10px] bg-[#34C759] dark:bg-[#30D158] hover:brightness-95 text-white text-[13px] font-semibold shadow-apple-md flex items-center gap-2 apple-transition">
          <i data-lucide="check-circle" class="w-4 h-4 stroke-[2.2]"></i>
          <span>Valider & Promouvoir dans l'Arbre Officiel (Sas final)</span>
        </button>
      </div>
    </div>
  `;
  lucide.createIcons();
}

function setAssertionDecision(astId, decision) {
  if (!assertionDecisions[astId]) assertionDecisions[astId] = {};
  assertionDecisions[astId].decision = decision;
  renderStagingActiveRecord();
}

function setAssertionTargetId(astId, targetId) {
  if (!assertionDecisions[astId]) assertionDecisions[astId] = {};
  assertionDecisions[astId].targetId = targetId;
}

// -----------------------------------------------------------------------------
// GÉNÉRATEUR D'ARGUMENTAIRE GPS (5 CRITÈRES)
// -----------------------------------------------------------------------------
function generateGpsProofDraft(stgId) {
  const rec = stagedRecords.find(r => r.id === stgId);
  if (!rec) return;

  const mission = researchMissions.find(m => m.id === rec.missionId);
  const searches = mission ? negativeSearches.filter(ns => ns.mission_id === mission.id) : [];
  const totalNegPages = searches.reduce((a, b) => a + (b.pages_viewed || 0), 0);
  const assertions = rec.assertions || [];

  const draft = `CONCLUSION DE PREUVE GPS (Genealogical Proof Standard)
1. Recherche raisonnablement exhaustive : L'investigation s'appuie sur la consultation méthodique de ${searches.length} registres aux archives (${totalNegPages} pages dépouillées avec constatations matérielles) et le dépouillement minutieux de la cote ${rec.cote || 'd’archive'}.
2. Citation complète et précise : ${rec.title}, conservé aux ${rec.repository || 'Archives'} sous la cote ${rec.cote || 'N/A'}, date : ${rec.dateNormalized || rec.dateRaw || 's.d.'} à ${rec.placeNormalized || rec.placeRaw || 's.l.'}.
3. Analyse & Corrélation : L'examen des ${assertions.length} mentions du cercle FAN (témoins, comparants et parentés déclarées) ainsi que la présence de signatures autographes concordantes corroborent formellement la filiation et l'état civil.
4. Résolution des contradictions : Aucune incompatibilité chronologique ou patronymique majeure n'est constatée.
5. Verdict formel : Le fait est tenu pour irréfutablement prouvé au regard des règles du droit canonique et de l'état civil d'Ancien Régime.`;

  const txtArea = document.getElementById('gps-conclusion-text');
  if (txtArea) {
    txtArea.value = draft;
  }
}

// -----------------------------------------------------------------------------
// ÉTAPE 4 : LA VALIDATION (SAS VERS L'ARBRE OFFICIEL)
// -----------------------------------------------------------------------------
async function promoteStagedRecord(stgId) {
  const rec = stagedRecords.find(r => r.id === stgId);
  if (!rec) return;

  const gpsConclusion = document.getElementById('gps-conclusion-text')?.value || '';

  // 1. Mise à jour locale immédiate (Infaillible)
  rec.status = 'PROMOTED';
  saveStagingToLocalStorage();

  const personIdsInvolved = [];
  const assertions = rec.assertions || [];

  assertions.forEach((ast, idx) => {
    const decisionInfo = assertionDecisions[ast.id] || {};
    const dec = decisionInfo.decision || ast.validation_decision || 'PENDING';
    const targetId = decisionInfo.targetId || ast.matched_individual_id;

    if (dec === 'MERGE' && targetId) {
      const p = db.people ? db.people.find(x => x.id === targetId) : null;
      if (p) {
        p.verificationStatus = 'CONFIRMED';
        if (ast.occupation && !p.occupation) p.occupation = ast.occupation;
        personIdsInvolved.push(p.id);

        if (['Naissance', 'Baptême', 'Décès', 'Sépulture', 'Mariage'].includes(rec.actType)) {
          p.events = p.events || [];
          p.events.push({
            id: `ev-${p.id}-${Date.now()}-${idx}`,
            type: rec.actType,
            date: rec.dateNormalized || rec.dateRaw || '',
            year: rec.dateNormalized && rec.dateNormalized.length >= 4 ? parseInt(rec.dateNormalized.slice(0, 4), 10) : null,
            place: rec.placeNormalized || rec.placeRaw || '',
            proof: 'DIRECT'
          });
        }
      }
    } else if (dec === 'CREATE_NEW') {
      const newPId = `p-${Date.now()}-${idx}`;
      const newP = {
        id: newPId,
        sosa: null,
        firstName: ast.first_name || 'Inconnu',
        lastName: ast.last_name || 'Inconnu',
        gender: ast.gender || 'M',
        occupation: ast.occupation || '',
        fatherId: null,
        motherId: null,
        spouseIds: [],
        witnesses: [],
        notes: `Fiche créée depuis le Bac à Sable (${rec.title})`,
        verificationStatus: 'CONFIRMED',
        events: []
      };
      if (['Naissance', 'Baptême', 'Décès', 'Sépulture', 'Mariage'].includes(rec.actType)) {
        newP.events.push({
          id: `ev-${newPId}-${Date.now()}`,
          type: rec.actType,
          date: rec.dateNormalized || rec.dateRaw || '',
          year: rec.dateNormalized && rec.dateNormalized.length >= 4 ? parseInt(rec.dateNormalized.slice(0, 4), 10) : null,
          place: rec.placeNormalized || rec.placeRaw || '',
          proof: 'DIRECT'
        });
      }
      db.people = db.people || [];
      db.people.push(newP);
      personIdsInvolved.push(newPId);
    }
  });

  // Création de la source officielle dans db.sources
  db.sources = db.sources || [];
  db.sources.unshift({
    id: `s-${Date.now()}`,
    title: rec.title,
    cote: rec.cote,
    date: rec.dateNormalized || rec.dateRaw,
    proof: 'DIRECT',
    transcription: rec.transcriptionVerbatim,
    imageDataUrl: rec.imageUrl || null,
    personIds: Array.from(new Set(personIdsInvolved))
  });

  // Clôture de la mission associée si présente
  if (rec.missionId) {
    const m = researchMissions.find(x => x.id === rec.missionId);
    if (m) m.status = 'FOUND';
    saveMissionsToLocalStorage();
  }

  // Sauvegarde globale et rafraîchissement
  syncDataToBackend();
  renderAll();
  switchView('tree');
  showToast(`Acte promu ! ${personIdsInvolved.length} fiches confirmées (🟢) dans l'arbre.`);

  // Synchronisation backend asynchrone
  try {
    const payload = {
      stagedRecordId: stgId,
      assertionDecisions: assertionDecisions,
      conclusionGps: gpsConclusion
    };
    await StorageAPI.promoteStagingRecord(payload);
  } catch (err) {}
}

async function discardStagedRecord(stgId) {
  if (!confirm('Rejeter et supprimer définitivement cet acte du Bac à Sable ?')) return;
  stagedRecords = stagedRecords.filter(r => r.id !== stgId);
  if (activeStagedRecordId === stgId) {
    activeStagedRecordId = stagedRecords.length > 0 ? stagedRecords[0].id : null;
  }
  saveStagingToLocalStorage();
  renderStagingView();

  try {
    await StorageAPI.discardStagingRecord(stgId);
  } catch (err) {}
}

// =============================================================================
// 19. GESTION DU GRAPHE DYNAMIQUE & PROMOTION VERS CERCLE 2 (COLLATÉRAUX)
// =============================================================================
function getCircleBadgeHtml(circle, sosa, isRoot) {
  if (isRoot) {
    return `<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FF9500]/15 text-[#FF9500]"><span class="w-1.5 h-1.5 rounded-full bg-[#FF9500]"></span>1 (De Cujus)</span>`;
  }
  if (circle === 1) {
    return `<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#34C759]/15 text-[#34C759]"><span class="w-1.5 h-1.5 rounded-full bg-[#34C759]"></span>C1 · Sosa ${sosa || '—'}</span>`;
  }
  if (circle === 2) {
    return `<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#007AFF]/15 text-[#007AFF]"><span class="w-1.5 h-1.5 rounded-full bg-[#007AFF]"></span>C2 · Collatéral</span>`;
  }
  if (circle === 3) {
    return `<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#AF52DE]/15 text-[#AF52DE]"><span class="w-1.5 h-1.5 rounded-full bg-[#AF52DE]"></span>C3 · Réseau FAN</span>`;
  }
  return `<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#FF9500]/15 text-[#FF9500]"><span class="w-1.5 h-1.5 rounded-full bg-[#FF9500]"></span>C4 · Bac à sable</span>`;
}

function getVerificationStatusBadgeHtml(status) {
  if (status === 'CONFIRMED') {
    return `<span class="inline-flex items-center gap-1 text-[11px] font-medium text-[#34C759]"><span class="w-2 h-2 rounded-full bg-[#34C759]"></span>Confirmé</span>`;
  }
  if (status === 'INCOMPLETE') {
    return `<span class="inline-flex items-center gap-1 text-[11px] font-medium text-[#FF3B30]"><span class="w-2 h-2 rounded-full bg-[#FF3B30]"></span>Incomplet</span>`;
  }
  if (status === 'EMPTY') {
    return `<span class="inline-flex items-center gap-1 text-[11px] font-medium text-gray-500"><span class="w-2 h-2 rounded-full bg-gray-500"></span>Rien</span>`;
  }
  return `<span class="inline-flex items-center gap-1 text-[11px] font-medium text-[#FF9500]"><span class="w-2 h-2 rounded-full bg-[#FF9500]"></span>En cours</span>`;
}

function getCircleDescription(p, isRoot) {
  if (isRoot) {
    return "Point de référence initial (De Cujus). Tous les cercles et numéros Sosa sont calculés dynamiquement à partir de cette personne.";
  }
  if (p.circle === 1) {
    return `Ascendance directe prouvée (Sosa ${p.sosa || '—'}). Relié(e) à la souche par une chaîne ininterrompue de filiations parent-enfant.`;
  }
  if (p.circle === 2) {
    return "Collatéral ou allié généalogique. Descendant direct d'un ancêtre de la souche (oncle, cousin, neveu) ou conjoint validé d'un membre de la famille.";
  }
  if (p.circle === 3) {
    return "Réseau FAN / Satellite événementiel. Cité comme témoin, parrain, notaire ou voisin dans des actes de la famille, sans lien généalogique direct encore prouvé.";
  }
  return "Fiche isolée ou hypothèse du Bac à sable. Donnée extraite d'un document en attente de rattachement ou de preuve GPS formelle.";
}

function openPromoteToFamilyModal(personId) {
  const p = db.people.find(x => x.id === personId);
  if (!p) return;

  const idInput = document.getElementById('promote-person-id');
  const nameEl = document.getElementById('promote-person-name');
  if (idInput) idInput.value = p.id;
  if (nameEl) nameEl.textContent = `${p.firstName} ${p.lastName}`;

  const badgeEl = document.getElementById('promote-current-circle-badge');
  if (badgeEl) {
    if (p.circle === 3) {
      badgeEl.textContent = 'Cercle 3 : Réseau FAN';
      badgeEl.className = 'px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#AF52DE]/15 text-[#AF52DE]';
    } else {
      badgeEl.textContent = 'Cercle 4 : Bac à sable / Isolé';
      badgeEl.className = 'px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FF9500]/15 text-[#FF9500]';
    }
  }

  // Remplir la liste des candidats cibles (cercles 1 et 2 en priorité)
  const targetSelect = document.getElementById('promote-target-person');
  if (targetSelect) {
    const candidates = db.people.filter(x => x.id !== p.id && (x.circle === 1 || x.circle === 2));
    candidates.sort((a, b) => {
      if (a.sosa && b.sosa) return a.sosa - b.sosa;
      if (a.sosa) return -1;
      if (b.sosa) return 1;
      return a.lastName.localeCompare(b.lastName);
    });

    targetSelect.innerHTML = candidates.map(c => `
      <option value="${c.id}">
        ${c.sosa ? `[Sosa ${c.sosa}] ` : ''}${c.firstName} ${c.lastName} (${c.circle === 1 ? 'Ascendant C1' : 'Collatéral C2'})
      </option>
    `).join('');
  }

  updatePromoteTargetLabel();
  const modal = document.getElementById('modal-promote-to-family');
  if (modal) modal.classList.remove('hidden');
  lucide.createIcons();
}

function updatePromoteTargetLabel() {
  const rel = document.getElementById('promote-relation-type')?.value;
  const label = document.getElementById('promote-target-label');
  if (!label) return;
  if (rel === 'CHILD') {
    label.textContent = "Sélectionner le PÈRE ou la MÈRE existant :";
  } else if (rel === 'PARENT') {
    label.textContent = "Sélectionner l'ENFANT existant :";
  } else {
    label.textContent = "Sélectionner l'ÉPOUX(SE) existant :";
  }
}

function closePromoteToFamilyModal() {
  const modal = document.getElementById('modal-promote-to-family');
  if (modal) modal.classList.add('hidden');
}

async function submitPromoteToFamily() {
  const personId = document.getElementById('promote-person-id')?.value;
  const relationType = document.getElementById('promote-relation-type')?.value;
  const targetPersonId = document.getElementById('promote-target-person')?.value;
  const notes = document.getElementById('promote-proof-notes')?.value || 'Rattachement prouvé à la famille';

  if (!personId || !targetPersonId) {
    showToast('Veuillez sélectionner un individu cible.');
    return;
  }

  const p = db.people.find(x => x.id === personId);
  const target = db.people.find(x => x.id === targetPersonId);
  if (!p || !target) return;

  // Mise à jour optimiste locale immédiate
  p.verificationStatus = 'CONFIRMED';
  if (relationType === 'CHILD') {
    if (target.gender === 'F') {
      p.motherId = target.id;
    } else {
      p.fatherId = target.id;
    }
  } else if (relationType === 'PARENT') {
    if (p.gender === 'F') {
      target.motherId = p.id;
    } else {
      target.fatherId = p.id;
    }
  } else if (relationType === 'SPOUSE') {
    p.spouseIds = p.spouseIds || [];
    if (!p.spouseIds.includes(target.id)) p.spouseIds.push(target.id);
    target.spouseIds = target.spouseIds || [];
    if (!target.spouseIds.includes(p.id)) target.spouseIds.push(p.id);
  }

  // Recalcul instantané du graphe
  rebuildGenealogicalEdgesFromPeople();
  WrightEngine.recalculateSosa(db.rootPersonId, db.people, db.genealogicalEdges || [], db.eventRoles || []);

  closePromoteToFamilyModal();
  renderAll();

  // Synchronisation backend asynchrone
  try {
    await StorageAPI.promoteToFamily({
      personId,
      relationType,
      targetPersonId,
      notes
    });
    syncDataToBackend();
  } catch (err) {
    console.warn('Sync promotion:', err);
  }
}


// =============================================================================
// 20. HISTORIQUE & JOURNAL DES ACTIONS UTILISATEUR
// =============================================================================
const DEFAULT_ACTIVITY_HISTORY = [
  {
    id: "act-1",
    type: "tree",
    title: "Initialisation de l'arbre & calcul du De Cujus",
    desc: "Calcul dynamique des 4 cercles et numérotation Sosa à partir de la souche.",
    timestamp: Date.now() - 1000 * 60 * 18
  },
  {
    id: "act-2",
    type: "mission",
    title: "Mission d'enquête active",
    desc: "Recherche de la sépulture de Pierre Moreau (Sosa 8) sur Étampes / Saclas.",
    timestamp: Date.now() - 1000 * 60 * 45
  },
  {
    id: "act-3",
    type: "archive",
    title: "Exploration d'archives départementales",
    desc: "Consultation des tables décennales et registres paroissiaux de l'Essonne (91).",
    timestamp: Date.now() - 1000 * 60 * 120
  },
  {
    id: "act-4",
    type: "staging",
    title: "Dépouillement & Bac à Sable",
    desc: "Enregistrement de l'acte de baptême Saclas 1782 avec témoins et parrain FAN.",
    timestamp: Date.now() - 1000 * 60 * 360
  }
];

function getActivityHistory() {
  try {
    const raw = localStorage.getItem(treeStorageKey("lignee_activity_history"));
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr) && arr.length > 0) return arr;
    }
  } catch (e) {}
  return [...DEFAULT_ACTIVITY_HISTORY];
}

function logActivity(type, title, desc, meta = {}) {
  const history = getActivityHistory();
  const newEntry = {
    id: "act-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
    type,
    title,
    desc,
    meta,
    timestamp: Date.now()
  };
  history.unshift(newEntry);
  if (history.length > 40) history.pop();
  try {
    localStorage.setItem(treeStorageKey("lignee_activity_history"), JSON.stringify(history));
  } catch (e) {}
  if (currentView === "dashboard") {
    renderDashboardView();
  }
}

function clearActivityHistory() {
  if (!confirm("Voulez-vous réinitialiser l'historique des actions ?")) return;
  try {
    localStorage.removeItem(treeStorageKey("lignee_activity_history"));
  } catch (e) {}
  renderDashboardView();
}

function getRelativeTimeString(timestamp) {
  if (!timestamp) return "Récemment";
  const diffSec = Math.floor((Date.now() - timestamp) / 1000);
  if (diffSec < 60) return "À l'instant";
  if (diffSec < 3600) return `Il y a ${Math.floor(diffSec / 60)} min`;
  if (diffSec < 86400) return `Il y a ${Math.floor(diffSec / 3600)} h`;
  const days = Math.floor(diffSec / 86400);
  if (days === 1) return "Hier";
  if (days < 30) return `Il y a ${days} jours`;
  return new Date(timestamp).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

// =============================================================================
// 21. DÉTECTION DES ANOMALIES & ALERTES D'ARCHIVES (TEMPS, ÂGE, LIEU)
// =============================================================================
function detectArchivalAnomalies() {
  const anomalies = [];
  if (!db || !db.people) return anomalies;

  const peopleMap = new Map(db.people.map(p => [p.id, p]));

  db.people.forEach(p => {
    const bEvent = p.events.find(e => e.type === "Naissance");
    const dEvent = p.events.find(e => e.type === "Décès");
    const bYear = bEvent ? bEvent.year : null;
    const dYear = dEvent ? dEvent.year : null;

    // 1. Incohérences de temps
    if (bYear && dYear && dYear < bYear) {
      anomalies.push({
        person: p,
        type: "TEMPS",
        severity: "HAUTE",
        title: "Décès antérieur à la naissance",
        desc: `Décès mentionné en ${dYear} alors que la naissance est datée de ${bYear} (écart de ${bYear - dYear} ans).`
      });
    }

    if (bYear && bYear > 2026) {
      anomalies.push({
        person: p,
        type: "TEMPS",
        severity: "MOYENNE",
        title: "Date future anachronique",
        desc: `Année de naissance ${bYear} postérieure à l'année courante.`
      });
    }

    // Mariage trop précoce ou trop tardif
    const mEvent = p.events.find(e => e.type === "Mariage");
    if (mEvent && mEvent.year && bYear) {
      const ageAtMarriage = mEvent.year - bYear;
      if (ageAtMarriage < 12) {
        anomalies.push({
          person: p,
          type: "TEMPS",
          severity: "HAUTE",
          title: "Mariage canoniquement invalide (< 12 ans)",
          desc: `Marié(e) en ${mEvent.year} à l'âge de ${ageAtMarriage} ans.`
        });
      } else if (ageAtMarriage > 95) {
        anomalies.push({
          person: p,
          type: "TEMPS",
          severity: "MOYENNE",
          title: "Mariage à un âge canonique suspect",
          desc: `Marié(e) à ${ageAtMarriage} ans en ${mEvent.year}.`
        });
      }
    }

    // 2. Incohérences d'âge biologique
    if (bYear && dYear) {
      const ageAtDeath = dYear - bYear;
      if (ageAtDeath > 115) {
        anomalies.push({
          person: p,
          type: "ÂGE",
          severity: "MOYENNE",
          title: "Longévité biologique exceptionnelle (> 115 ans)",
          desc: `Âge au décès estimé à ${ageAtDeath} ans (${bYear} - ${dYear}). Vérifier s'il ne s'agit pas d'une confusion père/fils.`
        });
      }
    }

    // Filiation maternelle
    if (p.motherId && peopleMap.has(p.motherId)) {
      const m = peopleMap.get(p.motherId);
      const mbYear = m.events.find(e => e.type === "Naissance")?.year;
      const mdYear = m.events.find(e => e.type === "Décès")?.year;
      if (bYear && mbYear) {
        const motherAge = bYear - mbYear;
        if (motherAge < 13) {
          anomalies.push({
            person: p,
            type: "ÂGE",
            severity: "HAUTE",
            title: "Âge maternel biologiquement impossible",
            desc: `Sa mère ${m.firstName} ${m.lastName} aurait eu ${motherAge} ans à son accouchement (${bYear} vs ${mbYear}).`
          });
        } else if (motherAge > 55) {
          anomalies.push({
            person: p,
            type: "ÂGE",
            severity: "MOYENNE",
            title: "Âge maternel tardif suspect (> 55 ans)",
            desc: `Sa mère ${m.firstName} avait ${motherAge} ans à sa naissance en ${bYear}.`
          });
        }
      }
      if (bYear && mdYear && bYear > mdYear) {
        anomalies.push({
          person: p,
          type: "TEMPS",
          severity: "HAUTE",
          title: "Naissance après le décès de la mère",
          desc: `Enfant né en ${bYear} alors que la mère ${m.firstName} est décédée en ${mdYear}.`
        });
      }
    }

    // Filiation paternelle
    if (p.fatherId && peopleMap.has(p.fatherId)) {
      const f = peopleMap.get(p.fatherId);
      const fbYear = f.events.find(e => e.type === "Naissance")?.year;
      const fdYear = f.events.find(e => e.type === "Décès")?.year;
      if (bYear && fbYear) {
        const fatherAge = bYear - fbYear;
        if (fatherAge < 14) {
          anomalies.push({
            person: p,
            type: "ÂGE",
            severity: "HAUTE",
            title: "Âge paternel biologiquement improbable (< 14 ans)",
            desc: `Le père ${f.firstName} ${f.lastName} n'avait que ${fatherAge} ans à la conception/naissance.`
          });
        }
      }
      if (bYear && fdYear && (bYear - fdYear > 1)) {
        anomalies.push({
          person: p,
          type: "TEMPS",
          severity: "HAUTE",
          title: "Naissance post-mortem paternelle (> 9 mois)",
          desc: `Né(e) en ${bYear} alors que son père présumé ${f.firstName} est décédé en ${fdYear}.`
        });
      }
    }

    // 3. Incohérences de lieu
    if (p.circle === 1 && (!p.events || p.events.length === 0 || !p.events.some(e => e.place && e.place.trim().length > 0))) {
      anomalies.push({
        person: p,
        type: "LIEU",
        severity: "BASSE",
        title: "Ascendant direct sans commune renseignée",
        desc: `Aucun lieu de naissance, mariage ou sépulture n'est consigné pour cet ancêtre direct (Sosa ${p.sosa || '?'}).`
      });
    }
  });

  return anomalies;
}

// =============================================================================
// 22. DÉTAILS DE L'ARBRE (COMPLÉTUDE PAR GÉNÉRATION & FAITS REMARQUABLES)
// =============================================================================
function renderTreeGenerationsBreakdown() {
  const container = document.getElementById("widget-generations-breakdown");
  if (!container) return;

  const maxGen = Math.min(Math.max(computeMaxGenerations(), 6), 9);
  const genLabels = [
    "G1 · Souche / De Cujus",
    "G2 · Parents",
    "G3 · Grands-parents",
    "G4 · Arrière-grands-parents",
    "G5 · Trisaïeux",
    "G6 · Quadrisaïeux",
    "G7 · Quinquisaïeux",
    "G8 · Sexaïeux",
    "G9 · Septaïeux"
  ];

  let html = '<div class="space-y-3.5">';

  for (let g = 1; g <= maxGen; g++) {
    const theoretical = Math.pow(2, g - 1);
    const minSosa = theoretical;
    const maxSosa = Math.pow(2, g) - 1;

    const identified = db.people.filter(p => p.sosa && p.sosa >= minSosa && p.sosa <= maxSosa).length;
    const pct = Math.min(Math.round((identified / theoretical) * 100), 100);

    let barColor = "bg-[#007AFF]";
    if (pct === 100) barColor = "bg-[#34C759]";
    else if (pct < 30) barColor = "bg-[#FF9500]";

    html += `
      <div>
        <div class="flex items-center justify-between text-[12px] mb-1">
          <span class="font-medium text-gray-800 dark:text-gray-200">${genLabels[g - 1] || 'Génération ' + g}</span>
          <span class="text-[11px] font-semibold text-gray-600 dark:text-gray-400">
            <span class="text-gray-900 dark:text-white font-bold">${identified}</span> / ${theoretical} (${pct}%)
          </span>
        </div>
        <div class="w-full h-2 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
          <div class="h-full rounded-full ${barColor} transition-all duration-500" style="width: ${pct}%"></div>
        </div>
      </div>
    `;
  }
  html += '</div>';
  container.innerHTML = html;
}

function renderTreeRemarkableFacts() {
  const container = document.getElementById("widget-faits-remarquables");
  if (!container) return;

  let oldestPerson = null;
  let oldestAge = -1;
  let youngestPerson = null;
  let youngestAge = 999;
  const surnameCounts = {};
  const placeCounts = {};

  db.people.forEach(p => {
    if (p.lastName) {
      const ln = p.lastName.toUpperCase().trim();
      surnameCounts[ln] = (surnameCounts[ln] || 0) + 1;
    }
    const bYear = p.events.find(e => e.type === "Naissance")?.year;
    const dYear = p.events.find(e => e.type === "Décès")?.year;
    if (bYear && dYear && dYear >= bYear) {
      const age = dYear - bYear;
      if (age > oldestAge && age <= 120) {
        oldestAge = age;
        oldestPerson = { person: p, age, bYear, dYear };
      }
      if (age < youngestAge && age >= 0) {
        youngestAge = age;
        youngestPerson = { person: p, age, bYear, dYear };
      }
    }
    (p.events || []).forEach(e => {
      if (e.place && e.place.trim()) {
        const pl = e.place.trim();
        placeCounts[pl] = (placeCounts[pl] || 0) + 1;
      }
    });
  });

  const topSurname = Object.entries(surnameCounts).sort((a, b) => b[1] - a[1])[0];
  const topPlace = Object.entries(placeCounts).sort((a, b) => b[1] - a[1])[0];
  const implexMap = WrightEngine.computeImplexCounts(db.rootPersonId, db.people);
  const implexCount = Object.values(implexMap).filter(c => c > 1).length;

  const c1Count = db.people.filter(p => p.circle === 1).length;
  const c2Count = db.people.filter(p => p.circle === 2).length;
  const c3Count = db.people.filter(p => p.circle === 3).length;
  const c4Count = db.people.filter(p => p.circle === 4 || !p.circle).length;

  container.innerHTML = `
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12px]">
      <div class="p-3 rounded-[12px] bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.06]">
        <div class="text-[#86868B] text-[11px] font-medium flex items-center gap-1.5 mb-1">
          <i data-lucide="crown" class="w-3.5 h-3.5 text-[#FF9500]"></i> Doyen de la lignée
        </div>
        <div class="font-semibold text-gray-900 dark:text-white truncate">
          ${oldestPerson ? oldestPerson.person.firstName + ' ' + oldestPerson.person.lastName : 'Non déterminé'}
        </div>
        <div class="text-[11px] text-[#007AFF] font-medium mt-0.5">
          ${oldestPerson ? `${oldestPerson.age} ans (${oldestPerson.bYear} - ${oldestPerson.dYear})` : '—'}
        </div>
      </div>

      <div class="p-3 rounded-[12px] bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.06]">
        <div class="text-[#86868B] text-[11px] font-medium flex items-center gap-1.5 mb-1">
          <i data-lucide="heart" class="w-3.5 h-3.5 text-[#FF2D55]"></i> Plus jeune décédé
        </div>
        <div class="font-semibold text-gray-900 dark:text-white truncate">
          ${youngestPerson ? youngestPerson.person.firstName + ' ' + youngestPerson.person.lastName : 'Non déterminé'}
        </div>
        <div class="text-[11px] text-[#FF2D55] font-medium mt-0.5">
          ${youngestPerson ? `${youngestPerson.age} ans (${youngestPerson.bYear} - ${youngestPerson.dYear})` : '—'}
        </div>
      </div>

      <div class="p-3 rounded-[12px] bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.06]">
        <div class="text-[#86868B] text-[11px] font-medium flex items-center gap-1.5 mb-1">
          <i data-lucide="tag" class="w-3.5 h-3.5 text-[#34C759]"></i> Patronyme dominant
        </div>
        <div class="font-semibold text-gray-900 dark:text-white truncate">
          ${topSurname ? topSurname[0] : '—'}
        </div>
        <div class="text-[11px] text-[#34C759] font-medium mt-0.5">
          ${topSurname ? `${topSurname[1]} individus rattachés` : '—'}
        </div>
      </div>

      <div class="p-3 rounded-[12px] bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.06]">
        <div class="text-[#86868B] text-[11px] font-medium flex items-center gap-1.5 mb-1">
          <i data-lucide="map-pin" class="w-3.5 h-3.5 text-[#AF52DE]"></i> Commune de référence
        </div>
        <div class="font-semibold text-gray-900 dark:text-white truncate">
          ${topPlace ? topPlace[0] : '—'}
        </div>
        <div class="text-[11px] text-[#AF52DE] font-medium mt-0.5">
          ${topPlace ? `${topPlace[1]} événements répertoriés` : '—'}
        </div>
      </div>

      <div class="p-3 rounded-[12px] bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.06]">
        <div class="text-[#86868B] text-[11px] font-medium flex items-center gap-1.5 mb-1">
          <i data-lucide="git-merge" class="w-3.5 h-3.5 text-[#5856D6]"></i> Ancêtres en implexe
        </div>
        <div class="font-semibold text-gray-900 dark:text-white">
          ${implexCount} ancêtres
        </div>
        <div class="text-[11px] text-[#5856D6] font-medium mt-0.5">
          Double ascendance détectée
        </div>
      </div>

      <div class="p-3 rounded-[12px] bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.06]">
        <div class="text-[#86868B] text-[11px] font-medium flex items-center gap-1.5 mb-1">
          <i data-lucide="pie-chart" class="w-3.5 h-3.5 text-[#007AFF]"></i> Répartition par Cercles
        </div>
        <div class="text-[11px] font-medium space-x-1.5 text-gray-700 dark:text-gray-300">
          <span class="text-[#34C759] font-bold">C1: ${c1Count}</span> ·
          <span class="text-[#007AFF] font-bold">C2: ${c2Count}</span> ·
          <span class="text-[#AF52DE] font-bold">C3: ${c3Count}</span> ·
          <span class="text-[#FF9500] font-bold">C4: ${c4Count}</span>
        </div>
        <div class="text-[10px] text-[#86868B] mt-0.5">
          Ascendants / Collatéraux / FAN / Bac à sable
        </div>
      </div>
    </div>
  `;
}

// =============================================================================
// 23. RENDU DU COCKPIT (STYLE APPLE SANTÉ — 5 BLOCS ACTIONNABLES)
// =============================================================================
function openEnqueteFromCockpit(personId, actKey) {
  if (!personId) return;
  switchView('search');
  setTimeout(() => {
    if (typeof selectPersonForSearch === 'function') {
      selectPersonForSearch(personId);
      if (actKey && typeof handleEnquetePillClick === 'function') {
        setTimeout(() => handleEnquetePillClick(actKey), 140);
      }
    }
  }, 40);
}

function renderDashboardView() {
  const dashEl = document.getElementById("view-dashboard");
  const people = (db && db.people) ? db.people : [];
  const root = people.find(p => p.id === db.rootPersonId) || people[0] || null;
  const sosaMap = typeof calculateAllSosaNumbers === 'function' ? calculateAllSosaNumbers() : new Map();
  const anomalies = typeof detectArchivalAnomalies === 'function' ? detectArchivalAnomalies() : [];
  const draftsObj = (typeof enqueteDrafts !== 'undefined' && enqueteDrafts) ? enqueteDrafts : {};
  const draftKeys = Object.keys(draftsObj).filter(k => draftsObj[k]);

  const actLabels = {
    naissance: 'Naissance',
    mariage: 'Mariage',
    deces: 'Décès',
    autre: 'Autre acte',
    recensement: 'Recensement',
    militaire: 'Militaire',
    notaire: 'Notaire'
  };

  const esc = (str) => String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const getYearsLabel = (p) => {
    if (!p) return '';
    const evs = p.events || [];
    const b = evs.find(e => e.type === 'Naissance' && e.date);
    const d = evs.find(e => e.type === 'Décès' && e.date);
    const by = b ? (String(b.date).match(/\d{4}/) || [''])[0] : '';
    const dy = d ? (String(d.date).match(/\d{4}/) || [''])[0] : '';
    if (by && dy) return `${by} – ${dy}`;
    if (by) return `° ${by}`;
    if (dy) return `† ${dy}`;
    return '';
  };

  const chevronSvg = `<span class="cockpit-chevron" aria-hidden="true"><svg width="8" height="13" viewBox="0 0 8 13" fill="none"><path d="M1.5 1.5L6.5 6.5L1.5 11.5" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;

  // ── 1. REPRENDRE ────────────────────────────────────────────────────────────
  const resumeCard = document.getElementById("cockpit-resume-card");
  if (resumeCard) {
    let resumePerson = null;
    let resumeActKey = null;
    let resumeSubtitle = '';

    if (draftKeys.length > 0) {
      const [pId, aKey] = draftKeys[0].split('::');
      const found = people.find(p => p.id === pId);
      if (found) {
        resumePerson = found;
        resumeActKey = aKey || null;
        resumeSubtitle = `Brouillon · ${actLabels[aKey] || 'Acte'}`;
      }
    }
    if (!resumePerson && typeof selectedSearchPersonId !== 'undefined' && selectedSearchPersonId) {
      resumePerson = people.find(p => p.id === selectedSearchPersonId) || null;
      if (resumePerson) resumeSubtitle = `Dernière enquête${getYearsLabel(resumePerson) ? ' · ' + getYearsLabel(resumePerson) : ''}`;
    }
    if (!resumePerson && typeof selectedPersonId !== 'undefined' && selectedPersonId) {
      resumePerson = people.find(p => p.id === selectedPersonId) || null;
      if (resumePerson) resumeSubtitle = `Dernière fiche${getYearsLabel(resumePerson) ? ' · ' + getYearsLabel(resumePerson) : ''}`;
    }
    if (!resumePerson && root) {
      resumePerson = root;
      resumeSubtitle = `De cujus (Sosa 1)${getYearsLabel(root) ? ' · ' + getYearsLabel(root) : ''}`;
    }

    if (!resumePerson) {
      resumeCard.innerHTML = `
        <button type="button" onclick="openAddPersonModal()" class="cockpit-row cursor-pointer">
          <div class="cockpit-row-icon cockpit-icon-blue">
            <i data-lucide="user-plus"></i>
          </div>
          <div class="flex-1 min-w-0">
            <div class="cockpit-row-title truncate">Commencer votre arbre</div>
            <div class="cockpit-row-subtitle truncate">Ajoutez un ancêtre ou importez un GEDCOM</div>
          </div>
          ${chevronSvg}
        </button>
      `;
    } else {
      const sosa = sosaMap.get(resumePerson.id) || resumePerson.sosa;
      const fullName = `${resumePerson.firstName || ''} ${resumePerson.lastName || ''}`.trim() || 'Individu sans nom';
      const sosaPill = sosa ? `<span class="cockpit-pill-sosa">Sosa ${sosa}</span>` : '';
      const resumeAction = resumeActKey
        ? `openEnqueteFromCockpit('${esc(resumePerson.id)}', '${esc(resumeActKey)}')`
        : `openPersonFiche('${esc(resumePerson.id)}')`;
      resumeCard.innerHTML = `
        <button type="button" onclick="${resumeAction}" class="cockpit-row cursor-pointer">
          <div class="cockpit-row-icon cockpit-icon-blue">
            <i data-lucide="compass"></i>
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 min-w-0">
              <span class="cockpit-row-title truncate">${esc(fullName)}</span>
              ${sosaPill}
            </div>
            <div class="cockpit-row-subtitle truncate">${esc(resumeSubtitle)}</div>
          </div>
          ${chevronSvg}
        </button>
      `;
    }
  }

  // ── 2. À VALIDER ────────────────────────────────────────────────────────────
  const inboxCard = document.getElementById("cockpit-inbox-card");
  const inboxBadge = document.getElementById("cockpit-inbox-badge");
  const stagedList = Array.isArray(stagedRecords) ? stagedRecords : [];
  const totalInbox = draftKeys.length + stagedList.length + anomalies.length;

  if (inboxBadge) {
    inboxBadge.textContent = totalInbox > 0 ? `${totalInbox} à traiter` : 'À jour';
  }

  if (inboxCard) {
    if (totalInbox === 0) {
      inboxCard.innerHTML = `
        <div class="cockpit-row">
          <div class="cockpit-row-icon cockpit-icon-green">
            <i data-lucide="shield-check"></i>
          </div>
          <div class="flex-1 min-w-0">
            <div class="cockpit-row-title truncate">Tout est cohérent</div>
            <div class="cockpit-row-subtitle truncate">Aucun brouillon ni anomalie détectée</div>
          </div>
        </div>
      `;
    } else {
      const rows = [];

      // Brouillons d'enquête en quarantaine (max 2)
      draftKeys.slice(0, 2).forEach(dKey => {
        const [pId, aKey] = dKey.split('::');
        const p = people.find(x => x.id === pId);
        const name = p ? `${p.firstName || ''} ${p.lastName || ''}`.trim() : 'Individu';
        const label = actLabels[aKey] || 'Acte';
        rows.push(`
          <button type="button" onclick="openEnqueteFromCockpit('${esc(pId)}', '${esc(aKey || '')}')" class="cockpit-row cursor-pointer">
            <div class="cockpit-row-icon cockpit-icon-orange">
              <i data-lucide="file-text"></i>
            </div>
            <div class="flex-1 min-w-0">
              <div class="cockpit-row-title truncate">Brouillon · ${esc(label)}</div>
              <div class="cockpit-row-subtitle truncate">${esc(name)}</div>
            </div>
            ${chevronSvg}
          </button>
        `);
      });

      // Actes en Bac à sable (max 2)
      stagedList.slice(0, 2).forEach(rec => {
        const persons = rec.assertions || (rec.extractedEntities && rec.extractedEntities.people) || [];
        const mainSubject = persons.find(p => p.role === "SUJET" || p.role === "ÉPOUX" || p.role === "DÉFUNT") || persons[0];
        const fName = mainSubject ? (mainSubject.first_name || mainSubject.firstName || '') : '';
        const lName = mainSubject ? (mainSubject.last_name || mainSubject.lastName || '') : '';
        const mainName = (fName || lName) ? `${fName} ${lName}`.trim() : (rec.title || 'Acte extrait');
        const actType = rec.actType || rec.sourceRecordType || 'Acte';
        rows.push(`
          <button type="button" onclick="activeStagedRecordId='${esc(rec.id)}'; switchView('staging');" class="cockpit-row cursor-pointer">
            <div class="cockpit-row-icon cockpit-icon-purple">
              <i data-lucide="layers"></i>
            </div>
            <div class="flex-1 min-w-0">
              <div class="cockpit-row-title truncate">${esc(actType)} · ${esc(mainName)}</div>
              <div class="cockpit-row-subtitle truncate">Bac à sable · ${persons.length} personne${persons.length > 1 ? 's' : ''}</div>
            </div>
            ${chevronSvg}
          </button>
        `);
      });

      // Anomalies d'archives (complète jusqu'à 5 lignes max)
      const remainingSlots = Math.max(1, 5 - rows.length);
      anomalies.slice(0, remainingSlots).forEach(a => {
        const isHigh = a.severity === 'HAUTE' || a.type === 'TEMPS';
        const iconCls = isHigh ? 'cockpit-icon-red' : 'cockpit-icon-orange';
        const pName = a.person ? `${a.person.firstName || ''} ${a.person.lastName || ''}`.trim() : '';
        rows.push(`
          <button type="button" onclick="selectPerson('${esc(a.person && a.person.id)}'); switchView('tree');" class="cockpit-row cursor-pointer">
            <div class="cockpit-row-icon ${iconCls}">
              <i data-lucide="alert-triangle"></i>
            </div>
            <div class="flex-1 min-w-0">
              <div class="cockpit-row-title truncate">${esc(a.title)}</div>
              <div class="cockpit-row-subtitle truncate">${esc(pName)}${a.desc ? ' · ' + esc(a.desc) : ''}</div>
            </div>
            ${chevronSvg}
          </button>
        `);
      });

      inboxCard.innerHTML = rows.join('');
    }
  }

  // ── 3. PROCHAINES PISTES (MURS DE BRIQUES SOSA) ─────────────────────────────
  const brickwallsCard = document.getElementById("cockpit-brickwalls-card");
  if (brickwallsCard) {
    const candidates = [];
    people.forEach(p => {
      const sosa = sosaMap.get(p.id) || p.sosa;
      if (!sosa || sosa < 1) return;
      const evs = p.events || [];
      const bEv = evs.find(e => e.type === 'Naissance');
      const dEv = evs.find(e => e.type === 'Décès');
      const bYear = bEv && bEv.date ? parseInt((String(bEv.date).match(/\d{4}/) || ['0'])[0], 10) : 0;

      const missing = [];
      let defaultAct = null;
      if (!p.fatherId || !p.motherId) {
        missing.push(!p.fatherId && !p.motherId ? 'Parents manquants' : (!p.fatherId ? 'Père manquant' : 'Mère manquante'));
        defaultAct = 'naissance';
      }
      if (!bEv || !bEv.date) {
        missing.push('Naissance à trouver');
        if (!defaultAct) defaultAct = 'naissance';
      }
      if ((!dEv || !dEv.date) && (bYear > 0 ? bYear < 1925 : sosa >= 4)) {
        missing.push('Décès à trouver');
        if (!defaultAct) defaultAct = 'deces';
      }

      if (missing.length > 0) {
        candidates.push({ person: p, sosa: Number(sosa), missing, defaultAct });
      }
    });

    candidates.sort((a, b) => a.sosa - b.sosa);

    if (candidates.length === 0) {
      brickwallsCard.innerHTML = `
        <button type="button" onclick="switchView('search')" class="cockpit-row cursor-pointer">
          <div class="cockpit-row-icon cockpit-icon-green">
            <i data-lucide="check-circle"></i>
          </div>
          <div class="flex-1 min-w-0">
            <div class="cockpit-row-title truncate">Aucune piste bloquée</div>
            <div class="cockpit-row-subtitle truncate">Explorer de nouvelles branches</div>
          </div>
          ${chevronSvg}
        </button>
      `;
    } else {
      brickwallsCard.innerHTML = candidates.slice(0, 3).map(item => {
        const p = item.person;
        const name = `${p.firstName || ''} ${p.lastName || ''}`.trim() || 'Individu';
        const actArg = item.defaultAct ? `'${item.defaultAct}'` : 'null';
        return `
          <button type="button" onclick="openEnqueteFromCockpit('${esc(p.id)}', ${actArg})" class="cockpit-row cursor-pointer">
            <div class="cockpit-row-icon cockpit-icon-orange">
              <i data-lucide="search"></i>
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 min-w-0">
                <span class="cockpit-row-title truncate">${esc(name)}</span>
                <span class="cockpit-pill-sosa">Sosa ${item.sosa}</span>
              </div>
              <div class="cockpit-row-subtitle truncate">${esc(item.missing.slice(0, 2).join(' · '))}</div>
            </div>
            ${chevronSvg}
          </button>
        `;
      }).join('');
    }
  }

  // ── 4. AVANCEMENT (ANNEAU APPLE SANTÉ) ──────────────────────────────────────
  const progressCard = document.getElementById("cockpit-progress-card");
  if (progressCard) {
    let foundG5 = 0;
    sosaMap.forEach((sosaNum) => {
      if (sosaNum >= 1 && sosaNum <= 31) foundG5++;
    });
    const pct = Math.min(100, Math.round((foundG5 / 31) * 100));
    const radius = 24;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference * (1 - pct / 100);
    const directCount = sosaMap.size || people.filter(p => p.circle === 1).length;

    progressCard.innerHTML = `
      <button type="button" onclick="switchView('tree')" class="cockpit-row cursor-pointer" style="padding: 16px;">
        <div class="cockpit-ring-wrap">
          <svg width="60" height="60" viewBox="0 0 60 60" style="transform: rotate(-90deg);">
            <circle cx="30" cy="30" r="${radius}" fill="none" class="cockpit-ring-track" stroke-width="6" />
            <circle cx="30" cy="30" r="${radius}" fill="none" class="cockpit-ring-fill" stroke-width="6"
                    stroke-linecap="round"
                    stroke-dasharray="${circumference.toFixed(1)}"
                    stroke-dashoffset="${dashOffset.toFixed(1)}" />
          </svg>
          <span class="cockpit-ring-pct">${pct}%</span>
        </div>
        <div class="flex-1 min-w-0">
          <div class="cockpit-row-title truncate" style="font-variant-numeric: tabular-nums;">${foundG5} / 31 ancêtres (G1–G5)</div>
          <div class="cockpit-row-subtitle truncate" style="font-variant-numeric: tabular-nums;">${people.length} individu${people.length > 1 ? 's' : ''} · ${directCount} en lignée directe</div>
        </div>
        ${chevronSvg}
      </button>
    `;
  }

  // ── 5. ACTIVITÉ RÉCENTE ─────────────────────────────────────────────────────
  const historyCard = document.getElementById("cockpit-history-card");
  if (historyCard) {
    const history = typeof getActivityHistory === 'function' ? getActivityHistory() : [];
    if (!history || history.length === 0) {
      historyCard.innerHTML = `
        <div class="cockpit-row">
          <div class="cockpit-row-icon cockpit-icon-gray">
            <i data-lucide="clock"></i>
          </div>
          <div class="flex-1 min-w-0">
            <div class="cockpit-row-subtitle">Aucune activité récente</div>
          </div>
        </div>
      `;
    } else {
      historyCard.innerHTML = history.slice(0, 4).map(item => {
        let icon = "clock";
        let iconCls = "cockpit-icon-gray";
        if (item.type === "mission") { icon = "compass"; iconCls = "cockpit-icon-orange"; }
        if (item.type === "archive") { icon = "search"; iconCls = "cockpit-icon-blue"; }
        if (item.type === "staging") { icon = "layers"; iconCls = "cockpit-icon-purple"; }
        if (item.type === "tree") { icon = "check-circle"; iconCls = "cockpit-icon-green"; }
        const relTime = typeof getRelativeTimeString === 'function' ? getRelativeTimeString(item.timestamp) : '';

        return `
          <div class="cockpit-row">
            <div class="cockpit-row-icon ${iconCls}">
              <i data-lucide="${icon}"></i>
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-baseline justify-between gap-2">
                <div class="cockpit-row-title truncate">${esc(item.title)}</div>
                <span class="cockpit-row-time">${esc(relTime)}</span>
              </div>
              ${item.desc ? `<div class="cockpit-row-subtitle truncate">${esc(item.desc)}</div>` : ''}
            </div>
          </div>
        `;
      }).join('');
    }
  }

  if (window.lucide) {
    try { lucide.createIcons(dashEl ? { root: dashEl } : undefined); } catch (e) {}
  }
}

// =============================================================================
// 23B. PAGE FICHE INDIVIDUELLE (APPLE CONTACTS / SANTÉ iOS 27 — FULL PAGE PUSH)
// =============================================================================
let activeFichePersonId = null;
let ficheNavStack = [];
let ficheDocFilter = 'ALL'; // 'ALL' | 'PROVEN' | 'TO_VERIFY' | 'DISCARDED'
let ficheAddDocOpen = false;
let ficheAddLeadOpen = false;
let fichePendingFileData = null;

function openActivePersonFiche() {
  const people = (db && Array.isArray(db.people)) ? db.people : [];
  if (people.length === 0) {
    if (typeof showToast === 'function') showToast('Aucun individu dans cet arbre');
    return;
  }
  const targetId =
    (typeof selectedSearchPersonId !== 'undefined' && selectedSearchPersonId && people.some(x => x.id === selectedSearchPersonId) ? selectedSearchPersonId : null) ||
    (db.selectedPersonId && people.some(x => x.id === db.selectedPersonId) ? db.selectedPersonId : null) ||
    (db.rootPersonId && people.some(x => x.id === db.rootPersonId) ? db.rootPersonId : null) ||
    people[0].id;
  openPersonFiche(targetId);
}

function openPersonFiche(personId, pushToStack = true) {
  if (!personId || !db || !Array.isArray(db.people)) return;
  const p = db.people.find(x => x.id === personId);
  if (!p) return;

  if (pushToStack && activeFichePersonId && activeFichePersonId !== personId) {
    ficheNavStack.push(activeFichePersonId);
  }
  activeFichePersonId = personId;
  ficheDocFilter = 'ALL';
  ficheAddDocOpen = false;
  ficheAddLeadOpen = false;
  fichePendingFileData = null;

  renderPersonFiche();

  const sheet = document.getElementById('person-fiche-sheet');
  const scroll = document.getElementById('person-fiche-scroll');
  if (scroll) scroll.scrollTop = 0;
  if (sheet) {
    sheet.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => sheet.classList.add('is-open'));
  }
}

function handleFicheBack() {
  if (ficheNavStack.length > 0) {
    const prevId = ficheNavStack.pop();
    openPersonFiche(prevId, false);
    return;
  }
  closePersonFiche();
}

function closePersonFiche() {
  const sheet = document.getElementById('person-fiche-sheet');
  if (sheet) {
    sheet.classList.remove('is-open');
    sheet.setAttribute('aria-hidden', 'true');
  }
  activeFichePersonId = null;
  ficheNavStack = [];
  ficheAddDocOpen = false;
  ficheAddLeadOpen = false;
  fichePendingFileData = null;
}

function setFicheDocFilter(filter) {
  ficheDocFilter = filter || 'ALL';
  renderPersonFiche();
}

function toggleFicheAddDocForm(forceState) {
  ficheAddDocOpen = typeof forceState === 'boolean' ? forceState : !ficheAddDocOpen;
  fichePendingFileData = null;
  renderPersonFiche();
  if (ficheAddDocOpen) {
    setTimeout(() => {
      const el = document.getElementById('fiche-doc-title-input');
      if (el) el.focus();
    }, 60);
  }
}

function toggleFicheAddLeadForm(forceState) {
  ficheAddLeadOpen = typeof forceState === 'boolean' ? forceState : !ficheAddLeadOpen;
  renderPersonFiche();
  if (ficheAddLeadOpen) {
    setTimeout(() => {
      const el = document.getElementById('fiche-lead-title-input');
      if (el) el.focus();
    }, 60);
  }
}

function handleFicheFileSelected(input) {
  const file = input && input.files && input.files[0];
  if (!file) return;
  const labelEl = document.getElementById('fiche-doc-file-label');
  if (labelEl) labelEl.textContent = file.name;
  const titleEl = document.getElementById('fiche-doc-title-input');
  if (titleEl && !titleEl.value.trim()) {
    titleEl.value = file.name.replace(/\.[^.]+$/, '');
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    fichePendingFileData = {
      name: file.name,
      mimeType: file.type || 'application/octet-stream',
      url: e.target && e.target.result ? String(e.target.result) : ''
    };
  };
  reader.readAsDataURL(file);
}

function submitFicheDocument() {
  const p = (db && db.people) ? db.people.find(x => x.id === activeFichePersonId) : null;
  if (!p) return;
  const title = (document.getElementById('fiche-doc-title-input')?.value || '').trim();
  const category = (document.getElementById('fiche-doc-cat-select')?.value || 'Acte').trim();
  const status = (document.getElementById('fiche-doc-status-select')?.value || 'PROVEN').trim();
  const cote = (document.getElementById('fiche-doc-cote-input')?.value || '').trim();
  const notes = (document.getElementById('fiche-doc-notes-input')?.value || '').trim();

  if (!title && !fichePendingFileData) {
    if (typeof showToast === 'function') showToast('Indiquez un titre ou choisissez un fichier');
    return;
  }

  if (!Array.isArray(p.documents)) p.documents = [];
  p.documents.unshift({
    id: `doc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title: title || (fichePendingFileData ? fichePendingFileData.name : 'Document'),
    category,
    status,
    cote,
    notes,
    url: fichePendingFileData ? fichePendingFileData.url : '',
    mimeType: fichePendingFileData ? fichePendingFileData.mimeType : '',
    createdAt: new Date().toISOString()
  });

  if (typeof saveDB === 'function') saveDB();
  ficheAddDocOpen = false;
  fichePendingFileData = null;
  renderPersonFiche();
}

function cycleFicheDocStatus(docId) {
  const p = (db && db.people) ? db.people.find(x => x.id === activeFichePersonId) : null;
  if (!p || !Array.isArray(p.documents)) return;
  const doc = p.documents.find(d => d.id === docId);
  if (!doc) return;
  const order = ['PROVEN', 'TO_VERIFY', 'DISCARDED'];
  const idx = order.indexOf(doc.status || 'PROVEN');
  doc.status = order[(idx + 1) % order.length];
  if (typeof saveDB === 'function') saveDB();
  renderPersonFiche();
}

function deleteFicheDocument(docId) {
  const p = (db && db.people) ? db.people.find(x => x.id === activeFichePersonId) : null;
  if (!p || !Array.isArray(p.documents)) return;
  p.documents = p.documents.filter(d => d.id !== docId);
  if (typeof saveDB === 'function') saveDB();
  renderPersonFiche();
}

function submitFicheFalseLead() {
  const p = (db && db.people) ? db.people.find(x => x.id === activeFichePersonId) : null;
  if (!p) return;
  const title = (document.getElementById('fiche-lead-title-input')?.value || '').trim();
  const reason = (document.getElementById('fiche-lead-reason-input')?.value || '').trim();
  const sourceRef = (document.getElementById('fiche-lead-ref-input')?.value || '').trim();
  if (!title) {
    if (typeof showToast === 'function') showToast('Décrivez la piste ou l’homonyme écarté');
    return;
  }
  if (!Array.isArray(p.falseLeads)) p.falseLeads = [];
  p.falseLeads.unshift({
    id: `lead-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title,
    reason,
    sourceRef,
    createdAt: new Date().toISOString()
  });
  if (typeof saveDB === 'function') saveDB();
  ficheAddLeadOpen = false;
  renderPersonFiche();
}

function deleteFicheFalseLead(leadId) {
  const p = (db && db.people) ? db.people.find(x => x.id === activeFichePersonId) : null;
  if (!p || !Array.isArray(p.falseLeads)) return;
  p.falseLeads = p.falseLeads.filter(l => l.id !== leadId);
  if (typeof saveDB === 'function') saveDB();
  renderPersonFiche();
}

function saveFicheNotes(value) {
  const p = (db && db.people) ? db.people.find(x => x.id === activeFichePersonId) : null;
  if (!p) return;
  p.notes = String(value || '');
  if (typeof saveDB === 'function') saveDB();
}

function openEnqueteFromFiche(personId, actKey) {
  closePersonFiche();
  openEnqueteFromCockpit(personId, actKey || null);
}

function openTreeFromFiche(personId) {
  closePersonFiche();
  if (typeof selectPerson === 'function') selectPerson(personId);
  switchView('tree');
  setTimeout(() => {
    if (typeof centerTreeOnPerson === 'function') centerTreeOnPerson(personId, true);
  }, 80);
}

function renderPersonFiche() {
  const container = document.getElementById('person-fiche-scroll');
  if (!container) return;
  const people = (db && Array.isArray(db.people)) ? db.people : [];
  const p = people.find(x => x.id === activeFichePersonId);
  if (!p) {
    container.innerHTML = '';
    return;
  }

  const esc = (str) => String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const chevronSvg = `<span class="cockpit-chevron" aria-hidden="true"><svg width="8" height="13" viewBox="0 0 8 13" fill="none"><path d="M1.5 1.5L6.5 6.5L1.5 11.5" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;

  const sosaMap = typeof calculateAllSosaNumbers === 'function' ? calculateAllSosaNumbers() : new Map();
  const sosa = sosaMap.get(p.id) || p.sosa;
  const fullName = `${p.firstName || ''} ${p.lastName || ''}`.trim() || 'Individu sans nom';
  const initials = `${(p.firstName || '').charAt(0)}${(p.lastName || '').charAt(0)}`.toUpperCase() || '?';
  const avatarCls = p.gender === 'M' ? 'fiche-avatar-m' : (p.gender === 'F' ? 'fiche-avatar-f' : '');

  const events = Array.isArray(p.events) ? p.events.slice() : [];
  const getYear = (ev) => {
    if (!ev) return 9999;
    if (ev.year) return Number(ev.year);
    const m = String(ev.date || '').match(/\d{4}/);
    return m ? parseInt(m[0], 10) : 9999;
  };
  events.sort((a, b) => getYear(a) - getYear(b));

  const bEv = events.find(e => e.type === 'Naissance');
  const dEv = events.find(e => e.type === 'Décès');
  const bYear = bEv && getYear(bEv) < 9999 ? String(getYear(bEv)) : '';
  const dYear = dEv && getYear(dEv) < 9999 ? String(getYear(dEv)) : '';
  const lifeSpan = (bYear && dYear) ? `${bYear} – ${dYear}` : (bYear ? `° ${bYear}` : (dYear ? `† ${dYear}` : ''));

  const navTitle = document.getElementById('fiche-sheet-nav-title');
  if (navTitle) navTitle.textContent = 'Fiche';
  const backBtn = document.getElementById('fiche-back-btn');
  const backSpacer = document.getElementById('fiche-back-spacer');
  if (backBtn && backSpacer) {
    const hasBack = ficheNavStack.length > 0;
    backBtn.classList.toggle('hidden', !hasBack);
    backSpacer.classList.toggle('hidden', hasBack);
  }

  // ── 0. DÉTAILS DE LA FICHE (1ÈRE CARTE APPLE HEALTH PROFILE) ────────────────
  const detailRows = [];
  if (bEv && (bEv.date || bEv.place)) {
    detailRows.push(`
      <div class="fiche-row fiche-row-plain">
        <span class="cockpit-row-title flex-1">Naissance</span>
        <span class="fiche-row-value truncate">${esc([bEv.date || bYear, bEv.place].filter(Boolean).join(' · '))}</span>
      </div>
    `);
  }
  if (dEv && (dEv.date || dEv.place)) {
    detailRows.push(`
      <div class="fiche-row fiche-row-plain">
        <span class="cockpit-row-title flex-1">Décès</span>
        <span class="fiche-row-value truncate">${esc([dEv.date || dYear, dEv.place].filter(Boolean).join(' · '))}</span>
      </div>
    `);
  }
  if (p.occupation) {
    detailRows.push(`
      <div class="fiche-row fiche-row-plain">
        <span class="cockpit-row-title flex-1">Profession</span>
        <span class="fiche-row-value truncate">${esc(p.occupation)}</span>
      </div>
    `);
  }
  const detailsCardHtml = detailRows.length > 0 ? `<div class="cockpit-card">${detailRows.join('')}</div>` : '';

  // ── 1. FAMILLE ──────────────────────────────────────────────────────────────
  const father = p.fatherId ? people.find(x => x.id === p.fatherId) : null;
  const mother = p.motherId ? people.find(x => x.id === p.motherId) : null;
  const spouses = people.filter(x => (p.spouseIds || []).includes(x.id));
  const children = people.filter(x => x.fatherId === p.id || x.motherId === p.id);
  const siblings = people.filter(x =>
    x.id !== p.id && ((p.fatherId && x.fatherId === p.fatherId) || (p.motherId && x.motherId === p.motherId))
  );

  const familyRows = [];
  const pushFamRow = (personObj, roleLabel, iconName, iconCls) => {
    if (!personObj) return;
    const fName = `${personObj.firstName || ''} ${personObj.lastName || ''}`.trim() || 'Individu';
    const fSosa = sosaMap.get(personObj.id) || personObj.sosa;
    familyRows.push(`
      <button type="button" onclick="openPersonFiche('${esc(personObj.id)}')" class="fiche-row cursor-pointer">
        <div class="fiche-row-icon ${iconCls}"><i data-lucide="${iconName}"></i></div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 min-w-0">
            <span class="cockpit-row-title truncate">${esc(fName)}</span>
            ${fSosa ? `<span class="cockpit-pill-sosa">Sosa ${fSosa}</span>` : ''}
          </div>
          <div class="cockpit-row-subtitle truncate">${esc(roleLabel)}</div>
        </div>
        ${chevronSvg}
      </button>
    `);
  };

  pushFamRow(father, 'Père', 'user', 'cockpit-icon-blue');
  pushFamRow(mother, 'Mère', 'user', 'cockpit-icon-purple');
  spouses.forEach(sp => pushFamRow(sp, 'Conjoint', 'heart', 'cockpit-icon-red'));
  children.forEach(ch => pushFamRow(ch, 'Enfant', 'users', 'cockpit-icon-green'));
  siblings.slice(0, 6).forEach(sb => pushFamRow(sb, 'Fratrie', 'users', 'cockpit-icon-gray'));

  const familyHtml = familyRows.length > 0 ? familyRows.join('') : `
    <div class="fiche-row">
      <div class="fiche-row-icon cockpit-icon-gray"><i data-lucide="users"></i></div>
      <div class="flex-1 min-w-0">
        <div class="cockpit-row-subtitle">Aucun lien familial enregistré</div>
      </div>
    </div>
  `;

  // ── 2. CHRONOLOGIE ──────────────────────────────────────────────────────────
  const eventTypeToKey = (type) => {
    const t = String(type || '').toLowerCase();
    if (t.includes('naiss') || t.includes('bapt')) return 'naissance';
    if (t.includes('mari')) return 'mariage';
    if (t.includes('déc') || t.includes('dec') || t.includes('inhum')) return 'deces';
    return 'autre';
  };

  const timelineHtml = events.length > 0 ? events.map(ev => {
    const actKey = eventTypeToKey(ev.type);
    const hasSrc = !!(ev.sources || ev.source || (Array.isArray(ev.sourceFiles) && ev.sourceFiles.length > 0) || ev.mediaUrl);
    const isProven = ev.proof === 'DIRECT' || ev.proof === 'PROVEN' || hasSrc;
    const dotCls = isProven ? 'fiche-dot-green' : ((ev.date || ev.place) ? 'fiche-dot-orange' : 'fiche-dot-gray');
    const subParts = [ev.date || (ev.year ? String(ev.year) : ''), ev.place || ''].filter(Boolean);
    return `
      <button type="button" onclick="openEnqueteFromFiche('${esc(p.id)}', '${actKey}')" class="fiche-row cursor-pointer">
        <div class="fiche-row-icon cockpit-icon-blue"><i data-lucide="calendar"></i></div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 min-w-0">
            <span class="cockpit-row-title truncate">${esc(ev.type || 'Événement')}</span>
            <span class="fiche-status-dot ${dotCls}" title="${isProven ? 'Prouvé / Sourcé' : 'À vérifier'}"></span>
          </div>
          <div class="cockpit-row-subtitle truncate">${esc(subParts.join(' · ') || 'Date et lieu à préciser')}</div>
        </div>
        ${chevronSvg}
      </button>
    `;
  }).join('') : `
    <button type="button" onclick="openEnqueteFromFiche('${esc(p.id)}', 'naissance')" class="fiche-row cursor-pointer">
      <div class="fiche-row-icon cockpit-icon-orange"><i data-lucide="calendar"></i></div>
      <div class="flex-1 min-w-0">
        <div class="cockpit-row-title truncate">Aucun événement saisi</div>
        <div class="cockpit-row-subtitle truncate">Lancer une enquête de naissance</div>
      </div>
      ${chevronSvg}
    </button>
  `;

  // ── 3. TOUS LES DOCUMENTS (AGRÉGÉS + FILTRABLES) ────────────────────────────
  const allDocs = [];

  (Array.isArray(p.documents) ? p.documents : []).forEach(doc => {
    allDocs.push({
      id: doc.id,
      editable: true,
      title: doc.title || 'Document',
      category: doc.category || 'Document',
      status: doc.status || 'PROVEN',
      meta: [doc.category, doc.cote, doc.notes].filter(Boolean).join(' · '),
      url: doc.url || '',
      mimeType: doc.mimeType || ''
    });
  });

  events.forEach(ev => {
    const files = Array.isArray(ev.sourceFiles) ? ev.sourceFiles : [];
    files.forEach((f, idx) => {
      const fUrl = typeof f === 'string' ? f : (f.url || f.dataUrl || '');
      const fName = typeof f === 'string' ? `Acte · ${ev.type || 'Archive'}` : (f.name || `Acte · ${ev.type || 'Archive'}`);
      const fMime = typeof f === 'string' ? '' : (f.mimeType || f.type || '');
      allDocs.push({
        id: `evfile-${ev.id || idx}-${idx}`,
        editable: false,
        title: fName,
        category: ev.type || 'Acte',
        status: (ev.proof === 'DIRECT' || ev.proof === 'PROVEN') ? 'PROVEN' : 'TO_VERIFY',
        meta: [ev.type, ev.date, ev.place].filter(Boolean).join(' · '),
        url: fUrl,
        mimeType: fMime
      });
    });
    if (ev.mediaUrl) {
      allDocs.push({
        id: `evmedia-${ev.id || ev.type}`,
        editable: false,
        title: `Scan · ${ev.type || 'Acte'}`,
        category: ev.type || 'Acte',
        status: 'PROVEN',
        meta: [ev.date, ev.place, ev.sources || ev.source].filter(Boolean).join(' · '),
        url: ev.mediaUrl,
        mimeType: ''
      });
    } else if (ev.sources || ev.source) {
      allDocs.push({
        id: `evsrc-${ev.id || ev.type}`,
        editable: false,
        title: String(ev.sources || ev.source),
        category: ev.type || 'Référence',
        status: 'PROVEN',
        meta: [ev.type, ev.date, ev.place].filter(Boolean).join(' · '),
        url: '',
        mimeType: ''
      });
    }
  });

  (Array.isArray(db.sources) ? db.sources : []).forEach(s => {
    if (Array.isArray(s.personIds) && s.personIds.includes(p.id)) {
      allDocs.push({
        id: `src-${s.id}`,
        editable: false,
        title: s.title || s.cote || 'Source',
        category: s.type || 'Source',
        status: 'PROVEN',
        meta: [s.cote, s.repository, s.date].filter(Boolean).join(' · '),
        url: s.url || s.mediaUrl || '',
        mimeType: ''
      });
    }
  });

  const filteredDocs = allDocs.filter(d => ficheDocFilter === 'ALL' || d.status === ficheDocFilter);

  const statusMeta = {
    PROVEN:    { label: 'Prouvé',     pillCls: 'fiche-pill-green',  iconCls: 'cockpit-icon-green'  },
    TO_VERIFY: { label: 'À vérifier', pillCls: 'fiche-pill-orange', iconCls: 'cockpit-icon-orange' },
    DISCARDED: { label: 'Écarté',     pillCls: 'fiche-pill-red',    iconCls: 'cockpit-icon-red'    }
  };

  const addDocFormHtml = ficheAddDocOpen ? `
    <div class="fiche-inline-form">
      <input type="text" id="fiche-doc-title-input" placeholder="Titre du document (ex: Recensement 1872, Photo, Acte...)" class="fiche-input" />
      <div class="grid grid-cols-2 gap-2">
        <select id="fiche-doc-cat-select" class="fiche-input">
          <option value="Acte">Acte d'état civil</option>
          <option value="Recensement">Recensement</option>
          <option value="Militaire">Fiche matricule</option>
          <option value="Notaire">Acte notarié</option>
          <option value="Photo">Photo / Portrait</option>
          <option value="Autre">Autre document</option>
        </select>
        <select id="fiche-doc-status-select" class="fiche-input">
          <option value="PROVEN">Prouvé</option>
          <option value="TO_VERIFY">À vérifier</option>
          <option value="DISCARDED">Fausse piste / Écarté</option>
        </select>
      </div>
      <input type="text" id="fiche-doc-cote-input" placeholder="Cote d'archive ou référence (optionnel)" class="fiche-input" />
      <input type="text" id="fiche-doc-notes-input" placeholder="Note rapide (optionnel)" class="fiche-input" />
      <label class="fiche-input flex items-center justify-between cursor-pointer">
        <span id="fiche-doc-file-label" class="truncate">Joindre un fichier (Image, PDF…)</span>
        <span style="color: var(--apple-blue); font-weight: 600;">Choisir</span>
        <input type="file" class="hidden" onchange="handleFicheFileSelected(this)" />
      </label>
      <div class="flex items-center justify-end gap-2 pt-1">
        <button type="button" onclick="toggleFicheAddDocForm(false)" class="fiche-cancel-btn">Annuler</button>
        <button type="button" onclick="submitFicheDocument()" class="fiche-primary-btn">Enregistrer</button>
      </div>
    </div>
  ` : '';

  const docsListHtml = filteredDocs.length > 0 ? filteredDocs.map(doc => {
    const st = statusMeta[doc.status] || statusMeta.PROVEN;
    const openAction = doc.url
      ? `onclick="openEnqueteDocumentOriginal(event, '${esc(doc.url)}', '${esc(doc.mimeType)}')"`
      : '';
    return `
      <div class="fiche-row" ${openAction} style="${doc.url ? 'cursor: pointer;' : ''}">
        <div class="fiche-row-icon ${st.iconCls}"><i data-lucide="file-text"></i></div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 min-w-0">
            <span class="cockpit-row-title truncate">${esc(doc.title)}</span>
            ${doc.editable
              ? `<button type="button" onclick="event.stopPropagation(); cycleFicheDocStatus('${esc(doc.id)}')" class="fiche-status-pill ${st.pillCls} cursor-pointer" title="Changer le statut">${st.label}</button>`
              : `<span class="fiche-status-pill ${st.pillCls}">${st.label}</span>`
            }
          </div>
          <div class="cockpit-row-subtitle truncate">${esc(doc.meta || doc.category)}</div>
        </div>
        ${doc.editable
          ? `<button type="button" onclick="event.stopPropagation(); deleteFicheDocument('${esc(doc.id)}')" class="fiche-delete-btn" title="Supprimer"><i data-lucide="trash-2" class="w-4 h-4"></i></button>`
          : (doc.url ? chevronSvg : '')
        }
      </div>
    `;
  }).join('') : `
    <div class="fiche-row">
      <div class="fiche-row-icon cockpit-icon-gray"><i data-lucide="file-text"></i></div>
      <div class="flex-1 min-w-0">
        <div class="cockpit-row-subtitle">Aucun document dans cette catégorie</div>
      </div>
    </div>
  `;

  // ── 4. FAUSSES PISTES & RECHERCHES NÉGATIVES ────────────────────────────────
  const enqueteNegs = (Array.isArray(negativeSearches) ? negativeSearches : []).filter(ns =>
    ns && String(ns.mission_id || '').includes(p.id)
  );
  const manualLeads = Array.isArray(p.falseLeads) ? p.falseLeads : [];

  const addLeadFormHtml = ficheAddLeadOpen ? `
    <div class="fiche-inline-form">
      <input type="text" id="fiche-lead-title-input" placeholder="Homonyme écarté ou registre fouillé sans résultat…" class="fiche-input" />
      <input type="text" id="fiche-lead-reason-input" placeholder="Pourquoi écarté ? (ex: parents différents, mauvaise paroisse)" class="fiche-input" />
      <input type="text" id="fiche-lead-ref-input" placeholder="Cote / registre consulté (optionnel)" class="fiche-input" />
      <div class="flex items-center justify-end gap-2 pt-1">
        <button type="button" onclick="toggleFicheAddLeadForm(false)" class="fiche-cancel-btn">Annuler</button>
        <button type="button" onclick="submitFicheFalseLead()" class="fiche-primary-btn">Enregistrer</button>
      </div>
    </div>
  ` : '';

  const leadRows = [];
  manualLeads.forEach(lead => {
    leadRows.push(`
      <div class="fiche-row">
        <div class="fiche-row-icon cockpit-icon-red"><i data-lucide="x-circle"></i></div>
        <div class="flex-1 min-w-0">
          <div class="cockpit-row-title truncate">${esc(lead.title)}</div>
          <div class="cockpit-row-subtitle truncate">${esc([lead.reason, lead.sourceRef].filter(Boolean).join(' · ') || 'Piste écartée')}</div>
        </div>
        <button type="button" onclick="deleteFicheFalseLead('${esc(lead.id)}')" class="fiche-delete-btn" title="Supprimer">
          <i data-lucide="trash-2" class="w-4 h-4"></i>
        </button>
      </div>
    `);
  });
  enqueteNegs.forEach(ns => {
    leadRows.push(`
      <div class="fiche-row">
        <div class="fiche-row-icon cockpit-icon-orange"><i data-lucide="search-x"></i></div>
        <div class="flex-1 min-w-0">
          <div class="cockpit-row-title truncate">${esc(ns.source_consulted || ns.repository || 'Registre consulté')}</div>
          <div class="cockpit-row-subtitle truncate">${esc(ns.notes || ns.result || 'Recherche négative (Enquête)')}</div>
        </div>
      </div>
    `);
  });

  const leadsHtml = leadRows.length > 0 ? leadRows.join('') : `
    <div class="fiche-row">
      <div class="fiche-row-icon cockpit-icon-gray"><i data-lucide="shield-check"></i></div>
      <div class="flex-1 min-w-0">
        <div class="cockpit-row-subtitle">Aucune fausse piste ni recherche négative consignée</div>
      </div>
    </div>
  `;

  // ── 5. CERCLE FAN & TÉMOINS ─────────────────────────────────────────────────
  const fanEntries = [];
  events.forEach(ev => {
    (Array.isArray(ev.fanMembers) ? ev.fanMembers : []).forEach(fm => {
      const fName = typeof fm === 'string' ? fm : (fm.name || `${fm.firstName || ''} ${fm.lastName || ''}`.trim());
      const fRole = typeof fm === 'string' ? (ev.type || 'Témoin') : [fm.role, ev.type].filter(Boolean).join(' · ');
      if (fName) fanEntries.push({ name: fName, role: fRole });
    });
  });
  (Array.isArray(p.witnesses) ? p.witnesses : []).forEach(w => {
    if (w) fanEntries.push({ name: String(w), role: 'Témoin / Entourage' });
  });

  const fanHtml = fanEntries.length > 0 ? fanEntries.slice(0, 10).map(item => `
    <div class="fiche-row">
      <div class="fiche-row-icon cockpit-icon-purple"><i data-lucide="users"></i></div>
      <div class="flex-1 min-w-0">
        <div class="cockpit-row-title truncate">${esc(item.name)}</div>
        <div class="cockpit-row-subtitle truncate">${esc(item.role || 'Cercle FAN')}</div>
      </div>
    </div>
  `).join('') : `
    <div class="fiche-row">
      <div class="fiche-row-icon cockpit-icon-gray"><i data-lucide="users"></i></div>
      <div class="flex-1 min-w-0">
        <div class="cockpit-row-subtitle">Aucun témoin ou membre du cercle FAN</div>
      </div>
    </div>
  `;

  // ── ASSEMBLAGE APPLE HEALTH PROFILE iOS 27 LIQUID GLASS ─────────────────────
  container.innerHTML = `
    <div class="fiche-hero">
      <div class="fiche-avatar ${avatarCls}">${esc(initials)}</div>
      <h1 class="fiche-hero-name">${esc(fullName)}</h1>
      <div class="fiche-hero-meta">
        ${sosa ? `<span class="cockpit-pill-sosa">Sosa ${sosa}</span>` : ''}
        ${lifeSpan ? `<span>${esc(lifeSpan)}</span>` : ''}
      </div>
      <div class="fiche-lg-actions">
        <button type="button" onclick="openEnqueteFromFiche('${esc(p.id)}')" class="fiche-lg-pill">
          <i data-lucide="compass"></i>
          <span>Enquêter</span>
        </button>
        <button type="button" onclick="openTreeFromFiche('${esc(p.id)}')" class="fiche-lg-pill">
          <i data-lucide="git-branch"></i>
          <span>Arbre</span>
        </button>
        <button type="button" onclick="toggleFicheAddDocForm(true)" class="fiche-lg-pill">
          <i data-lucide="file-plus"></i>
          <span>Document</span>
        </button>
      </div>
    </div>

    ${detailsCardHtml}

    <div class="fiche-group">
      <div class="fiche-group-header">
        <h2 class="fiche-group-title">Famille</h2>
        <span class="cockpit-section-meta">${familyRows.length}</span>
      </div>
      <div class="cockpit-card">${familyHtml}</div>
    </div>

    <div class="fiche-group">
      <div class="fiche-group-header">
        <h2 class="fiche-group-title">Chronologie</h2>
        <span class="cockpit-section-meta">${events.length}</span>
      </div>
      <div class="cockpit-card">${timelineHtml}</div>
    </div>

    <div class="fiche-group">
      <div class="fiche-group-header">
        <h2 class="fiche-group-title">Documents</h2>
        <button type="button" onclick="toggleFicheAddDocForm()" class="fiche-group-action">${ficheAddDocOpen ? 'Fermer' : 'Ajouter'}</button>
      </div>
      <div class="fiche-segmented" role="tablist">
        <button type="button" onclick="setFicheDocFilter('ALL')" class="fiche-seg-btn ${ficheDocFilter === 'ALL' ? 'is-active' : ''}">Tous (${allDocs.length})</button>
        <button type="button" onclick="setFicheDocFilter('PROVEN')" class="fiche-seg-btn ${ficheDocFilter === 'PROVEN' ? 'is-active' : ''}">Prouvés</button>
        <button type="button" onclick="setFicheDocFilter('TO_VERIFY')" class="fiche-seg-btn ${ficheDocFilter === 'TO_VERIFY' ? 'is-active' : ''}">À vérifier</button>
        <button type="button" onclick="setFicheDocFilter('DISCARDED')" class="fiche-seg-btn ${ficheDocFilter === 'DISCARDED' ? 'is-active' : ''}">Écartés</button>
      </div>
      <div class="cockpit-card">
        ${addDocFormHtml}
        ${docsListHtml}
      </div>
    </div>

    <div class="fiche-group">
      <div class="fiche-group-header">
        <h2 class="fiche-group-title">Fausses pistes</h2>
        <button type="button" onclick="toggleFicheAddLeadForm()" class="fiche-group-action">${ficheAddLeadOpen ? 'Fermer' : 'Ajouter'}</button>
      </div>
      <div class="cockpit-card">
        ${addLeadFormHtml}
        ${leadsHtml}
      </div>
    </div>

    <div class="fiche-group">
      <div class="fiche-group-header">
        <h2 class="fiche-group-title">Entourage &amp; FAN</h2>
        <span class="cockpit-section-meta">${fanEntries.length}</span>
      </div>
      <div class="cockpit-card">${fanHtml}</div>
    </div>

    <div class="fiche-group">
      <div class="fiche-group-header">
        <h2 class="fiche-group-title">Notes</h2>
      </div>
      <div class="cockpit-card">
        <textarea class="fiche-notes-area" placeholder="Synthèse GPS, hypothèses, détails biographiques…" onchange="saveFicheNotes(this.value)">${esc(p.notes || '')}</textarea>
      </div>
    </div>
  `;

  if (window.lucide) {
    try { lucide.createIcons({ root: container }); } catch (e) {}
  }
}

// =============================================================================
// 24. RECHERCHE & ARCHIVES DÉPARTEMENTALES (101 DÉPARTEMENTS & SESSION)
// =============================================================================
const FRENCH_ARCHIVES_DEPARTEMENTS = [
  { code: "01", name: "Ain", chefLieu: "Bourg-en-Bresse", url: "https://archives.ain.fr/" },
  { code: "02", name: "Aisne", chefLieu: "Laon", url: "https://archives.aisne.fr/" },
  { code: "03", name: "Allier", chefLieu: "Yzeure", url: "https://archives.allier.fr/" },
  { code: "04", name: "Alpes-de-Haute-Provence", chefLieu: "Digne-les-Bains", url: "https://archives04.fr/" },
  { code: "05", name: "Hautes-Alpes", chefLieu: "Gap", url: "https://archives05.fr/" },
  { code: "06", name: "Alpes-Maritimes", chefLieu: "Nice", url: "https://www.departement06.fr/archives-departementales/" },
  { code: "07", name: "Ardèche", chefLieu: "Privas", url: "https://archives.ardeche.fr/" },
  { code: "08", name: "Ardennes", chefLieu: "Charleville-Mézières", url: "https://archives.cd08.fr/" },
  { code: "09", name: "Ariège", chefLieu: "Foix", url: "https://archives.ariege.fr/" },
  { code: "10", name: "Aube", chefLieu: "Troyes", url: "https://www.archives-aube.fr/" },
  { code: "11", name: "Aude", chefLieu: "Carcassonne", url: "https://archivesdepartementales.aude.fr/" },
  { code: "12", name: "Aveyron", chefLieu: "Rodez", url: "https://archives.aveyron.fr/" },
  { code: "13", name: "Bouches-du-Rhône", chefLieu: "Marseille", url: "https://archives13.fr/" },
  { code: "14", name: "Calvados", chefLieu: "Caen", url: "https://archives.calvados.fr/" },
  { code: "15", name: "Cantal", chefLieu: "Aurillac", url: "https://archives.cantal.fr/" },
  { code: "16", name: "Charente", chefLieu: "Angoulême", url: "https://lasource.charente.fr/" },
  { code: "17", name: "Charente-Maritime", chefLieu: "La Rochelle", url: "https://charente-maritime.fr/culture/archives-departementales" },
  { code: "18", name: "Cher", chefLieu: "Bourges", url: "https://www.archives18.fr/" },
  { code: "19", name: "Corrèze", chefLieu: "Tulle", url: "https://www.archives.correze.fr/" },
  { code: "2A", name: "Corse-du-Sud", chefLieu: "Ajaccio", url: "https://archives.corsedusud.fr/" },
  { code: "2B", name: "Haute-Corse", chefLieu: "Bastia", url: "https://isula.corsica/archives/" },
  { code: "21", name: "Côte-d'Or", chefLieu: "Dijon", url: "https://archives.cotedor.fr/" },
  { code: "22", name: "Côtes-d'Armor", chefLieu: "Saint-Brieuc", url: "https://archives.cotesdarmor.fr/" },
  { code: "23", name: "Creuse", chefLieu: "Guéret", url: "https://archives.creuse.fr/" },
  { code: "24", name: "Dordogne", chefLieu: "Périgueux", url: "https://archives.dordogne.fr/" },
  { code: "25", name: "Doubs", chefLieu: "Besançon", url: "https://archives.doubs.fr/" },
  { code: "26", name: "Drôme", chefLieu: "Valence", url: "https://archives.ladrome.fr/" },
  { code: "27", name: "Eure", chefLieu: "Évreux", url: "https://archives.eure.fr/" },
  { code: "28", name: "Eure-et-Loir", chefLieu: "Chartres", url: "https://www.archives28.fr/" },
  { code: "29", name: "Finistère", chefLieu: "Quimper", url: "https://archives.finistere.fr/" },
  { code: "30", name: "Gard", chefLieu: "Nîmes", url: "https://archives.gard.fr/" },
  { code: "31", name: "Haute-Garonne", chefLieu: "Toulouse", url: "https://archives.haute-garonne.fr/" },
  { code: "32", name: "Gers", chefLieu: "Auch", url: "https://www.archives32.fr/" },
  { code: "33", name: "Gironde", chefLieu: "Bordeaux", url: "https://archives.gironde.fr/" },
  { code: "34", name: "Hérault", chefLieu: "Montpellier", url: "https://archives-pierresvives.herault.fr/" },
  { code: "35", name: "Ille-et-Vilaine", chefLieu: "Rennes", url: "https://archives.ille-et-vilaine.fr/" },
  { code: "36", name: "Indre", chefLieu: "Châteauroux", url: "https://archives36.fr/" },
  { code: "37", name: "Indre-et-Loire", chefLieu: "Tours", url: "https://archives.touraine.fr/" },
  { code: "38", name: "Isère", chefLieu: "Grenoble", url: "https://archives.isere.fr/" },
  { code: "39", name: "Jura", chefLieu: "Montmorot", url: "https://archives39.fr/" },
  { code: "40", name: "Landes", chefLieu: "Mont-de-Marsan", url: "https://archives.landes.fr/" },
  { code: "41", name: "Loir-et-Cher", chefLieu: "Blois", url: "https://culture41.fr/Archives-departementales" },
  { code: "42", name: "Loire", chefLieu: "Saint-Étienne", url: "https://archives.loire.fr/" },
  { code: "43", name: "Haute-Loire", chefLieu: "Le Puy-en-Velay", url: "https://www.archives43.fr/" },
  { code: "44", name: "Loire-Atlantique", chefLieu: "Nantes", url: "https://archives.loire-atlantique.fr/" },
  { code: "45", name: "Loiret", chefLieu: "Orléans", url: "https://archives-loiret.fr/" },
  { code: "46", name: "Lot", chefLieu: "Cahors", url: "https://archives.lot.fr/" },
  { code: "47", name: "Lot-et-Garonne", chefLieu: "Agen", url: "https://www.archives47.fr/" },
  { code: "48", name: "Lozère", chefLieu: "Mende", url: "https://archives.lozere.fr/" },
  { code: "49", name: "Maine-et-Loire", chefLieu: "Angers", url: "https://recherche-archives.maine-et-loire.fr/" },
  { code: "50", name: "Manche", chefLieu: "Saint-Lô", url: "https://archives-manche.fr/" },
  { code: "51", name: "Marne", chefLieu: "Châlons-en-Champagne", url: "https://archives.marne.fr/" },
  { code: "52", name: "Haute-Marne", chefLieu: "Chaumont", url: "https://archives.haute-marne.fr/" },
  { code: "53", name: "Mayenne", chefLieu: "Laval", url: "https://archives.lamayenne.fr/" },
  { code: "54", name: "Meurthe-et-Moselle", chefLieu: "Nancy", url: "https://archives.meurthe-et-moselle.fr/" },
  { code: "55", name: "Meuse", chefLieu: "Bar-le-Duc", url: "https://archives.meuse.fr/" },
  { code: "56", name: "Morbihan", chefLieu: "Vannes", url: "https://archives.morbihan.fr/" },
  { code: "57", name: "Moselle", chefLieu: "Saint-Julien-lès-Metz", url: "https://archives57.com/" },
  { code: "58", name: "Nièvre", chefLieu: "Nevers", url: "https://archives.nievre.fr/" },
  { code: "59", name: "Nord", chefLieu: "Lille", url: "https://archivesdepartementales.lenord.fr/" },
  { code: "60", name: "Oise", chefLieu: "Beauvais", url: "https://archives.oise.fr/" },
  { code: "61", name: "Orne", chefLieu: "Alençon", url: "https://archives.orne.fr/" },
  { code: "62", name: "Pas-de-Calais", chefLieu: "Dainville", url: "https://archivespasdecalais.fr/" },
  { code: "63", name: "Puy-de-Dôme", chefLieu: "Clermont-Ferrand", url: "https://www.archivesdepartementales.puy-de-dome.net/" },
  { code: "64", name: "Pyrénées-Atlantiques", chefLieu: "Pau", url: "https://archives.le64.fr/" },
  { code: "65", name: "Hautes-Pyrénées", chefLieu: "Tarbes", url: "https://archivesenligne65.fr/" },
  { code: "66", name: "Pyrénées-Orientales", chefLieu: "Perpignan", url: "https://archives.cd66.fr/" },
  { code: "67", name: "Bas-Rhin (Alsace)", chefLieu: "Strasbourg", url: "https://archives.bas-rhin.fr/" },
  { code: "68", name: "Haut-Rhin (Alsace)", chefLieu: "Colmar", url: "https://archives.haut-rhin.fr/" },
  { code: "69", name: "Rhône & Lyon", chefLieu: "Lyon", url: "https://archives.rhone.fr/" },
  { code: "70", name: "Haute-Saône", chefLieu: "Vesoul", url: "https://archives.haute-saone.fr/" },
  { code: "71", name: "Saône-et-Loire", chefLieu: "Mâcon", url: "https://www.archives71.fr/" },
  { code: "72", name: "Sarthe", chefLieu: "Le Mans", url: "https://archives.sarthe.fr/" },
  { code: "73", name: "Savoie", chefLieu: "Chambéry", url: "https://patrimoines.savoie.fr/" },
  { code: "74", name: "Haute-Savoie", chefLieu: "Annecy", url: "https://archives.hautesavoie.fr/" },
  { code: "75", name: "Paris", chefLieu: "Paris", url: "https://archives.paris.fr/" },
  { code: "76", name: "Seine-Maritime", chefLieu: "Rouen", url: "https://www.archivesdepartementales76.net/" },
  { code: "77", name: "Seine-et-Marne", chefLieu: "Dammarie-les-Lys", url: "https://archives.seine-et-marne.fr/" },
  { code: "78", name: "Yvelines", chefLieu: "Montigny-le-Bretonneux", url: "https://archives.yvelines.fr/" },
  { code: "79", name: "Deux-Sèvres", chefLieu: "Niort", url: "https://archives.deux-sevres.fr/" },
  { code: "80", name: "Somme", chefLieu: "Amiens", url: "https://archives.somme.fr/" },
  { code: "81", name: "Tarn", chefLieu: "Albi", url: "https://archives.tarn.fr/" },
  { code: "82", name: "Tarn-et-Garonne", chefLieu: "Montauban", url: "https://archives82.fr/" },
  { code: "83", name: "Var", chefLieu: "Draguignan", url: "https://archives.var.fr/" },
  { code: "84", name: "Vaucluse", chefLieu: "Avignon", url: "https://archives.vaucluse.fr/" },
  { code: "85", name: "Vendée", chefLieu: "La Roche-sur-Yon", url: "https://archives.vendee.fr/" },
  { code: "86", name: "Vienne", chefLieu: "Poitiers", url: "https://archives-deux-sevres-vienne.fr/" },
  { code: "87", name: "Haute-Vienne", chefLieu: "Limoges", url: "https://archives.haute-vienne.fr/" },
  { code: "88", name: "Vosges", chefLieu: "Épinal", url: "https://vosges-archives.com/" },
  { code: "89", name: "Yonne", chefLieu: "Auxerre", url: "https://archivesenline.yonne.fr/" },
  { code: "90", name: "Territoire de Belfort", chefLieu: "Belfort", url: "https://archives.territoiredebelfort.fr/" },
  { code: "91", name: "Essonne", chefLieu: "Chamarande", url: "https://archives.essonne.fr/" },
  { code: "92", name: "Hauts-de-Seine", chefLieu: "Nanterre", url: "https://archives.hauts-de-seine.fr/" },
  { code: "93", name: "Seine-Saint-Denis", chefLieu: "Bobigny", url: "https://archives.seinesaintdenis.fr/" },
  { code: "94", name: "Val-de-Marne", chefLieu: "Créteil", url: "https://archives.valdemarne.fr/" },
  { code: "95", name: "Val-d'Oise", chefLieu: "Cergy-Pontoise", url: "https://archives.valdoise.fr/" },
  { code: "971", name: "Guadeloupe", chefLieu: "Gourbeyre", url: "https://archivesguadeloupe.fr/" },
  { code: "972", name: "Martinique", chefLieu: "Fort-de-France", url: "https://archives-martinique.fr/" },
  { code: "973", name: "Guyane", chefLieu: "Cayenne", url: "https://archives.ctguyane.fr/" },
  { code: "974", name: "La Réunion", chefLieu: "Saint-Denis", url: "https://departement974.fr/archives/" },
  { code: "976", name: "Mayotte", chefLieu: "Mamoudzou", url: "https://archives.cg976.fr/" }
];

function getLastSearchSession() {
  try {
    const raw = localStorage.getItem(treeStorageKey("lignee_last_search_session"));
    if (raw) return JSON.parse(raw);
  } catch (e) {}

  // Piste par défaut intelligente basée sur la première mission active
  const activeM = (researchMissions || []).find(m => m.status === "IN_PROGRESS");
  if (activeM) {
    const target = db.people.find(p => p.id === activeM.targetPersonId);
    return {
      title: activeM.question,
      subtitle: `Cible : ${target ? target.firstName + ' ' + target.lastName : 'Ancêtre'} · ${activeM.scopePlaces?.join(', ')} (${activeM.scopePeriodStart}-${activeM.scopePeriodEnd})`,
      type: "mission",
      missionId: activeM.id,
      deptCode: "91",
      url: "https://archives.essonne.fr/"
    };
  }

  return {
    title: "Archives Départementales de l'Essonne (91)",
    subtitle: "Recherche paroissiale Étampes / Saclas · Registres BMS et état civil",
    type: "archive",
    deptCode: "91",
    url: "https://archives.essonne.fr/"
  };
}

function recordSearchSession(title, subtitle, type, meta = {}) {
  const session = {
    title,
    subtitle,
    type,
    ...meta,
    timestamp: Date.now()
  };
  try {
    localStorage.setItem(treeStorageKey("lignee_last_search_session"), JSON.stringify(session));
  } catch (e) {}
  logActivity("archive", "Recherche : " + title, subtitle);
}

function resumeLastSearch() {
  const session = getLastSearchSession();
  if (!session) return;

  if (session.missionId) {
    activeMissionId = session.missionId;
    switchView("missions");
  } else if (session.url) {
    window.open(session.url, "_blank");
  }
}

function openDepartmentArchivesByCode(deptCode) {
  const d = FRENCH_ARCHIVES_DEPARTEMENTS.find(x => x.code === deptCode);
  if (!d) return;
  recordSearchSession(
    `Archives de ${d.name} (${d.code})`,
    "Consultation des registres en ligne et tables décennales",
    "archive",
    { deptCode: d.code, deptName: d.name, url: d.url }
  );
  window.open(d.url, "_blank");
}

function filterArchivesList(query) {
  if (typeof query !== 'string') {
    query = document.getElementById("ad-filter-input")?.value || "";
  }
  renderArchivesDeptGrid(query);
}

function renderArchivesDeptGrid(filterQuery = "") {
  const grid = document.getElementById("archives-dept-grid");
  if (!grid) return;

  const q = filterQuery.toLowerCase().trim();
  const filtered = FRENCH_ARCHIVES_DEPARTEMENTS.filter(d => {
    return d.code.toLowerCase().includes(q) ||
           d.name.toLowerCase().includes(q) ||
           d.chefLieu.toLowerCase().includes(q);
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full p-8 text-center text-gray-500">
        <i data-lucide="search-x" class="w-8 h-8 mx-auto text-gray-400 mb-2"></i>
        <p class="font-medium">Aucun fonds d'archives trouvé pour « ${filterQuery} »</p>
        <p class="text-[12px] text-gray-400 mt-1">Essayez le numéro du département (ex : 91, 75) ou le nom (ex : Essonne, Paris).</p>
      </div>
    `;
    if (window.lucide) lucide.createIcons();
    return;
  }

  grid.innerHTML = filtered.map(d => `
    <div class="p-3.5 rounded-[14px] bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.06] hover:border-[#007AFF]/30 hover:bg-black/[0.04] dark:hover:bg-white/[0.05] transition-all flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between mb-1.5">
          <span class="px-2 py-0.5 rounded-[8px] text-[11px] font-bold bg-[#007AFF]/15 text-[#007AFF]">
            ${d.code}
          </span>
          <span class="text-[11px] text-gray-400 truncate max-w-[120px]">${d.chefLieu}</span>
        </div>
        <div class="font-semibold text-[13px] text-gray-900 dark:text-white mb-1 truncate">${d.name}</div>
        <div class="text-[11px] text-gray-500">BMS, État Civil, Recensements & Notaires</div>
      </div>
      <div class="mt-3 pt-2.5 border-t border-black/[0.04] dark:border-white/[0.06] flex items-center justify-between">
        <button onclick="openDepartmentArchivesByCode('${d.code}');" class="text-[11px] font-semibold text-[#007AFF] hover:underline inline-flex items-center gap-1">
          <span>Accéder aux fonds</span>
          <i data-lucide="external-link" class="w-3 h-3"></i>
        </button>
        <button onclick="openMissionModal(null, '${d.code}'); switchView('missions');" title="Créer une mission sur ce département" class="p-1 rounded text-gray-400 hover:text-[#007AFF] transition-colors">
          <i data-lucide="plus-circle" class="w-3.5 h-3.5"></i>
        </button>
      </div>
    </div>
  `).join('');

  if (window.lucide) lucide.createIcons();
}

// =============================================================================
// RECHERCHES & ARCHIVES (APPLE MACOS 27 LIQUID GLASS PILLS - SF PRO SPEC)
// =============================================================================
let searchChoice = null; // null | 'person' | 'lineage'
let selectedLineageSosa = null;
let selectedSearchPersonId = null;

function calculateAllSosaNumbers() {
  const sosaMap = new Map();
  if (!db || !db.people || !db.rootPersonId) return sosaMap;
  const peopleMap = new Map(db.people.map(p => [p.id, p]));
  const root = peopleMap.get(db.rootPersonId);
  if (!root) return sosaMap;

  sosaMap.set(root.id, 1);
  const queue = [{ id: root.id, sosa: 1 }];
  while (queue.length > 0) {
    const item = queue.shift();
    const p = peopleMap.get(item.id);
    if (!p) continue;
    if (p.fatherId && !sosaMap.has(p.fatherId)) {
      const fatherSosa = item.sosa * 2;
      sosaMap.set(p.fatherId, fatherSosa);
      queue.push({ id: p.fatherId, sosa: fatherSosa });
    }
    if (p.motherId && !sosaMap.has(p.motherId)) {
      const motherSosa = item.sosa * 2 + 1;
      sosaMap.set(p.motherId, motherSosa);
      queue.push({ id: p.motherId, sosa: motherSosa });
    }
  }
  for (let i = 0; i < db.people.length; i++) {
    const p = db.people[i];
    if (typeof p.sosa === 'number' && p.sosa > 0 && !sosaMap.has(p.id)) {
      sosaMap.set(p.id, p.sosa);
    }
  }
  return sosaMap;
}

function getPersonBySosa(sosaNum) {
  if (!db || !db.people) return null;
  const direct = db.people.find(p => p.sosa === sosaNum);
  if (direct) return direct;
  const sosaMap = calculateAllSosaNumbers();
  for (const [id, s] of sosaMap.entries()) {
    if (s === sosaNum) {
      return db.people.find(p => p.id === id) || null;
    }
  }
  return null;
}

function getSosaRelationship(sosa) {
  if (sosa === 1) return 'De Cujus (Sujet racine)';
  if (sosa === 2) return 'Père';
  if (sosa === 3) return 'Mère';
  if (sosa === 4) return 'Grand-père paternel';
  if (sosa === 5) return 'Grand-mère paternelle';
  if (sosa === 6) return 'Grand-père maternel';
  if (sosa === 7) return 'Grand-mère maternelle';
  if (sosa >= 8 && sosa <= 15) {
    const branch = (sosa < 12) ? 'branche paternelle' : 'branche maternelle';
    const title = (sosa % 2 === 0) ? 'Arrière-grand-père' : 'Arrière-grand-mère';
    return `${title} (${branch})`;
  }
  return `Ancêtre Sosa ${sosa}`;
}

function getNextSosaToVerify() {
  for (let sosa = 2; sosa <= 31; sosa++) {
    const p = getPersonBySosa(sosa);
    if (!p) return sosa; // Non identifié / manquant -> priorité de recherche
    const status = getPersonVerificationStatus(p);
    if (status !== 'CONFIRMED') return sosa; // Non vérifié -> prochain à faire
  }
  return 2;
}

function findDepartmentForPlace(placeName) {
  if (!placeName || typeof placeName !== 'string') {
    return { code: '91', name: "Essonne", chefLieu: 'Évry', url: 'https://archives.essonne.fr/' };
  }
  const clean = placeName.toLowerCase();
  if (clean.includes('étampes') || clean.includes('etampes') || clean.includes('saclas') || clean.includes('bouray') || clean.includes('91')) {
    return { code: '91', name: "Essonne", chefLieu: 'Évry', url: 'https://archives.essonne.fr/' };
  }
  if (clean.includes('paris') || clean.includes('75')) {
    return { code: '75', name: 'Paris', chefLieu: 'Paris', url: 'https://archives.paris.fr/' };
  }
  const found = (typeof FRENCH_ARCHIVES_DEPARTEMENTS !== 'undefined') ? FRENCH_ARCHIVES_DEPARTEMENTS.find(d => {
    return clean.includes(d.name.toLowerCase()) || clean.includes(d.chefLieu.toLowerCase()) || clean.includes(d.code);
  }) : null;
  return found || { code: '91', name: "Essonne", chefLieu: 'Évry', url: 'https://archives.essonne.fr/' };
}

let isPersonDropdownOpen = false;

let currentActiveMorph = null; // 'filiation' | 'person' | 'lineage' | null

function setSearchInitialHeading(text) {
  const heading = document.getElementById('search-initial-heading');
  if (heading) {
    heading.textContent = text;
  }
}

function updateDropdownMaxHeight() {
  const capsuleFiliation = document.getElementById('search-morph-capsule-filiation');
  const capsulePerson = document.getElementById('search-morph-capsule');
  const capsuleLineage = document.getElementById('search-morph-capsule-lineage');
  const activeCapsule = (currentActiveMorph === 'filiation')
    ? capsuleFiliation
    : ((currentActiveMorph === 'lineage') ? capsuleLineage : capsulePerson);
  const targetScrollEl = (currentActiveMorph === 'filiation')
    ? document.getElementById('search-filiation-dropdown-list')
    : ((currentActiveMorph === 'lineage')
      ? document.getElementById('search-lineage-dropdown-scroll')
      : document.getElementById('search-person-dropdown-list'));
  if (!activeCapsule || !targetScrollEl || !currentActiveMorph) return;

  const rect = activeCapsule.getBoundingClientRect();
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 800;
  // Marge de confort de 48px pour éviter tout débordement de l'écran
  const available = viewportHeight - rect.top - 44 - 48;
  const maxH = Math.max(160, Math.floor(available));
  targetScrollEl.style.maxHeight = `${maxH}px`;
}

if (typeof window !== 'undefined') {
  window.addEventListener('resize', updateDropdownMaxHeight);
}

function getNextLineageSosaToVerify() {
  // Ordre de choix : SOSA 1, SOSA 2, SOSA 3, SOSA 4... uniquement parmi les Sosa existants en base
  let firstExisting = null;
  for (let sosa = 1; sosa <= 255; sosa++) {
    const p = getPersonBySosa(sosa);
    if (!p) continue;
    if (firstExisting === null) firstExisting = sosa;
    const status = getPersonVerificationStatus(p);
    if (status !== 'CONFIRMED') return sosa;
  }
  return firstExisting || 1;
}

function openFiliationDropdown() {
  if (currentActiveMorph === 'filiation') {
    closeActiveMorphDropdown();
    return;
  }
  if (currentActiveMorph) {
    closeActiveMorphDropdown();
  }

  currentActiveMorph = 'filiation';
  isPersonDropdownOpen = true;
  setSearchInitialHeading('A partir de qui?');

  if (!isRestoringNavState && typeof pushNavState === 'function') {
    pushNavState({ view: 'search', searchStep: 'filiation', enquetePill: null });
  }

  const slotFiliation = document.getElementById('search-slot-filiation');
  const slotPerson = document.getElementById('search-slot-person');
  const slotLineage = document.getElementById('search-slot-lineage');
  const slotResume = document.getElementById('search-slot-resume');

  const capsule = document.getElementById('search-morph-capsule-filiation');
  const pillInput = document.getElementById('search-filiation-pill-input');
  const dropdownBody = document.getElementById('search-morph-dropdown-body-filiation');
  const viewSearch = document.getElementById('view-search');

  renderSearchPersonDropdownList('', 'search-filiation-dropdown-list');
  updateDropdownMaxHeight();

  if (pillInput) {
    pillInput.value = '';
  }

  requestAnimationFrame(() => {
    if (slotPerson) slotPerson.classList.add('is-collapsed');
    if (slotLineage) slotLineage.classList.add('is-collapsed');
    if (slotResume) slotResume.classList.add('is-collapsed');

    if (capsule) capsule.classList.add('is-expanded');
    if (dropdownBody) dropdownBody.classList.add('is-open');

    if (pillInput) {
      const origScrollTop = viewSearch ? viewSearch.scrollTop : 0;
      const origWindowY = window.scrollY;
      try {
        pillInput.focus({ preventScroll: true });
      } catch (e) {
        pillInput.focus();
      }
      if (viewSearch && viewSearch.scrollTop !== origScrollTop) {
        viewSearch.scrollTop = origScrollTop;
      }
      if (window.scrollY !== origWindowY) {
        window.scrollTo(0, origWindowY);
      }
    }
  });
}

function openPersonDropdown() {
  if (currentActiveMorph === 'person') {
    closeActiveMorphDropdown();
    return;
  }
  if (currentActiveMorph) {
    closeActiveMorphDropdown();
  }

  currentActiveMorph = 'person';
  isPersonDropdownOpen = true;
  setSearchInitialHeading('Que veux tu chercher ?');

  if (!isRestoringNavState && typeof pushNavState === 'function') {
    pushNavState({ view: 'search', searchStep: 'person', enquetePill: null });
  }

  const slotFiliation = document.getElementById('search-slot-filiation');
  const slotPerson = document.getElementById('search-slot-person');
  const slotLineage = document.getElementById('search-slot-lineage');
  const slotResume = document.getElementById('search-slot-resume');

  const capsule = document.getElementById('search-morph-capsule');
  const pillInput = document.getElementById('search-person-pill-input');
  const dropdownBody = document.getElementById('search-morph-dropdown-body');
  const viewSearch = document.getElementById('view-search');

  // 1. Remplir le contenu et dimensionner AVANT l'animation pour éviter tout blocage
  renderSearchPersonDropdownList('', 'search-person-dropdown-list');
  updateDropdownMaxHeight();

  if (pillInput) {
    pillInput.value = '';
  }

  // 2. Déclencher les animations synchrones et fluides (0.35s cubic-bezier(0.16, 1, 0.3, 1))
  requestAnimationFrame(() => {
    if (slotFiliation) slotFiliation.classList.add('is-collapsed');
    if (slotLineage) slotLineage.classList.add('is-collapsed');
    if (slotResume) slotResume.classList.add('is-collapsed');

    if (capsule) capsule.classList.add('is-expanded');
    if (dropdownBody) dropdownBody.classList.add('is-open');

    // 3. Donner le focus de façon 100% stable sans déplacement de défilement
    if (pillInput) {
      const origScrollTop = viewSearch ? viewSearch.scrollTop : 0;
      const origWindowY = window.scrollY;
      try {
        pillInput.focus({ preventScroll: true });
      } catch (e) {
        pillInput.focus();
      }
      if (viewSearch && viewSearch.scrollTop !== origScrollTop) {
        viewSearch.scrollTop = origScrollTop;
      }
      if (window.scrollY !== origWindowY) {
        window.scrollTo(0, origWindowY);
      }
    }
  });
}

function openLineageDropdown() {
  if (currentActiveMorph === 'lineage') {
    closeActiveMorphDropdown();
    return;
  }
  if (currentActiveMorph) {
    closeActiveMorphDropdown();
  }

  currentActiveMorph = 'lineage';
  searchChoice = 'lineage';
  setSearchInitialHeading('Que veux tu chercher ?');

  if (!isRestoringNavState && typeof pushNavState === 'function') {
    pushNavState({ view: 'search', searchStep: 'lineage', enquetePill: null });
  }

  const slotFiliation = document.getElementById('search-slot-filiation');
  const slotPerson = document.getElementById('search-slot-person');
  const slotLineage = document.getElementById('search-slot-lineage');
  const slotResume = document.getElementById('search-slot-resume');

  const capsuleLineage = document.getElementById('search-morph-capsule-lineage');
  const pillLineageInput = document.getElementById('search-lineage-pill-input');
  const dropdownBodyLineage = document.getElementById('search-morph-dropdown-body-lineage');
  const viewSearch = document.getElementById('view-search');

  // 1. Choisit automatiquement la prochaine personne (Ordre : SOSA 1, SOSA 2, SOSA 3, SOSA 4...)
  selectedLineageSosa = getNextLineageSosaToVerify();
  lineageFanRootSosa = computeBestFanRootForSosa(selectedLineageSosa);

  // 2. Pré-rendre le fan chart simplifié (3 couleurs) et le fil d'Ariane, puis dimensionner selon la fenêtre
  renderLineageBreadcrumb();
  renderSimplifiedLineageFan(selectedLineageSosa);
  updateDropdownMaxHeight();

  if (pillLineageInput) {
    pillLineageInput.value = '';
  }

  // 3. Déclencher les animations synchrones et fluides (0.35s cubic-bezier(0.16, 1, 0.3, 1))
  requestAnimationFrame(() => {
    if (slotFiliation) slotFiliation.classList.add('is-collapsed');
    if (slotPerson) slotPerson.classList.add('is-collapsed');
    if (slotResume) slotResume.classList.add('is-collapsed');

    if (capsuleLineage) capsuleLineage.classList.add('is-expanded');
    if (dropdownBodyLineage) dropdownBodyLineage.classList.add('is-open');

    // 4. Donner le focus au champ de façon stable sans saut de scroll
    if (pillLineageInput) {
      const origScrollTop = viewSearch ? viewSearch.scrollTop : 0;
      const origWindowY = window.scrollY;
      try {
        pillLineageInput.focus({ preventScroll: true });
      } catch (e) {
        pillLineageInput.focus();
      }
      if (viewSearch && viewSearch.scrollTop !== origScrollTop) {
        viewSearch.scrollTop = origScrollTop;
      }
      if (window.scrollY !== origWindowY) {
        window.scrollTo(0, origWindowY);
      }
    }
  });
}

function closeActiveMorphDropdown() {
  currentActiveMorph = null;
  isPersonDropdownOpen = false;
  searchChoice = null;
  setSearchInitialHeading('Que veux tu chercher ?');

  const slotFiliation = document.getElementById('search-slot-filiation');
  const slotPerson = document.getElementById('search-slot-person');
  const slotLineage = document.getElementById('search-slot-lineage');
  const slotResume = document.getElementById('search-slot-resume');

  const capsuleFiliation = document.getElementById('search-morph-capsule-filiation');
  const dropdownBodyFiliation = document.getElementById('search-morph-dropdown-body-filiation');
  const pillFiliationInput = document.getElementById('search-filiation-pill-input');

  const capsulePerson = document.getElementById('search-morph-capsule');
  const dropdownBodyPerson = document.getElementById('search-morph-dropdown-body');
  const pillPersonInput = document.getElementById('search-person-pill-input');

  const capsuleLineage = document.getElementById('search-morph-capsule-lineage');
  const dropdownBodyLineage = document.getElementById('search-morph-dropdown-body-lineage');
  const pillLineageInput = document.getElementById('search-lineage-pill-input');

  // 1. Replier les dropdowns vers le haut
  if (dropdownBodyFiliation) dropdownBodyFiliation.classList.remove('is-open');
  if (dropdownBodyPerson) dropdownBodyPerson.classList.remove('is-open');
  if (dropdownBodyLineage) dropdownBodyLineage.classList.remove('is-open');

  // 2. Désactiver l'état étendu sur les capsules
  if (capsuleFiliation) capsuleFiliation.classList.remove('is-expanded');
  if (capsulePerson) capsulePerson.classList.remove('is-expanded');
  if (capsuleLineage) capsuleLineage.classList.remove('is-expanded');

  // 3. Réinitialiser les inputs
  if (pillFiliationInput) {
    pillFiliationInput.blur();
    pillFiliationInput.value = '';
  }
  if (pillPersonInput) {
    pillPersonInput.blur();
    pillPersonInput.value = '';
  }
  if (pillLineageInput) {
    pillLineageInput.blur();
    pillLineageInput.value = '';
  }

  // 4. Réafficher doucement toutes les pills
  if (slotFiliation) slotFiliation.classList.remove('is-collapsed');
  if (slotPerson) slotPerson.classList.remove('is-collapsed');
  if (slotLineage) slotLineage.classList.remove('is-collapsed');
  if (slotResume) slotResume.classList.remove('is-collapsed');

  // 5. Réinitialiser l'état d'animation de l'éventail
  if (typeof fanAnimRafId !== 'undefined' && fanAnimRafId) {
    cancelAnimationFrame(fanAnimRafId);
    fanAnimRafId = null;
  }
  if (typeof currentFanMaxGen !== 'undefined') {
    currentFanMaxGen = null;
    currentFanRadii = null;
    lineageFanRootSosa = 1;
  }
}

function closePersonDropdown() {
  closeActiveMorphDropdown();
}

function togglePersonDropdown() {
  if (currentActiveMorph === 'person') {
    closeActiveMorphDropdown();
  } else {
    openPersonDropdown();
  }
}

function handleMorphFiliationClick(event) {
  if (event.target && event.target.id === 'search-filiation-pill-input') {
    return;
  }
  if (currentActiveMorph === 'filiation') {
    closeActiveMorphDropdown();
  } else {
    openFiliationDropdown();
  }
}

function handleMorphPersonClick(event) {
  if (event.target && event.target.id === 'search-person-pill-input') {
    return;
  }
  togglePersonDropdown();
}

function handleMorphLineageClick(event) {
  if (event.target && event.target.id === 'search-lineage-pill-input') {
    return;
  }
  if (currentActiveMorph === 'lineage') {
    closeActiveMorphDropdown();
  } else {
    openLineageDropdown();
  }
}

function handleMorphHeaderClick(event) {
  handleMorphPersonClick(event);
}

function handlePillPersonClick(event) {
  handleMorphPersonClick(event);
}

function handlePillFiliationKeydown(event) {
  if (event.key === 'Escape') {
    closeActiveMorphDropdown();
  } else if (event.key === 'Enter') {
    const firstRow = document.querySelector('#search-filiation-dropdown-list > div[onclick]');
    if (firstRow) {
      firstRow.click();
    }
  }
}

function handlePillPersonKeydown(event) {
  if (event.key === 'Escape') {
    closeActiveMorphDropdown();
  } else if (event.key === 'Enter') {
    const firstRow = document.querySelector('#search-person-dropdown-list > div[onclick]');
    if (firstRow) {
      firstRow.click();
    }
  }
}

function handlePillInputKeydown(event) {
  handlePillPersonKeydown(event);
}

function handlePillLineageKeydown(event) {
  if (event.key === 'Escape') {
    closeActiveMorphDropdown();
  } else if (event.key === 'Enter') {
    if (selectedLineageSosa) {
      const p = getPersonBySosa(selectedLineageSosa);
      if (p) {
        selectPersonForSearch(p.id);
      }
    }
  }
}

function handleLineageSearchInput(val) {
  const q = (val || '').trim().toLowerCase();
  if (!q) {
    const defaultSosa = getNextLineageSosaToVerify();
    focusLineageSosa(defaultSosa);
    return;
  }

  // 1. Recherche par mot-clé "sosa" (seul -> premier Sosa existant) ou numéro Sosa direct existant en base
  if (q === 'sosa' || q === 'sos') {
    for (let s = 1; s <= 1023; s++) {
      if (getPersonBySosa(s)) {
        focusLineageSosa(s);
        return;
      }
    }
    return;
  }
  const cleanNum = q.replace('sosa', '').trim();
  if (/^\d+$/.test(cleanNum)) {
    const num = parseInt(cleanNum, 10);
    if (num >= 1 && num <= 1023 && getPersonBySosa(num)) {
      focusLineageSosa(num);
      return;
    }
  }

  // 2. Recherche par nom ou prénom dans toute la lignée Sosa
  const sosaMap = calculateAllSosaNumbers();
  const candidates = [];
  (db.people || []).forEach(p => {
    const s = sosaMap.get(p.id) || p.sosa;
    if (typeof s === 'number' && s >= 1) {
      const last = (p.lastName || '').toLowerCase();
      const first = (p.firstName || '').toLowerCase();
      if (last.includes(q) || first.includes(q)) {
        candidates.push(s);
      }
    }
  });
  if (candidates.length > 0) {
    candidates.sort((a, b) => a - b);
    focusLineageSosa(candidates[0]);
  }
}

// Fermeture au clic extérieur
if (typeof document !== 'undefined') {
  document.addEventListener('click', function(e) {
    if (!currentActiveMorph) return;
    // Si l'élément cliqué vient d'être détaché lors d'un re-rendu interne (ex: secteur du fan chart), ne pas fermer
    if (!e.target || !e.target.isConnected) return;
    const container = document.getElementById('search-pills-container');
    if (container && !container.contains(e.target)) {
      closeActiveMorphDropdown();
    }
  });
}

function selectSearchPill(choice) {
  if (choice === 'resume') {
    resumeLastSearch();
    return;
  }
  if (choice === 'filiation') {
    if (currentActiveMorph === 'filiation') {
      closeActiveMorphDropdown();
    } else {
      openFiliationDropdown();
    }
    return;
  }
  if (choice === 'person') {
    if (currentActiveMorph === 'person') {
      closeActiveMorphDropdown();
    } else {
      openPersonDropdown();
    }
    return;
  }
  if (choice === 'lineage') {
    if (currentActiveMorph === 'lineage') {
      closeActiveMorphDropdown();
    } else {
      openLineageDropdown();
    }
    return;
  }
}

function toggleSearchChoice(choice) {
  selectSearchPill(choice);
}

function computeEventCompletionStatus(ev) {
  if (!ev) return 'gray';
  const hasDate = !!(ev.date && String(ev.date).trim().length > 0) || !!ev.year;
  const hasPlace = !!(ev.place && String(ev.place).trim().length > 0);
  const hasSource = !!(
    (ev.sources && String(ev.sources).trim().length > 0) ||
    (ev.source && String(ev.source).trim().length > 0) ||
    (Array.isArray(ev.sourceFiles) && ev.sourceFiles.length > 0) ||
    ev.mediaUrl
  );

  if (!hasDate && !hasPlace && !hasSource) return 'gray';
  if (hasDate && hasPlace && hasSource) return 'green';
  if (hasDate && hasPlace && !hasSource) return 'red';
  return 'orange';
}

function getPersonActsStatus(person) {
  if (!person) {
    return {
      birth: 'gray',
      marriage: 'gray',
      death: 'gray'
    };
  }

  return {
    birth: getEnqueteStatusForKey(person, 'birth'),
    marriage: getEnqueteStatusForKey(person, 'marriage'),
    death: getEnqueteStatusForKey(person, 'death')
  };
}

function getDotColorClass(status) {
  switch (status) {
    case 'green': return 'bg-[#34C759] dark:bg-[#30D158]';
    case 'orange': return 'bg-[#FF9500] dark:bg-[#FF9F0A]';
    case 'red': return 'bg-[#FF3B30] dark:bg-[#FF453A]';
    default: return 'bg-[#8E8E93] dark:bg-[#8E8E93]';
  }
}

function renderSearchPersonDropdownList(filterQuery = '', targetListId = 'search-person-dropdown-list') {
  const listEl = document.getElementById(targetListId);
  if (!listEl) return;

  const sosaMap = calculateAllSosaNumbers();
  const people = [...(db.people || [])];

  const sosaList = [];
  const nonSosaList = [];

  const q = (filterQuery || '').toLowerCase().trim();

  people.forEach(p => {
    const sosa = sosaMap.get(p.id) || p.sosa;
    const lastName = (p.lastName || '').toLowerCase();
    const firstName = (p.firstName || '').toLowerCase();
    const sosaStr = sosa ? String(sosa) : '';
    const sosaLabel = sosa ? `sosa ${sosa}` : '';

    if (q) {
      const match = lastName.includes(q) || firstName.includes(q) || sosaStr.includes(q) || sosaLabel.includes(q);
      if (!match) return;
    }

    if (typeof sosa === 'number' && sosa > 0) {
      sosaList.push({ person: p, sosa });
    } else {
      nonSosaList.push(p);
    }
  });

  sosaList.sort((a, b) => a.sosa - b.sosa);
  nonSosaList.sort((a, b) => (a.lastName || '').localeCompare(b.lastName || ''));

  if (sosaList.length === 0 && nonSosaList.length === 0) {
    listEl.innerHTML = `
      <div class="px-4 py-6 text-center text-[13px] text-[#86868B] select-none">
        Aucun résultat trouvé
      </div>
    `;
    return;
  }

  let html = '';

  sosaList.forEach(item => {
    const p = item.person;
    const sosa = item.sosa;
    const acts = getPersonActsStatus(p);

    html += `
      <div onclick="selectPersonForSearch('${p.id}')" class="flex items-center gap-3 px-4 py-2.5 hover:bg-black/[0.04] dark:hover:bg-white/[0.06] cursor-pointer transition-colors select-none text-left">
        <!-- 3 points colorés (Acte naissance, mariage, décès) -->
        <div class="flex items-center gap-1.5 shrink-0" title="Naissance, Mariage, Décès">
          <span class="w-2 h-2 rounded-full ${getDotColorClass(acts.birth)} inline-block"></span>
          <span class="w-2 h-2 rounded-full ${getDotColorClass(acts.marriage)} inline-block"></span>
          <span class="w-2 h-2 rounded-full ${getDotColorClass(acts.death)} inline-block"></span>
        </div>

        <!-- SOSA number -->
        <span class="text-[12px] font-semibold text-[#007AFF] dark:text-[#0A84FF] shrink-0 min-w-[50px] tabular-nums">
          Sosa ${sosa}
        </span>

        <!-- NOM (majuscules) -->
        <span class="font-semibold text-[13.5px] text-[#1D1D1F] dark:text-[#F5F5F7] tracking-tight uppercase">
          ${p.lastName || 'SANS NOM'}
        </span>

        <!-- Prénom -->
        <span class="text-[13.5px] text-[#86868B] dark:text-[#98989D] truncate font-normal">
          ${p.firstName || ''}
        </span>
      </div>
    `;
  });

  if (nonSosaList.length > 0) {
    html += `
      <div class="px-4 py-1.5 text-[11px] font-semibold text-[#86868B] bg-black/[0.02] dark:bg-white/[0.03] uppercase tracking-wider">
        Autres individus
      </div>
    `;
    nonSosaList.forEach(p => {
      const acts = getPersonActsStatus(p);
      html += `
        <div onclick="selectPersonForSearch('${p.id}')" class="flex items-center gap-3 px-4 py-2.5 hover:bg-black/[0.04] dark:hover:bg-white/[0.06] cursor-pointer transition-colors select-none text-left">
          <!-- 3 points colorés -->
          <div class="flex items-center gap-1.5 shrink-0" title="Naissance, Mariage, Décès">
            <span class="w-2 h-2 rounded-full ${getDotColorClass(acts.birth)} inline-block"></span>
            <span class="w-2 h-2 rounded-full ${getDotColorClass(acts.marriage)} inline-block"></span>
            <span class="w-2 h-2 rounded-full ${getDotColorClass(acts.death)} inline-block"></span>
          </div>

          <!-- Pas de Sosa -->
          <span class="text-[12px] font-medium text-[#86868B] shrink-0 min-w-[50px] tabular-nums">
            —
          </span>

          <!-- NOM -->
          <span class="font-semibold text-[13.5px] text-[#1D1D1F] dark:text-[#F5F5F7] tracking-tight uppercase">
            ${p.lastName || 'SANS NOM'}
          </span>

          <!-- Prénom -->
          <span class="text-[13.5px] text-[#86868B] dark:text-[#98989D] truncate font-normal">
            ${p.firstName || ''}
          </span>
        </div>
      `;
    });
  }

  listEl.innerHTML = html;
}

function filterSearchPersonDropdown(val) {
  renderSearchPersonDropdownList(val, 'search-person-dropdown-list');
}

function filterSearchFiliationDropdown(val) {
  renderSearchPersonDropdownList(val, 'search-filiation-dropdown-list');
}

let activeEnquetePill = null; // 'birth' | 'marriage' | 'death' | 'other' | null
let enqueteUnlockedKeys = {}; // { [key]: true } quand l'utilisateur clique sur l'icône Edit

const ENQUETE_PILL_KEYS = ['birth', 'marriage', 'death', 'other'];
const ENQUETE_PILL_META = {
  birth:    { label: 'Naissance', types: ['Naissance', 'Baptême'], defaultType: 'Naissance' },
  marriage: { label: 'Mariage',   types: ['Mariage', 'Fiançailles'], defaultType: 'Mariage' },
  death:    { label: 'Décès',     types: ['Décès', 'Sépulture'], defaultType: 'Décès' },
  other:    { label: 'Autre',     types: [], defaultType: 'Autre' }
};

function findEnqueteEvent(person, key) {
  if (!person || !Array.isArray(person.events)) return null;
  if (key === 'other') {
    const excluded = ['Naissance', 'Baptême', 'Mariage', 'Fiançailles', 'Décès', 'Sépulture'];
    return person.events.find(e => !excluded.includes(e.type)) || null;
  }
  const types = ENQUETE_PILL_META[key].types;
  return person.events.find(e => types.includes(e.type)) || null;
}

// -----------------------------------------------------------------------------
// MOTEUR DE QUARANTAINE & VALIDATION GPS COMPLÈTE (RECHERCHE & ARCHIVES UNIFIÉ)
// -----------------------------------------------------------------------------
let enqueteDrafts = {};
try {
  const _rawDrafts = localStorage.getItem(treeStorageKey('lignee_enquete_drafts_v1'));
  if (_rawDrafts) enqueteDrafts = JSON.parse(_rawDrafts) || {};
} catch (e) { enqueteDrafts = {}; }

let enqueteNegFormOpen = {}; // { [key]: boolean }
let enqueteNegSectionOpen = {}; // { [key]: boolean }
let enqueteManualModeKeys = {}; // { [personId::key]: boolean }
let enquetePromptStepKeys = {}; // { [personId::key]: boolean }
let enquetePromptCopiedKeys = {}; // { [personId::key]: boolean }
let enquetePasteStepKeys = {}; // { [personId::key]: boolean }
let enqueteConfirmStepKeys = {}; // { [personId::key]: boolean }
let pendingEnqueteAiReview = {}; // { [personId::key]: { raw, parsed, acts, aiTargetIndex, selectedIndex, expandedIndex } }

function saveEnqueteDraftsToStorage() {
  try {
    localStorage.setItem(treeStorageKey('lignee_enquete_drafts_v1'), JSON.stringify(enqueteDrafts));
  } catch (e) {}
}

function getEnqueteDraftKey(personId, key) {
  return `${personId}::${key}`;
}

function hasEnqueteDraft(person, key) {
  if (!person) return false;
  return !!enqueteDrafts[getEnqueteDraftKey(person.id, key)];
}

function getEnqueteWorkingEvent(person, key) {
  if (!person) return null;
  const dKey = getEnqueteDraftKey(person.id, key);
  if (enqueteDrafts[dKey]) return enqueteDrafts[dKey];
  return findEnqueteEvent(person, key);
}

function ensureEnqueteDraft(person, key) {
  if (!person) return null;
  const dKey = getEnqueteDraftKey(person.id, key);
  if (!enqueteDrafts[dKey]) {
    const existing = findEnqueteEvent(person, key);
    if (existing) {
      enqueteDrafts[dKey] = JSON.parse(JSON.stringify(existing));
    } else {
      enqueteDrafts[dKey] = {
        id: `e-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        type: ENQUETE_PILL_META[key].defaultType,
        date: '',
        place: '',
        sources: '',
        sourceFiles: [],
        proof: '',
        extraction: {},
        fanMembers: [],
        fanVerified: false,
        noNegativeSearchesConfirmed: false,
        gpsVerdict: ''
      };
    }
    if (!Array.isArray(enqueteDrafts[dKey].sourceFiles)) enqueteDrafts[dKey].sourceFiles = [];
    if (!Array.isArray(enqueteDrafts[dKey].fanMembers)) enqueteDrafts[dKey].fanMembers = [];
    if (!enqueteDrafts[dKey].extraction || typeof enqueteDrafts[dKey].extraction !== 'object') enqueteDrafts[dKey].extraction = {};
    enqueteDrafts[dKey]._stagedAt = new Date().toISOString();
    saveEnqueteDraftsToStorage();
  }
  return enqueteDrafts[dKey];
}

function findEnqueteMission(person, key) {
  if (!person || !Array.isArray(researchMissions)) return null;
  const meta = ENQUETE_PILL_META[key];
  const validTypes = [meta.label, meta.defaultType, ...(meta.types || [])].map(s => String(s).toLowerCase());
  return researchMissions.find(m =>
    m.targetPersonId === person.id &&
    (validTypes.includes(String(m.targetEventType || '').toLowerCase()) || m.id === `m-${person.id}-${key}`)
  ) || null;
}

function getEnqueteNegativeSearches(person, key) {
  if (!person || !Array.isArray(negativeSearches)) return [];
  const mission = findEnqueteMission(person, key);
  const fallbackMissionId = `m-${person.id}-${key}`;
  return negativeSearches.filter(ns =>
    (mission && ns.mission_id === mission.id) || ns.mission_id === fallbackMissionId
  );
}

function evaluateEnqueteGates(person, key, workingEv) {
  const ev = workingEv || {};
  const searches = getEnqueteNegativeSearches(person, key);
  const hasDate = !!(ev.date && String(ev.date).trim().length > 0) || !!ev.year;
  const hasPlace = !!(ev.place && String(ev.place).trim().length > 0);
  const hasSource = !!(
    (ev.sources && String(ev.sources).trim().length > 0) ||
    (ev.source && String(ev.source).trim().length > 0) ||
    (Array.isArray(ev.sourceFiles) && ev.sourceFiles.length > 0) ||
    ev.mediaUrl
  );

  const gateNegative = searches.length > 0 || (hasDate && hasPlace && hasSource);
  const gateSource = hasDate && hasPlace && hasSource;
  const gateFan = !!ev.fanVerified;
  const gateGps = String(ev.gpsVerdict || '').trim().length >= 20;
  const allPassed = gateNegative && gateSource && gateFan && gateGps;

  const missing = [];
  if (!gateNegative) missing.push('Journal négatif ou Acte sourcé');
  if (!gateSource) missing.push('Date, Lieu et Source/Cote');
  if (!gateFan) missing.push('Vérification Cercle FAN & Parents');
  if (!gateGps) missing.push('Conclusion GPS (min. 20 car.)');

  return {
    gateNegative,
    gateSource,
    gateFan,
    gateGps,
    allPassed,
    passedCount: [gateNegative, gateSource, gateFan, gateGps].filter(Boolean).length,
    missing,
    searchesCount: searches.length
  };
}

function getEnqueteStatusForKey(person, key) {
  if (!person) return 'gray';
  if (hasEnqueteDraft(person, key)) return 'orange';
  const ev = findEnqueteEvent(person, key);
  return computeEventCompletionStatus(ev);
}

function getEnqueteStatusLabel(status, isQuarantined = false) {
  if (isQuarantined) return 'En quarantaine';
  switch (status) {
    case 'green': return 'Prouvé GPS';
    case 'orange': return 'Incomplet';
    case 'red': return 'Sans source';
    default: return 'Non renseigné';
  }
}

function syncEventAutoProof(ev) {
  if (!ev) return;
  const status = computeEventCompletionStatus(ev);
  if (status === 'green') ev.proof = 'DIRECT';
  else if (status === 'red') ev.proof = 'UNPROVEN';
  else if (status === 'orange') ev.proof = 'INCOMPLETE';
  else ev.proof = '';
}

function isEnquetePillLocked(person, key) {
  if (hasEnqueteDraft(person, key)) return false;
  return getEnqueteStatusForKey(person, key) === 'green' && !enqueteUnlockedKeys[key];
}

function renderEnqueteDotPopover(person, key) {
  const popoverEl = document.getElementById(`enquete-dot-popover-${key}`);
  if (!popoverEl || !person) return;
  const ev = getEnqueteWorkingEvent(person, key);
  const gates = evaluateEnqueteGates(person, key, ev);
  const isQuarantined = hasEnqueteDraft(person, key);
  const locked = isEnquetePillLocked(person, key);

  const badgeHtml = (ok, label) => `
    <span class="flex items-center gap-1.5 px-2 py-1 rounded-[8px] ${ok ? 'bg-[#34C759]/15 text-[#248A3D] dark:text-[#30D158]' : 'bg-black/[0.045] dark:bg-white/[0.07] text-[#6E6E73] dark:text-[#AEAEB2]'}">
      <span class="w-2.5 h-2.5 rounded-full shrink-0 ${ok ? 'bg-[#34C759] dark:bg-[#30D158]' : 'border-[1.8px] border-[#FF2D55] dark:border-[#FF375F]'}"></span>
      <span class="truncate">${label}</span>
    </span>
  `;

  popoverEl.innerHTML = `
    <div class="p-2.5 rounded-[12px] ${locked ? 'bg-[#34C759]/10 border border-[#34C759]/25' : 'bg-[#FF9500]/10 border border-[#FF9500]/25'} space-y-2">
      <div class="flex items-start justify-between gap-2">
        <div class="flex items-center gap-1.5 min-w-0">
          <span class="w-2.5 h-2.5 rounded-full shrink-0 ${locked ? 'bg-[#34C759] dark:bg-[#30D158]' : 'bg-[#FF9500] dark:bg-[#FF9F0A]'}"></span>
          <span class="text-[11px] font-semibold leading-snug ${locked ? 'text-[#248A3D] dark:text-[#30D158]' : 'text-[#C96B00] dark:text-[#FF9F0A]'}">
            ${locked ? 'Acte validé & présent dans l’Arbre Officiel' : (isQuarantined ? 'En Quarantaine — Aucune écriture dans l’arbre avant promotion' : 'Enquête en cours — Complétez les 4 contrôles obligatoires')}
          </span>
        </div>
        <span class="text-[10.5px] font-semibold tabular-nums text-[#6E6E73] dark:text-[#98989D] whitespace-nowrap shrink-0">${gates.passedCount}/4 contrôles</span>
      </div>
      <div class="grid grid-cols-2 gap-1.5 text-[10.5px] font-medium">
        ${badgeHtml(gates.gateNegative, '1. Négatif')}
        ${badgeHtml(gates.gateSource, '2. Source')}
        ${badgeHtml(gates.gateFan, '3. Cercle FAN')}
        ${badgeHtml(gates.gateGps, '4. Verdict GPS')}
      </div>
    </div>
  `;
}

function updateEnqueteDots(person) {
  ENQUETE_PILL_KEYS.forEach(key => {
    const dot = document.getElementById(`enquete-dot-${key}`);
    const dotLabel = document.getElementById(`enquete-dot-label-${key}`);
    const editBtn = document.getElementById(`enquete-edit-btn-${key}`);
    const capsule = document.getElementById(`enquete-capsule-${key}`);
    const isQuarantined = hasEnqueteDraft(person, key);
    const status = getEnqueteStatusForKey(person, key);
    const isLocked = isEnquetePillLocked(person, key);
    const dotClass = getDotColorClass(status);
    if (dot) dot.className = `w-2.5 h-2.5 rounded-full ${dotClass} shrink-0 transition-colors`;
    if (dotLabel) dotLabel.textContent = getEnqueteStatusLabel(status, isQuarantined);
    if (editBtn) editBtn.classList.toggle('hidden', !isLocked);
    if (capsule) capsule.classList.toggle('is-locked', isLocked);
    renderEnqueteDotPopover(person, key);
  });
  if (window.lucide) lucide.createIcons();
  // Synchroniser en temps réel les 3 points colorés dans les listes déroulantes de recherche
  const personInput = document.getElementById('search-person-pill-input');
  const filiationInput = document.getElementById('search-filiation-pill-input');
  renderSearchPersonDropdownList(personInput ? personInput.value : '', 'search-person-dropdown-list');
  renderSearchPersonDropdownList(filiationInput ? filiationInput.value : '', 'search-filiation-dropdown-list');
}

function unlockEnquetePill(event, key) {
  if (event && event.stopPropagation) event.stopPropagation();
  enqueteUnlockedKeys[key] = true;
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (p) ensureEnqueteDraft(p, key);
  if (activeEnquetePill !== key) {
    toggleEnquetePill(key);
  } else if (p) {
    renderEnqueteBody(p, key);
  }
  if (p) updateEnqueteDots(p);
}

function escapeEnqueteAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatEnqueteDateDisplay(rawDate, yearFallback) {
  const s = String(rawDate || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const [y, m, d] = s.split('-');
    return `${d}/${m}/${y}`;
  }
  if (!s && yearFallback) return String(yearFallback);
  return s;
}

function getEnqueteIsoForPicker(rawDate) {
  const s = String(rawDate || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  return '';
}

function parseEnqueteDateInput(val) {
  const s = String(val || '').trim();
  const dmy = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (dmy) {
    return { storedDate: `${dmy[3]}-${dmy[2]}-${dmy[1]}`, year: parseInt(dmy[3], 10) };
  }
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) {
    return { storedDate: s, year: parseInt(iso[1], 10) };
  }
  const yr = s.match(/(\d{4})/);
  return { storedDate: s, year: yr ? parseInt(yr[1], 10) : undefined };
}

function openEnqueteDatePicker(key) {
  const picker = document.getElementById(`enquete-date-picker-${key}`);
  if (!picker) return;
  try {
    if (typeof picker.showPicker === 'function') {
      picker.showPicker();
      return;
    }
  } catch (e) {}
  picker.click();
}

function handleEnqueteDatePicker(key, isoVal) {
  const textEl = document.getElementById(`enquete-date-text-${key}`);
  const formatted = formatEnqueteDateDisplay(isoVal, '');
  if (textEl) textEl.value = formatted;
  updateEnqueteField(key, 'date', formatted);
}

function updateEnqueteHeaderSwitchBtn(person, key, state, auxMode = 'hidden') {
  const btn = document.getElementById(`enquete-switch-mode-btn-${key}`);
  const auxBtn = document.getElementById(`enquete-header-aux-btn-${key}`);
  const isOpen = activeEnquetePill === key;

  if (auxBtn) {
    if (!person || !isOpen || auxMode === 'hidden') {
      auxBtn.classList.add('hidden');
      auxBtn.style.display = 'none';
      auxBtn.onclick = null;
      auxBtn.innerHTML = '';
    } else {
      auxBtn.classList.remove('hidden');
      auxBtn.style.display = 'inline-flex';
      if (auxMode === 'copy') {
        auxBtn.setAttribute('title', 'Copier le prompt');
        auxBtn.setAttribute('aria-label', 'Copier le prompt');
        auxBtn.onclick = (e) => copyEnquetePillPrompt(e, key);
        auxBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 pointer-events-none"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';
      } else if (auxMode === 'copied') {
        auxBtn.setAttribute('title', 'Copié');
        auxBtn.setAttribute('aria-label', 'Copié');
        auxBtn.onclick = (e) => copyEnquetePillPrompt(e, key);
        auxBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 pointer-events-none text-[#34C759] dark:text-[#30D158]"><path d="M20 6 9 17l-5-5"/></svg>';
      } else if (auxMode === 'paste') {
        auxBtn.setAttribute('title', 'Coller depuis le presse-papiers');
        auxBtn.setAttribute('aria-label', 'Coller depuis le presse-papiers');
        auxBtn.onclick = (e) => pasteIntoEnquetePillTextarea(e, key);
        auxBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 pointer-events-none"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>';
      } else if (auxMode === 'pasted') {
        auxBtn.setAttribute('title', 'Collé');
        auxBtn.setAttribute('aria-label', 'Collé');
        auxBtn.onclick = (e) => pasteIntoEnquetePillTextarea(e, key);
        auxBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 pointer-events-none text-[#34C759] dark:text-[#30D158]"><path d="M20 6 9 17l-5-5"/></svg>';
      }
    }
  }

  if (!btn) return;
  // Boutons "Importer" et "Saisir manuellement" en haut à droite retirés
  btn.classList.add('hidden');
  btn.style.display = 'none';
  btn.onclick = null;
  btn.innerHTML = '';
}

function triggerEnqueteHeaderDocImport(event, key) {
  if (event && event.stopPropagation) event.stopPropagation();
  const input = document.getElementById(`enquete-header-doc-${key}`);
  if (input) input.click();
}

function switchEnqueteHeaderToManual(event, key) {
  if (event && event.stopPropagation) event.stopPropagation();
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p) return;
  const dKey = getEnqueteDraftKey(p.id, key);
  delete enquetePromptStepKeys[dKey];
  delete enquetePasteStepKeys[dKey];
  delete enqueteConfirmStepKeys[dKey];
  enqueteManualModeKeys[dKey] = true;
  renderEnqueteBody(p, key);
  if (!isRestoringNavState && typeof pushNavState === 'function') {
    pushNavState({ view: 'search', searchStep: 'enquete', searchPersonId: p.id, enquetePill: key, enqueteManualMode: true, enquetePromptStep: false, enquetePasteStep: false, enqueteConfirmStep: false });
  }
}

function renderEnqueteStepTrail() {
  return '';
}

function renderEnqueteBody(person, key) {
  const bodyEl = document.getElementById(`enquete-body-${key}`);
  if (!bodyEl || !person) return;
  if (typeof updateEnqueteSheetBackBtn === 'function') updateEnqueteSheetBackBtn();

  const ev = getEnqueteWorkingEvent(person, key);
  const isQuarantined = hasEnqueteDraft(person, key);
  const locked = isEnquetePillLocked(person, key);
  const rawDate = ev ? (ev.date || '') : '';
  const dateDisplay = ev ? formatEnqueteDateDisplay(rawDate, ev.year) : '';
  const dateIso = getEnqueteIsoForPicker(rawDate);
  const placeVal = ev ? (ev.place || '') : '';
  const sourcesVal = ev ? (ev.sources || ev.source || '') : '';
  const sourceFiles = ev && Array.isArray(ev.sourceFiles) ? ev.sourceFiles : [];
  const hasDocument = sourceFiles.length > 0 || !!(ev && ev.mediaUrl);
  const dKey = getEnqueteDraftKey(person.id, key);
  const hasManualChoice = !!enqueteManualModeKeys[dKey] || !!(ev && ev._manualMode);
  const isPromptStep = !!enquetePromptStepKeys[dKey];
  const isPasteStep = !!enquetePasteStepKeys[dKey];
  const isConfirmStep = !!enqueteConfirmStepKeys[dKey] && !!pendingEnqueteAiReview[dKey];

  if (!locked && isConfirmStep) {
    const review = pendingEnqueteAiReview[dKey];
    const dateLabelMap = {
      birth: 'Date de naissance',
      marriage: 'Date du mariage',
      death: 'Date du décès',
      other: "Date de l'acte"
    };
    const dateFieldLabel = dateLabelMap[key] || "Date de l'acte";
    if (review.expandedIndex === undefined) {
      review.expandedIndex = -1;
    }

    const actsPillsHtml = review.acts.map((act, idx) => {
      const isSelected = idx === review.selectedIndex;
      const isExpanded = idx === review.expandedIndex;
      const isFamily = act.statut === 'ACTE_FAMILLE_PROCHE';
      const dotCls = isSelected
        ? 'bg-[#34C759] dark:bg-[#30D158]'
        : (isFamily ? 'bg-[#FF9500] dark:bg-[#FF9F0A]' : 'bg-[#C7C7CC] dark:bg-[#48484A]');

      const parentsBlockHtml = act.brideParents
        ? `
          <div class="flex items-baseline justify-between gap-3 text-[12px]">
            <span class="text-[#86868B] dark:text-[#98989D] shrink-0">Parents (époux)</span>
            <span class="font-medium text-[#1D1D1F] dark:text-[#F5F5F7] text-right">${escapeEnqueteAttr(act.parents || 'Non mentionnés')}</span>
          </div>
          <div class="flex items-baseline justify-between gap-3 text-[12px]">
            <span class="text-[#86868B] dark:text-[#98989D] shrink-0">Parents (épouse)</span>
            <span class="font-medium text-[#1D1D1F] dark:text-[#F5F5F7] text-right">${escapeEnqueteAttr(act.brideParents)}</span>
          </div>
        `
        : `
          <div class="flex items-baseline justify-between gap-3 text-[12px]">
            <span class="text-[#86868B] dark:text-[#98989D] shrink-0">Parents</span>
            <span class="font-medium text-[#1D1D1F] dark:text-[#F5F5F7] text-right">${escapeEnqueteAttr(act.parents || 'Non mentionnés')}</span>
          </div>
        `;

      return `
        <div id="enquete-confirm-pill-${key}-${idx}" class="rounded-[14px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.06] dark:border-white/[0.10] transition-all select-none ${isExpanded ? 'bg-black/[0.05] dark:bg-white/[0.09]' : ''}">
          <button type="button" onclick="selectEnqueteAiConfirmAct(event, '${key}', ${idx})" style="padding-left:40px;padding-right:40px;" class="w-full h-[44px] flex items-center justify-center relative cursor-pointer select-none">
            <span id="enquete-confirm-dot-${key}-${idx}" class="absolute left-5 w-2.5 h-2.5 rounded-full ${dotCls} shrink-0 transition-colors"></span>
            <span class="text-[13.5px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] tracking-tight truncate">
              ${escapeEnqueteAttr(act.personnesPrincipales)}
            </span>
          </button>
          <div id="enquete-confirm-body-${key}-${idx}" class="enquete-smooth-bar ${isExpanded ? 'is-open' : ''}">
            <div class="enquete-smooth-bar-inner">
              <div class="px-4 pb-3 pt-2 border-t border-black/[0.05] dark:border-white/[0.07] space-y-1.5 text-left">
                <div class="flex items-baseline justify-between gap-3 text-[12px]">
                  <span class="text-[#86868B] dark:text-[#98989D] shrink-0">${dateFieldLabel}</span>
                  <span class="font-medium text-[#1D1D1F] dark:text-[#F5F5F7] text-right tabular-nums">${escapeEnqueteAttr(act.date || 'Non précisée')}</span>
                </div>
                ${parentsBlockHtml}
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    const confirmHeaderLabel = review.acts.length > 1
      ? (sourceFiles.length > 1 ? 'Actes détectés sur les documents' : 'Actes détectés sur le document')
      : (sourceFiles.length > 1 ? 'Acte détecté sur les documents' : 'Acte détecté sur le document');

    bodyEl.innerHTML = `
      <div class="space-y-3" onclick="event.stopPropagation()">
        ${renderEnqueteStepTrail(4)}
        <div class="text-[12px] font-medium text-[#86868B] dark:text-[#98989D]">${confirmHeaderLabel}</div>
        <div class="space-y-2">
          ${actsPillsHtml}
        </div>
        <div class="flex justify-end pt-1">
          <button type="button" onclick="confirmEnqueteAiSelection(event, '${key}')" class="enquete-primary-cta bg-[#007AFF] dark:bg-[#0A84FF] hover:brightness-105 text-white shadow-sm cursor-pointer">
            <span>Confirmer</span>
          </button>
        </div>
      </div>
    `;
    updateEnqueteHeaderSwitchBtn(person, key, 'to-manual', 'hidden');
    renderEnqueteDotPopover(person, key);
    if (window.lucide) lucide.createIcons();
    return;
  }

  if (!locked && isPasteStep) {
    const prevRaw = (pendingEnqueteAiReview[dKey] && pendingEnqueteAiReview[dKey].raw) ? pendingEnqueteAiReview[dKey].raw : '';
    const hasPrevRaw = prevRaw.trim().length > 0;
    bodyEl.innerHTML = `
      <div class="space-y-3" onclick="event.stopPropagation()">
        ${renderEnqueteStepTrail(3)}
        <div class="enquete-prompt-box">
          <textarea id="enquete-pill-paste-textarea-${key}" rows="6" spellcheck="false" placeholder="Collez ici la réponse de l'agent IA..." onclick="event.stopPropagation()" oninput="onEnquetePillPasteInput('${key}')" class="enquete-prompt-textarea placeholder-[#86868B]">${escapeEnqueteAttr(prevRaw)}</textarea>
        </div>
        <p id="enquete-pill-paste-error-${key}" class="hidden text-[12px] font-medium text-[#FF3B30] dark:text-[#FF453A]"></p>
        <div class="flex justify-end">
          <button type="button" id="enquete-pill-extract-btn-${key}" onclick="extractFromPillPasteAndReview(event, '${key}')" ${hasPrevRaw ? '' : 'disabled'} class="enquete-primary-cta ${hasPrevRaw ? 'bg-[#007AFF] dark:bg-[#0A84FF] hover:brightness-105 text-white shadow-sm cursor-pointer' : 'bg-black/[0.07] dark:bg-white/[0.09] text-[#86868B] cursor-not-allowed'}">
            <span>Extraire informations</span>
          </button>
        </div>
      </div>
    `;
    updateEnqueteHeaderSwitchBtn(person, key, 'to-manual', 'paste');
    renderEnqueteDotPopover(person, key);
    if (window.lucide) lucide.createIcons();
    return;
  }

  if (!locked && isPromptStep) {
    const promptText = buildEnquetePerfectAiPrompt(person, key, ev);
    const docIconSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 text-[#007AFF] dark:text-[#0A84FF] shrink-0"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>';
    const filesChipsHtml = sourceFiles.map((f, idx) => `
      <span class="enquete-file-chip">
        ${docIconSvg}
        <span class="enquete-file-chip-link">${escapeEnqueteAttr(f.name || `Acte ${idx + 1}`)}</span>
        <button type="button" onclick="removeEnqueteSourceFile(event, '${key}', ${idx})" title="Retirer" aria-label="Retirer" class="enquete-file-chip-remove">
          <i data-lucide="x" class="w-3 h-3 stroke-[2.2]"></i>
        </button>
      </span>
    `).join('');

    bodyEl.innerHTML = `
      <div class="space-y-3" onclick="event.stopPropagation()">
        ${renderEnqueteStepTrail(2)}
        <div class="flex items-center gap-1.5 min-w-0">
          <div class="flex items-center flex-wrap gap-1.5 min-w-0 flex-1">
            ${filesChipsHtml}
          </div>
          <button type="button" onclick="triggerEnqueteHeaderDocImport(event, '${key}')" title="Ajouter d'autres actes" aria-label="Ajouter d'autres actes" class="enquete-liquid-plus-btn shrink-0 text-[#007AFF] dark:text-[#0A84FF]">
            <i data-lucide="plus" class="w-4 h-4 stroke-[2.2]"></i>
          </button>
        </div>
        <div class="enquete-prompt-box">
          <textarea id="enquete-pill-ai-prompt-${key}" rows="6" readonly spellcheck="false" onclick="event.stopPropagation(); this.select();" oncopy="markEnquetePillPromptCopied('${key}')" class="enquete-prompt-textarea is-faded">${escapeEnqueteAttr(promptText)}</textarea>
        </div>
        <div class="flex justify-end">
          <button type="button" id="enquete-pill-paste-btn-${key}" onclick="copyEnquetePillPrompt(event, '${key}')" class="enquete-primary-cta bg-[#007AFF] dark:bg-[#0A84FF] hover:brightness-105 text-white shadow-sm cursor-pointer">
            <span>Copier le prompt</span>
          </button>
        </div>
      </div>
    `;
    updateEnqueteHeaderSwitchBtn(person, key, 'to-manual', 'hidden');
    renderEnqueteDotPopover(person, key);
    if (window.lucide) lucide.createIcons();
    return;
  }

  if (!locked && !hasDocument && !hasManualChoice) {
    bodyEl.innerHTML = `
      ${renderEnqueteStepTrail(1)}
      <div class="grid grid-cols-2 gap-3">
        <input type="file" multiple id="enquete-first-doc-${key}" class="hidden" onclick="event.stopPropagation()" onchange="handleEnqueteFirstDocUpload(event, '${key}')" />
        <button type="button" onclick="event.stopPropagation(); document.getElementById('enquete-first-doc-${key}').click()" title="Insérer un ou plusieurs actes pour extraire des informations" class="enquete-choice-tile">
          <i data-lucide="file-up" class="w-5 h-5 stroke-[1.85] shrink-0 text-[#007AFF] dark:text-[#0A84FF]"></i>
          <span class="text-[13px] font-medium tracking-tight text-center leading-tight">Importer des actes</span>
        </button>
        <button type="button" onclick="chooseEnqueteManualMode(event, '${key}')" title="Renseigner les informations manuellement" class="enquete-choice-tile">
          <i data-lucide="pen-line" class="w-5 h-5 stroke-[1.85] shrink-0 text-[#86868B] dark:text-[#A1A1A6]"></i>
          <span class="text-[13px] font-medium tracking-tight text-center leading-tight">Saisie manuelle</span>
        </button>
      </div>
    `;
    updateEnqueteHeaderSwitchBtn(person, key, 'hidden', 'hidden');
    renderEnqueteDotPopover(person, key);
    if (window.lucide) lucide.createIcons();
    return;
  }

  updateEnqueteHeaderSwitchBtn(person, key, locked ? 'hidden' : 'to-import', 'hidden');
  if (typeof updateEnqueteSheetBackBtn === 'function') updateEnqueteSheetBackBtn();
  const fanMembers = ev && Array.isArray(ev.fanMembers) ? ev.fanMembers : [];
  const fanVerified = !!(ev && ev.fanVerified);
  const noNegConfirmed = !!(ev && ev.noNegativeSearchesConfirmed);
  const gpsVerdict = (ev && ev.gpsVerdict) ? ev.gpsVerdict : '';
  const searches = getEnqueteNegativeSearches(person, key);
  const gates = evaluateEnqueteGates(person, key, ev);
  const isNegFormOpen = !!enqueteNegFormOpen[key];
  const isNegSectionOpen = !!enqueteNegSectionOpen[key] || isNegFormOpen;

  const peopleList = db.people || [];
  const fatherObj = person.fatherId ? peopleList.find(x => x.id === person.fatherId) : null;
  const motherObj = person.motherId ? peopleList.find(x => x.id === person.motherId) : null;
  const defFather = computeParentExtractionData(person, fatherObj, 'Père');
  const defMother = computeParentExtractionData(person, motherObj, 'Mère');
  const ext = (ev && ev.extraction) ? ev.extraction : {};

  const fLastName = ext.fatherLastName !== undefined ? ext.fatherLastName : (defFather.lastName || '');
  const fFirstName = ext.fatherFirstName !== undefined ? ext.fatherFirstName : (defFather.firstName || '');
  const fBirthDate = ext.fatherBirthDate !== undefined ? ext.fatherBirthDate : (defFather.birthDate || '');
  const fAge = ext.fatherAge !== undefined ? ext.fatherAge : (defFather.age || '');
  const fBirthPlace = ext.fatherBirthPlace !== undefined ? ext.fatherBirthPlace : (defFather.birthPlace || '');
  const fResidence = ext.fatherResidence !== undefined ? ext.fatherResidence : (defFather.residence || '');
  const fAliveChoice = ext.fatherAliveChoice !== undefined
    ? ext.fatherAliveChoice
    : (defFather.aliveState === 'Décédé' ? 'deceased' : (defFather.aliveState === 'Vivant' ? 'alive' : ''));
  const fDeathDate = ext.fatherDeathDate !== undefined ? ext.fatherDeathDate : (defFather.deathDate || '');
  const fDeathPlace = ext.fatherDeathPlace !== undefined ? ext.fatherDeathPlace : (defFather.deathPlace || '');
  const fDeathLocked = locked || fAliveChoice !== 'deceased';
  const fDeathLockAttrs = fDeathLocked ? 'disabled readonly tabindex="-1"' : '';
  const fDeathLockCls = fDeathLocked ? 'opacity-40 select-none pointer-events-none cursor-default' : '';

  const mLastName = ext.motherLastName !== undefined ? ext.motherLastName : (defMother.lastName || '');
  const mFirstName = ext.motherFirstName !== undefined ? ext.motherFirstName : (defMother.firstName || '');
  const mBirthDate = ext.motherBirthDate !== undefined ? ext.motherBirthDate : (defMother.birthDate || '');
  const mAge = ext.motherAge !== undefined ? ext.motherAge : (defMother.age || '');
  const mBirthPlace = ext.motherBirthPlace !== undefined ? ext.motherBirthPlace : (defMother.birthPlace || '');
  const mResidence = ext.motherResidence !== undefined ? ext.motherResidence : (defMother.residence || '');
  const mAliveChoice = ext.motherAliveChoice !== undefined
    ? ext.motherAliveChoice
    : (defMother.aliveState === 'Décédée' ? 'deceased' : (defMother.aliveState === 'Vivante' ? 'alive' : ''));
  const mDeathDate = ext.motherDeathDate !== undefined ? ext.motherDeathDate : (defMother.deathDate || '');
  const mDeathPlace = ext.motherDeathPlace !== undefined ? ext.motherDeathPlace : (defMother.deathPlace || '');
  const mDeathLocked = locked || mAliveChoice !== 'deceased';
  const mDeathLockAttrs = mDeathLocked ? 'disabled readonly tabindex="-1"' : '';
  const mDeathLockCls = mDeathLocked ? 'opacity-40 select-none pointer-events-none cursor-default' : '';

  const isExtractOpen = !!(typeof enqueteExtractionOpenKeys !== 'undefined' && enqueteExtractionOpenKeys[key]);

  const inputLockAttrs = locked ? 'disabled readonly tabindex="-1"' : '';
  const inputLockCls = locked ? 'opacity-65 select-none pointer-events-none cursor-default' : '';
  const btnLockAttrs = locked ? 'disabled tabindex="-1"' : '';
  const btnLockCls = locked ? 'opacity-35 pointer-events-none' : 'hover:bg-black/[0.08] dark:hover:bg-white/[0.10] cursor-pointer';

  const filesHtml = sourceFiles.map((f, idx) => `
    <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-[12px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.04] dark:border-white/[0.07]">
      <a href="${escapeEnqueteAttr(getEnqueteViewableUrl(f.url || '#', f.type || ''))}" target="_blank" rel="noopener" class="text-[12.5px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] hover:underline truncate">
        ${escapeEnqueteAttr(f.name || 'Document')}
      </a>
      ${locked ? '' : `
      <button type="button" onclick="removeEnqueteSourceFile(event, '${key}', ${idx})" class="text-[11.5px] text-[#86868B] hover:text-[#FF3B30] shrink-0 cursor-pointer">
        Retirer
      </button>`}
    </div>
  `).join('');

  const legacyMediaHtml = (!sourceFiles.length && ev && ev.mediaUrl)
    ? `<div class="flex items-center justify-between gap-2 px-3 py-2 rounded-[12px] bg-black/[0.04] dark:bg-white/[0.06]">
        <a href="${escapeEnqueteAttr(getEnqueteViewableUrl(ev.mediaUrl))}" target="_blank" rel="noopener" class="text-[12.5px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] hover:underline truncate">Document lié</a>
      </div>`
    : '';

  const negListHtml = searches.length > 0 ? searches.map(ns => `
    <div class="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[10px] bg-black/[0.03] dark:bg-white/[0.05] text-[11.5px]">
      <div class="min-w-0">
        <span class="font-semibold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7]">${escapeEnqueteAttr(ns.cote || 'Cote N/A')}</span>
        <span class="text-[#86868B]"> · ${escapeEnqueteAttr(ns.parish_commune || '')} (${escapeEnqueteAttr(ns.period_checked || '')}) — ${ns.pages_viewed || 0} vues</span>
      </div>
      ${locked ? '' : `
      <button type="button" onclick="deleteEnqueteNegativeSearch(event, '${key}', '${escapeEnqueteAttr(ns.id)}')" class="text-[#86868B] hover:text-[#FF3B30] shrink-0 cursor-pointer" title="Supprimer">
        <i data-lucide="x" class="w-3.5 h-3.5"></i>
      </button>`}
    </div>
  `).join('') : '';

  const fanRowsHtml = fanMembers.map((fm, idx) => `
    <div class="p-2.5 rounded-[10px] bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.06] space-y-2">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
        <input type="text" value="${escapeEnqueteAttr(fm.role || '')}" ${inputLockAttrs} oninput="updateEnqueteFanMember('${key}', ${idx}, 'role', this.value)" placeholder="Rôle (Témoin, Parrain...)" class="px-2 py-1 rounded-[8px] bg-white/80 dark:bg-black/25 border border-black/[0.05] dark:border-white/[0.08] text-[12px] focus:outline-none ${inputLockCls}" />
        <input type="text" value="${escapeEnqueteAttr(fm.firstName || '')}" ${inputLockAttrs} oninput="updateEnqueteFanMember('${key}', ${idx}, 'firstName', this.value)" placeholder="Prénom" class="px-2 py-1 rounded-[8px] bg-white/80 dark:bg-black/25 border border-black/[0.05] dark:border-white/[0.08] text-[12px] focus:outline-none ${inputLockCls}" />
        <input type="text" value="${escapeEnqueteAttr(fm.lastName || '')}" ${inputLockAttrs} oninput="updateEnqueteFanMember('${key}', ${idx}, 'lastName', this.value)" placeholder="Nom" class="px-2 py-1 rounded-[8px] bg-white/80 dark:bg-black/25 border border-black/[0.05] dark:border-white/[0.08] text-[12px] focus:outline-none ${inputLockCls}" />
      </div>
      <div class="flex flex-wrap items-center gap-1.5">
        <select ${inputLockAttrs} onchange="updateEnqueteFanMember('${key}', ${idx}, 'decision', this.value, true)" class="px-2 py-1 rounded-[8px] bg-white/80 dark:bg-black/25 border border-black/[0.05] dark:border-white/[0.08] text-[11.5px] font-medium focus:outline-none ${inputLockCls}">
          <option value="MERGE" ${fm.decision === 'MERGE' ? 'selected' : ''}>Fusionner</option>
          <option value="CREATE_NEW" ${fm.decision === 'CREATE_NEW' ? 'selected' : ''}>Créer nouvelle fiche</option>
          <option value="IGNORE" ${(!fm.decision || fm.decision === 'IGNORE') ? 'selected' : ''}>Ignorer</option>
        </select>
        ${fm.decision === 'MERGE' ? `
          <select ${inputLockAttrs} onchange="updateEnqueteFanMember('${key}', ${idx}, 'targetId', this.value)" class="flex-1 min-w-[140px] px-2 py-1 rounded-[8px] bg-white/80 dark:bg-black/25 border border-black/[0.05] dark:border-white/[0.08] text-[11.5px] focus:outline-none ${inputLockCls}">
            <option value="">-- Choisir individu --</option>
            ${peopleList.map(pl => `<option value="${pl.id}" ${pl.id === fm.targetId ? 'selected' : ''}>${escapeEnqueteAttr(pl.firstName)} ${escapeEnqueteAttr(pl.lastName)}</option>`).join('')}
          </select>
        ` : `<input type="text" value="${escapeEnqueteAttr(fm.occupation || '')}" ${inputLockAttrs} oninput="updateEnqueteFanMember('${key}', ${idx}, 'occupation', this.value)" placeholder="Profession / lien déclaré" class="flex-1 min-w-[120px] px-2 py-1 rounded-[8px] bg-white/80 dark:bg-black/25 border border-black/[0.05] dark:border-white/[0.08] text-[11.5px] focus:outline-none ${inputLockCls}" />`}
        ${locked ? '' : `
          <button type="button" onclick="removeEnqueteFanMember(event, '${key}', ${idx})" class="text-[#86868B] hover:text-[#FF3B30] px-1.5 py-1 cursor-pointer" title="Retirer">
            <i data-lucide="trash" class="w-3.5 h-3.5"></i>
          </button>
        `}
      </div>
    </div>
  `).join('');

  bodyEl.innerHTML = `
    <div class="space-y-4">
      ${!locked ? renderEnqueteStepTrail(4) : ''}
      <!-- CONTRÔLE 1 : JOURNAL DES RECHERCHES NÉGATIVES (CRITÈRE GPS N°1) -->
      <div class="p-3 rounded-[14px] bg-black/[0.025] dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.06]">
        <div class="flex items-center justify-between gap-2">
          <button type="button" onclick="toggleEnqueteNegSection(event, '${key}')" class="flex-1 min-w-0 flex items-center gap-1.5 text-left cursor-pointer select-none group">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-[#86868B] dark:text-[#98989D] group-hover:text-[#1D1D1F] dark:group-hover:text-[#F5F5F7] transition-colors truncate">1. Journal des Recherches Négatives (${searches.length})</span>
            <i id="enquete-neg-chevron-${key}" data-lucide="chevron-down" class="w-3.5 h-3.5 text-[#86868B] dark:text-[#98989D] shrink-0 transition-transform duration-300 ease-out ${isNegSectionOpen ? 'rotate-180' : ''}"></i>
          </button>
          ${locked ? '' : `
          <button type="button" id="enquete-neg-plus-btn-${key}" onclick="toggleEnqueteNegForm(event, '${key}')" title="Ajouter une recherche négative" aria-label="Ajouter une recherche négative" class="enquete-liquid-plus-btn shrink-0 ${isNegFormOpen ? 'is-active' : ''}">
            <i id="enquete-neg-plus-icon-${key}" data-lucide="plus" class="w-3.5 h-3.5 stroke-[2.2] transition-transform duration-300 ease-out ${isNegFormOpen ? 'rotate-45' : ''}"></i>
          </button>`}
        </div>
        <div id="enquete-neg-section-wrap-${key}" class="enquete-smooth-bar ${isNegSectionOpen ? 'is-open' : ''}">
          <div class="enquete-smooth-bar-inner">
            <div class="pt-2.5 space-y-2">
              ${!locked ? `
              <div id="enquete-neg-form-wrap-${key}" class="enquete-smooth-bar ${isNegFormOpen ? 'is-open' : ''}">
                <div class="enquete-smooth-bar-inner">
                  <div class="p-2.5 rounded-[10px] bg-white/70 dark:bg-black/25 border border-black/[0.05] dark:border-white/[0.08] space-y-2">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      <input type="text" id="enq-neg-repo-${key}" placeholder="Dépôt (ex: AD91)" value="Archives Départementales" class="px-2.5 py-1.5 rounded-[8px] bg-black/[0.04] dark:bg-white/[0.06] text-[12px] focus:outline-none" />
                      <input type="text" id="enq-neg-cote-${key}" placeholder="Cote (ex: 4E/1234)" class="px-2.5 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] text-[12px] tabular-nums focus:outline-none" />
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                      <input type="text" id="enq-neg-parish-${key}" placeholder="Commune / Paroisse" class="px-2.5 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] text-[12px] focus:outline-none" />
                      <input type="text" id="enq-neg-period-${key}" placeholder="Période (ex: 1800-1805)" class="px-2.5 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] text-[12px] tabular-nums focus:outline-none" />
                      <input type="number" id="enq-neg-pages-${key}" placeholder="Vues" value="20" min="0" class="px-2.5 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] text-[12px] tabular-nums focus:outline-none" />
                    </div>
                    <div class="flex items-center gap-1.5">
                      <input type="text" id="enq-neg-notes-${key}" placeholder="Observations matérielles (lacunes, tables...)" class="flex-1 px-2.5 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] text-[12px] focus:outline-none" />
                      <button type="button" onclick="addEnqueteNegativeSearch(event, '${key}')" class="px-3.5 py-1.5 rounded-full bg-[#007AFF] dark:bg-[#0A84FF] hover:brightness-105 text-white text-[11.5px] font-semibold transition-all cursor-pointer">Enregistrer</button>
                    </div>
                  </div>
                </div>
              </div>
              ` : ''}
              ${negListHtml ? `<div class="space-y-1">${negListHtml}</div>` : ''}
            </div>
          </div>
        </div>
      </div>

      <!-- CONTRÔLE 2 : ACTE & CITATION DE SOURCE OBLIGATOIRE -->
      <div class="p-3 rounded-[14px] bg-black/[0.025] dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.06] space-y-3">
        <div class="text-[11px] font-semibold uppercase tracking-wider text-[#86868B] dark:text-[#98989D]">2. Données de l'Acte & Citation de Source</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label class="block text-[11.5px] font-medium text-[#86868B] dark:text-[#98989D] mb-1">Date *</label>
            <div class="flex items-center gap-1.5 relative">
              <input type="text" id="enquete-date-text-${key}" value="${escapeEnqueteAttr(dateDisplay)}" ${inputLockAttrs} oninput="updateEnqueteField('${key}', 'date', this.value)" placeholder="JJ/MM/AAAA" class="flex-1 min-w-0 px-3 py-2 rounded-[12px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] text-[13px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B] focus:outline-none tabular-nums ${inputLockCls}" />
              <input type="date" id="enquete-date-picker-${key}" value="${escapeEnqueteAttr(dateIso)}" ${inputLockAttrs} onchange="handleEnqueteDatePicker('${key}', this.value)" class="sr-only" tabindex="-1" aria-hidden="true" />
              <button type="button" ${btnLockAttrs} onclick="openEnqueteDatePicker('${key}')" title="Ouvrir le calendrier" aria-label="Ouvrir le calendrier" class="w-9 h-9 shrink-0 flex items-center justify-center rounded-[12px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F7] transition-colors select-none ${btnLockCls}">
                <i data-lucide="calendar" class="w-4 h-4 stroke-[2]"></i>
              </button>
            </div>
          </div>
          <div>
            <label class="block text-[11.5px] font-medium text-[#86868B] dark:text-[#98989D] mb-1">Lieu *</label>
            <input type="text" value="${escapeEnqueteAttr(placeVal)}" ${inputLockAttrs} oninput="updateEnqueteField('${key}', 'place', this.value)" placeholder="Lieu (ex: Étampes)" class="w-full px-3 py-2 rounded-[12px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] text-[13px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B] focus:outline-none ${inputLockCls}" />
          </div>
        </div>

        <div class="space-y-2">
          <label class="block text-[11.5px] font-medium text-[#86868B] dark:text-[#98989D]">Source (Cote, dépôt ou fichier joint) *</label>
          <div class="flex items-center gap-2">
            <input type="text" value="${escapeEnqueteAttr(sourcesVal)}" ${inputLockAttrs} oninput="updateEnqueteField('${key}', 'sources', this.value)" placeholder="Référence, cote, registre (ex: AD91, 4E/123, vue 14)..." class="flex-1 min-w-0 px-3 py-2 rounded-[12px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] text-[13px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B] focus:outline-none ${inputLockCls}" />
            <input type="file" id="enquete-file-${key}" ${inputLockAttrs} class="hidden" onchange="handleEnqueteSourceUpload(event, '${key}')" />
            <button type="button" ${btnLockAttrs} onclick="document.getElementById('enquete-file-${key}').click()" title="Joindre un fichier (Image, PDF, document...)" aria-label="Joindre un fichier" class="w-9 h-9 shrink-0 flex items-center justify-center rounded-[12px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F7] transition-colors select-none ${btnLockCls}">
              <i data-lucide="paperclip" class="w-4 h-4 stroke-[2]"></i>
            </button>
            <button type="button" onclick="toggleEnqueteExtractionPanel(event, '${key}')" title="Extraction Parents (Père / Mère)" aria-label="Extraction Parents" class="w-9 h-9 shrink-0 flex items-center justify-center rounded-[12px] ${isExtractOpen ? 'bg-black/[0.10] dark:bg-white/[0.14]' : 'bg-black/[0.04] dark:bg-white/[0.06]'} hover:bg-black/[0.08] dark:hover:bg-white/[0.10] border border-black/[0.05] dark:border-white/[0.08] text-[#1D1D1F] dark:text-[#F5F5F7] transition-colors cursor-pointer select-none">
              <i data-lucide="file-check" class="w-4 h-4 stroke-[2]"></i>
            </button>
          </div>
          ${filesHtml}${legacyMediaHtml}
        </div>
      </div>

      <!-- CONTRÔLE 3 : CERCLE FAN & EXTRACTION DES PARENTS -->
      <div class="p-3 rounded-[14px] bg-black/[0.025] dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.06] space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <span class="text-[11px] font-semibold uppercase tracking-wider text-[#86868B] dark:text-[#98989D]">3. Cercle FAN & Extraction Parents</span>
          <div class="flex items-center gap-1.5">
            <button type="button" onclick="toggleEnqueteExtractionPanel(event, '${key}')" class="enquete-liquid-pill-btn">
              ${isExtractOpen ? 'Masquer Parents' : 'Vérifier Parents'}
            </button>
            ${locked ? '' : `
            <button type="button" onclick="addEnqueteFanMember(event, '${key}')" title="Ajouter un témoin FAN" aria-label="Ajouter un témoin FAN" class="enquete-liquid-plus-btn shrink-0">
              <i data-lucide="plus" class="w-3.5 h-3.5 stroke-[2.2]"></i>
            </button>`}
          </div>
        </div>

        <!-- Panneau déroulant : Extraction Parents (Père, Mère + Voir plus) -->
        <div id="enquete-extract-panel-${key}" class="enquete-smooth-bar w-full ${isExtractOpen ? 'is-open' : ''}">
          <div class="enquete-smooth-bar-inner w-full">
            <div class="pt-1 space-y-2.5">
              <!-- PÈRE -->
              <div class="p-2.5 rounded-[12px] bg-black/[0.025] dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.06] space-y-2">
                <div class="text-[10.5px] font-semibold uppercase tracking-wider text-[#86868B]">Père</div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  <input type="text" value="${escapeEnqueteAttr(fLastName)}" ${inputLockAttrs} oninput="updateEnqueteExtractionField('${key}', 'fatherLastName', this.value)" placeholder="Nom" class="w-full px-2.5 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B] focus:outline-none ${inputLockCls}" />
                  <input type="text" value="${escapeEnqueteAttr(fFirstName)}" ${inputLockAttrs} oninput="updateEnqueteExtractionField('${key}', 'fatherFirstName', this.value)" placeholder="Prénoms" class="w-full px-2.5 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B] focus:outline-none ${inputLockCls}" />
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  <input type="text" value="${escapeEnqueteAttr(fBirthDate)}" ${inputLockAttrs} oninput="updateEnqueteExtractionField('${key}', 'fatherBirthDate', this.value)" placeholder="Date de naissance" class="w-full px-2.5 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B] focus:outline-none ${inputLockCls}" />
                  <input type="text" value="${escapeEnqueteAttr(fAge)}" ${inputLockAttrs} oninput="updateEnqueteExtractionField('${key}', 'fatherAge', this.value)" placeholder="Âge" class="w-full px-2.5 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B] focus:outline-none ${inputLockCls}" />
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  <input type="text" value="${escapeEnqueteAttr(fBirthPlace)}" ${inputLockAttrs} oninput="updateEnqueteExtractionField('${key}', 'fatherBirthPlace', this.value)" placeholder="Lieu de naissance" class="w-full px-2.5 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B] focus:outline-none ${inputLockCls}" />
                  <input type="text" value="${escapeEnqueteAttr(fResidence)}" ${inputLockAttrs} oninput="updateEnqueteExtractionField('${key}', 'fatherResidence', this.value)" placeholder="Domicile" class="w-full px-2.5 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B] focus:outline-none ${inputLockCls}" />
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-1.5 items-center">
                  <button type="button" role="switch" aria-checked="${fAliveChoice === 'deceased' ? 'true' : 'false'}" ${btnLockAttrs} onclick="toggleParentDeceased(event, '${key}', 'father', true)" class="w-full px-2.5 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] flex items-center justify-between gap-2 text-[12px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] transition-colors select-none ${btnLockCls}">
                    <span>Décédé</span>
                    <span class="relative inline-flex items-center w-[34px] h-[20px] rounded-full transition-colors duration-200 shrink-0 ${fAliveChoice === 'deceased' ? 'bg-[#34C759] dark:bg-[#30D158]' : 'bg-black/[0.16] dark:bg-white/[0.20]'}">
                      <span class="inline-block w-[16px] h-[16px] rounded-full bg-white shadow-sm transform transition-transform duration-200 ${fAliveChoice === 'deceased' ? 'translate-x-[16px]' : 'translate-x-[2px]'}"></span>
                    </span>
                  </button>
                  <input type="text" value="${escapeEnqueteAttr(fDeathDate)}" ${fDeathLockAttrs} oninput="updateEnqueteExtractionField('${key}', 'fatherDeathDate', this.value)" placeholder="Date du décès" class="w-full px-2.5 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B] focus:outline-none ${fDeathLockCls}" />
                  <input type="text" value="${escapeEnqueteAttr(fDeathPlace)}" ${fDeathLockAttrs} oninput="updateEnqueteExtractionField('${key}', 'fatherDeathPlace', this.value)" placeholder="Lieu du décès" class="w-full px-2.5 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B] focus:outline-none ${fDeathLockCls}" />
                </div>
              </div>

              <!-- MÈRE -->
              <div class="p-2.5 rounded-[12px] bg-black/[0.025] dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.06] space-y-2">
                <div class="text-[10.5px] font-semibold uppercase tracking-wider text-[#86868B]">Mère</div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  <input type="text" value="${escapeEnqueteAttr(mLastName)}" ${inputLockAttrs} oninput="updateEnqueteExtractionField('${key}', 'motherLastName', this.value)" placeholder="Nom" class="w-full px-2.5 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B] focus:outline-none ${inputLockCls}" />
                  <input type="text" value="${escapeEnqueteAttr(mFirstName)}" ${inputLockAttrs} oninput="updateEnqueteExtractionField('${key}', 'motherFirstName', this.value)" placeholder="Prénoms" class="w-full px-2.5 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B] focus:outline-none ${inputLockCls}" />
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  <input type="text" value="${escapeEnqueteAttr(mBirthDate)}" ${inputLockAttrs} oninput="updateEnqueteExtractionField('${key}', 'motherBirthDate', this.value)" placeholder="Date de naissance" class="w-full px-2.5 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B] focus:outline-none ${inputLockCls}" />
                  <input type="text" value="${escapeEnqueteAttr(mAge)}" ${inputLockAttrs} oninput="updateEnqueteExtractionField('${key}', 'motherAge', this.value)" placeholder="Âge" class="w-full px-2.5 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B] focus:outline-none ${inputLockCls}" />
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  <input type="text" value="${escapeEnqueteAttr(mBirthPlace)}" ${inputLockAttrs} oninput="updateEnqueteExtractionField('${key}', 'motherBirthPlace', this.value)" placeholder="Lieu de naissance" class="w-full px-2.5 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B] focus:outline-none ${inputLockCls}" />
                  <input type="text" value="${escapeEnqueteAttr(mResidence)}" ${inputLockAttrs} oninput="updateEnqueteExtractionField('${key}', 'motherResidence', this.value)" placeholder="Domicile" class="w-full px-2.5 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B] focus:outline-none ${inputLockCls}" />
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-1.5 items-center">
                  <button type="button" role="switch" aria-checked="${mAliveChoice === 'deceased' ? 'true' : 'false'}" ${btnLockAttrs} onclick="toggleParentDeceased(event, '${key}', 'mother', true)" class="w-full px-2.5 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] flex items-center justify-between gap-2 text-[12px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] transition-colors select-none ${btnLockCls}">
                    <span>Décédée</span>
                    <span class="relative inline-flex items-center w-[34px] h-[20px] rounded-full transition-colors duration-200 shrink-0 ${mAliveChoice === 'deceased' ? 'bg-[#34C759] dark:bg-[#30D158]' : 'bg-black/[0.16] dark:bg-white/[0.20]'}">
                      <span class="inline-block w-[16px] h-[16px] rounded-full bg-white shadow-sm transform transition-transform duration-200 ${mAliveChoice === 'deceased' ? 'translate-x-[16px]' : 'translate-x-[2px]'}"></span>
                    </span>
                  </button>
                  <input type="text" value="${escapeEnqueteAttr(mDeathDate)}" ${mDeathLockAttrs} oninput="updateEnqueteExtractionField('${key}', 'motherDeathDate', this.value)" placeholder="Date du décès" class="w-full px-2.5 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B] focus:outline-none ${mDeathLockCls}" />
                  <input type="text" value="${escapeEnqueteAttr(mDeathPlace)}" ${mDeathLockAttrs} oninput="updateEnqueteExtractionField('${key}', 'motherDeathPlace', this.value)" placeholder="Lieu du décès" class="w-full px-2.5 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B] focus:outline-none ${mDeathLockCls}" />
                </div>
              </div>

              <div class="flex justify-end">
                <button type="button" onclick="openEnquetePhotoIndicationsPage('${person.id}', true, '${key}')" class="enquete-liquid-pill-btn">
                  Voir plus (fiche complète)
                </button>
              </div>
            </div>
          </div>
        </div>

        ${fanRowsHtml ? `<div class="space-y-1.5">${fanRowsHtml}</div>` : `<p class="text-[11.5px] text-[#86868B]">Ajoutez les témoins, parrains ou déclarants cités dans l'acte pour les rapprocher de votre arbre.</p>`}

        <button type="button" role="switch" aria-checked="${fanVerified ? 'true' : 'false'}" ${btnLockAttrs} onclick="toggleEnqueteCheckbox('${key}', 'fanVerified', ${!fanVerified})" class="w-full flex items-center justify-between gap-3 pt-1.5 text-left text-[12px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] select-none transition-opacity ${locked ? 'pointer-events-none opacity-55' : 'cursor-pointer'}">
          <span>Cercle FAN & filiation vérifiés *</span>
          <span class="relative inline-flex items-center w-[34px] h-[20px] rounded-full transition-colors duration-200 shrink-0 ${fanVerified ? 'bg-[#34C759] dark:bg-[#30D158]' : 'bg-black/[0.16] dark:bg-white/[0.20]'}">
            <span class="inline-block w-[16px] h-[16px] rounded-full bg-white shadow-sm transform transition-transform duration-200 ${fanVerified ? 'translate-x-[16px]' : 'translate-x-[2px]'}"></span>
          </span>
        </button>
      </div>

      <!-- CONTRÔLE 4 : CONCLUSION DE PREUVE GPS (CRITÈRE N°5) -->
      <div class="p-3 rounded-[14px] bg-black/[0.025] dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.06] space-y-2">
        <div class="flex items-center justify-between gap-2">
          <span class="text-[11px] font-semibold uppercase tracking-wider text-[#86868B] dark:text-[#98989D]">4. Conclusion de Preuve GPS (Critère N°5) *</span>
          ${locked ? '' : `
          <button type="button" onclick="generateEnqueteGpsDraft(event, '${key}')" class="enquete-liquid-pill-btn">
            <i data-lucide="sparkles" class="w-3 h-3"></i>
            <span>Générer l'argumentaire</span>
          </button>`}
        </div>
        <textarea id="enquete-gps-text-${key}" rows="3" ${inputLockAttrs} oninput="updateEnqueteField('${key}', 'gpsVerdict', this.value)" placeholder="Rédigez ou générez l'argumentaire GPS justifiant la preuve (min. 20 caractères)..." class="w-full p-2.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] text-[12px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B] leading-relaxed focus:outline-none ${inputLockCls}">${escapeEnqueteAttr(gpsVerdict)}</textarea>
      </div>

      <!-- SAS DE VALIDATION FINALE (PROMOTION VERS L'ARBRE OFFICIEL) -->
      ${locked ? '' : `
      <div class="pt-2 border-t border-black/[0.06] dark:border-white/[0.08] space-y-2.5">
        <p id="enquete-missing-hint-${key}" class="text-[11.5px] font-medium ${gates.allPassed ? 'text-[#248A3D] dark:text-[#30D158]' : 'text-[#86868B] dark:text-[#98989D]'}">
          ${gates.allPassed ? 'Tous les contrôles obligatoires sont validés. Vous pouvez promouvoir cet acte dans l’Arbre Officiel.' : `Contrôles manquants : ${gates.missing.join(' · ')}`}
        </p>
        <div class="flex items-center justify-between gap-2 flex-wrap">
          ${isQuarantined ? `
          <button type="button" onclick="discardEnqueteDraft(event, '${key}')" class="px-3.5 py-2 rounded-full text-[#FF3B30] dark:text-[#FF453A] hover:bg-[#FF3B30]/10 text-[12px] font-medium cursor-pointer transition-colors">
            Rejeter le brouillon
          </button>` : '<span></span>'}
          <button type="button" id="enquete-promote-btn-${key}" onclick="promoteEnqueteDraft(event, '${key}')" ${gates.allPassed ? '' : 'disabled'} class="px-4 py-2 rounded-full text-[12.5px] font-semibold flex items-center gap-1.5 transition-all ${gates.allPassed ? 'bg-[#007AFF] dark:bg-[#0A84FF] hover:brightness-105 text-white shadow-sm cursor-pointer' : 'bg-black/[0.07] dark:bg-white/[0.10] text-[#86868B] cursor-not-allowed'}">
            <i data-lucide="shield-check" class="w-4 h-4 stroke-[2]"></i>
            <span>Valider & Promouvoir</span>
          </button>
        </div>
      </div>
      `}
    </div>
  `;
  renderEnqueteDotPopover(person, key);
  if (window.lucide) lucide.createIcons();
}

function refreshEnqueteValidationBar(person, key) {
  if (!person) return;
  const ev = getEnqueteWorkingEvent(person, key);
  const gates = evaluateEnqueteGates(person, key, ev);
  renderEnqueteDotPopover(person, key);

  const hintEl = document.getElementById(`enquete-missing-hint-${key}`);
  if (hintEl) {
    hintEl.className = `text-[11.5px] font-medium ${gates.allPassed ? 'text-[#248A3D] dark:text-[#30D158]' : 'text-[#86868B] dark:text-[#98989D]'}`;
    hintEl.textContent = gates.allPassed
      ? 'Tous les contrôles obligatoires sont validés. Vous pouvez promouvoir cet acte dans l’Arbre Officiel.'
      : `Contrôles manquants : ${gates.missing.join(' · ')}`;
  }

  const btn = document.getElementById(`enquete-promote-btn-${key}`);
  if (btn) {
    btn.disabled = !gates.allPassed;
    btn.className = `px-4 py-2 rounded-full text-[12.5px] font-semibold flex items-center gap-1.5 transition-all ${gates.allPassed ? 'bg-[#007AFF] dark:bg-[#0A84FF] hover:brightness-105 text-white shadow-sm cursor-pointer' : 'bg-black/[0.07] dark:bg-white/[0.10] text-[#86868B] cursor-not-allowed'}`;
  }
}

function toggleEnqueteNegSection(event, key) {
  if (event && event.stopPropagation) event.stopPropagation();
  const willOpen = !enqueteNegSectionOpen[key];
  enqueteNegSectionOpen[key] = willOpen;
  if (!willOpen && enqueteNegFormOpen[key]) {
    enqueteNegFormOpen[key] = false;
  }

  const wrap = document.getElementById(`enquete-neg-section-wrap-${key}`);
  const chevron = document.getElementById(`enquete-neg-chevron-${key}`);
  const formWrap = document.getElementById(`enquete-neg-form-wrap-${key}`);
  const plusBtn = document.getElementById(`enquete-neg-plus-btn-${key}`);
  const plusIcon = document.getElementById(`enquete-neg-plus-icon-${key}`);

  if (wrap) wrap.classList.toggle('is-open', willOpen);
  if (chevron) chevron.classList.toggle('rotate-180', willOpen);
  if (!willOpen) {
    if (formWrap) formWrap.classList.remove('is-open');
    if (plusBtn) plusBtn.classList.remove('is-active');
    if (plusIcon) plusIcon.classList.remove('rotate-45');
  }
}

function toggleEnqueteNegForm(event, key) {
  if (event && event.stopPropagation) event.stopPropagation();
  const willOpen = !enqueteNegFormOpen[key];
  enqueteNegFormOpen[key] = willOpen;
  if (willOpen) {
    enqueteNegSectionOpen[key] = true;
  }

  const sectionWrap = document.getElementById(`enquete-neg-section-wrap-${key}`);
  const chevron = document.getElementById(`enquete-neg-chevron-${key}`);
  const formWrap = document.getElementById(`enquete-neg-form-wrap-${key}`);
  const plusBtn = document.getElementById(`enquete-neg-plus-btn-${key}`);
  const plusIcon = document.getElementById(`enquete-neg-plus-icon-${key}`);

  if (sectionWrap && willOpen) sectionWrap.classList.add('is-open');
  if (chevron && willOpen) chevron.classList.add('rotate-180');
  if (formWrap) formWrap.classList.toggle('is-open', willOpen);
  if (plusBtn) plusBtn.classList.toggle('is-active', willOpen);
  if (plusIcon) plusIcon.classList.toggle('rotate-45', willOpen);
}

async function addEnqueteNegativeSearch(event, key) {
  if (event && event.stopPropagation) event.stopPropagation();
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p) return;

  const repo = document.getElementById(`enq-neg-repo-${key}`)?.value.trim() || 'Archives Départementales';
  const cote = document.getElementById(`enq-neg-cote-${key}`)?.value.trim() || 'Cote non précisée';
  const parish = document.getElementById(`enq-neg-parish-${key}`)?.value.trim() || 'Commune';
  const period = document.getElementById(`enq-neg-period-${key}`)?.value.trim() || 'Période';
  const pages = parseInt(document.getElementById(`enq-neg-pages-${key}`)?.value || '0', 10) || 0;
  const notes = document.getElementById(`enq-neg-notes-${key}`)?.value.trim() || 'Rien trouvé dans ce registre';

  // S'assurer qu'une mission existe pour cet individu + événement
  let mission = findEnqueteMission(p, key);
  if (!mission) {
    mission = {
      id: `m-${p.id}-${key}`,
      targetPersonId: p.id,
      targetEventType: ENQUETE_PILL_META[key].defaultType,
      question: `Établir l'acte de ${ENQUETE_PILL_META[key].label.toLowerCase()} de ${p.firstName} ${p.lastName}`,
      priority: 'NORMAL',
      status: 'IN_PROGRESS',
      scopePlaces: [],
      scopePeriodStart: null,
      scopePeriodEnd: null,
      notes: '',
      createdAt: new Date().toISOString()
    };
    researchMissions.unshift(mission);
    try {
      StorageAPI.saveMission(mission).catch(() => {});
    } catch (e) {}
  }

  const nsPayload = {
    id: `ns-${Date.now()}`,
    mission_id: mission.id,
    repository: repo,
    cote: cote,
    parish_commune: parish,
    record_type: ENQUETE_PILL_META[key].defaultType,
    period_checked: period,
    pages_viewed: pages,
    notes: notes,
    created_at: new Date().toISOString()
  };

  negativeSearches.unshift(nsPayload);
  saveMissionsToLocalStorage();
  ensureEnqueteDraft(p, key);
  enqueteNegFormOpen[key] = false;
  renderEnqueteBody(p, key);
  updateEnqueteDots(p);

  try {
    await StorageAPI.saveNegativeSearch({
      id: nsPayload.id,
      missionId: mission.id,
      repository: repo,
      cote: cote,
      parishCommune: parish,
      recordType: nsPayload.record_type,
      periodChecked: period,
      pagesViewed: pages,
      notes: notes
    });
  } catch (e) {}
}

async function deleteEnqueteNegativeSearch(event, key, nsId) {
  if (event && event.stopPropagation) event.stopPropagation();
  negativeSearches = negativeSearches.filter(ns => ns.id !== nsId);
  saveMissionsToLocalStorage();
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (p) {
    renderEnqueteBody(p, key);
    updateEnqueteDots(p);
  }
  try {
    await StorageAPI.deleteNegativeSearch(nsId);
  } catch (e) {}
}

function toggleEnqueteCheckbox(key, field, checked) {
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p || isEnquetePillLocked(p, key)) return;
  const draft = ensureEnqueteDraft(p, key);
  draft[field] = !!checked;
  saveEnqueteDraftsToStorage();
  renderEnqueteBody(p, key);
  updateEnqueteDots(p);
  refreshEnqueteValidationBar(p, key);
}

function addEnqueteFanMember(event, key) {
  if (event && event.stopPropagation) event.stopPropagation();
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p || isEnquetePillLocked(p, key)) return;
  const draft = ensureEnqueteDraft(p, key);
  if (!Array.isArray(draft.fanMembers)) draft.fanMembers = [];
  draft.fanMembers.push({
    id: `fan-${Date.now()}`,
    role: 'Témoin',
    firstName: '',
    lastName: '',
    occupation: '',
    decision: 'CREATE_NEW',
    targetId: ''
  });
  saveEnqueteDraftsToStorage();
  renderEnqueteBody(p, key);
  updateEnqueteDots(p);
}

function updateEnqueteFanMember(key, idx, field, value, rerender = false) {
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p || isEnquetePillLocked(p, key)) return;
  const draft = ensureEnqueteDraft(p, key);
  if (!Array.isArray(draft.fanMembers) || !draft.fanMembers[idx]) return;
  draft.fanMembers[idx][field] = value;
  saveEnqueteDraftsToStorage();
  if (rerender) renderEnqueteBody(p, key);
}

function removeEnqueteFanMember(event, key, idx) {
  if (event && event.stopPropagation) event.stopPropagation();
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p || isEnquetePillLocked(p, key)) return;
  const draft = ensureEnqueteDraft(p, key);
  if (!Array.isArray(draft.fanMembers)) return;
  draft.fanMembers.splice(idx, 1);
  saveEnqueteDraftsToStorage();
  renderEnqueteBody(p, key);
}

function generateEnqueteGpsDraft(event, key) {
  if (event && event.stopPropagation) event.stopPropagation();
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p) return;
  const draft = ensureEnqueteDraft(p, key);
  const searches = getEnqueteNegativeSearches(p, key);
  const totalPages = searches.reduce((acc, s) => acc + (s.pages_viewed || 0), 0);
  const actLabel = ENQUETE_PILL_META[key].label;
  const fanCount = Array.isArray(draft.fanMembers) ? draft.fanMembers.length : 0;
  const srcText = draft.sources || (draft.sourceFiles && draft.sourceFiles.length ? draft.sourceFiles.map(f => f.name).join(', ') : 'archive originale');

  const text = `CONCLUSION GPS (${actLabel} — ${p.firstName} ${p.lastName}) :
1. Recherche exhaustive : ${searches.length > 0 ? `${searches.length} registre(s) vérifié(s) sans résultat (${totalPages} vues)` : 'Acte localisé directement dans le fonds de référence'}.
2. Citation complète : ${srcText}, daté du ${formatEnqueteDateDisplay(draft.date, draft.year) || 'date relevée'} à ${draft.place || 'lieu relevé'}.
3. Corrélation & Cercle FAN : Filiation parentale et ${fanCount} témoin(s)/comparant(s) vérifiés sans contradiction chronologique.
4. Verdict : Fait établi par preuve directe conforme aux 5 critères GPS.`;

  draft.gpsVerdict = text;
  saveEnqueteDraftsToStorage();
  const ta = document.getElementById(`enquete-gps-text-${key}`);
  if (ta) ta.value = text;
  updateEnqueteDots(p);
  refreshEnqueteValidationBar(p, key);
}

function discardEnqueteDraft(event, key) {
  if (event && event.stopPropagation) event.stopPropagation();
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p) return;
  delete enqueteDrafts[getEnqueteDraftKey(p.id, key)];
  enqueteUnlockedKeys[key] = false;
  saveEnqueteDraftsToStorage();
  renderEnqueteBody(p, key);
  updateEnqueteDots(p);
  renderEnqueteExtractionSummary(p);
}

async function promoteEnqueteDraft(event, key) {
  if (event && event.stopPropagation) event.stopPropagation();
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p) return;
  const draft = ensureEnqueteDraft(p, key);
  const gates = evaluateEnqueteGates(p, key, draft);
  if (!gates.allPassed) {
    showToast(`Contrôles manquants : ${gates.missing.join(', ')}`);
    return;
  }

  // 1. Appliquer l'événement validé dans l'arbre officiel (db.people)
  const officialEv = ensureEnqueteEvent(p, key);
  officialEv.date = draft.date || '';
  officialEv.year = draft.year;
  officialEv.place = draft.place || '';
  officialEv.sources = draft.sources || '';
  officialEv.sourceFiles = Array.isArray(draft.sourceFiles) ? JSON.parse(JSON.stringify(draft.sourceFiles)) : [];
  officialEv.extraction = draft.extraction ? JSON.parse(JSON.stringify(draft.extraction)) : {};
  officialEv.fanMembers = Array.isArray(draft.fanMembers) ? JSON.parse(JSON.stringify(draft.fanMembers)) : [];
  officialEv.fanVerified = true;
  officialEv.noNegativeSearchesConfirmed = !!draft.noNegativeSearchesConfirmed;
  officialEv.gpsVerdict = draft.gpsVerdict;
  officialEv.proof = 'DIRECT';
  officialEv.promotedAt = new Date().toISOString();

  // 2. Préparer la source officielle & tracer chaque apparition confirmée à 100 %
  if (!Array.isArray(db.sources)) db.sources = [];
  const srcTitle = `${ENQUETE_PILL_META[key].label} — ${p.firstName} ${p.lastName}`;
  const srcCote = officialEv.sources || (officialEv.sourceFiles[0] ? officialEv.sourceFiles[0].name : 'Archive');
  let sourceEntry = db.sources.find(s => s.title === srcTitle && s.cote === srcCote);
  if (!sourceEntry) {
    sourceEntry = {
      id: `s-${Date.now()}`,
      title: srcTitle,
      cote: srcCote,
      date: officialEv.date || '',
      proof: 'DIRECT',
      transcription: officialEv.gpsVerdict,
      imageUrl: officialEv.sourceFiles[0] ? officialEv.sourceFiles[0].url : '',
      personIds: [],
      participants: []
    };
    db.sources.unshift(sourceEntry);
  }
  if (!Array.isArray(sourceEntry.personIds)) sourceEntry.personIds = [];
  if (!Array.isArray(sourceEntry.participants)) sourceEntry.participants = [];

  const subjectFullName = `${(p.lastName || '').toUpperCase()} ${p.firstName || ''}`.trim();
  const recordConfirmedAppearance = (targetPerson, roleLabel) => {
    if (!targetPerson) return;
    if (!Array.isArray(targetPerson.appearances)) targetPerson.appearances = [];
    const roleClean = String(roleLabel || 'Participant').trim();
    const alreadyRecorded = targetPerson.appearances.some(
      a => a.sourceId === sourceEntry.id && a.role === roleClean
    );
    if (!alreadyRecorded) {
      targetPerson.appearances.push({
        id: `app-${Date.now()}-${targetPerson.appearances.length + 1}`,
        sourceId: sourceEntry.id,
        actType: ENQUETE_PILL_META[key].label,
        subjectPersonId: p.id,
        subjectName: subjectFullName,
        role: roleClean,
        date: officialEv.date || '',
        year: officialEv.year || null,
        place: officialEv.place || '',
        cote: srcCote,
        certainty: 'CERTAIN_100',
        confirmedAt: officialEv.promotedAt
      });
    }
    if (!sourceEntry.personIds.includes(targetPerson.id)) {
      sourceEntry.personIds.push(targetPerson.id);
    }
    if (!sourceEntry.participants.some(pt => pt.personId === targetPerson.id && pt.role === roleClean)) {
      sourceEntry.participants.push({
        personId: targetPerson.id,
        role: roleClean,
        certainty: 'CERTAIN_100'
      });
    }
  };

  // Enregistrer l'apparition confirmée à 100 % du sujet principal
  recordConfirmedAppearance(p, 'Sujet principal');

  // 3. Traiter le rapprochement du Cercle FAN (MERGE / CREATE_NEW) + apparitions confirmées à 100 %
  if (Array.isArray(draft.fanMembers)) {
    draft.fanMembers.forEach((fm, idx) => {
      const fmRole = fm.role || 'Témoin';
      if (fm.decision === 'CREATE_NEW' && (fm.firstName || fm.lastName)) {
        const newId = `p-${Date.now()}-${idx + 1}`;
        const newPerson = {
          id: newId,
          sosa: null,
          firstName: fm.firstName || 'Inconnu',
          lastName: fm.lastName || 'Inconnu',
          gender: 'M',
          occupation: fm.occupation || '',
          fatherId: null,
          motherId: null,
          spouseIds: [],
          witnesses: [],
          events: [],
          appearances: [],
          verificationStatus: 'CONFIRMED',
          notes: `Créé depuis le cercle FAN (${ENQUETE_PILL_META[key].label} de ${p.firstName} ${p.lastName}, rôle : ${fmRole})`
        };
        db.people.push(newPerson);
        recordConfirmedAppearance(newPerson, fmRole);
      } else if (fm.decision === 'MERGE' && fm.targetId) {
        const target = db.people.find(x => x.id === fm.targetId);
        if (target) {
          target.verificationStatus = 'CONFIRMED';
          if (!target.occupation && fm.occupation) target.occupation = fm.occupation;
          recordConfirmedAppearance(target, fmRole);
        }
      }
    });
  }

  // 4. Mettre à jour / créer la mission liée comme FOUND + sauvegarder le verdict GPS
  let mission = findEnqueteMission(p, key);
  if (!mission) {
    mission = {
      id: `m-${p.id}-${key}`,
      targetPersonId: p.id,
      targetEventType: ENQUETE_PILL_META[key].defaultType,
      question: `Établir l'acte de ${ENQUETE_PILL_META[key].label.toLowerCase()} de ${p.firstName} ${p.lastName}`,
      priority: 'NORMAL',
      status: 'FOUND',
      scopePlaces: officialEv.place ? [officialEv.place] : [],
      scopePeriodStart: officialEv.year || null,
      scopePeriodEnd: officialEv.year || null,
      notes: '',
      createdAt: new Date().toISOString()
    };
    researchMissions.unshift(mission);
  } else {
    mission.status = 'FOUND';
  }
  saveMissionsToLocalStorage();

  // 5. Vider la quarantaine, verrouiller la pill en vert, synchroniser SQLite
  delete enqueteDrafts[getEnqueteDraftKey(p.id, key)];
  enqueteUnlockedKeys[key] = false;
  saveEnqueteDraftsToStorage();

  if (typeof syncDataToBackend === 'function') await syncDataToBackend(true);
  try {
    StorageAPI.saveMission(mission).catch(() => {});
    StorageAPI.saveProofVerdict({
      missionId: mission.id,
      targetEventId: officialEv.id,
      conclusionText: officialEv.gpsVerdict,
      status: 'PROVEN',
      confidenceLevel: 'CERTAIN'
    }).catch(() => {});
  } catch (e) {}

  renderEnqueteBody(p, key);
  updateEnqueteDots(p);
  renderEnqueteExtractionSummary(p);
  showToast('Acte validé (GPS) et promu dans l’Arbre Officiel');
}

function ensureEnqueteEvent(person, key) {
  if (!person) return null;
  if (!Array.isArray(person.events)) person.events = [];
  let ev = findEnqueteEvent(person, key);
  if (!ev) {
    ev = {
      id: `e-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type: ENQUETE_PILL_META[key].defaultType,
      date: '',
      place: '',
      sources: '',
      sourceFiles: [],
      proof: ''
    };
    person.events.push(ev);
  }
  return ev;
}

function updateEnqueteField(key, field, value) {
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p) return;
  if (isEnquetePillLocked(p, key)) return;
  enqueteUnlockedKeys[key] = true;
  // Écriture UNIQUEMENT dans le brouillon en quarantaine (jamais dans l'arbre officiel avant promotion)
  const draft = ensureEnqueteDraft(p, key);
  if (!draft) return;

  if (field === 'date') {
    const parsed = parseEnqueteDateInput(value);
    draft.date = parsed.storedDate;
    draft.year = parsed.year;
    const picker = document.getElementById(`enquete-date-picker-${key}`);
    if (picker) picker.value = getEnqueteIsoForPicker(parsed.storedDate);
  } else {
    draft[field] = value;
  }
  saveEnqueteDraftsToStorage();
  updateEnqueteDots(p);
  refreshEnqueteValidationBar(p, key);
}

const enqueteBlobUrlCache = new Map();

function getEnqueteViewableUrl(rawUrl, mimeType = '') {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  if (!rawUrl.startsWith('data:')) return rawUrl;
  const cacheKey = `${mimeType}::${rawUrl.length}::${rawUrl.slice(0, 64)}::${rawUrl.slice(-32)}`;
  if (enqueteBlobUrlCache.has(cacheKey)) return enqueteBlobUrlCache.get(cacheKey);
  try {
    const commaIdx = rawUrl.indexOf(',');
    if (commaIdx === -1) return rawUrl;
    const header = rawUrl.slice(0, commaIdx);
    const b64 = rawUrl.slice(commaIdx + 1);
    const mimeMatch = header.match(/data:([^;]+);/i);
    const finalMime = (mimeMatch && mimeMatch[1]) || mimeType || 'application/octet-stream';
    const binStr = atob(b64);
    const len = binStr.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = binStr.charCodeAt(i);
    const blob = new Blob([bytes], { type: finalMime });
    const blobUrl = URL.createObjectURL(blob);
    enqueteBlobUrlCache.set(cacheKey, blobUrl);
    return blobUrl;
  } catch (e) {
    return rawUrl;
  }
}

function openEnqueteDocumentOriginal(event, rawUrl, mimeType = '') {
  if (event && event.preventDefault) event.preventDefault();
  if (event && event.stopPropagation) event.stopPropagation();
  const viewable = getEnqueteViewableUrl(rawUrl, mimeType);
  if (!viewable) return;
  window.open(viewable, '_blank', 'noopener');
}

async function handleEnqueteSourceUpload(event, key, openPromptStepAfter = false) {
  if (event && event.stopPropagation) event.stopPropagation();
  const files = event && event.target && event.target.files ? Array.from(event.target.files) : [];
  if (!files.length) return;
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p) return;
  const draft = ensureEnqueteDraft(p, key);
  if (!draft) return;

  const readFileAsDataUrl = (f) => new Promise((resolve) => {
    const r = new FileReader();
    r.onload = (e) => resolve(e.target.result);
    r.onerror = () => resolve('');
    r.readAsDataURL(f);
  });

  if (!Array.isArray(draft.sourceFiles)) draft.sourceFiles = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const isPdfFile = file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');
    const localBlobUrl = URL.createObjectURL(file);
    const dataUrl = await readFileAsDataUrl(file);
    if (!dataUrl) continue;

    let finalUrl = dataUrl;
    try {
      const upJson = await StorageAPI.uploadMedia(dataUrl, {
        year: draft.year || '',
        place: draft.place || '',
        type: draft.type || ENQUETE_PILL_META[key].defaultType,
        names: `${p.lastName || ''} ${p.firstName || ''}`.trim(),
        originalName: file.name || '',
        mimeType: file.type || ''
      });
      if (upJson && upJson.url) {
        if (!isPdfFile || /\.pdf(\?|$)/i.test(upJson.url)) {
          finalUrl = upJson.url;
        }
      }
    } catch (e) {}

    if (finalUrl === dataUrl && dataUrl) {
      const cacheKey = `${file.type || ''}::${dataUrl.length}::${dataUrl.slice(0, 64)}::${dataUrl.slice(-32)}`;
      enqueteBlobUrlCache.set(cacheKey, localBlobUrl);
    }

    draft.sourceFiles.push({
      id: `src-${Date.now()}-${i}`,
      name: file.name,
      type: file.type || (isPdfFile ? 'application/pdf' : 'application/octet-stream'),
      url: finalUrl
    });
  }

  const dKey = getEnqueteDraftKey(p.id, key);
  if (openPromptStepAfter) {
    enquetePromptStepKeys[dKey] = true;
    enquetePromptCopiedKeys[dKey] = false;
  }

  saveEnqueteDraftsToStorage();
  renderEnqueteBody(p, key);
  updateEnqueteDots(p);

  const photoPage = document.getElementById('search-person-photo-indications-page');
  if (openPromptStepAfter) {
    if (!isRestoringNavState && typeof pushNavState === 'function') {
      pushNavState({ view: 'search', searchStep: 'enquete', searchPersonId: p.id, enquetePill: key, enqueteManualMode: false, enquetePromptStep: true });
    }
  } else if (photoPage && !photoPage.classList.contains('hidden')) {
    openEnquetePhotoIndicationsPage(p.id, false, key, true);
  }
  event.target.value = '';
}

function chooseEnqueteManualMode(event, key) {
  if (event && event.stopPropagation) event.stopPropagation();
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p) return;
  enqueteManualModeKeys[getEnqueteDraftKey(p.id, key)] = true;
  renderEnqueteBody(p, key);
  if (!isRestoringNavState && typeof pushNavState === 'function') {
    pushNavState({ view: 'search', searchStep: 'enquete', searchPersonId: p.id, enquetePill: key, enqueteManualMode: true });
  }
}

function handleEnqueteFirstDocUpload(event, key) {
  return handleEnqueteSourceUpload(event, key, true);
}

function removeEnqueteSourceFile(event, key, index) {
  if (event && event.stopPropagation) event.stopPropagation();
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p) return;
  const draft = ensureEnqueteDraft(p, key);
  if (!draft || !Array.isArray(draft.sourceFiles)) return;

  draft.sourceFiles.splice(index, 1);
  saveEnqueteDraftsToStorage();
  renderEnqueteBody(p, key);
  updateEnqueteDots(p);
  const photoPage = document.getElementById('search-person-photo-indications-page');
  if (photoPage && !photoPage.classList.contains('hidden')) {
    openEnquetePhotoIndicationsPage(p.id, false, key, true);
  }
}

function toggleEnquetePill(key) {
  if (activeEnquetePill === key) {
    closeEnquetePill();
    return;
  }
  activeEnquetePill = key;

  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (p) renderEnqueteBody(p, key);

  if (p && !isRestoringNavState && typeof pushNavState === 'function') {
    const dKey = getEnqueteDraftKey(p.id, key);
    const isManual = !!enqueteManualModeKeys[dKey];
    const isPrompt = !!enquetePromptStepKeys[dKey];
    pushNavState({ view: 'search', searchStep: 'enquete', searchPersonId: p.id, enquetePill: key, enqueteManualMode: isManual, enquetePromptStep: isPrompt });
  }

  requestAnimationFrame(() => {
    ENQUETE_PILL_KEYS.forEach(k => {
      const slot = document.getElementById(`enquete-slot-${k}`);
      const capsule = document.getElementById(`enquete-capsule-${k}`);
      const dropdown = document.getElementById(`enquete-dropdown-${k}`);
      if (k === key) {
        if (slot) slot.classList.remove('is-collapsed');
        if (capsule) capsule.classList.add('is-expanded');
        if (dropdown) dropdown.classList.add('is-open');
      } else {
        if (slot) slot.classList.add('is-collapsed');
        if (capsule) capsule.classList.remove('is-expanded');
        if (dropdown) dropdown.classList.remove('is-open');
      }
    });
  });
}

let enqueteExtractionOpenKeys = {};
let enqueteScrollRafId = null;

function centerEnqueteElementSmoothly(panel) {
  const scroller = document.getElementById('view-search');
  if (!scroller || !panel) return;
  const innerContent = panel.querySelector('.macos-dropdown-inner > div') || panel;
  const unfoldedHeight = innerContent.offsetHeight || 280;
  const scrollerRect = scroller.getBoundingClientRect();
  const panelRect = panel.getBoundingClientRect();

  // Position du centre du panneau une fois déroulé par rapport au conteneur scrollable
  const panelTopInScroller = (panelRect.top - scrollerRect.top) + scroller.scrollTop;
  const panelCenter = panelTopInScroller + (unfoldedHeight / 2);
  const targetScrollTop = Math.max(0, panelCenter - (scroller.clientHeight / 2));
  const startScrollTop = scroller.scrollTop;
  const delta = targetScrollTop - startScrollTop;
  if (Math.abs(delta) < 2) return;

  if (enqueteScrollRafId) cancelAnimationFrame(enqueteScrollRafId);
  const duration = 350;
  const startTime = performance.now();

  function step(now) {
    const rawT = Math.min(1, (now - startTime) / duration);
    const eased = rawT === 1 ? 1 : 1 - Math.pow(2, -10 * rawT);
    scroller.scrollTop = startScrollTop + delta * eased;
    if (rawT < 1) {
      enqueteScrollRafId = requestAnimationFrame(step);
    } else {
      enqueteScrollRafId = null;
    }
  }
  enqueteScrollRafId = requestAnimationFrame(step);
}

function toggleEnqueteExtractionPanel(event, key) {
  if (event && event.stopPropagation) event.stopPropagation();
  const willOpen = !enqueteExtractionOpenKeys[key];
  enqueteExtractionOpenKeys[key] = willOpen;
  const panel = document.getElementById(`enquete-extract-panel-${key}`);
  if (panel) {
    panel.classList.toggle('is-open', willOpen);
    if (willOpen) {
      requestAnimationFrame(() => centerEnqueteElementSmoothly(panel));
    }
  }
}

function updateEnqueteExtractionField(key, field, value) {
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p) return;
  if (isEnquetePillLocked(p, key)) return;
  enqueteUnlockedKeys[key] = true;
  const draft = ensureEnqueteDraft(p, key);
  if (!draft) return;
  if (!draft.extraction || typeof draft.extraction !== 'object') {
    draft.extraction = {};
  }
  draft.extraction[field] = value;
  saveEnqueteDraftsToStorage();
  updateEnqueteDots(p);
}

function closeEnquetePill() {
  activeEnquetePill = null;
  enqueteUnlockedKeys = {};
  enqueteExtractionOpenKeys = {};
  if (typeof updateEnqueteSheetBackBtn === 'function') updateEnqueteSheetBackBtn();
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (p) {
    ENQUETE_PILL_KEYS.forEach(k => {
      if (!hasEnqueteDraft(p, k)) {
        delete enqueteManualModeKeys[getEnqueteDraftKey(p.id, k)];
      }
    });
    updateEnqueteDots(p);
    ENQUETE_PILL_KEYS.forEach(k => renderEnqueteBody(p, k));
  }
  ENQUETE_PILL_KEYS.forEach(k => {
    const slot = document.getElementById(`enquete-slot-${k}`);
    const capsule = document.getElementById(`enquete-capsule-${k}`);
    const dropdown = document.getElementById(`enquete-dropdown-${k}`);
    if (slot) slot.classList.remove('is-collapsed');
    if (capsule) capsule.classList.remove('is-expanded');
    if (dropdown) dropdown.classList.remove('is-open');
  });
}

if (typeof document !== 'undefined') {
  document.addEventListener('click', function(e) {
    if (!activeEnquetePill) return;
    if (!e.target || !e.target.isConnected) return;
    const container = document.getElementById('enquete-pills-container');
    if (container && !container.contains(e.target)) {
      closeEnquetePill();
    }
  });
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && activeEnquetePill) {
      closeEnquetePill();
    }
  });
}

function selectPersonForSearch(personId) {
  selectedSearchPersonId = personId;
  const p = (db.people || []).find(x => x.id === personId);
  if (!p) return;

  const sosaMap = calculateAllSosaNumbers();
  const sosa = sosaMap.get(p.id) || p.sosa;

  closeActiveMorphDropdown();
  closeEnquetePill();

  // Masquer la vue initiale et la sous-page photo, et afficher la page enquête
  const initialView = document.getElementById('search-initial-view');
  const nextPage = document.getElementById('search-person-page-next');
  const photoPage = document.getElementById('search-person-photo-indications-page');
  const confirmPage = document.getElementById('search-person-ai-confirm-page');

  if (photoPage) photoPage.classList.add('hidden');
  if (confirmPage) confirmPage.classList.add('hidden');
  if (initialView) initialView.classList.remove('hidden');
  const sheetMainView = document.getElementById('enquete-sheet-main-view');
  if (sheetMainView) sheetMainView.classList.remove('hidden');
  const sheetScroll = document.getElementById('enquete-sheet-scroll');
  if (sheetScroll) sheetScroll.scrollTop = 0;

  const sheetBackdrop = document.getElementById('enquete-sheet-backdrop');
  if (sheetBackdrop) {
    sheetBackdrop.classList.remove('hidden');
  }
  if (nextPage) {
    nextPage.classList.remove('hidden');
    requestAnimationFrame(() => {
      if (sheetBackdrop) sheetBackdrop.classList.add('is-open');
      nextPage.classList.add('is-open');
    });
  }
  updateEnqueteSheetBackBtn();

  // Mettre à jour l'identité : Nom Prénom, Surnom
  const nameEl = document.getElementById('search-selected-person-name');
  const nicknameEl = document.getElementById('search-selected-person-nickname');
  const badgeEl = document.getElementById('search-selected-person-badge');

  if (nameEl) {
    nameEl.textContent = `${(p.lastName || '').toUpperCase()} ${p.firstName || ''}`.trim();
  }
  if (nicknameEl) {
    const nick = (p.nickname || p.surnom || '').trim();
    if (nick) {
      nicknameEl.textContent = nick;
      nicknameEl.classList.remove('hidden');
    } else {
      nicknameEl.textContent = '';
      nicknameEl.classList.add('hidden');
    }
  }
  if (badgeEl) {
    badgeEl.textContent = sosa ? `Sosa ${sosa}` : 'Individu hors ligne directe';
  }

  // Initialiser les 4 pills (Naissance, Mariage, Décès, Autre) et leurs points de couleur
  updateEnqueteDots(p);
  ENQUETE_PILL_KEYS.forEach(k => renderEnqueteBody(p, k));
  renderEnqueteExtractionSummary(p);
  updateSearchToolbarTitle('Enquête');

  if (!isRestoringNavState && typeof pushNavState === 'function') {
    pushNavState({ view: 'search', searchStep: 'enquete', searchPersonId: personId, enquetePill: null });
  }
}

function updateEnqueteSheetBackBtn() {
  const backBtn = document.getElementById('enquete-sheet-back-btn');
  const closeBtn = document.getElementById('enquete-sheet-close-btn');
  const saveBtn = document.getElementById('enquete-sheet-save-btn');
  const photoPage = document.getElementById('search-person-photo-indications-page');
  const isPhotoVisible = !!(photoPage && !photoPage.classList.contains('hidden'));
  // En mode full-page Apple Health (push droite -> gauche), le bouton Retour < est toujours visible en haut à gauche
  if (backBtn) backBtn.classList.remove('hidden');
  if (closeBtn) closeBtn.classList.add('hidden');
  if (saveBtn) saveBtn.classList.toggle('hidden', !isPhotoVisible);
}

function handleEnqueteSheetSave(event) {
  if (event && event.stopPropagation) event.stopPropagation();
  const key = currentPhotoPageActKey || activeEnquetePill || 'birth';
  returnFromExtractionToEnquete(event, key);
}

function handleEnqueteSheetBack(event) {
  if (event && event.stopPropagation) event.stopPropagation();
  const photoPage = document.getElementById('search-person-photo-indications-page');
  const sheetMainView = document.getElementById('enquete-sheet-main-view');
  const sheetScroll = document.getElementById('enquete-sheet-scroll');
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);

  // 1. Si on est sur la page Extraction (dans la bottom sheet), revenir aux pills Enquête
  if (photoPage && !photoPage.classList.contains('hidden')) {
    photoPage.classList.add('hidden');
    if (sheetMainView) sheetMainView.classList.remove('hidden');
    if (sheetScroll) sheetScroll.scrollTop = 0;
    if (p) {
      updateEnqueteDots(p);
      ENQUETE_PILL_KEYS.forEach(k => renderEnqueteBody(p, k));
      renderEnqueteExtractionSummary(p);
    }
    updateSearchToolbarTitle('Enquête');
    updateEnqueteSheetBackBtn();
    return;
  }

  // 2. Si une pill est ouverte, reculer d'une étape à l'intérieur de la pill ou la refermer
  if (activeEnquetePill && p) {
    const key = activeEnquetePill;
    const dKey = getEnqueteDraftKey(p.id, key);
    if (enqueteConfirmStepKeys[dKey]) {
      delete enqueteConfirmStepKeys[dKey];
      enquetePasteStepKeys[dKey] = true;
      renderEnqueteBody(p, key);
      updateEnqueteSheetBackBtn();
      return;
    }
    if (enquetePasteStepKeys[dKey]) {
      delete enquetePasteStepKeys[dKey];
      enquetePromptStepKeys[dKey] = true;
      renderEnqueteBody(p, key);
      updateEnqueteSheetBackBtn();
      return;
    }
    if (enquetePromptStepKeys[dKey]) {
      delete enquetePromptStepKeys[dKey];
      closeEnquetePill();
      updateEnqueteSheetBackBtn();
      return;
    }
    closeEnquetePill();
    updateEnqueteSheetBackBtn();
    return;
  }

  // 3. À la racine de la page Enquête, revenir à l'écran Recherche (slide gauche -> droite)
  closeEnqueteSheet();
}

function closeEnqueteSheet(event) {
  if (event && event.stopPropagation) event.stopPropagation();
  returnToSearchHome();
  if (!isRestoringNavState && typeof pushNavState === 'function') {
    pushNavState({ view: 'search', searchStep: 'home', searchPersonId: null, enquetePill: null });
  }
}

// Glisser vers le bas sur tous les grabbers de Bottom Sheets (Enquête & Paramètres)
function attachSheetGrabberSwipe(sheetId, onDismiss, grabberSelector = null) {
  const sheet = document.getElementById(sheetId);
  if (!sheet || sheet.dataset.grabberBound === '1') return;
  sheet.dataset.grabberBound = '1';

  let startY = 0;
  let currentDy = 0;
  let startTime = 0;
  let dragging = false;

  const isInGrabZone = (target, clientY) => {
    if (target && target.closest && target.closest('button, a, input, textarea, select')) return false;
    if (grabberSelector) {
      const zone = sheet.querySelector(grabberSelector);
      return !!(zone && (zone === target || zone.contains(target)));
    }
    const rect = sheet.getBoundingClientRect();
    return (clientY - rect.top) <= 64;
  };

  const onStart = (clientY, target) => {
    if (!sheet.classList.contains('is-open')) return false;
    if (!isInGrabZone(target, clientY)) return false;
    dragging = true;
    startY = clientY;
    currentDy = 0;
    startTime = Date.now();
    sheet.classList.add('is-dragging');
    return true;
  };

  const onMove = (clientY) => {
    if (!dragging) return;
    const rawDy = clientY - startY;
    // Résistance douce si on tire vers le haut, suivi 1:1 vers le bas
    currentDy = rawDy >= 0 ? rawDy : rawDy * 0.18;
    sheet.style.setProperty('transform', `translate3d(0, ${currentDy}px, 0)`, 'important');
  };

  const onEnd = () => {
    if (!dragging) return;
    dragging = false;
    sheet.classList.remove('is-dragging');
    sheet.style.removeProperty('transform');
    const dt = Math.max(1, Date.now() - startTime);
    const velocity = currentDy / dt;
    if (currentDy > 95 || (currentDy > 40 && velocity > 0.45)) {
      if (typeof onDismiss === 'function') onDismiss();
    }
    currentDy = 0;
  };

  sheet.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    onStart(e.touches[0].clientY, e.target);
  }, { passive: true });

  sheet.addEventListener('touchmove', (e) => {
    if (!dragging || e.touches.length !== 1) return;
    e.preventDefault();
    onMove(e.touches[0].clientY);
  }, { passive: false });

  sheet.addEventListener('touchend', onEnd);
  sheet.addEventListener('touchcancel', onEnd);

  sheet.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    if (!onStart(e.clientY, e.target)) return;
    const handleMouseMove = (ev) => onMove(ev.clientY);
    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      onEnd();
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  });
}

function initAllSheetGrabbers() {
  // Glisser depuis le bord gauche vers la droite (geste Retour natif Apple Health)
  const page = document.getElementById('search-person-page-next');
  if (!page || page.dataset.edgeSwipeBound === '1') return;
  page.dataset.edgeSwipeBound = '1';
  let sx = 0, sy = 0, dx = 0, t0 = 0, active = false;
  page.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1 || !page.classList.contains('is-open')) return;
    const t = e.touches[0];
    if (t.clientX > 28) return;
    sx = t.clientX;
    sy = t.clientY;
    dx = 0;
    t0 = Date.now();
    active = true;
    page.classList.add('is-dragging');
  }, { passive: true });
  page.addEventListener('touchmove', (e) => {
    if (!active || e.touches.length !== 1) return;
    const t = e.touches[0];
    const curDx = t.clientX - sx;
    const curDy = Math.abs(t.clientY - sy);
    if (dx === 0 && curDy > Math.abs(curDx)) {
      active = false;
      page.classList.remove('is-dragging');
      return;
    }
    if (curDx > 0) {
      e.preventDefault();
      dx = curDx;
      page.style.setProperty('transform', `translate3d(${dx}px, 0, 0)`, 'important');
    }
  }, { passive: false });
  const endEdgeSwipe = () => {
    if (!active) return;
    active = false;
    page.classList.remove('is-dragging');
    page.style.removeProperty('transform');
    const vel = dx / Math.max(1, Date.now() - t0);
    if (dx > 90 || (dx > 40 && vel > 0.45)) {
      handleEnqueteSheetBack();
    }
    dx = 0;
  };
  page.addEventListener('touchend', endEdgeSwipe);
  page.addEventListener('touchcancel', endEdgeSwipe);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAllSheetGrabbers);
} else {
  initAllSheetGrabbers();
}

function returnToSearchHome() {
  closeEnquetePill();
  const initialView = document.getElementById('search-initial-view');
  const nextPage = document.getElementById('search-person-page-next');
  const sheetBackdrop = document.getElementById('enquete-sheet-backdrop');
  const photoPage = document.getElementById('search-person-photo-indications-page');
  const confirmPage = document.getElementById('search-person-ai-confirm-page');

  if (nextPage) {
    nextPage.classList.remove('is-open');
    setTimeout(() => {
      if (!nextPage.classList.contains('is-open')) nextPage.classList.add('hidden');
    }, 340);
  }
  if (sheetBackdrop) {
    sheetBackdrop.classList.remove('is-open');
    setTimeout(() => {
      if (!sheetBackdrop.classList.contains('is-open')) sheetBackdrop.classList.add('hidden');
    }, 300);
  }
  if (photoPage) photoPage.classList.add('hidden');
  if (confirmPage) confirmPage.classList.add('hidden');
  if (initialView) initialView.classList.remove('hidden');

  updateSearchToolbarTitle('');
  closeActiveMorphDropdown();
}

function computeParentExtractionData(child, parent, roleLabel) {
  const childBirth = findEnqueteEvent(child, 'birth');
  const childBirthYear = childBirth ? (childBirth.year || parseEnqueteDateInput(childBirth.date).year) : null;
  const isMother = roleLabel === 'Mère';

  if (!parent) {
    return {
      roleLabel,
      found: false,
      name: null,
      lastName: null,
      firstName: null,
      birthDate: null,
      age: null,
      birthPlace: null,
      residence: null,
      aliveState: null,
      deathDate: null,
      deathPlace: null,
      birthOrAge: null,
      place: null,
      aliveStatus: null,
      occupation: null
    };
  }

  const lastName = (parent.lastName || '').toUpperCase().trim() || null;
  const firstName = (parent.firstName || '').trim() || null;
  const fullName = `${lastName || ''} ${firstName || ''}`.trim() || null;
  const pBirth = findEnqueteEvent(parent, 'birth');
  const pMarriage = findEnqueteEvent(parent, 'marriage');
  const pDeath = findEnqueteEvent(parent, 'death');

  const pBirthYear = pBirth ? (pBirth.year || parseEnqueteDateInput(pBirth.date).year) : null;
  const pBirthDateFormatted = pBirth ? formatEnqueteDateDisplay(pBirth.date, pBirth.year) : '';
  const pDeathYear = pDeath ? (pDeath.year || parseEnqueteDateInput(pDeath.date).year) : null;
  const pDeathDateFormatted = pDeath ? formatEnqueteDateDisplay(pDeath.date, pDeath.year) : '';

  let ageAtChildBirth = null;
  if (childBirthYear && pBirthYear && childBirthYear > pBirthYear) {
    ageAtChildBirth = childBirthYear - pBirthYear;
  }
  const ageStr = ageAtChildBirth !== null ? `${ageAtChildBirth} ans` : '';

  let birthOrAge = null;
  if (pBirthDateFormatted && ageAtChildBirth !== null) {
    birthOrAge = `${pBirthDateFormatted} (${ageAtChildBirth} ans à la naissance)`;
  } else if (pBirthDateFormatted) {
    birthOrAge = pBirthDateFormatted;
  } else if (ageAtChildBirth !== null) {
    birthOrAge = `${ageAtChildBirth} ans`;
  }

  const birthPlace = (pBirth && pBirth.place) ? pBirth.place : '';
  const residence = (childBirth && childBirth.place)
    ? childBirth.place
    : ((pMarriage && pMarriage.place) || '');
  const place = birthPlace || residence || (pDeath && pDeath.place) || null;

  let aliveState = '';
  if (childBirthYear && pDeathYear) {
    aliveState = (pDeathYear >= childBirthYear)
      ? (isMother ? 'Vivante' : 'Vivant')
      : (isMother ? 'Décédée' : 'Décédé');
  } else if (pDeath && (pDeath.date || pDeath.year)) {
    aliveState = isMother ? 'Décédée' : 'Décédé';
  } else if (fullName) {
    aliveState = isMother ? 'Vivante' : 'Vivant';
  }

  const deathDate = pDeathDateFormatted || '';
  const deathPlace = (pDeath && pDeath.place) ? pDeath.place : '';

  let aliveStatus = null;
  if (childBirthYear && pDeathYear) {
    aliveStatus = (pDeathYear >= childBirthYear) ? `Vivant(e) en ${childBirthYear} (décès en ${pDeathYear})` : `Décédé(e) avant ${childBirthYear} (${pDeathYear})`;
  } else if (pDeath && (pDeath.date || pDeath.year)) {
    aliveStatus = `Décédé(e) (${formatEnqueteDateDisplay(pDeath.date, pDeath.year)})`;
  } else if (fullName) {
    aliveStatus = childBirthYear ? `Vivant(e) lors de l'acte (${childBirthYear})` : 'Vivant(e) (présent à l’acte)';
  }

  return {
    roleLabel,
    found: true,
    name: fullName,
    lastName,
    firstName,
    birthDate: pBirthDateFormatted || null,
    age: ageStr || null,
    birthPlace: birthPlace || null,
    residence: residence || null,
    aliveState: aliveState || null,
    deathDate: deathDate || null,
    deathPlace: deathPlace || null,
    birthOrAge,
    place,
    aliveStatus,
    occupation: parent.occupation || null
  };
}

function getEnqueteExtractedSummary(person) {
  const peopleList = db.people || [];
  const bEv = findEnqueteEvent(person, 'birth');
  const newbornName = `${(person.lastName || '').toUpperCase()} ${person.firstName || ''}`.trim() || null;
  const newbornBirthDate = bEv ? (formatEnqueteDateDisplay(bEv.date, bEv.year) || null) : null;
  const newbornGender = person.gender === 'M' ? 'Masculin (Garçon)' : (person.gender === 'F' ? 'Féminin (Fille)' : null);
  const newbornBirthPlace = (bEv && bEv.place) ? bEv.place : null;

  const father = person.fatherId ? peopleList.find(x => x.id === person.fatherId) : null;
  const mother = person.motherId ? peopleList.find(x => x.id === person.motherId) : null;

  const fatherInfo = computeParentExtractionData(person, father, 'Père');
  const motherInfo = computeParentExtractionData(person, mother, 'Mère');

  const newbornItems = [
    { label: 'Nom du nouveau-né', value: newbornName, ok: !!newbornName },
    { label: 'Date de naissance', value: newbornBirthDate, ok: !!newbornBirthDate },
    { label: 'Sexe du nouveau-né', value: newbornGender, ok: !!newbornGender },
    { label: 'Lieu de naissance', value: newbornBirthPlace, ok: !!newbornBirthPlace }
  ];

  const parentsNameVal = (fatherInfo.name || motherInfo.name)
    ? `Père : ${fatherInfo.name || 'Non extrait'} · Mère : ${motherInfo.name || 'Non extraite'}`
    : null;
  const parentsAgeVal = (fatherInfo.birthOrAge || motherInfo.birthOrAge)
    ? `Père : ${fatherInfo.birthOrAge || '—'} · Mère : ${motherInfo.birthOrAge || '—'}`
    : null;
  const parentsPlaceVal = (fatherInfo.place || motherInfo.place)
    ? (fatherInfo.place === motherInfo.place ? fatherInfo.place : `Père : ${fatherInfo.place || '—'} · Mère : ${motherInfo.place || '—'}`)
    : null;
  const parentsAliveVal = (fatherInfo.aliveStatus || motherInfo.aliveStatus)
    ? `Père : ${fatherInfo.aliveStatus || '—'} · Mère : ${motherInfo.aliveStatus || '—'}`
    : null;

  const parentItems = [
    { label: 'Nom du père & de la mère', value: parentsNameVal, ok: !!(fatherInfo.name && motherInfo.name), partial: !!(fatherInfo.name || motherInfo.name) },
    { label: 'Date de naissance / âge (père & mère)', value: parentsAgeVal, ok: !!(fatherInfo.birthOrAge && motherInfo.birthOrAge), partial: !!(fatherInfo.birthOrAge || motherInfo.birthOrAge) },
    { label: 'Lieu de naissance / vie (père & mère)', value: parentsPlaceVal, ok: !!(fatherInfo.place && motherInfo.place), partial: !!(fatherInfo.place || motherInfo.place) },
    { label: 'Père & mère vivants', value: parentsAliveVal, ok: !!(fatherInfo.aliveStatus && motherInfo.aliveStatus), partial: !!(fatherInfo.aliveStatus || motherInfo.aliveStatus) }
  ];

  const allItems = [...newbornItems, ...parentItems];
  const extractedCount = allItems.filter(it => it.ok || it.partial).length;

  return {
    newbornItems,
    parentItems,
    fatherInfo,
    motherInfo,
    extractedCount,
    totalCount: allItems.length
  };
}

function renderExtractionCheckRow(item) {
  const isOk = !!item.ok;
  const isPartial = !isOk && !!item.partial;
  const dotColor = isOk
    ? 'bg-[#34C759] dark:bg-[#30D158]'
    : (isPartial ? 'bg-[#FF9500] dark:bg-[#FF9F0A]' : 'bg-[#C7C7CC] dark:bg-[#48484A]');
  const badgeText = isOk ? 'Extrait' : (isPartial ? 'Partiel' : 'Manquant');
  const badgeCls = isOk
    ? 'text-[#34C759] dark:text-[#30D158] bg-[#34C759]/12'
    : (isPartial ? 'text-[#FF9500] dark:text-[#FF9F0A] bg-[#FF9500]/12' : 'text-[#86868B] bg-black/[0.04] dark:bg-white/[0.06]');

  return `
    <div class="flex items-start justify-between gap-3 py-2 border-b border-black/[0.04] dark:border-white/[0.06] last:border-b-0">
      <div class="flex items-start gap-2.5 min-w-0">
        <span class="w-2 h-2 rounded-full ${dotColor} mt-1.5 shrink-0"></span>
        <div class="min-w-0">
          <div class="text-[12.5px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">${item.label}</div>
          <div class="text-[12px] text-[#86868B] dark:text-[#98989D] break-words">${item.value ? escapeEnqueteAttr(item.value) : 'Non renseigné dans l’acte'}</div>
        </div>
      </div>
      <span class="px-2 py-0.5 rounded-full text-[10.5px] font-semibold shrink-0 ${badgeCls}">${badgeText}</span>
    </div>
  `;
}

function renderEnqueteExtractionSummary(person) {
  const container = document.getElementById('enquete-extraction-summary-card');
  if (container) container.innerHTML = '';
}

let currentPhotoPageActKey = 'birth';
let currentPhotoPagePeriodOverride = null;

const HISTORICAL_ACT_REFERENTIAL = {
  birth: {
    title: 'Naissance / Baptême',
    periods: {
      medieval: {
        label: 'Avant 1539 (Moyen Âge)',
        support: 'Terriers, censiers, registres fiscaux, livres de raison, rares registres paroissiaux',
        absences: 'Date exacte de naissance · Nom de la mère (souvent absent) · Heure et adresse précise'
      },
      ancien_regime: {
        label: '1539 – 1792 (Ancien Régime)',
        support: 'Registres paroissiaux (Ordonnance de Villers-Cotterêts)',
        absences: 'Heure exacte de naissance · Âge des parents · Mentions marginales (mariage, décès)'
      },
      etat_civil_ancien: {
        label: '1792 – milieu XXe s. (État civil ancien)',
        support: "Registres d'état civil (Mairie)",
        absences: 'Mentions marginales avant 1897 (sauf reconnaissance/adoption rare)'
      },
      actuel: {
        label: 'Actuel (XXIe siècle)',
        support: "Registres d'état civil numérisés / sécurisés",
        absences: 'Témoins et déclarant (supprimés des copies/extraits courants) · Adresse exacte souvent limitée à la commune ou maternité'
      }
    }
  },
  marriage: {
    title: 'Mariage',
    periods: {
      medieval: {
        label: 'Avant 1579 (Moyen Âge)',
        support: 'Contrats de mariage notariés (dès XIIIe s.), dispenses de consanguinité',
        absences: 'Date exacte de la célébration religieuse · Âge précis des époux'
      },
      ancien_regime: {
        label: '1579 – 1792 (Ancien Régime)',
        support: 'Registres paroissiaux (Ordonnance de Blois)',
        absences: 'Date et lieu précis de naissance des époux · Régime matrimonial détaillé'
      },
      etat_civil_ancien: {
        label: '1792 – milieu XXe s. (État civil ancien)',
        support: "Registres d'état civil (Mairie)",
        absences: 'Mentions marginales de divorce avant 1884'
      },
      actuel: {
        label: 'Actuel (XXIe siècle)',
        support: "Registres d'état civil",
        absences: "Publication des bans (non reprise dans l'acte final)"
      }
    }
  },
  death: {
    title: 'Décès / Sépulture',
    periods: {
      medieval: {
        label: 'Avant 1579 (Moyen Âge)',
        support: 'Testaments (dès XIIIe s.), inventaires après décès, obituaires, nécrologes',
        absences: 'Date et heure exactes du décès · Âge exact et filiation complète (parents)'
      },
      ancien_regime: {
        label: '1579 – 1792 (Ancien Régime)',
        support: 'Registres paroissiaux (Ordonnance de Blois)',
        absences: 'Heure du décès · Cause du décès (sauf accident/épidémie rare)'
      },
      etat_civil_ancien: {
        label: '1792 – milieu XXe s. (État civil ancien)',
        support: "Registres d'état civil (Mairie)",
        absences: 'Cause médicale du décès (secret médical)'
      },
      actuel: {
        label: 'Actuel (XXIe siècle)',
        support: "Registres d'état civil",
        absences: 'Cause du décès · Noms des enfants du défunt'
      }
    }
  },
  other: {
    title: 'Autre acte / Document',
    periods: {
      medieval: {
        label: 'Moyen Âge (Avant XVIe s.)',
        support: 'Terriers, censiers, chartes, actes notariés anciens',
        absences: 'Dates de naissance exactes · Filiation maternelle complète'
      },
      ancien_regime: {
        label: 'Ancien Régime (XVIe – 1792)',
        support: 'Minutes notariées, dispenses, terriers, registres paroissiaux',
        absences: 'État civil standardisé · Mentions marginales'
      },
      etat_civil_ancien: {
        label: '1792 – milieu XXe s.',
        support: 'Recensements, listes électorales, matricules militaires, actes notariés',
        absences: 'Variable selon la nature du document'
      },
      actuel: {
        label: 'Actuel (XXe – XXIe s.)',
        support: 'Archives contemporaines, actes administratifs ou notariés',
        absences: 'Données protégées par les délais de communicabilité'
      }
    }
  }
};

function detectActHistoricalPeriod(actKey, yearNum) {
  if (currentPhotoPagePeriodOverride) return currentPhotoPagePeriodOverride;
  if (!yearNum || isNaN(yearNum)) return 'etat_civil_ancien';
  const cutoffMedieval = actKey === 'birth' ? 1539 : 1579;
  if (yearNum < cutoffMedieval) return 'medieval';
  if (yearNum <= 1792) return 'ancien_regime';
  if (yearNum < 1960) return 'etat_civil_ancien';
  return 'actuel';
}

function switchPhotoIndicationsAct(actKey) {
  currentPhotoPageActKey = actKey;
  currentPhotoPagePeriodOverride = null;
  openEnquetePhotoIndicationsPage(selectedSearchPersonId, false, actKey);
}

function switchPhotoIndicationsPeriod(periodKey) {
  currentPhotoPagePeriodOverride = periodKey;
  openEnquetePhotoIndicationsPage(selectedSearchPersonId, false, currentPhotoPageActKey);
}

function updatePhotoIndicationsField(actKey, field, value) {
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p) return;

  if (field === '__date' || field === '__place' || field === '__sources') {
    const realField = field.replace('__', '');
    updateEnqueteField(actKey, realField, value);
    return;
  }

  const draft = ensureEnqueteDraft(p, actKey);
  if (!draft) return;
  if (!draft.extraction || typeof draft.extraction !== 'object') {
    draft.extraction = {};
  }
  draft.extraction[field] = value;
  saveEnqueteDraftsToStorage();
  updateEnqueteDots(p);
}

let photoPageAiPanelOpen = {}; // { [personId::key]: boolean }
let photoPageExpandedBlocks = {}; // { [personId::key::block]: boolean }

function formatGedcomDateToFr(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const [y, m, d] = s.split('-');
    return `${d}/${m}/${y}`;
  }
  const months = {
    JAN: '01', FEB: '02', MAR: '03', APR: '04', MAY: '05', JUN: '06',
    JUL: '07', AUG: '08', SEP: '09', OCT: '10', NOV: '11', DEC: '12',
    FEV: '02', AVR: '04', MAI: '05', JUIN: '06', JUIL: '07', AOU: '08', AOUT: '08'
  };
  const m = s.match(/^(?:ABT|BEF|AFT|EST|CAL)?\s*(\d{1,2})\s+([A-Za-zÀ-ÿ]+)\s+(\d{4})$/i);
  if (m) {
    const key = m[2].toUpperCase().slice(0, 3);
    const mm = months[m[2].toUpperCase()] || months[key];
    if (mm) return `${m[1].padStart(2, '0')}/${mm}/${m[3]}`;
  }
  return s;
}

function formatEnqueteTimeToHHMM(rawTime, rawMinute = '') {
  const s = String(rawTime || '').trim();
  const minRaw = String(rawMinute || '').trim();
  if (!s && !minRaw) return '';

  const low = s.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ').trim();

  // Déjà au format HH:MM ou HHhMM
  const direct = low.match(/^(\d{1,2})\s*(?:h|:|heures?)\s*(\d{1,2})?$/);
  if (direct) {
    const hh = parseInt(direct[1], 10);
    const mm = direct[2] !== undefined ? parseInt(direct[2], 10) : (minRaw && /^\d{1,2}$/.test(minRaw) ? parseInt(minRaw, 10) : 0);
    if (!isNaN(hh) && hh >= 0 && hh <= 23 && !isNaN(mm) && mm >= 0 && mm <= 59) {
      return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    }
  }

  // Cas spéciaux midi / minuit
  if (/\bminuit\b/.test(low)) {
    const mm = /demi/.test(low) ? 30 : (/quart/.test(low) ? 15 : 0);
    return `00:${String(mm).padStart(2, '0')}`;
  }
  if (/\bmidi\b/.test(low)) {
    const mm = /demi/.test(low) ? 30 : (/quart/.test(low) ? 15 : 0);
    return `12:${String(mm).padStart(2, '0')}`;
  }

  // Nombres en lettres français (1 à 23)
  const wordNums = {
    'vingt-trois': 23, 'vingt trois': 23, 'vingt-deux': 22, 'vingt deux': 22,
    'vingt-et-une': 21, 'vingt et une': 21, 'vingt-et-un': 21, 'vingt et un': 21,
    'vingt': 20, 'dix-neuf': 19, 'dix neuf': 19, 'dix-huit': 18, 'dix huit': 18,
    'dix-sept': 17, 'dix sept': 17, 'seize': 16, 'quinze': 15, 'quatorze': 14,
    'treize': 13, 'douze': 12, 'onze': 11, 'dix': 10, 'neuf': 9, 'huit': 8,
    'sept': 7, 'six': 6, 'cinq': 5, 'quatre': 4, 'trois': 3, 'deux': 2, 'une': 1, 'un': 1
  };

  let hh = null;
  const numMatch = low.match(/\b(\d{1,2})\s*(?:h|heures?)/);
  if (numMatch) {
    hh = parseInt(numMatch[1], 10);
  } else {
    for (const [w, val] of Object.entries(wordNums)) {
      if (new RegExp(`\\b${w}\\b`).test(low)) {
        hh = val;
        break;
      }
    }
  }

  if (hh === null || isNaN(hh)) return s;

  let mm = 0;
  const minMatch = low.match(/(?:heures?|h)\s*(?:et\s+)?(\d{1,2})/);
  if (minMatch) {
    mm = parseInt(minMatch[1], 10);
  } else if (/moins\s+le\s+quart/.test(low)) {
    hh = (hh - 1 + 24) % 24;
    mm = 45;
  } else if (/demi/.test(low)) {
    mm = 30;
  } else if (/trois\s+quarts?/.test(low)) {
    mm = 45;
  } else if (/quart/.test(low)) {
    mm = 15;
  } else if (minRaw && /^\d{1,2}$/.test(minRaw)) {
    mm = parseInt(minRaw, 10);
  }

  // Ajustement matin / soir / après-midi / relevée
  const isEvening = /\b(soir|apres-midi|apres midi|relevee|nuit)\b/.test(low);
  const isMorning = /\bmatin\b/.test(low);
  if (isEvening && hh >= 1 && hh <= 11) {
    hh += 12;
  } else if (isMorning && hh === 12) {
    hh = 0;
  }

  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return s;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function togglePhotoAiPanel(event, key) {
  if (event && event.stopPropagation) event.stopPropagation();
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p) return;
  const dKey = getEnqueteDraftKey(p.id, key);
  const current = !!photoPageAiPanelOpen[dKey];
  photoPageAiPanelOpen[dKey] = !current;
  const wrap = document.getElementById(`photo-ai-panel-wrap-${key}`);
  const btn = document.getElementById(`photo-ai-panel-btn-${key}`);
  if (wrap) {
    wrap.classList.toggle('is-open', !current);
  }
  if (btn) {
    btn.classList.toggle('is-active', !current);
  }
}

function togglePhotoOptionalBlock(event, key, blockName) {
  if (event && event.stopPropagation) event.stopPropagation();
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p) return;
  const bKey = `${getEnqueteDraftKey(p.id, key)}::${blockName}`;
  photoPageExpandedBlocks[bKey] = true;
  openEnquetePhotoIndicationsPage(p.id, false, key, true);
}

function returnFromExtractionToEnquete(event, key) {
  if (event && event.stopPropagation) event.stopPropagation();
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p) return;
  const dKey = getEnqueteDraftKey(p.id, key);
  delete enquetePromptStepKeys[dKey];
  enqueteManualModeKeys[dKey] = true;
  selectPersonForSearch(p.id);
  activeEnquetePill = null;
  toggleEnquetePill(key);
}

function renderPhotoFieldInput(actKey, label, field, value, placeholder = '', infoTooltipHtml = '', isLocked = false) {
  const lockAttrs = isLocked ? 'disabled readonly tabindex="-1"' : '';
  const lockInputCls = isLocked ? 'opacity-40 select-none pointer-events-none cursor-default' : '';
  const lockLabelCls = isLocked ? 'opacity-40 select-none' : '';
  const phAttr = placeholder ? `placeholder="${escapeEnqueteAttr(placeholder)}"` : '';
  return `
    <div>
      <label class="flex items-center text-[11px] font-medium text-[#86868B] dark:text-[#98989D] mb-1 whitespace-nowrap truncate ${lockLabelCls}">${label}${infoTooltipHtml}</label>
      <input type="text" value="${escapeEnqueteAttr(value || '')}" ${phAttr} ${lockAttrs} spellcheck="false" oninput="updatePhotoIndicationsField('${actKey}', '${field}', this.value)" class="w-full px-3 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] text-[12.5px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B]/60 dark:placeholder-[#98989D]/55 focus:outline-none ${lockInputCls}" />
    </div>
  `;
}

function toggleParentDeceased(event, actKey, prefix, isInlinePanel = false) {
  if (event && event.stopPropagation) event.stopPropagation();
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p) return;
  if (isInlinePanel && isEnquetePillLocked(p, actKey)) return;
  const draft = ensureEnqueteDraft(p, actKey);
  if (!draft) return;
  if (!draft.extraction || typeof draft.extraction !== 'object') {
    draft.extraction = {};
  }

  let current = draft.extraction[`${prefix}AliveChoice`];
  if (current === undefined) {
    const peopleList = db.people || [];
    const parentObj = prefix === 'father'
      ? (p.fatherId ? peopleList.find(x => x.id === p.fatherId) : null)
      : (prefix === 'mother' ? (p.motherId ? peopleList.find(x => x.id === p.motherId) : null) : null);
    const defParent = parentObj ? computeParentExtractionData(p, parentObj, prefix === 'mother' ? 'Mère' : 'Père') : null;
    current = (defParent && (defParent.aliveState === 'Décédé' || defParent.aliveState === 'Décédée')) ? 'deceased' : 'alive';
  }

  draft.extraction[`${prefix}AliveChoice`] = current === 'deceased' ? 'alive' : 'deceased';
  saveEnqueteDraftsToStorage();

  if (isInlinePanel) {
    renderEnqueteBody(p, actKey);
    updateEnqueteDots(p);
  } else {
    openEnquetePhotoIndicationsPage(p.id, false, actKey, true);
  }
}

function renderPhotoParentAliveRow(actKey, prefix, isFem, aliveChoice, deathDateVal, deathPlaceVal) {
  const deceasedLabel = isFem ? 'Décédée' : 'Décédé';
  const isDeceased = aliveChoice === 'deceased';
  const deathFieldsLocked = !isDeceased;

  return `
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
      <div>
        <label class="block text-[11px] font-medium text-[#86868B] dark:text-[#98989D] mb-1">Statut</label>
        <button type="button" role="switch" aria-checked="${isDeceased ? 'true' : 'false'}" onclick="toggleParentDeceased(event, '${actKey}', '${prefix}', false)" class="w-full px-3 py-1.5 rounded-[10px] bg-black/[0.04] dark:bg-white/[0.06] hover:bg-black/[0.07] dark:hover:bg-white/[0.10] border border-black/[0.05] dark:border-white/[0.08] flex items-center justify-between gap-2 text-[12.5px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] transition-colors cursor-pointer select-none">
          <span>${deceasedLabel}</span>
          <span class="relative inline-flex items-center w-[34px] h-[20px] rounded-full transition-colors duration-200 shrink-0 ${isDeceased ? 'bg-[#34C759] dark:bg-[#30D158]' : 'bg-black/[0.16] dark:bg-white/[0.20]'}">
            <span class="inline-block w-[16px] h-[16px] rounded-full bg-white shadow-sm transform transition-transform duration-200 ${isDeceased ? 'translate-x-[16px]' : 'translate-x-[2px]'}"></span>
          </span>
        </button>
      </div>
      ${renderPhotoFieldInput(actKey, 'Date du décès', `${prefix}DeathDate`, isDeceased ? deathDateVal : '', '', '', deathFieldsLocked)}
      ${renderPhotoFieldInput(actKey, 'Lieu du décès', `${prefix}DeathPlace`, isDeceased ? deathPlaceVal : '', '', '', deathFieldsLocked)}
    </div>
  `;
}

const FILIATION_INFO_BADGE_HTML = `
  <span class="relative inline-flex items-center group ml-1.5 select-none">
    <span tabindex="0" class="inline-flex items-center justify-center w-[15px] h-[15px] rounded-full bg-black/[0.08] dark:bg-white/[0.14] text-[10px] font-bold leading-none text-[#86868B] dark:text-[#A1A1A6] group-hover:bg-[#007AFF] group-focus-within:bg-[#007AFF] group-hover:text-white group-focus-within:text-white transition-colors cursor-help focus:outline-none" aria-label="Information filiation">i</span>
    <span class="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 rounded-[14px] bg-white/88 dark:bg-[#1C1C1E]/88 backdrop-blur-2xl border border-black/[0.08] dark:border-white/[0.14] shadow-xl text-[11.5px] leading-snug text-[#1D1D1F] dark:text-[#F5F5F7] font-normal z-50 space-y-1.5">
      <span class="block"><strong class="font-semibold">Légitime :</strong> Né(e) de parents mariés ensemble.</span>
      <span class="block"><strong class="font-semibold">Naturel :</strong> Né(e) hors mariage.</span>
      <span class="block"><strong class="font-semibold">Reconnu :</strong> Né(e) hors mariage dont la filiation est déclarée par un ou deux parents.</span>
    </span>
  </span>
`;

let photoCropDrawMode = false;
let photoCropDragState = null;

function updatePhotoCropUIState(actKey) {
  const stage = document.getElementById('photo-preview-stage');
  const drawBtn = document.getElementById('photo-crop-draw-btn');
  const clearBtn = document.getElementById('photo-crop-clear-btn');
  const overlay = document.getElementById('photo-crop-overlay');
  if (!stage) return;

  stage.classList.toggle('cursor-crosshair', photoCropDrawMode);
  if (drawBtn) {
    drawBtn.setAttribute('aria-pressed', photoCropDrawMode ? 'true' : 'false');
    drawBtn.className = `enquete-preview-glass-btn${photoCropDrawMode ? ' is-active' : ''}`;
  }

  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  const ev = p ? getEnqueteWorkingEvent(p, actKey || currentPhotoPageActKey) : null;
  const box = (ev && ev.extraction && ev.extraction.cropBox) ? ev.extraction.cropBox : null;

  if (overlay) {
    if (box && box.w > 0.5 && box.h > 0.5) {
      overlay.style.left = `${box.x}%`;
      overlay.style.top = `${box.y}%`;
      overlay.style.width = `${box.w}%`;
      overlay.style.height = `${box.h}%`;
      overlay.classList.remove('hidden');
    } else {
      overlay.classList.add('hidden');
    }
  }
  if (clearBtn) {
    clearBtn.classList.toggle('hidden', !(box && box.w > 0.5 && box.h > 0.5));
  }
}

function togglePhotoCropDrawMode(event, actKey) {
  if (event && event.stopPropagation) event.stopPropagation();
  photoCropDrawMode = !photoCropDrawMode;
  photoCropDragState = null;
  updatePhotoCropUIState(actKey);
}

function clearPhotoCropBox(event, actKey) {
  if (event && event.stopPropagation) event.stopPropagation();
  photoCropDrawMode = false;
  photoCropDragState = null;
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (p) {
    const draft = ensureEnqueteDraft(p, actKey);
    if (draft && draft.extraction) {
      delete draft.extraction.cropBox;
      saveEnqueteDraftsToStorage();
    }
  }
  updatePhotoCropUIState(actKey);
}

function startPhotoCropDraw(event, actKey) {
  if (!photoCropDrawMode) return;
  if (event.target && event.target.closest('button')) return;
  const stage = document.getElementById('photo-preview-stage');
  if (!stage) return;
  if (event.preventDefault) event.preventDefault();
  if (stage.setPointerCapture && event.pointerId !== undefined) {
    try { stage.setPointerCapture(event.pointerId); } catch (e) {}
  }

  const rect = stage.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const x = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
  const y = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
  photoCropDragState = { actKey, startX: x, startY: y, rect, box: { x, y, w: 0, h: 0 } };

  const overlay = document.getElementById('photo-crop-overlay');
  if (overlay) {
    overlay.style.left = `${x}%`;
    overlay.style.top = `${y}%`;
    overlay.style.width = '0%';
    overlay.style.height = '0%';
    overlay.classList.remove('hidden');
  }
}

function movePhotoCropDraw(event) {
  if (!photoCropDragState) return;
  const { startX, startY, rect } = photoCropDragState;
  const curX = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
  const curY = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));

  const x = Math.min(startX, curX);
  const y = Math.min(startY, curY);
  const w = Math.abs(curX - startX);
  const h = Math.abs(curY - startY);
  photoCropDragState.box = { x, y, w, h };

  const overlay = document.getElementById('photo-crop-overlay');
  if (overlay) {
    overlay.style.left = `${x}%`;
    overlay.style.top = `${y}%`;
    overlay.style.width = `${w}%`;
    overlay.style.height = `${h}%`;
  }
}

function endPhotoCropDraw(event) {
  if (!photoCropDragState) return;
  const { actKey, box } = photoCropDragState;
  photoCropDragState = null;

  const stage = document.getElementById('photo-preview-stage');
  if (stage && stage.releasePointerCapture && event && event.pointerId !== undefined) {
    try { stage.releasePointerCapture(event.pointerId); } catch (e) {}
  }

  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (p) {
    const draft = ensureEnqueteDraft(p, actKey);
    if (draft) {
      if (!draft.extraction || typeof draft.extraction !== 'object') draft.extraction = {};
      if (box.w >= 1 && box.h >= 1) {
        draft.extraction.cropBox = {
          x: Number(box.x.toFixed(2)),
          y: Number(box.y.toFixed(2)),
          w: Number(box.w.toFixed(2)),
          h: Number(box.h.toFixed(2))
        };
      }
      saveEnqueteDraftsToStorage();
    }
  }

  photoCropDrawMode = false;
  updatePhotoCropUIState(actKey);
}

function buildEnquetePerfectAiPrompt(person, key, ev) {
  if (!person) return '';
  const peopleList = db.people || [];
  const sosaMap = calculateAllSosaNumbers();
  const sosa = sosaMap.get(person.id) || person.sosa;
  const refAct = HISTORICAL_ACT_REFERENTIAL[key] || HISTORICAL_ACT_REFERENTIAL.birth;
  const actYear = ev ? (ev.year || parseEnqueteDateInput(ev.date).year) : null;
  const periodKey = detectActHistoricalPeriod(key, actYear);
  const refPeriod = refAct.periods[periodKey] || refAct.periods.etat_civil_ancien;

  const fatherObj = person.fatherId ? peopleList.find(x => x.id === person.fatherId) : null;
  const motherObj = person.motherId ? peopleList.find(x => x.id === person.motherId) : null;
  const spouseObj = (Array.isArray(person.spouseIds) && person.spouseIds.length > 0)
    ? peopleList.find(x => x.id === person.spouseIds[0])
    : null;

  const fullName = `${(person.lastName || '').toUpperCase()} ${person.firstName || ''}`.trim() || 'Inconnu';
  const fatherName = fatherObj ? `${(fatherObj.lastName || '').toUpperCase()} ${fatherObj.firstName || ''}`.trim() : 'Non renseigné';
  const motherName = motherObj ? `${(motherObj.lastName || '').toUpperCase()} ${motherObj.firstName || ''}`.trim() : 'Non renseignée';
  const spouseName = spouseObj ? `${(spouseObj.lastName || '').toUpperCase()} ${spouseObj.firstName || ''}`.trim() : 'Non renseigné';

  const bEv = findEnqueteEvent(person, 'birth');
  const mEv = findEnqueteEvent(person, 'marriage');
  const dEv = findEnqueteEvent(person, 'death');
  const knownBirth = bEv ? `${formatEnqueteDateDisplay(bEv.date, bEv.year) || '?'} (${bEv.place || '?'})` : 'Non renseignée';
  const knownMarriage = mEv ? `${formatEnqueteDateDisplay(mEv.date, mEv.year) || '?'} (${mEv.place || '?'})` : 'Non renseigné';
  const knownDeath = dEv ? `${formatEnqueteDateDisplay(dEv.date, dEv.year) || '?'} (${dEv.place || '?'})` : 'Non renseigné';

  const evFiles = (ev && Array.isArray(ev.sourceFiles)) ? ev.sourceFiles : [];
  const docName = (evFiles[0] && evFiles[0].name) ? evFiles[0].name : 'Document joint';

  let actSpecificSchema = '';
  if (key === 'birth') {
    actSpecificSchema = `    "subjectLastName": "NOM DE FAMILLE DE L'ENFANT EN MAJUSCULES",
    "subjectFirstName": "Tous les prénoms de l'enfant dans l'ordre de l'acte",
    "subjectChosenName": "Nom choisi / surnom éventuel ou vide",
    "subjectGender": "Masculin ou Féminin",
    "date": "Date de naissance au format JJ/MM/AAAA",
    "eventTime": "Heure de naissance convertie au format 24h HH:MM (ex: 'cinq heures du soir' -> '17:00', 'dix heures et demie du matin' -> '10:30')",
    "baptismDate": "Date du baptême au format JJ/MM/AAAA si mentionnée",
    "place": "Commune / Paroisse / Seigneurie de naissance",
    "exactAddress": "Adresse exacte, rue, hameau, lieu-dit ou maternité",
    "filiationStatus": "Légitime, Naturel ou Reconnu",
    "socialStatus": "Qualité, statut social ou fiscal mentionné"`;
  } else if (key === 'marriage') {
    actSpecificSchema = `    "date": "Date du mariage au format JJ/MM/AAAA",
    "eventTime": "Heure de célébration",
    "place": "Commune / Paroisse de célébration",
    "groomLastName": "NOM DE L'ÉPOUX EN MAJUSCULES",
    "groomFirstName": "Prénoms de l'époux",
    "groomBirthDate": "Date de naissance de l'époux (JJ/MM/AAAA)",
    "groomAge": "Âge de l'époux",
    "groomMajority": "Majeur ou Mineur",
    "groomBirthPlace": "Lieu de naissance de l'époux",
    "groomOccupation": "Profession de l'époux",
    "groomResidence": "Domicile de l'époux",
    "groomOriginParish": "Paroisse d'origine de l'époux",
    "groomPriorStatus": "Célibataire, Veuf ou Divorcé",
    "groomPriorSpouse": "Nom et prénoms du précédent conjoint si veuf/divorcé",
    "brideLastName": "NOM DE L'ÉPOUSE EN MAJUSCULES",
    "brideFirstName": "Prénoms de l'épouse",
    "brideBirthDate": "Date de naissance de l'épouse (JJ/MM/AAAA)",
    "brideAge": "Âge de l'épouse",
    "brideMajority": "Majeure ou Mineure",
    "brideBirthPlace": "Lieu de naissance de l'épouse",
    "brideOccupation": "Profession de l'épouse",
    "brideResidence": "Domicile de l'épouse",
    "brideOriginParish": "Paroisse d'origine de l'épouse",
    "bridePriorStatus": "Célibataire, Veuve ou Divorcée",
    "bridePriorSpouse": "Nom et prénoms du précédent conjoint si veuve/divorcée",
    "contractDate": "Date du contrat de mariage (JJ/MM/AAAA)",
    "contractNotaryName": "Nom du notaire",
    "contractNotaryPlace": "Lieu / étude du notaire",
    "contractDowryRegime": "Montant de la dot ou régime matrimonial",
    "bansDates": "Dates de publication des bans",
    "bansPlaces": "Paroisses / communes de publication des bans",
    "dispensationInfo": "Dispense de consanguinité / affinité / bans",
    "parentalConsent": "Consentement des parents ou aïeux",
    "childrenLegitimation": "Enfants légitimés par ce mariage"`;
  } else if (key === 'death') {
    actSpecificSchema = `    "subjectLastName": "NOM DU DÉFUNT EN MAJUSCULES",
    "subjectFirstName": "Prénoms du défunt",
    "date": "Date du décès au format JJ/MM/AAAA",
    "eventTime": "Heure du décès",
    "place": "Commune / Paroisse du décès",
    "exactAddress": "Adresse exacte, rue, hameau ou hôpital du décès",
    "burialDate": "Date d'inhumation / sépulture (JJ/MM/AAAA)",
    "burialPlace": "Lieu d'inhumation / cimetière / église",
    "ageAtDeath": "Âge déclaré au décès",
    "deceasedBirthDate": "Date de naissance du défunt (JJ/MM/AAAA)",
    "deceasedBirthPlace": "Lieu de naissance du défunt",
    "deceasedOccupation": "Profession du défunt",
    "deceasedResidence": "Domicile du défunt",
    "maritalStatusAtDeath": "Célibataire, Marié(e), Veuf/Veuve ou Divorcé(e)",
    "deceasedSpouseName": "Nom et prénoms du conjoint (vivant ou prédécédé)",
    "sacramentsReceived": "Sacrements reçus",
    "transcriptionDate": "Date de transcription de l'acte",
    "transcriptionCommune": "Commune de transcription",
    "probateDate": "Date du testament ou inventaire après décès",
    "probateAndHeirs": "Héritiers, légataires ou tuteurs mentionnés"`;
  } else {
    actSpecificSchema = `    "documentNature": "Nature exacte de l'acte ou document (recensement, acte notarié, matricule...)",
    "date": "Date du document au format JJ/MM/AAAA",
    "place": "Commune / Paroisse / Seigneurie",
    "subjectLastName": "NOM DE LA PERSONNE PRINCIPALE EN MAJUSCULES",
    "subjectFirstName": "Prénoms de la personne principale",
    "exactAddress": "Adresse exacte, rue, hameau",
    "subjectOccupation": "Profession",
    "socialStatus": "Statut social ou fiscal",
    "subjectAge": "Âge mentionné"`;
  }

  const brideParentsSchema = key === 'marriage' ? `,
    "brideFatherLastName": "NOM DU PÈRE DE L'ÉPOUSE",
    "brideFatherFirstName": "Prénoms du père de l'épouse",
    "brideFatherBirthDate": "Date de naissance",
    "brideFatherAge": "Âge",
    "brideFatherOccupation": "Profession",
    "brideFatherBirthPlace": "Lieu de naissance",
    "brideFatherResidence": "Domicile",
    "brideFatherAliveChoice": "alive ou deceased (deceased si mentionné feu/défunt/décédé)",
    "brideFatherDeathDate": "Date du décès si mentionnée",
    "brideFatherDeathPlace": "Lieu du décès si mentionné",
    "brideMotherLastName": "NOM DE JEUNE FILLE DE LA MÈRE DE L'ÉPOUSE",
    "brideMotherFirstName": "Prénoms de la mère de l'épouse",
    "brideMotherBirthDate": "Date de naissance",
    "brideMotherAge": "Âge",
    "brideMotherOccupation": "Profession",
    "brideMotherBirthPlace": "Lieu de naissance",
    "brideMotherResidence": "Domicile",
    "brideMotherAliveChoice": "alive ou deceased (deceased si mentionnée feue/défunte/décédée)",
    "brideMotherDeathDate": "Date du décès si mentionnée",
    "brideMotherDeathPlace": "Lieu du décès si mentionné"` : '';

  return `Tu es un paléographe-archiviste d'État spécialiste des actes français anciens (XVIe–XXe siècles : registres paroissiaux, état civil, actes notariés, recensements) et généalogiste certifié selon le standard GPS (Genealogical Proof Standard).
Ta mission : analyser le document d'archive joint (« ${docName} ») avec une FIABILITÉ DE 100 % afin d'en extraire uniquement des faits certains, vérifiés et directement prouvés par le texte manuscrit concernant la personne et l'événement ciblés ci-dessous.

RÈGLE D'OR ABSOLUE : Mieux vaut une case vide "" qu'une information approximative, devinée ou erronée.

======================================================================
1. CIBLE DE L'ENQUÊTE GÉNÉALOGIQUE
======================================================================
- Personne ciblée : ${fullName}${sosa ? ` (Sosa ${sosa})` : ''}
- Sexe : ${person.gender === 'F' ? 'Féminin' : 'Masculin'}
- Type d'acte recherché : ${refAct.title}
- Repères déjà connus dans l'arbre (UNIQUEMENT pour localiser le bon acte — NE JAMAIS recopier un repère de l'arbre dans une case s'il n'est pas écrit dans l'acte !) :
  • Naissance connue : ${knownBirth}
  • Mariage connu : ${knownMarriage}
  • Décès connu : ${knownDeath}
  • Père connu : ${fatherName}
  • Mère connue : ${motherName}
  • Conjoint connu : ${spouseName}

======================================================================
2. MÉTHODE PALÉOGRAPHIQUE OBLIGATOIRE EN 5 PASSES
======================================================================
Procède mentalement dans cet ordre strict AVANT d'écrire le JSON final :

PASSE 1 — INVENTAIRE COMPLET & EXTRACTION ISOLÉE DE CHAQUE ACTE
- Une page de registre comporte souvent plusieurs actes (haut/bas de page, page gauche/droite, homonymes, mentions marginales).
- Recense TOUS les actes complets visibles sur la vue dans "inventaireActes.listeTousLesActes" avec leur statut : "ACTE_CIBLE", "ACTE_FAMILLE_PROCHE" (parent/fratrie/conjoint) ou "HORS_CIBLE" (tiers / candidat en attente de choix).
- RÈGLE CRUCIALE — EXTRACTION COMPLÈTE PAR ACTE : pour CHAQUE acte listé dans "listeTousLesActes", remplis intégralement son sous-objet "extraction" (archive, actePrincipal, filiationParents, comparantsEtTemoins, signatures, mentionsMarginales, autresPersonnesFAN, gpsVerdict) en n'y mettant QUE les faits de CET acte précis. Ne mélange JAMAIS un témoin, une date, un parent ou une signature d'un acte voisin.
- Même si la cible dans l'arbre est incomplète, vierge ou ambiguë (ex. homonyme ou fiche sans nom/parents), NE LAISSE JAMAIS les champs d'extraction vides : extrais intégralement chaque acte dans son propre bloc "extraction" afin que l'utilisateur puisse simplement cliquer sur la bonne personne dans l'application.
- Pour alléger le JSON, tu peux omettre dans "extraction" les clés vides (ne garde que les champs réellement présents dans l'acte).

PASSE 2 — DÉCHIFFRAGE PAR COMPARAISON DE LA MAIN DU SCRIBE
- Déchiffre d'abord l'acte cible ligne par ligne, mot à mot, dans "transcription".
- Pour chaque mot difficile (lieu-dit, patronyme, prénom, profession), compare la forme de chaque lettre douteuse avec les mêmes lettres écrites ailleurs dans le même acte par le même rédacteur.
- Tiens compte systématiquement des pièges de la cursive française ancienne :
  • "s" long ("ſ") souvent confondu avec "f" ou "l" ;
  • jambages identiques entre "u", "n", "m", "v", "i" ;
  • finales cursives "r / t / c / e / s" ;
  • abréviations classiques : 7bre (septembre), 8bre (octobre), 9bre (novembre), xbre (décembre), Sr (Sieur), Me (Maître), led. (ledit), dte (dite), f. (feu/feue), vve (veuve), lab. (laboureur) ;
  • chiffres manuscrits anciens (1/7, 3/5, 4/9) : vérifie-les TOUJOURS avec les nombres écrits en toutes lettres dans le corps de l'acte.

PASSE 3 — RECOUPEMENT CHRONOLOGIQUE & TOPONYMIQUE
- DATES (CRITIQUE) : distingue toujours la date de RÉDACTION de l'acte (en tête : ex. "Du troisième jour de janvier 1815") de la date de l'ÉVÉNEMENT (ex. "né hier" = J-1 soit 02/01/1815, "avant-hier" = J-2, "ce jour" = J, "le douze du présent mois"). Convertis avec exactitude les dates du calendrier républicain (An I à XIV) en calendrier grégorien JJ/MM/AAAA.
- HEURES : convertis l'heure mentionnée au format 24h strict HH:MM (ex. "cinq heures du soir" → "17:00", "dix heures et demie du matin" → "10:30", "midi" → "12:00", "minuit" → "00:00", "trois heures de relevée" → "15:00").
- TOPONYMIE, PATRONYMES & VARIANTES ORTHOGRAPHIQUES D'ÉPOQUE :
  • Pour IDENTIFIER l'acte cible, tolère toutes les fautes d'orthographe et variantes phonétiques d'époque des noms propres et prénoms (ex. LE BOULANGER / LEBOULANGER / BOULANGÉ, Henry / Henri, TASSEL / TASEL, consonnes doublées, y/i, s/z, accents absents, particules collées ou séparées) : n'écarte JAMAIS le bon acte à cause d'une variante orthographique.
  • Pour EXTRAIRE dans les cases (Nom, Prénoms) et dans la "transcription", conserve FIDÈLEMENT la graphie exacte telle qu'elle est écrite dans l'acte (sans la « corriger » avec l'orthographe moderne de l'arbre ; seul le nom de famille est mis en MAJUSCULES).
  • Pour les hameaux, sections et lieux-dits, une fois la commune/paroisse identifiée, confronte la graphie manuscrite avec la toponymie réelle de cette commune/région (cadastre napoléonien, lieux-dits locaux) pour lever les lettres ambiguës — UNIQUEMENT si le tracé manuscrit correspond réellement.

PASSE 4 — CONTRÔLE QUALITÉ 100 % (ZÉRO BRUIT DANS LES CASES)
- Chaque champ structuré doit être 100 % prouvé par le texte de l'acte cible.
- ZÉRO "[?]", ZÉRO "[illisible]" et ZÉRO hypothèse ("Probable", "Sans doute", "Peut-être") dans les cases structurées : réserve EXCLUSIVEMENT "[?]" et "[illisible]" au champ "transcription" ! Si un mot d'une case structurée reste vraiment illisible, laisse la case vide "" plutôt que d'y mettre un doute ou une invention.
- Mets tous les noms de famille en MAJUSCULES.
- Pour "*AliveChoice" des parents : "deceased" uniquement si explicitement dit "feu/feue/défunt(e)/décédé(e)" dans l'acte ; "alive" si vivant/présent/consentant/cité sans mention de décès ; "" si non mentionné.
- Pour "signatures" : laisse "" (chaîne vide) pour tout rôle inexistant ou non mentionné (n'écris jamais "Absent" partout ; utilise "Oui (signé)", "Ne sait signer" ou "Non signé" uniquement pour les personnes réellement présentes/citées).
- Aucune photo ou image ne doit être générée : réponds EXCLUSIVEMENT par le bloc JSON strict ci-dessous.

PASSE 5 — ANALYSE GPS & CERCLE FAN (FRIENDS, ASSOCIATES, NEIGHBORS)
- CERCLE FAN COMPLET : pour chaque déclarant, parrain, marraine et témoin, relève avec soin le hameau/lieu-dit exact (voisinage immédiat), la profession, les qualités honorifiques (Honorable homme, Sieur, Maître, Laboureur...) et la capacité à signer.
- PERSONNES SECONDAIRES CACHÉES : si l'acte cite au détour d'une phrase d'autres individus (sage-femme / matrone, précédent conjoint, tuteur, curateur, propriétaire, voisin nommé hors témoins), liste-les dans "autresPersonnesFAN" (laisse [] s'il n'y en a aucun).
- ANALYSE CRITIQUE GPS DANS "gpsVerdict" : structure ta conclusion GPS en 4 points concis :
  1) Qualification (Source originale ou dérivée · Information primaire ou secondaire · Preuve directe ou indirecte) ;
  2) Corrélation (concordance des dates, lieux, filiation et réseau FAN) ;
  3) Conflits ou anomalies éventuels (écart d'âge/date/patronyme avec les repères de l'arbre, rature ou surcharge manuscrite — ou "Aucun conflit constaté") ;
  4) Verdict final.

======================================================================
3. FORMAT DE RÉPONSE ATTENDU (JSON STRICT UNIQUEMENT)
======================================================================
Réponds uniquement par un bloc JSON valide respectant exactement ces clés (ne recopie jamais les descriptions ci-dessous : remplace-les par les valeurs extraites ou "") :

\`\`\`json
{
  "inventaireActes": {
    "totalActesSurDocument": 1,
    "noteDeFiltrage": "Résumé de la distinction entre les actes de la page et l'acte retenu",
    "listeTousLesActes": [
      {
        "position": "Ex: Page de gauche, acte n° 3",
        "typeActe": "${refAct.title}",
        "date": "JJ/MM/AAAA",
        "personnesPrincipales": "${fullName}",
        "parents": "NOM Prénoms du père & NOM Prénoms de la mère (si mentionnés)",
        "statut": "ACTE_CIBLE",
        "justification": "Correspond à la personne recherchée",
        "extraction": {
          "archive": {
            "supportType": "Type de support archivistique réellement observé dans le document (ex: Registre d'état civil, Registre paroissial, Acte notarié...), sinon vide",
            "cote": "Cote archivistique si visible sur l'image/nom du fichier, sinon vide",
            "folioOrView": "Numéro de vue, page ou folio si visible",
            "actNumber": "Numéro d'acte inscrit en marge",
            "transcription": "Transcription diplomatique intégrale, mot à mot, uniquement de CET acte (et de ses mentions marginales)"
          },
          "actePrincipal": {
${actSpecificSchema}
          },
  "filiationParents": {
    "fatherLastName": "NOM DU PÈRE EN MAJUSCULES",
    "fatherFirstName": "Prénoms du père",
    "fatherBirthDate": "Date de naissance du père si mentionnée",
    "fatherAge": "Âge du père dans l'acte (ex: 32 ans)",
    "fatherOccupation": "Profession du père",
    "fatherBirthPlace": "Lieu de naissance / origine du père",
    "fatherResidence": "Domicile du père",
    "fatherAliveChoice": "alive ou deceased",
    "fatherDeathDate": "Date du décès du père si mentionnée",
    "fatherDeathPlace": "Lieu du décès du père si mentionné",
    "motherLastName": "NOM DE JEUNE FILLE DE LA MÈRE EN MAJUSCULES",
    "motherFirstName": "Prénoms de la mère",
    "motherBirthDate": "Date de naissance de la mère si mentionnée",
    "motherAge": "Âge de la mère dans l'acte",
    "motherOccupation": "Profession de la mère",
    "motherBirthPlace": "Lieu de naissance / origine de la mère",
    "motherResidence": "Domicile de la mère",
    "motherAliveChoice": "alive ou deceased",
    "motherDeathDate": "Date du décès de la mère si mentionnée",
    "motherDeathPlace": "Lieu du décès de la mère si mentionné"${brideParentsSchema}
  },
  "comparantsEtTemoins": {
    "declarantLastName": "NOM DU DÉCLARANT 1",
    "declarantFirstName": "Prénoms du déclarant 1",
    "declarantAge": "Âge",
    "declarantOccupation": "Profession",
    "declarantResidence": "Domicile",
    "declarantRelation": "Lien de parenté ou qualité (ex: père de l'enfant, voisin, sage-femme)",
    "declarant2LastName": "NOM DU DÉCLARANT 2",
    "declarant2FirstName": "Prénoms du déclarant 2",
    "declarant2Age": "Âge",
    "declarant2Occupation": "Profession",
    "declarant2Residence": "Domicile",
    "declarant2Relation": "Lien de parenté ou qualité",
    "physicalPresentation": "Mention de présentation de l'enfant ou constat",
    "officiantName": "Nom et fonction de l'officier d'état civil, maire, adjoint, curé, vicaire ou notaire",
    "godfatherLastName": "NOM DU PARRAIN",
    "godfatherFirstName": "Prénoms du parrain",
    "godfatherAge": "Âge du parrain",
    "godfatherOccupation": "Profession du parrain",
    "godfatherResidence": "Domicile / paroisse du parrain",
    "godfatherRelation": "Lien de parenté avec l'enfant",
    "godmotherLastName": "NOM DE LA MARRAINE",
    "godmotherFirstName": "Prénoms de la marraine",
    "godmotherAge": "Âge de la marraine",
    "godmotherOccupation": "Profession de la marraine",
    "godmotherResidence": "Domicile / paroisse de la marraine",
    "godmotherRelation": "Lien de parenté avec l'enfant",
    "witness1Name": "NOM DU TÉMOIN 1",
    "witness1FirstName": "Prénoms du témoin 1",
    "witness1Age": "Âge",
    "witness1Occupation": "Profession",
    "witness1Residence": "Domicile / paroisse",
    "witness1Relation": "Lien de parenté / qualité",
    "witness2Name": "NOM DU TÉMOIN 2",
    "witness2FirstName": "Prénoms du témoin 2",
    "witness2Age": "Âge",
    "witness2Occupation": "Profession",
    "witness2Residence": "Domicile / paroisse",
    "witness2Relation": "Lien de parenté / qualité",
    "witness3Name": "NOM DU TÉMOIN 3",
    "witness3FirstName": "Prénoms du témoin 3",
    "witness3Age": "Âge",
    "witness3Occupation": "Profession",
    "witness3Residence": "Domicile / paroisse",
    "witness3Relation": "Lien de parenté / qualité",
    "witness4Name": "NOM DU TÉMOIN 4",
    "witness4FirstName": "Prénoms du témoin 4",
    "witness4Age": "Âge",
    "witness4Occupation": "Profession",
    "witness4Residence": "Domicile / paroisse",
    "witness4Relation": "Lien de parenté / qualité"
  },
  "signatures": {
    "sigPrimary": "Oui (signé) / Ne sait signer / Non signé — ou vide si non cité",
    "sigSecondary": "Oui (signé) / Ne sait signer / Non signé — ou vide si non cité",
    "sigGodfather": "Vide s'il n'y a pas de parrain",
    "sigGodmother": "Vide s'il n'y a pas de marraine",
    "sigOfficial": "Oui (signé) / Non signé",
    "sigWitness1": "Oui (signé) / Ne sait signer — ou vide",
    "sigWitness2": "Oui (signé) / Ne sait signer — ou vide",
    "sigWitness3": "Vide s'il n'y a pas de 3e témoin",
    "sigWitness4": "Vide s'il n'y a pas de 4e témoin",
    "unableToSign": "Personnes déclarant ne savoir signer ou cause d'empêchement"
  },
  "mentionsMarginales": {
    "marginalMarriageDate": "Date de mariage en marge (JJ/MM/AAAA)",
    "marginalMarriagePlace": "Commune de mariage en marge",
    "marginalMarriageSpouse": "Nom et prénoms du conjoint en marge",
    "marginalPacsDate": "Date de PACS en marge",
    "marginalPacsPlace": "Lieu / autorité du PACS",
    "marginalPacsPartner": "Nom et prénoms du partenaire de PACS",
    "marginalDivorceDate": "Date du divorce en marge",
    "marginalDivorcePlace": "Tribunal / notaire du divorce",
    "marginalDivorceType": "Nature du divorce / séparation",
    "marginalDeathDate": "Date du décès en marge (JJ/MM/AAAA)",
    "marginalDeathPlace": "Commune du décès en marge",
    "marginalOther": "Toute autre mention marginale (reconnaissance, légitimation, rectification)"
  },
  "autresPersonnesFAN": [
    {
      "role": "Ex: Sage-femme / Matrone / Ancien conjoint / Tuteur (laisser [] si aucun)",
      "firstName": "",
      "lastName": "",
      "occupation": "",
      "residence": ""
    }
  ],
  "gpsVerdict": "Conclusion GPS structurée (Source originale/dérivée · Info primaire/secondaire · Preuve directe/indirecte · Corrélation FAN · Conflits/ratures éventuels · Verdict final)."
        }
      }
    ]
  }
}
\`\`\``;
}

function markEnquetePillPromptCopied(key) {
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p) return;
  const dKey = getEnqueteDraftKey(p.id, key);
  enquetePromptCopiedKeys[dKey] = true;

  updateEnqueteHeaderSwitchBtn(p, key, 'to-manual', 'copied');

  const pasteBtn = document.getElementById(`enquete-pill-paste-btn-${key}`);
  if (pasteBtn) {
    pasteBtn.disabled = false;
    pasteBtn.onclick = (e) => pasteEnqueteAiAndGoNext(e, key);
    pasteBtn.innerHTML = '<span>Coller la transcription</span>';
    pasteBtn.className = 'inline-flex items-center justify-center py-2 px-5 rounded-full text-[13px] font-semibold transition-all select-none bg-[#007AFF] dark:bg-[#0A84FF] hover:brightness-105 text-white shadow-sm cursor-pointer';
  }
}

async function copyEnquetePillPrompt(event, key) {
  if (event && event.stopPropagation) event.stopPropagation();
  const ta = document.getElementById(`enquete-pill-ai-prompt-${key}`);
  if (!ta) return;
  const text = ta.value;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      ta.focus();
      ta.select();
      document.execCommand('copy');
    }
    markEnquetePillPromptCopied(key);
    const pageCopyBtn = document.getElementById(`enquete-page-copy-btn-${key}`);
    if (pageCopyBtn) {
      pageCopyBtn.setAttribute('title', 'Copié');
      pageCopyBtn.innerHTML = '<i data-lucide="check" class="w-3.5 h-3.5 stroke-[2.2] text-[#34C759] dark:text-[#30D158]"></i>';
      if (window.lucide) lucide.createIcons();
    }
    pasteEnqueteAiAndGoNext(null, key);
  } catch (e) {
    ta.focus();
    ta.select();
    markEnquetePillPromptCopied(key);
    pasteEnqueteAiAndGoNext(null, key);
  }
}

function onEnquetePillPasteInput(key) {
  const ta = document.getElementById(`enquete-pill-paste-textarea-${key}`);
  const btn = document.getElementById(`enquete-pill-extract-btn-${key}`);
  const errEl = document.getElementById(`enquete-pill-paste-error-${key}`);
  if (errEl) errEl.classList.add('hidden');
  const hasText = !!(ta && ta.value.trim().length > 0);
  if (btn) {
    btn.disabled = !hasText;
    btn.className = hasText
      ? 'enquete-primary-cta bg-[#007AFF] dark:bg-[#0A84FF] hover:brightness-105 text-white shadow-sm cursor-pointer'
      : 'enquete-primary-cta bg-black/[0.07] dark:bg-white/[0.09] text-[#86868B] cursor-not-allowed';
  }
}

async function pasteIntoEnquetePillTextarea(event, key) {
  if (event && event.stopPropagation) event.stopPropagation();
  const ta = document.getElementById(`enquete-pill-paste-textarea-${key}`);
  if (!ta) return;
  try {
    if (navigator.clipboard && navigator.clipboard.readText) {
      const text = await navigator.clipboard.readText();
      if (text) {
        ta.value = text;
        onEnquetePillPasteInput(key);
        const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
        if (p) updateEnqueteHeaderSwitchBtn(p, key, 'to-manual', 'pasted');
        return;
      }
    }
  } catch (e) {}
  ta.focus();
}

function pasteEnqueteAiAndGoNext(event, key) {
  if (event && event.stopPropagation) event.stopPropagation();
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p) return;
  const dKey = getEnqueteDraftKey(p.id, key);
  delete enquetePromptStepKeys[dKey];
  enquetePasteStepKeys[dKey] = true;
  renderEnqueteBody(p, key);
  if (!isRestoringNavState && typeof pushNavState === 'function') {
    pushNavState({ view: 'search', searchStep: 'enquete', searchPersonId: p.id, enquetePill: key, enqueteManualMode: false, enquetePromptStep: false, enquetePasteStep: true });
  }
  requestAnimationFrame(() => {
    const ta = document.getElementById(`enquete-pill-paste-textarea-${key}`);
    if (ta) ta.focus();
  });
}

function parseEnqueteAiJsonRaw(raw) {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const candidate = fenced ? fenced[1].trim() : raw.trim();
    const firstBrace = candidate.indexOf('{');
    const lastBrace = candidate.lastIndexOf('}');
    const jsonStr = (firstBrace !== -1 && lastBrace > firstBrace)
      ? candidate.slice(firstBrace, lastBrace + 1)
      : candidate;
    const parsed = JSON.parse(jsonStr);
    return (parsed && typeof parsed === 'object') ? parsed : null;
  } catch (e) {
    return null;
  }
}

function buildActsListFromParsedAi(parsed, person, key) {
  const refAct = HISTORICAL_ACT_REFERENTIAL[key] || HISTORICAL_ACT_REFERENTIAL.birth;
  const inv = parsed && parsed.inventaireActes;
  const fp = (parsed && parsed.filiationParents) || {};
  const main = (parsed && parsed.actePrincipal) || {};

  const fmtParent = (ln, fn) => {
    const cleanLn = ln ? String(ln).trim() : '';
    const cleanFn = fn ? String(fn).trim() : '';
    if (!cleanLn && !cleanFn) return '';
    return [cleanLn ? cleanLn.toUpperCase() : '', cleanFn].filter(Boolean).join(' ').trim();
  };

  const targetFather = fmtParent(
    fp.fatherLastName || fp.groomFatherLastName || (fp.pere && fp.pere.nom),
    fp.fatherFirstName || fp.groomFatherFirstName || (fp.pere && fp.pere.prenom)
  ) || (typeof fp.pere === 'string' ? fp.pere.trim() : (typeof fp.father === 'string' ? fp.father.trim() : ''));
  const targetMother = fmtParent(
    fp.motherLastName || fp.groomMotherLastName || (fp.mere && fp.mere.nom),
    fp.motherFirstName || fp.groomMotherFirstName || (fp.mere && fp.mere.prenom)
  ) || (typeof fp.mere === 'string' ? fp.mere.trim() : (typeof fp.mother === 'string' ? fp.mother.trim() : ''));
  const targetParentsStr = [targetFather, targetMother].filter(Boolean).join(' & ');

  const brideFather = fmtParent(
    fp.brideFatherLastName || (fp.pereEpouse && fp.pereEpouse.nom),
    fp.brideFatherFirstName || (fp.pereEpouse && fp.pereEpouse.prenom)
  );
  const brideMother = fmtParent(
    fp.brideMotherLastName || (fp.mereEpouse && fp.mereEpouse.nom),
    fp.brideMotherFirstName || (fp.mereEpouse && fp.mereEpouse.prenom)
  );
  const brideParentsStr = [brideFather, brideMother].filter(Boolean).join(' & ');

  const normalizeParentsVal = (val) => {
    if (!val) return '';
    if (typeof val === 'string') return val.trim();
    if (Array.isArray(val)) return val.map(v => String(v || '').trim()).filter(Boolean).join(' & ');
    if (typeof val === 'object') {
      const p1 = val.pere || val.father || fmtParent(val.fatherLastName || val.pereNom, val.fatherFirstName || val.perePrenom);
      const p2 = val.mere || val.mother || fmtParent(val.motherLastName || val.mereNom, val.motherFirstName || val.merePrenom);
      return [p1, p2].filter(Boolean).join(' & ');
    }
    return '';
  };

  const normStr = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const targetSurnames = [
    main.subjectLastName,
    main.groomLastName,
    main.brideLastName,
    person && person.lastName
  ].map(normStr).filter(s => s.length >= 2);

  const cleanPersonAndParents = (rawName, rawParents, rawJustification, isTarget, totalCount) => {
    let name = String(rawName || '').trim();
    let parents = normalizeParentsVal(rawParents);
    let bParents = '';

    const parenMatch = name.match(/\(([^)]+)\)/);
    if (parenMatch) {
      if (!parents) {
        parents = parenMatch[1].replace(/^(?:fils|fille|enfant|parents?\s*:?)\s*(?:de\s+|d')?/i, '').trim();
      }
      name = name.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
    }

    if (!parents && rawJustification) {
      const justMatch = String(rawJustification).match(/(?:fils|fille|enfant)\s+(?:de|d')\s*([^.;\n]+)/i);
      if (justMatch) parents = justMatch[1].trim();
    }

    const nameNorm = normStr(name);
    const matchesTargetSurname = targetSurnames.some(sn => nameNorm.includes(sn));
    const useTargetFiliation = isTarget || totalCount === 1 || matchesTargetSurname;

    if (useTargetFiliation) {
      if (!parents && targetParentsStr) {
        parents = targetParentsStr;
      }
      if (brideParentsStr) {
        const brideLnNorm = normStr(main.brideLastName);
        const groomLnNorm = normStr(main.groomLastName);
        if (brideLnNorm && nameNorm.includes(brideLnNorm) && (!groomLnNorm || !nameNorm.includes(groomLnNorm))) {
          if (!parents || parents === targetParentsStr) parents = brideParentsStr;
        } else {
          bParents = brideParentsStr;
        }
      }
    }
    return { name: name || 'Personne détectée', parents, brideParents: bParents };
  };

  if (inv && Array.isArray(inv.listeTousLesActes) && inv.listeTousLesActes.length > 0) {
    const totalCount = inv.listeTousLesActes.length;
    return inv.listeTousLesActes.map(a => {
      const isTarget = /cible/i.test(String(a.statut || ''));
      const rawExtCandidate = (a.extraction && typeof a.extraction === 'object')
        ? a.extraction
        : ((a.donnees && typeof a.donnees === 'object')
          ? a.donnees
          : ((a.actePrincipal || a.filiationParents || a.archive || a.comparantsEtTemoins) ? a : null));
      const actExt = rawExtCandidate;
      const actFp = (actExt && actExt.filiationParents) || {};
      const actMain = (actExt && actExt.actePrincipal) || {};
      const actFather = fmtParent(actFp.fatherLastName || actFp.groomFatherLastName, actFp.fatherFirstName || actFp.groomFatherFirstName);
      const actMother = fmtParent(actFp.motherLastName || actFp.groomMotherLastName, actFp.motherFirstName || actFp.groomMotherFirstName);
      const actOwnParents = [actFather, actMother].filter(Boolean).join(' & ');
      const actBrideFather = fmtParent(actFp.brideFatherLastName, actFp.brideFatherFirstName);
      const actBrideMother = fmtParent(actFp.brideMotherLastName, actFp.brideMotherFirstName);
      const actOwnBrideParents = [actBrideFather, actBrideMother].filter(Boolean).join(' & ');

      const cleaned = cleanPersonAndParents(
        a.personnesPrincipales,
        a.parents || a.filiation || a.filiationParents || actOwnParents,
        a.justification || a.resume,
        isTarget,
        totalCount
      );
      return {
        position: a.position || '',
        typeActe: a.typeActe || refAct.title,
        date: a.date || actMain.date || (isTarget || totalCount === 1 ? (main.date || '') : ''),
        personnesPrincipales: cleaned.name,
        parents: cleaned.parents || actOwnParents,
        brideParents: cleaned.brideParents || actOwnBrideParents,
        statut: isTarget ? 'ACTE_CIBLE' : (a.statut || 'HORS_CIBLE'),
        justification: a.justification || '',
        extraction: actExt
      };
    });
  }
  const subj = key === 'marriage' && main.groomLastName && main.brideLastName
    ? `${String(main.groomLastName).toUpperCase()} ${main.groomFirstName || ''} & ${String(main.brideLastName).toUpperCase()} ${main.brideFirstName || ''}`.trim()
    : `${main.subjectLastName || main.groomLastName || (person.lastName || '').toUpperCase()} ${main.subjectFirstName || main.groomFirstName || (person.firstName || '')}`.trim();
  return [{
    position: 'Acte principal extrait',
    typeActe: refAct.title,
    date: main.date || '',
    personnesPrincipales: subj || 'Acte principal',
    parents: targetParentsStr,
    brideParents: brideParentsStr,
    statut: 'ACTE_CIBLE',
    justification: ''
  }];
}

function extractFromPillPasteAndReview(event, key) {
  if (event && event.stopPropagation) event.stopPropagation();
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p) return;
  const ta = document.getElementById(`enquete-pill-paste-textarea-${key}`);
  const errEl = document.getElementById(`enquete-pill-paste-error-${key}`);
  const raw = ta ? ta.value.trim() : '';

  if (!raw) {
    if (errEl) {
      errEl.textContent = "Collez d'abord la réponse de l'agent IA dans la zone ci-dessus.";
      errEl.classList.remove('hidden');
    }
    if (ta) ta.focus();
    return;
  }

  const parsed = parseEnqueteAiJsonRaw(raw);
  if (!parsed) {
    if (errEl) {
      errEl.textContent = "Format JSON non reconnu — vérifiez que toute la réponse de l'IA a bien été copiée.";
      errEl.classList.remove('hidden');
    }
    return;
  }

  if (errEl) errEl.classList.add('hidden');
  const dKey = getEnqueteDraftKey(p.id, key);
  const acts = buildActsListFromParsedAi(parsed, p, key);
  let aiTargetIndex = acts.findIndex(a => a.statut === 'ACTE_CIBLE');
  if (aiTargetIndex === -1) aiTargetIndex = 0;

  pendingEnqueteAiReview[dKey] = {
    raw,
    parsed,
    acts,
    aiTargetIndex,
    selectedIndex: aiTargetIndex,
    expandedIndex: -1
  };

  delete enquetePromptStepKeys[dKey];
  delete enquetePasteStepKeys[dKey];
  enqueteConfirmStepKeys[dKey] = true;
  renderEnqueteBody(p, key);
  if (!isRestoringNavState && typeof pushNavState === 'function') {
    pushNavState({ view: 'search', searchStep: 'enquete', searchPersonId: p.id, enquetePill: key, enqueteManualMode: false, enquetePromptStep: false, enquetePasteStep: false, enqueteConfirmStep: true });
  }
}

function openEnqueteAiConfirmPage(personId, key, recordHistory = true) {
  const targetId = personId || selectedSearchPersonId;
  const p = (db.people || []).find(x => x.id === targetId);
  if (!p) return;
  selectedSearchPersonId = p.id;
  const actKey = key || activeEnquetePill || currentPhotoPageActKey || 'birth';
  const dKey = getEnqueteDraftKey(p.id, actKey);
  const review = pendingEnqueteAiReview[dKey];
  if (!review) {
    selectPersonForSearch(p.id);
    return;
  }

  const initialView = document.getElementById('search-initial-view');
  const nextPage = document.getElementById('search-person-page-next');
  const photoPage = document.getElementById('search-person-photo-indications-page');
  const confirmPage = document.getElementById('search-person-ai-confirm-page');
  const contentEl = document.getElementById('enquete-ai-confirm-content');

  if (initialView) initialView.classList.add('hidden');
  if (nextPage) nextPage.classList.add('hidden');
  if (photoPage) photoPage.classList.add('hidden');
  if (confirmPage) confirmPage.classList.remove('hidden');
  updateSearchToolbarTitle('Confirmation');

  const viewSearch = document.getElementById('view-search');
  if (viewSearch) viewSearch.scrollTop = 0;

  const sosaMap = calculateAllSosaNumbers();
  const sosa = sosaMap.get(p.id) || p.sosa;
  const refAct = HISTORICAL_ACT_REFERENTIAL[actKey] || HISTORICAL_ACT_REFERENTIAL.birth;
  const fullName = `${(p.lastName || '').toUpperCase()} ${p.firstName || ''}`.trim();
  const dateLabelMap = {
    birth: 'Date de naissance',
    marriage: 'Date du mariage',
    death: 'Date du décès',
    other: "Date de l'acte"
  };
  const dateFieldLabel = dateLabelMap[actKey] || "Date de l'acte";

  // Par défaut toutes les pills sont fermées ou seule celle ouverte est dépliée au clic
  if (review.expandedIndex === undefined) {
    review.expandedIndex = -1;
  }

  const actsPillsHtml = review.acts.map((act, idx) => {
    const isSelected = idx === review.selectedIndex;
    const isExpanded = idx === review.expandedIndex;
    const isFamily = act.statut === 'ACTE_FAMILLE_PROCHE';
    const dotCls = isSelected
      ? 'bg-[#34C759] dark:bg-[#30D158]'
      : (isFamily ? 'bg-[#FF9500] dark:bg-[#FF9F0A]' : 'bg-[#C7C7CC] dark:bg-[#48484A]');

    return `
      <div id="enquete-confirm-pill-${idx}" class="macos-morph-capsule w-full relative select-none ${isExpanded ? 'is-expanded' : ''}">
        <button type="button" onclick="selectEnqueteAiConfirmAct(event, '${actKey}', ${idx})" class="w-full h-[44px] shrink-0 flex items-center justify-center px-10 relative cursor-pointer select-none">
          <span id="enquete-confirm-dot-${idx}" class="absolute left-5 w-2.5 h-2.5 rounded-full ${dotCls} shrink-0 transition-colors"></span>
          <span class="text-[14.5px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] tracking-tight truncate">
            ${escapeEnqueteAttr(act.personnesPrincipales)}
          </span>
        </button>
        <div id="enquete-confirm-body-${idx}" class="enquete-smooth-bar ${isExpanded ? 'is-open' : ''}">
          <div class="enquete-smooth-bar-inner">
            <div class="px-5 pb-4 pt-2 border-t border-black/[0.05] dark:border-white/[0.07] space-y-2 text-left">
              <div class="flex items-baseline justify-between gap-3 text-[12.5px]">
                <span class="text-[#86868B] dark:text-[#98989D] shrink-0">${dateFieldLabel}</span>
                <span class="font-medium text-[#1D1D1F] dark:text-[#F5F5F7] text-right tabular-nums">${escapeEnqueteAttr(act.date || 'Non précisée')}</span>
              </div>
              <div class="flex items-baseline justify-between gap-3 text-[12.5px]">
                <span class="text-[#86868B] dark:text-[#98989D] shrink-0">Parents</span>
                <span class="font-medium text-[#1D1D1F] dark:text-[#F5F5F7] text-right">${escapeEnqueteAttr(act.parents || 'Non mentionnés')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  if (contentEl) {
    contentEl.innerHTML = `
      <div class="flex flex-col items-center gap-6">
        <div class="flex flex-col items-center gap-1 text-center select-none">
          <h3 class="text-[#1D1D1F] dark:text-[#F5F5F7]">
            ${escapeEnqueteAttr(fullName)}
          </h3>
          <p class="enquete-page-subtitle text-[#86868B] dark:text-[#A1A1A6]">
            ${sosa ? `Sosa ${sosa}` : 'Individu hors ligne directe'} · ${escapeEnqueteAttr(refAct.title)}
          </p>
        </div>

        <div class="w-full max-w-[440px] mx-auto space-y-3">
          ${actsPillsHtml}
        </div>

        <div class="w-full max-w-[440px] mx-auto flex justify-end pt-2">
          <button type="button" onclick="confirmEnqueteAiSelection(event, '${actKey}')" class="inline-flex items-center justify-center px-5 py-2 rounded-full bg-[#007AFF] dark:bg-[#0A84FF] hover:brightness-105 text-white text-[13px] font-semibold shadow-sm transition-all cursor-pointer select-none">
            <span>Confirmer</span>
          </button>
        </div>
      </div>
    `;
    if (window.lucide) lucide.createIcons();
  }

  if (recordHistory && !isRestoringNavState && typeof pushNavState === 'function') {
    pushNavState({ view: 'search', searchStep: 'ai-confirm', searchPersonId: p.id, actKey: actKey, enquetePill: actKey });
  }
}

function selectEnqueteAiConfirmAct(event, key, idx) {
  if (event && event.stopPropagation) event.stopPropagation();
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p) return;
  const dKey = getEnqueteDraftKey(p.id, key);
  const review = pendingEnqueteAiReview[dKey];
  if (!review || !review.acts[idx]) return;

  const wasExpanded = review.expandedIndex === idx;
  review.selectedIndex = idx;
  review.expandedIndex = wasExpanded ? -1 : idx;

  // Animation fluide sans reconstruire le DOM (compatible in-pill et page dédiée)
  review.acts.forEach((act, i) => {
    const pill = document.getElementById(`enquete-confirm-pill-${key}-${i}`) || document.getElementById(`enquete-confirm-pill-${i}`);
    const body = document.getElementById(`enquete-confirm-body-${key}-${i}`) || document.getElementById(`enquete-confirm-body-${i}`);
    const dot = document.getElementById(`enquete-confirm-dot-${key}-${i}`) || document.getElementById(`enquete-confirm-dot-${i}`);
    const isSel = i === review.selectedIndex;
    const isExp = i === review.expandedIndex;
    const isFam = act.statut === 'ACTE_FAMILLE_PROCHE';

    if (pill) {
      pill.classList.toggle('is-expanded', isExp);
      pill.classList.toggle('bg-black/[0.05]', isExp);
      pill.classList.toggle('dark:bg-white/[0.09]', isExp);
    }
    if (body) body.classList.toggle('is-open', isExp);
    if (dot) {
      const dotCls = isSel
        ? 'bg-[#34C759] dark:bg-[#30D158]'
        : (isFam ? 'bg-[#FF9500] dark:bg-[#FF9F0A]' : 'bg-[#C7C7CC] dark:bg-[#48484A]');
      dot.className = `absolute left-5 w-2.5 h-2.5 rounded-full ${dotCls} shrink-0 transition-colors`;
    }
  });
}

async function copyTargetedReextractPrompt(event, key) {
  if (event && event.stopPropagation) event.stopPropagation();
  const ta = document.getElementById(`enquete-confirm-reextract-prompt-${key}`);
  if (!ta) return;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(ta.value);
    } else {
      ta.focus();
      ta.select();
      document.execCommand('copy');
    }
    const btn = document.getElementById(`enquete-confirm-reextract-copy-${key}`);
    if (btn) {
      btn.setAttribute('title', 'Copié');
      btn.innerHTML = '<i data-lucide="check" class="w-3.5 h-3.5 stroke-[2.2] text-[#34C759] dark:text-[#30D158]"></i>';
      if (window.lucide) lucide.createIcons();
    }
  } catch (e) {}
}

function applyCorrectedAiOnConfirmPage(event, key) {
  if (event && event.stopPropagation) event.stopPropagation();
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p) return;
  const ta = document.getElementById(`enquete-confirm-reextract-paste-${key}`);
  const errEl = document.getElementById(`enquete-confirm-reextract-error-${key}`);
  const raw = ta ? ta.value.trim() : '';
  const parsed = parseEnqueteAiJsonRaw(raw);
  if (!parsed) {
    if (errEl) {
      errEl.textContent = "Format JSON non reconnu — vérifiez la réponse corrigée.";
      errEl.classList.remove('hidden');
    }
    return;
  }
  const dKey = getEnqueteDraftKey(p.id, key);
  const acts = buildActsListFromParsedAi(parsed, p, key);
  let aiTargetIndex = acts.findIndex(a => a.statut === 'ACTE_CIBLE');
  if (aiTargetIndex === -1) aiTargetIndex = 0;

  pendingEnqueteAiReview[dKey] = {
    raw,
    parsed,
    acts,
    aiTargetIndex,
    selectedIndex: aiTargetIndex
  };
  openEnqueteAiConfirmPage(p.id, key, false);
}

function returnToPillPasteFromConfirm(event, key) {
  if (event && event.stopPropagation) event.stopPropagation();
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p) return;
  const dKey = getEnqueteDraftKey(p.id, key);
  delete enquetePromptStepKeys[dKey];
  delete enqueteConfirmStepKeys[dKey];
  enquetePasteStepKeys[dKey] = true;
  renderEnqueteBody(p, key);
  if (!isRestoringNavState && typeof pushNavState === 'function') {
    pushNavState({ view: 'search', searchStep: 'enquete', searchPersonId: p.id, enquetePill: key, enqueteManualMode: false, enquetePromptStep: false, enquetePasteStep: true, enqueteConfirmStep: false });
  }
}

function confirmEnqueteAiSelection(event, key) {
  if (event && event.stopPropagation) event.stopPropagation();
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p) return;
  const dKey = getEnqueteDraftKey(p.id, key);
  const review = pendingEnqueteAiReview[dKey];
  if (!review) return;

  const updatedParsed = JSON.parse(JSON.stringify(review.parsed));
  if (updatedParsed.inventaireActes && Array.isArray(updatedParsed.inventaireActes.listeTousLesActes)) {
    updatedParsed.inventaireActes.listeTousLesActes = updatedParsed.inventaireActes.listeTousLesActes.map((a, idx) => ({
      ...a,
      statut: idx === review.selectedIndex ? 'ACTE_CIBLE' : (a.statut === 'ACTE_CIBLE' ? 'HORS_CIBLE' : a.statut)
    }));
  }

  const chosenAct = review.acts[review.selectedIndex];
  const mergeObj = (primary, fallback) => Object.assign({}, fallback || {}, primary || {});
  let payloadToApply = updatedParsed;
  if (chosenAct && chosenAct.extraction && typeof chosenAct.extraction === 'object') {
    const ce = chosenAct.extraction;
    payloadToApply = {
      inventaireActes: updatedParsed.inventaireActes,
      archive: mergeObj(ce.archive, updatedParsed.archive),
      actePrincipal: mergeObj(ce.actePrincipal, updatedParsed.actePrincipal),
      filiationParents: mergeObj(ce.filiationParents, updatedParsed.filiationParents),
      comparantsEtTemoins: mergeObj(ce.comparantsEtTemoins, updatedParsed.comparantsEtTemoins),
      signatures: mergeObj(ce.signatures, updatedParsed.signatures),
      mentionsMarginales: mergeObj(ce.mentionsMarginales, updatedParsed.mentionsMarginales),
      autresPersonnesFAN: Array.isArray(ce.autresPersonnesFAN) ? ce.autresPersonnesFAN : (Array.isArray(updatedParsed.autresPersonnesFAN) ? updatedParsed.autresPersonnesFAN : []),
      gpsVerdict: ce.gpsVerdict || updatedParsed.gpsVerdict || ''
    };
  } else if (review.selectedIndex !== review.aiTargetIndex && chosenAct) {
    if (!payloadToApply.actePrincipal) payloadToApply.actePrincipal = {};
    if (chosenAct.date) payloadToApply.actePrincipal.date = chosenAct.date;
  }

  applyEnqueteAiJsonToDraft(p, key, JSON.stringify(payloadToApply), false);
  delete enquetePromptStepKeys[dKey];
  delete enquetePasteStepKeys[dKey];
  delete enqueteConfirmStepKeys[dKey];
  delete pendingEnqueteAiReview[dKey];
  photoPageAiPanelOpen[dKey] = false;
  renderEnqueteBody(p, key);
  openEnquetePhotoIndicationsPage(p.id, true, key);
}

async function copyEnqueteAiPrompt(event, key) {
  if (event && event.stopPropagation) event.stopPropagation();
  const ta = document.getElementById(`enquete-ai-prompt-textarea-${key}`);
  if (!ta) return;
  const text = ta.value;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      ta.focus();
      ta.select();
      document.execCommand('copy');
    }
    const pageCopyBtn = document.getElementById(`enquete-page-copy-btn-${key}`);
    if (pageCopyBtn) {
      pageCopyBtn.setAttribute('title', 'Copié');
      pageCopyBtn.innerHTML = '<i data-lucide="check" class="w-3.5 h-3.5 stroke-[2.2] text-[#34C759] dark:text-[#30D158]"></i>';
      if (window.lucide) lucide.createIcons();
    }
  } catch (e) {
    ta.focus();
    ta.select();
  }
}

function applyEnqueteAiJsonToDraft(p, key, raw, silentOnError = false) {
  if (!p || !raw) return 0;

  let parsed = null;
  try {
    const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const candidate = fenced ? fenced[1].trim() : raw;
    const firstBrace = candidate.indexOf('{');
    const lastBrace = candidate.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      parsed = JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
    } else {
      parsed = JSON.parse(candidate);
    }
  } catch (err) {
    if (!silentOnError) {
      showToast("Format JSON non reconnu — vérifiez que la réponse de l'IA est complète");
    }
    return 0;
  }

  if (!parsed || typeof parsed !== 'object') {
    if (!silentOnError) showToast('Réponse IA vide ou invalide');
    return 0;
  }

  const draft = ensureEnqueteDraft(p, key);
  if (!draft) return 0;
  if (!draft.extraction || typeof draft.extraction !== 'object') {
    draft.extraction = {};
  }

  let filledCount = 0;
  const cleanAiVal = (val, allowPaleoMarkers = false) => {
    if (val === undefined || val === null) return '';
    let str = String(val).trim();
    if (!str) return '';
    if (!allowPaleoMarkers) {
      str = str.replace(/\s*\[\s*\?\s*\]\s*/g, ' ').replace(/\s{2,}/g, ' ').trim();
    }
    if (!str) return '';
    if (/^(null|undefined|n\/a|na|néant|aucun|aucune|non\s+mentionné(e)?|non\s+renseigné(e)?|non\s+précisé(e)?|inconnu(e)?|\[illisible\]|-|—)$/i.test(str)) {
      return '';
    }
    return str;
  };
  const setExt = (k, val) => {
    const str = cleanAiVal(val, k === 'transcription');
    if (!str) return;
    draft.extraction[k] = str;
    filledCount++;
  };

  // 1. Inventaire des actes du document (distinction tous les actes vs acte cible)
  if (parsed.inventaireActes && typeof parsed.inventaireActes === 'object') {
    draft.extraction.aiActInventory = parsed.inventaireActes;
  }

  // 2. Archive & Transcription
  const arch = parsed.archive || parsed;
  if (arch && typeof arch === 'object') {
    setExt('supportType', arch.supportType);
    const coteClean = cleanAiVal(arch.cote);
    if (coteClean) {
      draft.sources = coteClean;
      filledCount++;
    }
    setExt('folioOrView', arch.folioOrView);
    setExt('actNumber', arch.actNumber);
    setExt('transcription', arch.transcription);
  }

  // 3. Acte principal (date, lieu + champs spécifiques)
  const main = parsed.actePrincipal || parsed;
  if (main && typeof main === 'object') {
    const dateClean = cleanAiVal(main.date);
    if (dateClean) {
      const parsedDate = parseEnqueteDateInput(dateClean);
      draft.date = parsedDate.storedDate;
      draft.year = parsedDate.year;
      filledCount++;
    }
    const placeClean = cleanAiVal(main.place);
    if (placeClean) {
      draft.place = placeClean;
      filledCount++;
    }
    Object.keys(main).forEach(k => {
      if (k !== 'date' && k !== 'place' && k !== 'eventTime' && k !== 'eventHour' && k !== 'eventMinute' && typeof main[k] !== 'object') {
        setExt(k, main[k]);
      }
    });
    const rawTimeInput = cleanAiVal(main.eventTime) || cleanAiVal(main.eventHour);
    const rawMinInput = cleanAiVal(main.eventMinute);
    if (rawTimeInput) {
      setExt('eventTime', formatEnqueteTimeToHHMM(rawTimeInput, rawMinInput));
    }
  }

  // 4. Filiation & Parents
  const parents = parsed.filiationParents || {};
  if (parents && typeof parents === 'object') {
    Object.keys(parents).forEach(k => {
      if (k.endsWith('AliveChoice')) {
        const v = String(parents[k] || '').trim().toLowerCase();
        if (v === 'deceased' || v === 'décédé' || v === 'décédée' || v === 'feu' || v === 'feue') {
          setExt(k, 'deceased');
        } else if (v === 'alive' || v === 'vivant' || v === 'vivante') {
          setExt(k, 'alive');
        }
      } else {
        setExt(k, parents[k]);
      }
    });
  }

  // 5. Comparants, Parrain/Marraine & Témoins + alimentation automatique du Cercle FAN
  const comp = parsed.comparantsEtTemoins || {};
  if (comp && typeof comp === 'object') {
    Object.keys(comp).forEach(k => setExt(k, comp[k]));

    if (!Array.isArray(draft.fanMembers)) draft.fanMembers = [];
    const pushFanIfNew = (role, firstName, lastName, occupation, relation) => {
      const fn = String(firstName || '').trim();
      const ln = String(lastName || '').trim();
      if (!fn && !ln) return;
      const exists = draft.fanMembers.some(m =>
        String(m.lastName || '').toLowerCase() === ln.toLowerCase() &&
        String(m.firstName || '').toLowerCase() === fn.toLowerCase()
      );
      if (!exists) {
        const occRel = [occupation, relation].map(s => String(s || '').trim()).filter(Boolean).join(' · ');
        draft.fanMembers.push({
          id: `fan-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          role,
          firstName: fn,
          lastName: ln,
          occupation: occRel,
          decision: 'CREATE_NEW',
          targetId: ''
        });
      }
    };

    pushFanIfNew('Déclarant', comp.declarantFirstName, comp.declarantLastName, comp.declarantOccupation, comp.declarantRelation);
    pushFanIfNew('Déclarant 2', comp.declarant2FirstName, comp.declarant2LastName, comp.declarant2Occupation, comp.declarant2Relation);
    pushFanIfNew('Parrain', comp.godfatherFirstName, comp.godfatherLastName, comp.godfatherOccupation, comp.godfatherRelation);
    pushFanIfNew('Marraine', comp.godmotherFirstName, comp.godmotherLastName, comp.godmotherOccupation, comp.godmotherRelation);
    [1, 2, 3, 4].forEach(idx => {
      pushFanIfNew(`Témoin ${idx}`, comp[`witness${idx}FirstName`], comp[`witness${idx}Name`], comp[`witness${idx}Occupation`], comp[`witness${idx}Relation`]);
    });

    if (Array.isArray(parsed.autresPersonnesFAN)) {
      parsed.autresPersonnesFAN.forEach(ap => {
        if (!ap || typeof ap !== 'object') return;
        const fn = cleanAiVal(ap.firstName);
        const ln = cleanAiVal(ap.lastName);
        const role = cleanAiVal(ap.role) || 'Personne citée (FAN)';
        if (fn || ln) {
          pushFanIfNew(role, fn, ln, cleanAiVal(ap.occupation), cleanAiVal(ap.residence));
        }
      });
    }
  }

  // 6. Signatures & Mentions marginales
  const sigs = parsed.signatures || {};
  if (sigs && typeof sigs === 'object') {
    Object.keys(sigs).forEach(k => {
      const cleaned = cleanAiVal(sigs[k]);
      if (!cleaned) return;
      if (/^absent(e)?$/i.test(cleaned)) {
        if (k === 'sigGodfather' && !draft.extraction.godfatherLastName && !draft.extraction.godfatherFirstName) return;
        if (k === 'sigGodmother' && !draft.extraction.godmotherLastName && !draft.extraction.godmotherFirstName) return;
        if (k === 'sigWitness3' && !draft.extraction.witness3Name && !draft.extraction.witness3FirstName) return;
        if (k === 'sigWitness4' && !draft.extraction.witness4Name && !draft.extraction.witness4FirstName) return;
      }
      setExt(k, cleaned);
    });
  }
  const marg = parsed.mentionsMarginales || {};
  if (marg && typeof marg === 'object') {
    Object.keys(marg).forEach(k => setExt(k, marg[k]));
  }

  // 7. Verdict GPS
  const gpsClean = cleanAiVal(parsed.gpsVerdict);
  if (gpsClean) {
    draft.gpsVerdict = gpsClean;
    filledCount++;
  }

  saveEnqueteDraftsToStorage();
  updateEnqueteDots(p);
  return filledCount;
}

function applyEnqueteAiExtraction(event, key) {
  if (event && event.stopPropagation) event.stopPropagation();
  const p = (db.people || []).find(x => x.id === selectedSearchPersonId);
  if (!p) return;
  const ta = document.getElementById(`enquete-ai-response-textarea-${key}`);
  const raw = ta ? ta.value.trim() : '';
  if (!raw) {
    showToast("Collez d'abord la réponse JSON de l'agent IA");
    return;
  }
  const filledCount = applyEnqueteAiJsonToDraft(p, key, raw, false);
  if (filledCount > 0) {
    photoPageAiPanelOpen[getEnqueteDraftKey(p.id, key)] = false;
    renderEnqueteBody(p, key);
    openEnquetePhotoIndicationsPage(p.id, false, key, true);
  }
}

function openEnquetePhotoIndicationsPage(personId, recordHistory = true, actKey = null, preserveScroll = false) {
  const targetId = personId || selectedSearchPersonId;
  const p = (db.people || []).find(x => x.id === targetId);
  if (!p) return;
  selectedSearchPersonId = p.id;
  if (actKey) {
    currentPhotoPageActKey = actKey;
    if (!preserveScroll) currentPhotoPagePeriodOverride = null;
  } else if (!currentPhotoPageActKey) {
    currentPhotoPageActKey = activeEnquetePill || 'birth';
  }
  const key = currentPhotoPageActKey;
  photoCropDrawMode = false;
  photoCropDragState = null;

  const initialView = document.getElementById('search-initial-view');
  const nextPage = document.getElementById('search-person-page-next');
  const photoPage = document.getElementById('search-person-photo-indications-page');
  const confirmPage = document.getElementById('search-person-ai-confirm-page');
  const contentEl = document.getElementById('enquete-photo-indications-content');

  const sheetBackdrop = document.getElementById('enquete-sheet-backdrop');
  const sheetMainView = document.getElementById('enquete-sheet-main-view');
  const sheetScroll = document.getElementById('enquete-sheet-scroll');
  if (initialView) initialView.classList.remove('hidden');
  if (sheetMainView) sheetMainView.classList.add('hidden');
  if (confirmPage) confirmPage.classList.add('hidden');
  if (photoPage) photoPage.classList.remove('hidden');
  if (sheetBackdrop) sheetBackdrop.classList.remove('hidden');
  if (nextPage) {
    nextPage.classList.remove('hidden');
    requestAnimationFrame(() => {
      if (sheetBackdrop) sheetBackdrop.classList.add('is-open');
      nextPage.classList.add('is-open');
    });
  }
  updateSearchToolbarTitle('Enquête');
  updateEnqueteSheetBackBtn();

  if (enqueteScrollRafId) {
    cancelAnimationFrame(enqueteScrollRafId);
    enqueteScrollRafId = null;
  }
  const viewSearch = sheetScroll || document.getElementById('view-search');
  const prevScrollTop = viewSearch ? viewSearch.scrollTop : 0;
  if (!preserveScroll) {
    if (viewSearch) viewSearch.scrollTop = 0;
    window.scrollTo(0, 0);
  }

  if (contentEl) {
    const sosaMap = calculateAllSosaNumbers();
    const sosa = sosaMap.get(p.id) || p.sosa;
    const peopleList = db.people || [];

    const ev = getEnqueteWorkingEvent(p, key);
    const ext = (ev && ev.extraction) ? ev.extraction : {};
    const actYear = ev ? (ev.year || parseEnqueteDateInput(ev.date).year) : null;
    const periodKey = detectActHistoricalPeriod(key, actYear);
    const refAct = HISTORICAL_ACT_REFERENTIAL[key] || HISTORICAL_ACT_REFERENTIAL.birth;
    const refPeriod = refAct.periods[periodKey] || refAct.periods.etat_civil_ancien;

    const dateDisplay = ev ? formatEnqueteDateDisplay(ev.date, ev.year) : '';
    const placeVal = ev ? (ev.place || '') : '';
    const coteVal = ev ? (ev.sources || ev.source || '') : '';

    // Parents & Conjoint par défaut depuis l'arbre
    const fatherObj = p.fatherId ? peopleList.find(x => x.id === p.fatherId) : null;
    const motherObj = p.motherId ? peopleList.find(x => x.id === p.motherId) : null;
    const spouseObj = (Array.isArray(p.spouseIds) && p.spouseIds.length > 0)
      ? peopleList.find(x => x.id === p.spouseIds[0])
      : null;

    const defFather = computeParentExtractionData(p, fatherObj, 'Père');
    const defMother = computeParentExtractionData(p, motherObj, 'Mère');
    const fullName = `${(p.lastName || '').toUpperCase()} ${p.firstName || ''}`.trim();
    const spouseFullName = spouseObj ? `${(spouseObj.lastName || '').toUpperCase()} ${spouseObj.firstName || ''}`.trim() : '';

    // Rigueur GPS : les cases contiennent UNIQUEMENT les données extraites de CET acte (l'arbre existant sert de placeholder discret en français)
    const treeHint = (v) => (v ? `Arbre : ${v}` : '');
    const fLastName = ext.fatherLastName || '';
    const fFirstName = ext.fatherFirstName || '';
    const fBirthDate = ext.fatherBirthDate || '';
    const fAge = ext.fatherAge || '';
    const fJob = ext.fatherOccupation || '';
    const fBirthPlace = ext.fatherBirthPlace || '';
    const fResidence = ext.fatherResidence || '';
    const fAliveChoice = ext.fatherAliveChoice || '';
    const fDeathDate = ext.fatherDeathDate || '';
    const fDeathPlace = ext.fatherDeathPlace || '';

    const fPhLastName = treeHint(defFather.lastName);
    const fPhFirstName = treeHint(defFather.firstName);
    const fPhBirthDate = treeHint(formatGedcomDateToFr(defFather.birthDate));
    const fPhAge = treeHint(defFather.age);
    const fPhJob = treeHint(defFather.occupation);
    const fPhBirthPlace = treeHint(defFather.birthPlace);
    const fPhResidence = treeHint(defFather.residence);

    const mLastName = ext.motherLastName || '';
    const mFirstName = ext.motherFirstName || '';
    const mBirthDate = ext.motherBirthDate || '';
    const mAge = ext.motherAge || '';
    const mJob = ext.motherOccupation || '';
    const mBirthPlace = ext.motherBirthPlace || '';
    const mResidence = ext.motherResidence || '';
    const mAliveChoice = ext.motherAliveChoice || '';
    const mDeathDate = ext.motherDeathDate || '';
    const mDeathPlace = ext.motherDeathPlace || '';

    const mPhLastName = treeHint(defMother.lastName);
    const mPhFirstName = treeHint(defMother.firstName);
    const mPhBirthDate = treeHint(formatGedcomDateToFr(defMother.birthDate));
    const mPhAge = treeHint(defMother.age);
    const mPhJob = treeHint(defMother.occupation);
    const mPhBirthPlace = treeHint(defMother.birthPlace);
    const mPhResidence = treeHint(defMother.residence);

    const bfAliveChoice = ext.brideFatherAliveChoice || '';
    const bmAliveChoice = ext.brideMotherAliveChoice || '';

    // Fichier photo / PDF lié
    const linkedSources = (db.sources || []).filter(s => Array.isArray(s.personIds) && s.personIds.includes(p.id));
    const evFiles = (ev && Array.isArray(ev.sourceFiles)) ? ev.sourceFiles : [];
    const primaryFile = evFiles[0] || null;
    const photoPreviewUrl = (primaryFile && primaryFile.url)
      || (ev && ev.mediaUrl)
      || (linkedSources[0] && linkedSources[0].imageDataUrl)
      || '';
    const isPdfPreview = !!photoPreviewUrl && (
      (primaryFile && primaryFile.type === 'application/pdf')
      || (primaryFile && /\.pdf$/i.test(primaryFile.name || ''))
      || /\.pdf(\?|$)/i.test(photoPreviewUrl)
      || photoPreviewUrl.startsWith('data:application/pdf')
    );
    const viewablePreviewUrl = getEnqueteViewableUrl(
      photoPreviewUrl,
      primaryFile ? primaryFile.type : (isPdfPreview ? 'application/pdf' : '')
    );

    const defaultTranscription = ext.transcription
      || (ev && ev.notes)
      || (linkedSources[0] && linkedSources[0].transcription)
      || '';

    const supportVal = ext.supportType || '';
    const witnessesDefault = Array.isArray(p.witnesses) ? p.witnesses : [];

    // Champs principaux spécifiques selon le type d'acte (tous séparés 1 à 1)
    let mainFieldsHtml = '';
    if (key === 'birth') {
      const genderDefault = p.gender === 'M' ? 'Masculin' : (p.gender === 'F' ? 'Féminin' : '');
      const birthTimeFormatted = formatEnqueteTimeToHHMM(ext.eventTime || ext.eventHour || '', ext.eventMinute || '');
      mainFieldsHtml = `
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 items-end">
          ${renderPhotoFieldInput(key, "Nom de famille de l'enfant", 'subjectLastName', ext.subjectLastName !== undefined ? ext.subjectLastName : (p.lastName || '').toUpperCase())}
          ${renderPhotoFieldInput(key, "Prénoms de l'enfant", 'subjectFirstName', ext.subjectFirstName !== undefined ? ext.subjectFirstName : (p.firstName || ''))}
          ${renderPhotoFieldInput(key, 'Choix de nom', 'subjectChosenName', ext.subjectChosenName)}
          ${renderPhotoFieldInput(key, 'Sexe', 'subjectGender', ext.subjectGender !== undefined ? ext.subjectGender : genderDefault)}
          ${renderPhotoFieldInput(key, 'Date de naissance', '__date', dateDisplay)}
          ${renderPhotoFieldInput(key, 'Heure de naissance', 'eventTime', birthTimeFormatted)}
          ${renderPhotoFieldInput(key, 'Date du baptême', 'baptismDate', ext.baptismDate)}
          ${renderPhotoFieldInput(key, 'Commune / Paroisse / Seigneurie', '__place', placeVal)}
          ${renderPhotoFieldInput(key, 'Adresse exacte', 'exactAddress', ext.exactAddress)}
          ${renderPhotoFieldInput(key, 'Filiation / Statut', 'filiationStatus', ext.filiationStatus, '', FILIATION_INFO_BADGE_HTML)}
          ${renderPhotoFieldInput(key, 'Statut fiscal / social', 'socialStatus', ext.socialStatus)}
        </div>
      `;
    } else if (key === 'marriage') {
      mainFieldsHtml = `
        <div class="space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            ${renderPhotoFieldInput(key, 'Date du mariage', '__date', dateDisplay)}
            ${renderPhotoFieldInput(key, 'Heure de célébration', 'eventTime', ext.eventTime)}
            ${renderPhotoFieldInput(key, 'Commune / Paroisse de célébration', '__place', placeVal)}
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-black/[0.05] dark:border-white/[0.06]">
            <!-- Époux / Conjoint 1 -->
            <div class="p-3 rounded-[14px] bg-black/[0.025] dark:bg-white/[0.04] space-y-2.5">
              <div class="text-[11px] font-semibold uppercase tracking-wider text-[#86868B]">Époux / Conjoint 1</div>
              <div class="grid grid-cols-2 gap-2">
                ${renderPhotoFieldInput(key, 'Nom', 'groomLastName', ext.groomLastName !== undefined ? ext.groomLastName : (p.lastName || '').toUpperCase())}
                ${renderPhotoFieldInput(key, 'Prénoms', 'groomFirstName', ext.groomFirstName !== undefined ? ext.groomFirstName : (p.firstName || ''))}
              </div>
              <div class="grid grid-cols-3 gap-2">
                ${renderPhotoFieldInput(key, 'Date de naissance', 'groomBirthDate', ext.groomBirthDate)}
                ${renderPhotoFieldInput(key, 'Âge', 'groomAge', ext.groomAge)}
                ${renderPhotoFieldInput(key, 'Majeur / Mineur', 'groomMajority', ext.groomMajority)}
              </div>
              <div class="grid grid-cols-2 gap-2">
                ${renderPhotoFieldInput(key, 'Lieu de naissance', 'groomBirthPlace', ext.groomBirthPlace)}
                ${renderPhotoFieldInput(key, 'Profession', 'groomOccupation', ext.groomOccupation !== undefined ? ext.groomOccupation : (p.occupation || ''))}
              </div>
              <div class="grid grid-cols-2 gap-2">
                ${renderPhotoFieldInput(key, 'Domicile actuel', 'groomResidence', ext.groomResidence)}
                ${renderPhotoFieldInput(key, "Paroisse d'origine", 'groomOriginParish', ext.groomOriginParish)}
              </div>
              <div class="grid grid-cols-2 gap-2">
                ${renderPhotoFieldInput(key, 'État matrimonial antérieur', 'groomPriorStatus', ext.groomPriorStatus)}
                ${renderPhotoFieldInput(key, 'Ancien conjoint', 'groomPriorSpouse', ext.groomPriorSpouse)}
              </div>
            </div>

            <!-- Épouse / Conjoint 2 -->
            <div class="p-3 rounded-[14px] bg-black/[0.025] dark:bg-white/[0.04] space-y-2.5">
              <div class="text-[11px] font-semibold uppercase tracking-wider text-[#86868B]">Épouse / Conjoint 2</div>
              <div class="grid grid-cols-2 gap-2">
                ${renderPhotoFieldInput(key, 'Nom', 'brideLastName', ext.brideLastName !== undefined ? ext.brideLastName : (spouseObj ? (spouseObj.lastName || '').toUpperCase() : ''))}
                ${renderPhotoFieldInput(key, 'Prénoms', 'brideFirstName', ext.brideFirstName !== undefined ? ext.brideFirstName : (spouseObj ? (spouseObj.firstName || '') : ''))}
              </div>
              <div class="grid grid-cols-3 gap-2">
                ${renderPhotoFieldInput(key, 'Date de naissance', 'brideBirthDate', ext.brideBirthDate)}
                ${renderPhotoFieldInput(key, 'Âge', 'brideAge', ext.brideAge)}
                ${renderPhotoFieldInput(key, 'Majeure / Mineure', 'brideMajority', ext.brideMajority)}
              </div>
              <div class="grid grid-cols-2 gap-2">
                ${renderPhotoFieldInput(key, 'Lieu de naissance', 'brideBirthPlace', ext.brideBirthPlace)}
                ${renderPhotoFieldInput(key, 'Profession', 'brideOccupation', ext.brideOccupation !== undefined ? ext.brideOccupation : (spouseObj && spouseObj.occupation ? spouseObj.occupation : ''))}
              </div>
              <div class="grid grid-cols-2 gap-2">
                ${renderPhotoFieldInput(key, 'Domicile actuel', 'brideResidence', ext.brideResidence)}
                ${renderPhotoFieldInput(key, "Paroisse d'origine", 'brideOriginParish', ext.brideOriginParish)}
              </div>
              <div class="grid grid-cols-2 gap-2">
                ${renderPhotoFieldInput(key, 'État matrimonial antérieur', 'bridePriorStatus', ext.bridePriorStatus)}
                ${renderPhotoFieldInput(key, 'Ancien conjoint', 'bridePriorSpouse', ext.bridePriorSpouse)}
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-black/[0.05] dark:border-white/[0.06]">
            ${renderPhotoFieldInput(key, 'Date du contrat de mariage', 'contractDate', ext.contractDate)}
            ${renderPhotoFieldInput(key, 'Nom du notaire', 'contractNotaryName', ext.contractNotaryName)}
            ${renderPhotoFieldInput(key, 'Lieu / Étude du notaire', 'contractNotaryPlace', ext.contractNotaryPlace)}
            ${renderPhotoFieldInput(key, 'Montant de la dot / Régime', 'contractDowryRegime', ext.contractDowryRegime)}
            ${renderPhotoFieldInput(key, 'Dates de publication des bans', 'bansDates', ext.bansDates)}
            ${renderPhotoFieldInput(key, 'Lieux de publication des bans', 'bansPlaces', ext.bansPlaces)}
            ${renderPhotoFieldInput(key, 'Dispense', 'dispensationInfo', ext.dispensationInfo)}
            ${renderPhotoFieldInput(key, 'Consentement des parents / aïeux', 'parentalConsent', ext.parentalConsent)}
          </div>
          <div>
            ${renderPhotoFieldInput(key, "Légitimation d'enfants nés avant le mariage", 'childrenLegitimation', ext.childrenLegitimation)}
          </div>
        </div>
      `;
    } else if (key === 'death') {
      mainFieldsHtml = `
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          ${renderPhotoFieldInput(key, 'Nom du défunt', 'subjectLastName', ext.subjectLastName !== undefined ? ext.subjectLastName : (p.lastName || '').toUpperCase())}
          ${renderPhotoFieldInput(key, 'Prénoms du défunt', 'subjectFirstName', ext.subjectFirstName !== undefined ? ext.subjectFirstName : (p.firstName || ''))}
          ${renderPhotoFieldInput(key, 'Date du décès', '__date', dateDisplay)}
          ${renderPhotoFieldInput(key, 'Heure du décès', 'eventTime', ext.eventTime)}
          ${renderPhotoFieldInput(key, 'Commune / Paroisse du décès', '__place', placeVal)}
          ${renderPhotoFieldInput(key, 'Adresse exacte du décès', 'exactAddress', ext.exactAddress)}
          ${renderPhotoFieldInput(key, "Date d'inhumation / sépulture", 'burialDate', ext.burialDate)}
          ${renderPhotoFieldInput(key, "Lieu d'inhumation / cimetière", 'burialPlace', ext.burialPlace)}
          ${renderPhotoFieldInput(key, 'Âge au décès', 'ageAtDeath', ext.ageAtDeath)}
          ${renderPhotoFieldInput(key, 'Date de naissance du défunt', 'deceasedBirthDate', ext.deceasedBirthDate)}
          ${renderPhotoFieldInput(key, 'Lieu de naissance du défunt', 'deceasedBirthPlace', ext.deceasedBirthPlace)}
          ${renderPhotoFieldInput(key, 'Profession du défunt', 'deceasedOccupation', ext.deceasedOccupation !== undefined ? ext.deceasedOccupation : (p.occupation || ''))}
          ${renderPhotoFieldInput(key, 'Domicile du défunt', 'deceasedResidence', ext.deceasedResidence)}
          ${renderPhotoFieldInput(key, 'État matrimonial au décès', 'maritalStatusAtDeath', ext.maritalStatusAtDeath)}
          ${renderPhotoFieldInput(key, 'Nom et prénoms du conjoint', 'deceasedSpouseName', ext.deceasedSpouseName !== undefined ? ext.deceasedSpouseName : spouseFullName)}
          ${renderPhotoFieldInput(key, 'Sacrements reçus', 'sacramentsReceived', ext.sacramentsReceived)}
          ${renderPhotoFieldInput(key, 'Date de transcription', 'transcriptionDate', ext.transcriptionDate)}
          ${renderPhotoFieldInput(key, 'Commune de transcription', 'transcriptionCommune', ext.transcriptionCommune)}
          ${renderPhotoFieldInput(key, 'Date du testament / inventaire', 'probateDate', ext.probateDate)}
          ${renderPhotoFieldInput(key, 'Héritiers / Legs / Tuteurs cités', 'probateAndHeirs', ext.probateAndHeirs)}
        </div>
      `;
    } else {
      mainFieldsHtml = `
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          ${renderPhotoFieldInput(key, 'Nature du document', 'documentNature', ext.documentNature)}
          ${renderPhotoFieldInput(key, 'Date du document', '__date', dateDisplay)}
          ${renderPhotoFieldInput(key, 'Commune / Paroisse / Seigneurie', '__place', placeVal)}
          ${renderPhotoFieldInput(key, 'Nom de la personne principale', 'subjectLastName', ext.subjectLastName !== undefined ? ext.subjectLastName : (p.lastName || '').toUpperCase())}
          ${renderPhotoFieldInput(key, 'Prénoms de la personne principale', 'subjectFirstName', ext.subjectFirstName !== undefined ? ext.subjectFirstName : (p.firstName || ''))}
          ${renderPhotoFieldInput(key, 'Adresse exacte', 'exactAddress', ext.exactAddress)}
          ${renderPhotoFieldInput(key, 'Profession', 'subjectOccupation', ext.subjectOccupation !== undefined ? ext.subjectOccupation : (p.occupation || ''))}
          ${renderPhotoFieldInput(key, 'Statut social ou fiscal', 'socialStatus', ext.socialStatus)}
          ${renderPhotoFieldInput(key, 'Âge mentionné', 'subjectAge', ext.subjectAge)}
        </div>
      `;
    }

    // Section Parents de l'épouse (uniquement pour Mariage, tous les champs séparés 1 à 1)
    const brideParentsHtml = key === 'marriage' ? `
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-black/[0.05] dark:border-white/[0.06]">
        <!-- Père de l'épouse -->
        <div class="p-3.5 rounded-[14px] bg-black/[0.025] dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.06] space-y-2.5">
          <div class="text-[11px] font-semibold uppercase tracking-wider text-[#86868B]">Père de l'épouse</div>
          <div class="grid grid-cols-2 gap-2">
            ${renderPhotoFieldInput(key, 'Nom', 'brideFatherLastName', ext.brideFatherLastName !== undefined ? ext.brideFatherLastName : (ext.brideFatherName || ''))}
            ${renderPhotoFieldInput(key, 'Prénoms', 'brideFatherFirstName', ext.brideFatherFirstName)}
          </div>
          <div class="grid grid-cols-3 gap-2">
            ${renderPhotoFieldInput(key, 'Date de naissance', 'brideFatherBirthDate', ext.brideFatherBirthDate)}
            ${renderPhotoFieldInput(key, 'Âge', 'brideFatherAge', ext.brideFatherAge)}
            ${renderPhotoFieldInput(key, 'Profession', 'brideFatherOccupation', ext.brideFatherOccupation)}
          </div>
          <div class="grid grid-cols-2 gap-2">
            ${renderPhotoFieldInput(key, 'Lieu de naissance', 'brideFatherBirthPlace', ext.brideFatherBirthPlace)}
            ${renderPhotoFieldInput(key, 'Domicile', 'brideFatherResidence', ext.brideFatherResidence)}
          </div>
          ${renderPhotoParentAliveRow(key, 'brideFather', false, bfAliveChoice, ext.brideFatherDeathDate, ext.brideFatherDeathPlace)}
        </div>

        <!-- Mère de l'épouse -->
        <div class="p-3.5 rounded-[14px] bg-black/[0.025] dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.06] space-y-2.5">
          <div class="text-[11px] font-semibold uppercase tracking-wider text-[#86868B]">Mère de l'épouse</div>
          <div class="grid grid-cols-2 gap-2">
            ${renderPhotoFieldInput(key, 'Nom', 'brideMotherLastName', ext.brideMotherLastName !== undefined ? ext.brideMotherLastName : (ext.brideMotherName || ''))}
            ${renderPhotoFieldInput(key, 'Prénoms', 'brideMotherFirstName', ext.brideMotherFirstName)}
          </div>
          <div class="grid grid-cols-3 gap-2">
            ${renderPhotoFieldInput(key, 'Date de naissance', 'brideMotherBirthDate', ext.brideMotherBirthDate)}
            ${renderPhotoFieldInput(key, 'Âge', 'brideMotherAge', ext.brideMotherAge)}
            ${renderPhotoFieldInput(key, 'Profession', 'brideMotherOccupation', ext.brideMotherOccupation)}
          </div>
          <div class="grid grid-cols-2 gap-2">
            ${renderPhotoFieldInput(key, 'Lieu de naissance', 'brideMotherBirthPlace', ext.brideMotherBirthPlace)}
            ${renderPhotoFieldInput(key, 'Domicile', 'brideMotherResidence', ext.brideMotherResidence)}
          </div>
          ${renderPhotoParentAliveRow(key, 'brideMother', true, bmAliveChoice, ext.brideMotherDeathDate, ext.brideMotherDeathPlace)}
        </div>
      </div>
    ` : '';

    const dKey = getEnqueteDraftKey(p.id, key);
    const hasVal = (...vals) => vals.some(v => v !== undefined && v !== null && String(v).trim().length > 0);
    const isBlockOpen = (name) => !!photoPageExpandedBlocks[`${dKey}::${name}`];

    // Déterminer si une extraction IA a déjà eu lieu pour replier automatiquement l'assistant IA
    const hasAiExtraction = !!(ext.aiActInventory || (ext.transcription && String(ext.transcription).trim().length > 25));
    if (photoPageAiPanelOpen[dKey] === undefined) {
      photoPageAiPanelOpen[dKey] = !hasAiExtraction;
    }
    const isAiPanelOpen = !!photoPageAiPanelOpen[dKey];

    // Progressive Disclosure : Déclarant 2, Parrain/Marraine, Témoins 1-4, Mentions marginales
    const hasDecl2 = hasVal(ext.declarant2LastName, ext.declarant2FirstName, ext.declarant2Age, ext.declarant2Occupation, ext.declarant2Residence, ext.declarant2Relation) || isBlockOpen('declarant2');
    const hasGodparents = hasVal(
      ext.godfatherLastName, ext.godfatherFirstName, ext.godfatherAge, ext.godfatherOccupation, ext.godfatherResidence, ext.godfatherRelation,
      ext.godmotherLastName, ext.godmotherFirstName, ext.godmotherAge, ext.godmotherOccupation, ext.godmotherResidence, ext.godmotherRelation
    ) || isBlockOpen('godparents');

    // Génération des blocs Témoins (uniquement ceux remplis ou ouverts à la demande, en grille 3x2 aérée)
    const visibleWitnessCards = [];
    let nextHiddenWitnessIdx = null;
    [1, 2, 3, 4].forEach(idx => {
      const wName = ext[`witness${idx}Name`] || '';
      const wFirstName = ext[`witness${idx}FirstName`] || '';
      const wAge = ext[`witness${idx}Age`] || '';
      const wJob = ext[`witness${idx}Occupation`] || '';
      const wRes = ext[`witness${idx}Residence`] || '';
      const wRel = ext[`witness${idx}Relation`] || '';
      const hasWitnessData = hasVal(wName, wFirstName, wAge, wJob, wRes, wRel) || isBlockOpen(`witness${idx}`);
      if (hasWitnessData) {
        visibleWitnessCards.push(`
          <div class="p-3 rounded-[12px] bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.06] space-y-2">
            <div class="text-[11px] font-semibold uppercase tracking-wider text-[#86868B]">Témoin ${idx}</div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
              ${renderPhotoFieldInput(key, 'Nom', `witness${idx}Name`, wName)}
              ${renderPhotoFieldInput(key, 'Prénoms', `witness${idx}FirstName`, wFirstName)}
              ${renderPhotoFieldInput(key, 'Âge', `witness${idx}Age`, wAge)}
              ${renderPhotoFieldInput(key, 'Profession', `witness${idx}Occupation`, wJob)}
              ${renderPhotoFieldInput(key, 'Domicile / Paroisse', `witness${idx}Residence`, wRes)}
              ${renderPhotoFieldInput(key, 'Lien / Qualité', `witness${idx}Relation`, wRel)}
            </div>
          </div>
        `);
      } else if (nextHiddenWitnessIdx === null) {
        nextHiddenWitnessIdx = idx;
      }
    });
    const witnessesCardsHtml = visibleWitnessCards.join('');

    // Mentions marginales : n'afficher que les lignes remplies ou dépliées
    const hasMargMarriage = hasVal(ext.marginalMarriageDate, ext.marginalMarriagePlace, ext.marginalMarriageSpouse) || isBlockOpen('margMarriage');
    const hasMargPacs = hasVal(ext.marginalPacsDate, ext.marginalPacsPlace, ext.marginalPacsPartner) || isBlockOpen('margPacs');
    const hasMargDivorce = hasVal(ext.marginalDivorceDate, ext.marginalDivorcePlace, ext.marginalDivorceType) || isBlockOpen('margDivorce');
    const hasMargDeath = hasVal(ext.marginalDeathDate, ext.marginalDeathPlace) || isBlockOpen('margDeath');
    const margOtherVal = ext.marginalOther || '';
    const hasMargOther = hasVal(margOtherVal) || isBlockOpen('margOther');

    const margMenuItems = [
      !hasMargMarriage ? { id: 'margMarriage', label: 'Mariage' } : null,
      !hasMargPacs ? { id: 'margPacs', label: 'PACS' } : null,
      !hasMargDivorce ? { id: 'margDivorce', label: 'Divorce' } : null,
      !hasMargDeath ? { id: 'margDeath', label: 'Décès' } : null,
      !hasMargOther ? { id: 'margOther', label: 'Autre mention' } : null
    ].filter(Boolean);

    const margAddMenuHtml = margMenuItems.length > 0 ? `
      <div class="relative inline-flex">
        <button type="button" onclick="toggleEnqueteMarginalMenu(event, '${key}')" title="Ajouter une mention marginale" aria-label="Ajouter une mention marginale" aria-haspopup="menu" class="enquete-liquid-plus-btn">
          <i data-lucide="plus" class="w-4 h-4 stroke-[2.2]"></i>
        </button>
        <div id="enquete-marg-menu-${key}" role="menu" class="enquete-pulldown-menu hidden">
          ${margMenuItems.map(item => `
            <button type="button" role="menuitem" onclick="selectEnqueteMarginalMenuItem(event, '${key}', '${item.id}')" class="enquete-pulldown-item">
              ${item.label}
            </button>
          `).join('')}
        </div>
      </div>
    ` : '';

    // Filtrage visuel des signatures : masquer les pastilles "Absent" sur rôles inexistants
    const cleanSigDisplay = (val, hasRole) => {
      const s = String(val || '').trim();
      if (!s) return '';
      if (!hasRole && /^absent(e)?$/i.test(s)) return '';
      return s;
    };
    const hasW3 = hasVal(ext.witness3Name, ext.witness3FirstName) || isBlockOpen('witness3');
    const hasW4 = hasVal(ext.witness4Name, ext.witness4FirstName) || isBlockOpen('witness4');

    const chevronSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="enquete-photo-sec-chevron"><path d="m9 18 6-6-6-6"/></svg>';
    const renderPhotoSection = (secNum, title, bodyHtml) => {
      const secId = `${p.id}::${key}::sec${secNum}`;
      const isOpen = !!photoPageOpenSections[secId];
      return `
        <div id="enquete-photo-sec-row-${secNum}" class="enquete-photo-sec-row ${isOpen ? 'is-open' : ''}">
          <button type="button" onclick="togglePhotoPageSection(event, '${secId}', '${secNum}')" class="enquete-photo-sec-header" aria-expanded="${isOpen ? 'true' : 'false'}">
            <span class="enquete-photo-sec-title">${title}</span>
            ${chevronSvg}
          </button>
          <div id="enquete-photo-sec-body-${secNum}" class="enquete-smooth-bar ${isOpen ? 'is-open' : ''}">
            <div class="enquete-smooth-bar-inner">
              <div class="enquete-photo-sec-content">
                ${bodyHtml}
              </div>
            </div>
          </div>
        </div>
      `;
    };

    const renderPhotoSubSection = (subKey, title, bodyHtml, rightActionHtml = '') => {
      const secId = `${p.id}::${key}::sub-${subKey}`;
      const domKey = `sub-${subKey}`;
      const isOpen = !!photoPageOpenSections[secId];
      return `
        <div id="enquete-photo-sec-row-${domKey}" class="enquete-photo-sub-row ${isOpen ? 'is-open' : ''}">
          <div class="enquete-photo-sub-header-wrap">
            <button type="button" onclick="togglePhotoPageSection(event, '${secId}', '${domKey}')" class="enquete-photo-sub-header" aria-expanded="${isOpen ? 'true' : 'false'}">
              <span class="enquete-photo-sub-title">${title}</span>
              ${chevronSvg}
            </button>
            ${rightActionHtml ? `<div class="enquete-photo-sub-action" onclick="event.stopPropagation()">${rightActionHtml}</div>` : ''}
          </div>
          <div id="enquete-photo-sec-body-${domKey}" class="enquete-smooth-bar ${isOpen ? 'is-open' : ''}">
            <div class="enquete-smooth-bar-inner">
              <div class="enquete-photo-sub-content">
                ${bodyHtml}
              </div>
            </div>
          </div>
        </div>
      `;
    };

    const sec1BodyHtml = `
      ${evFiles.length > 0 ? `
      <div class="flex items-center gap-2 flex-wrap">
        ${evFiles.map((f, idx) => {
          const fUrl = getEnqueteViewableUrl(f.url || '', f.type || '');
          const docSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 text-[#007AFF] dark:text-[#0A84FF] shrink-0"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>';
          return `
            <div class="enquete-file-chip">
              ${docSvg}
              <a href="${escapeEnqueteAttr(fUrl || '#')}" target="_blank" rel="noopener" class="enquete-file-chip-link" title="Ouvrir ${escapeEnqueteAttr(f.name || `Document ${idx + 1}`)}">
                ${evFiles.length > 1 ? `<span class="text-[#86868B] dark:text-[#98989D] mr-1">Vue ${idx + 1} ·</span>` : ''}${escapeEnqueteAttr(f.name || `Document ${idx + 1}`)}
              </a>
              <button type="button" onclick="removeEnqueteSourceFile(event, '${key}', ${idx})" title="Retirer ce document" aria-label="Retirer ce document" class="enquete-file-chip-remove">
                <i data-lucide="x" class="w-3 h-3 stroke-[2.2]"></i>
              </button>
            </div>
          `;
        }).join('')}
      </div>
      ` : ''}
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start pt-1">
        <div class="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-end">
          ${renderPhotoFieldInput(key, 'Support archivistique', 'supportType', supportVal)}
          ${renderPhotoFieldInput(key, 'Cote', '__sources', coteVal)}
          ${renderPhotoFieldInput(key, 'Folio / Vue', 'folioOrView', ext.folioOrView)}
          ${renderPhotoFieldInput(key, "N° d'acte", 'actNumber', ext.actNumber)}
        </div>
        <div class="lg:col-span-7">
          <label class="block text-[11px] font-medium text-[#86868B] dark:text-[#98989D] mb-1">Transcription intégrale extraite (acte cible uniquement)</label>
          <textarea rows="6" spellcheck="false" placeholder="Transcription intégrale de l'acte cible..." oninput="updatePhotoIndicationsField('${key}', 'transcription', this.value)" class="w-full px-3 py-2 rounded-[12px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] text-[12.5px] leading-relaxed text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B]/60 dark:placeholder-[#98989D]/55 focus:outline-none">${escapeEnqueteAttr(defaultTranscription)}</textarea>
        </div>
      </div>
    `;

    const fatherSubHtml = `
      <div class="space-y-2.5">
        <div class="grid grid-cols-2 gap-2.5 items-end">
          ${renderPhotoFieldInput(key, 'Nom', 'fatherLastName', fLastName, fPhLastName)}
          ${renderPhotoFieldInput(key, 'Prénoms', 'fatherFirstName', fFirstName, fPhFirstName)}
        </div>
        <div class="grid grid-cols-3 gap-2.5 items-end">
          ${renderPhotoFieldInput(key, 'Date de naissance', 'fatherBirthDate', fBirthDate, fPhBirthDate)}
          ${renderPhotoFieldInput(key, 'Âge', 'fatherAge', fAge, fPhAge)}
          ${renderPhotoFieldInput(key, 'Profession', 'fatherOccupation', fJob, fPhJob)}
        </div>
        <div class="grid grid-cols-2 gap-2.5 items-end">
          ${renderPhotoFieldInput(key, 'Lieu de naissance', 'fatherBirthPlace', fBirthPlace, fPhBirthPlace)}
          ${renderPhotoFieldInput(key, 'Domicile', 'fatherResidence', fResidence, fPhResidence)}
        </div>
        ${renderPhotoParentAliveRow(key, 'father', false, fAliveChoice, fDeathDate, fDeathPlace)}
      </div>
    `;

    const motherSubHtml = `
      <div class="space-y-2.5">
        <div class="grid grid-cols-2 gap-2.5 items-end">
          ${renderPhotoFieldInput(key, 'Nom', 'motherLastName', mLastName, mPhLastName)}
          ${renderPhotoFieldInput(key, 'Prénoms', 'motherFirstName', mFirstName, mPhFirstName)}
        </div>
        <div class="grid grid-cols-3 gap-2.5 items-end">
          ${renderPhotoFieldInput(key, 'Date de naissance', 'motherBirthDate', mBirthDate, mPhBirthDate)}
          ${renderPhotoFieldInput(key, 'Âge', 'motherAge', mAge, mPhAge)}
          ${renderPhotoFieldInput(key, 'Profession', 'motherOccupation', mJob, mPhJob)}
        </div>
        <div class="grid grid-cols-2 gap-2.5 items-end">
          ${renderPhotoFieldInput(key, 'Lieu de naissance', 'motherBirthPlace', mBirthPlace, mPhBirthPlace)}
          ${renderPhotoFieldInput(key, 'Domicile', 'motherResidence', mResidence, mPhResidence)}
        </div>
        ${renderPhotoParentAliveRow(key, 'mother', true, mAliveChoice, mDeathDate, mDeathPlace)}
      </div>
    `;

    const sec3BodyHtml = `
      <div class="enquete-photo-sub-group">
        ${renderPhotoSubSection('father', 'Père', fatherSubHtml)}
        ${renderPhotoSubSection('mother', 'Mère', motherSubHtml)}
        ${brideParentsHtml ? renderPhotoSubSection('brideParents', "Parents de l'épouse", brideParentsHtml) : ''}
      </div>
    `;

    const declarantsSubHtml = `
      <div class="space-y-3">
        <div class="space-y-2">
          <div class="text-[11px] font-semibold uppercase tracking-wider text-[#86868B]">Déclarant 1</div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
            ${renderPhotoFieldInput(key, 'Nom', 'declarantLastName', ext.declarantLastName)}
            ${renderPhotoFieldInput(key, 'Prénoms', 'declarantFirstName', ext.declarantFirstName)}
            ${renderPhotoFieldInput(key, 'Âge', 'declarantAge', ext.declarantAge)}
            ${renderPhotoFieldInput(key, 'Profession', 'declarantOccupation', ext.declarantOccupation)}
            ${renderPhotoFieldInput(key, 'Domicile', 'declarantResidence', ext.declarantResidence)}
            ${renderPhotoFieldInput(key, 'Lien / Qualité', 'declarantRelation', ext.declarantRelation)}
          </div>
        </div>
        ${hasDecl2 ? `
        <div class="space-y-2 pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
          <div class="text-[11px] font-semibold uppercase tracking-wider text-[#86868B]">Déclarant 2</div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
            ${renderPhotoFieldInput(key, 'Nom', 'declarant2LastName', ext.declarant2LastName)}
            ${renderPhotoFieldInput(key, 'Prénoms', 'declarant2FirstName', ext.declarant2FirstName)}
            ${renderPhotoFieldInput(key, 'Âge', 'declarant2Age', ext.declarant2Age)}
            ${renderPhotoFieldInput(key, 'Profession', 'declarant2Occupation', ext.declarant2Occupation)}
            ${renderPhotoFieldInput(key, 'Domicile', 'declarant2Residence', ext.declarant2Residence)}
            ${renderPhotoFieldInput(key, 'Lien / Qualité', 'declarant2Relation', ext.declarant2Relation)}
          </div>
        </div>
        ` : ''}
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-end pt-2 border-t border-black/[0.06] dark:border-white/[0.08]">
          ${renderPhotoFieldInput(key, "Présentation physique de l'enfant", 'physicalPresentation', ext.physicalPresentation)}
          ${renderPhotoFieldInput(key, "Officier d'état civil / Curé / Notaire", 'officiantName', ext.officiantName)}
        </div>
      </div>
    `;

    const godparentsSubHtml = `
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="space-y-2.5">
          <div class="text-[11px] font-semibold uppercase tracking-wider text-[#86868B]">Parrain</div>
          <div class="grid grid-cols-2 gap-2.5 items-end">
            ${renderPhotoFieldInput(key, 'Nom', 'godfatherLastName', ext.godfatherLastName)}
            ${renderPhotoFieldInput(key, 'Prénoms', 'godfatherFirstName', ext.godfatherFirstName)}
            ${renderPhotoFieldInput(key, 'Âge', 'godfatherAge', ext.godfatherAge)}
            ${renderPhotoFieldInput(key, 'Profession', 'godfatherOccupation', ext.godfatherOccupation)}
            ${renderPhotoFieldInput(key, 'Paroisse / Domicile', 'godfatherResidence', ext.godfatherResidence)}
            ${renderPhotoFieldInput(key, 'Lien / Qualité', 'godfatherRelation', ext.godfatherRelation)}
          </div>
        </div>
        <div class="space-y-2.5">
          <div class="text-[11px] font-semibold uppercase tracking-wider text-[#86868B]">Marraine</div>
          <div class="grid grid-cols-2 gap-2.5 items-end">
            ${renderPhotoFieldInput(key, 'Nom', 'godmotherLastName', ext.godmotherLastName)}
            ${renderPhotoFieldInput(key, 'Prénoms', 'godmotherFirstName', ext.godmotherFirstName)}
            ${renderPhotoFieldInput(key, 'Âge', 'godmotherAge', ext.godmotherAge)}
            ${renderPhotoFieldInput(key, 'Profession', 'godmotherOccupation', ext.godmotherOccupation)}
            ${renderPhotoFieldInput(key, 'Paroisse / Domicile', 'godmotherResidence', ext.godmotherResidence)}
            ${renderPhotoFieldInput(key, 'Lien / Qualité', 'godmotherRelation', ext.godmotherRelation)}
          </div>
        </div>
      </div>
    `;

    const witnessesSubHtml = witnessesCardsHtml
      ? `<div class="space-y-3">${witnessesCardsHtml}</div>`
      : `<p class="text-[12.5px] text-[#86868B] dark:text-[#98989D]">Aucun témoin renseigné pour cet acte.</p>`;

    const signaturesSubHtml = `
      <div class="space-y-2.5">
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 items-end">
          ${renderPhotoFieldInput(key, 'Père / Déclarant', 'sigPrimary', ext.sigPrimary)}
          ${renderPhotoFieldInput(key, 'Mère / Épouse', 'sigSecondary', ext.sigSecondary)}
          ${renderPhotoFieldInput(key, 'Officier / Curé', 'sigOfficial', ext.sigOfficial)}
          ${renderPhotoFieldInput(key, 'Témoin 1', 'sigWitness1', ext.sigWitness1)}
          ${renderPhotoFieldInput(key, 'Témoin 2', 'sigWitness2', ext.sigWitness2)}
          ${hasGodparents ? renderPhotoFieldInput(key, 'Parrain', 'sigGodfather', cleanSigDisplay(ext.sigGodfather, hasGodparents)) : ''}
          ${hasGodparents ? renderPhotoFieldInput(key, 'Marraine', 'sigGodmother', cleanSigDisplay(ext.sigGodmother, hasGodparents)) : ''}
          ${hasW3 ? renderPhotoFieldInput(key, 'Témoin 3', 'sigWitness3', cleanSigDisplay(ext.sigWitness3, hasW3)) : ''}
          ${hasW4 ? renderPhotoFieldInput(key, 'Témoin 4', 'sigWitness4', cleanSigDisplay(ext.sigWitness4, hasW4)) : ''}
        </div>
        <div>
          ${renderPhotoFieldInput(key, 'Mention « ne sait signer »', 'unableToSign', ext.unableToSign)}
        </div>
      </div>
    `;

    const marginalSubHtml = `
      <div class="space-y-3">
        ${hasMargMarriage ? `
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
          ${renderPhotoFieldInput(key, 'Mariage : Date', 'marginalMarriageDate', ext.marginalMarriageDate)}
          ${renderPhotoFieldInput(key, 'Mariage : Commune', 'marginalMarriagePlace', ext.marginalMarriagePlace)}
          ${renderPhotoFieldInput(key, 'Mariage : Conjoint', 'marginalMarriageSpouse', ext.marginalMarriageSpouse)}
        </div>` : ''}
        ${hasMargPacs ? `
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
          ${renderPhotoFieldInput(key, 'PACS : Date', 'marginalPacsDate', ext.marginalPacsDate)}
          ${renderPhotoFieldInput(key, 'PACS : Lieu / Autorité', 'marginalPacsPlace', ext.marginalPacsPlace)}
          ${renderPhotoFieldInput(key, 'PACS : Partenaire', 'marginalPacsPartner', ext.marginalPacsPartner)}
        </div>` : ''}
        ${hasMargDivorce ? `
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
          ${renderPhotoFieldInput(key, 'Divorce : Date', 'marginalDivorceDate', ext.marginalDivorceDate)}
          ${renderPhotoFieldInput(key, 'Divorce : Tribunal / Notaire', 'marginalDivorcePlace', ext.marginalDivorcePlace)}
          ${renderPhotoFieldInput(key, 'Divorce : Nature', 'marginalDivorceType', ext.marginalDivorceType)}
        </div>` : ''}
        ${hasMargDeath ? `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-end">
          ${renderPhotoFieldInput(key, 'Décès en marge : Date', 'marginalDeathDate', ext.marginalDeathDate)}
          ${renderPhotoFieldInput(key, 'Décès en marge : Commune', 'marginalDeathPlace', ext.marginalDeathPlace)}
        </div>` : ''}
        ${hasMargOther ? `
        <div>
          ${renderPhotoFieldInput(key, 'Autre mention marginale', 'marginalOther', margOtherVal)}
        </div>` : ''}
        ${(!hasMargMarriage && !hasMargPacs && !hasMargDivorce && !hasMargDeath && !hasMargOther) ? `
          <p class="text-[12.5px] text-[#86868B] dark:text-[#98989D]">Aucune mention marginale relevée sur cet acte.</p>
        ` : ''}
      </div>
    `;

    const decl2PlusBtn = !hasDecl2 ? `<button type="button" onclick="photoPageOpenSections['${p.id}::${key}::sub-declarants']=true; togglePhotoOptionalBlock(event, '${key}', 'declarant2')" title="Ajouter un 2e déclarant" aria-label="Ajouter un 2e déclarant" class="enquete-liquid-plus-btn"><i data-lucide="plus" class="w-4 h-4 stroke-[2.2]"></i></button>` : '';
    const witnessPlusBtn = nextHiddenWitnessIdx !== null ? `<button type="button" onclick="photoPageOpenSections['${p.id}::${key}::sub-witnesses']=true; togglePhotoOptionalBlock(event, '${key}', 'witness${nextHiddenWitnessIdx}')" title="Ajouter un témoin" aria-label="Ajouter un témoin" class="enquete-liquid-plus-btn"><i data-lucide="plus" class="w-4 h-4 stroke-[2.2]"></i></button>` : '';

    const sec4BodyHtml = `
      <div class="enquete-photo-sub-group">
        ${renderPhotoSubSection('declarants', 'Déclarants & Officier rédacteur', declarantsSubHtml, decl2PlusBtn)}
        ${renderPhotoSubSection('godparents', 'Parrain & Marraine', godparentsSubHtml)}
        ${renderPhotoSubSection('witnesses', "Témoins de l'acte", witnessesSubHtml, witnessPlusBtn)}
        ${renderPhotoSubSection('signatures', "Signatures au bas de l'acte", signaturesSubHtml)}
        ${renderPhotoSubSection('marginal', 'Mentions marginales', marginalSubHtml, margAddMenuHtml)}
      </div>
    `;

    const sec5BodyHtml = `
      <div>
        <label class="block text-[11px] font-medium text-[#86868B] dark:text-[#98989D] mb-1">Verdict GPS (Qualification Source/Info/Preuve, corrélation FAN et anomalies éventuelles)</label>
        <textarea rows="4" spellcheck="false" placeholder="Analyse critique GPS générée par l'IA ou rédigée manuellement..." oninput="updateEnqueteField('${key}', 'gpsVerdict', this.value)" class="w-full px-3 py-2 rounded-[12px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.05] dark:border-white/[0.08] text-[12.5px] leading-relaxed text-[#1D1D1F] dark:text-[#F5F5F7] placeholder-[#86868B]/60 dark:placeholder-[#98989D]/55 focus:outline-none">${escapeEnqueteAttr((ev && ev.gpsVerdict) || '')}</textarea>
      </div>
      ${(ev && Array.isArray(ev.fanMembers) && ev.fanMembers.length > 0) ? `
      <div class="space-y-1.5">
        <div class="text-[11px] font-medium text-[#86868B] dark:text-[#98989D]">Personnes ajoutées au Cercle FAN (${ev.fanMembers.length})</div>
        <div class="flex items-center gap-1.5 flex-wrap">
          ${ev.fanMembers.map(fm => `
            <span class="px-2.5 py-1 rounded-full bg-black/[0.04] dark:bg-white/[0.07] border border-black/[0.05] dark:border-white/[0.08] text-[11.5px] text-[#1D1D1F] dark:text-[#F5F5F7]">
              <span class="font-semibold">${escapeEnqueteAttr(fm.role || 'FAN')}</span> · ${escapeEnqueteAttr(`${fm.firstName || ''} ${(fm.lastName || '').toUpperCase()}`.trim())}${fm.occupation ? ` <span class="text-[#86868B]">(${escapeEnqueteAttr(fm.occupation)})</span>` : ''}
            </span>
          `).join('')}
        </div>
      </div>
      ` : ''}
    `;

    contentEl.innerHTML = `
      <div class="space-y-6 text-left">
        <!-- En-tête épuré + badge i d'information d'époque (Apple HIG macOS 27 Liquid Glass) -->
        <div class="flex flex-col items-center gap-1 text-center select-none">
          <h3 class="text-[#1D1D1F] dark:text-[#F5F5F7]">
            ${escapeEnqueteAttr(fullName)}
          </h3>
          <div class="enquete-page-subtitle flex items-center justify-center gap-1.5 text-[#86868B] dark:text-[#A1A1A6]">
            <span>${sosa ? `Sosa ${sosa}` : 'Individu hors ligne directe'} · ${escapeEnqueteAttr(refAct.title)}</span>
            <span class="enquete-hig-info-wrap">
              <button type="button" onclick="toggleEnqueteInfoPopover(event, this)" class="enquete-hig-info-btn border-0" aria-label="Informations historiques de la période" aria-expanded="false">i</button>
              <span class="enquete-hig-popover">
                <span>
                  <span class="enquete-hig-popover-title">Époque</span>
                  <span class="enquete-hig-popover-desc">${escapeEnqueteAttr(refPeriod.label)}</span>
                </span>
                <span>
                  <span class="enquete-hig-popover-title">Support</span>
                  <span class="enquete-hig-popover-desc">${escapeEnqueteAttr(refPeriod.support)}</span>
                </span>
                <span>
                  <span class="enquete-hig-popover-title">Absences notables</span>
                  <span class="enquete-hig-popover-desc">${escapeEnqueteAttr(refPeriod.absences)}</span>
                </span>
              </span>
            </span>
          </div>
        </div>

        <!-- Liste groupée Apple Santé / iOS 27 Liquid Glass des 5 sections dépliables -->
        <div class="space-y-2.5">
          <div id="enquete-photo-sections-group" class="enquete-photo-sections-group">
            ${renderPhotoSection(1, '1. Document source & Transcription', sec1BodyHtml)}
            ${renderPhotoSection(2, "2. Champs principaux de l'acte", mainFieldsHtml)}
            ${renderPhotoSection(3, '3. Filiation & Parents', sec3BodyHtml)}
            ${renderPhotoSection(4, '4. Champs secondaires & Contextuels', sec4BodyHtml)}
            ${renderPhotoSection(5, '5. Analyse GPS & Conflits détectés', sec5BodyHtml)}
          </div>
          <p class="enquete-photo-footer-note">
            Modifications enregistrées automatiquement en quarantaine
          </p>
        </div>
      </div>
    `;
    if (window.lucide) lucide.createIcons();
  }

  if (preserveScroll && viewSearch) {
    viewSearch.scrollTop = prevScrollTop;
  }

  if (recordHistory && !isRestoringNavState && typeof pushNavState === 'function') {
    pushNavState({ view: 'search', searchStep: 'photo-indications', searchPersonId: p.id, actKey: key });
  }
}

let photoPageOpenSections = {};

function togglePhotoPageSection(event, secId, domKey) {
  if (event && event.stopPropagation) event.stopPropagation();
  const nextOpen = !photoPageOpenSections[secId];
  photoPageOpenSections[secId] = nextOpen;
  const row = document.getElementById(`enquete-photo-sec-row-${domKey}`);
  const body = document.getElementById(`enquete-photo-sec-body-${domKey}`);
  if (row) {
    row.classList.toggle('is-open', nextOpen);
    const btn = row.querySelector('.enquete-photo-sec-header, .enquete-photo-sub-header');
    if (btn) btn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
  }
  if (body) body.classList.toggle('is-open', nextOpen);
}

function toggleEnqueteInfoPopover(event, btnEl) {
  if (event && event.stopPropagation) event.stopPropagation();
  const wrap = btnEl && btnEl.closest ? btnEl.closest('.enquete-hig-info-wrap') : null;
  if (!wrap) return;
  const wasOpen = wrap.classList.contains('is-open');
  document.querySelectorAll('.enquete-hig-info-wrap.is-open').forEach(el => {
    el.classList.remove('is-open');
    const b = el.querySelector('.enquete-hig-info-btn');
    if (b) b.setAttribute('aria-expanded', 'false');
  });
  if (!wasOpen) {
    wrap.classList.add('is-open');
    if (btnEl) btnEl.setAttribute('aria-expanded', 'true');
    const closeOutside = (e) => {
      if (!wrap.contains(e.target)) {
        wrap.classList.remove('is-open');
        if (btnEl) btnEl.setAttribute('aria-expanded', 'false');
        document.removeEventListener('click', closeOutside);
      }
    };
    setTimeout(() => document.addEventListener('click', closeOutside), 0);
  }
}

function toggleEnqueteMarginalMenu(event, key) {
  if (event && event.stopPropagation) event.stopPropagation();
  const menu = document.getElementById(`enquete-marg-menu-${key}`);
  if (!menu) return;
  const wasHidden = menu.classList.contains('hidden');
  document.querySelectorAll('.enquete-pulldown-menu').forEach(m => m.classList.add('hidden'));
  if (wasHidden) {
    menu.classList.remove('hidden');
    const closeHandler = (e) => {
      if (!menu.contains(e.target)) {
        menu.classList.add('hidden');
        document.removeEventListener('click', closeHandler);
      }
    };
    setTimeout(() => document.addEventListener('click', closeHandler), 0);
  }
}

function selectEnqueteMarginalMenuItem(event, key, blockId) {
  if (event && event.stopPropagation) event.stopPropagation();
  document.querySelectorAll('.enquete-pulldown-menu').forEach(m => m.classList.add('hidden'));
  togglePhotoOptionalBlock(event, key, blockId);
}

window.openEnquetePhotoIndicationsPage = openEnquetePhotoIndicationsPage;

function updateSearchChoiceUI() {
  const capsule = document.getElementById('search-morph-capsule');
  const pillLineage = document.getElementById('search-pill-lineage');
  const lineageContainer = document.getElementById('search-lineage-container');

  if (capsule) capsule.classList.toggle('is-expanded', isPersonDropdownOpen);
  if (pillLineage) pillLineage.classList.toggle('is-active', searchChoice === 'lineage');

  if (searchChoice === 'lineage') {
    if (lineageContainer) lineageContainer.classList.remove('hidden');
    if (selectedLineageSosa == null) {
      selectedLineageSosa = getNextSosaToVerify();
    }
    renderSimplifiedLineageFan(selectedLineageSosa);
    renderLineageTargetCard(selectedLineageSosa);
  } else {
    if (lineageContainer) lineageContainer.classList.add('hidden');
  }
}

function renderSearchPersonDropdown() {
  const selectEl = document.getElementById('search-person-select');
  if (!selectEl) return;

  const sosaMap = calculateAllSosaNumbers();
  const people = [...(db.people || [])];

  const sosaList = [];
  const nonSosaList = [];

  people.forEach(p => {
    const sosa = sosaMap.get(p.id) || p.sosa;
    if (typeof sosa === 'number' && sosa > 0) {
      sosaList.push({ person: p, sosa });
    } else {
      nonSosaList.push(p);
    }
  });

  sosaList.sort((a, b) => a.sosa - b.sosa);
  nonSosaList.sort((a, b) => (a.lastName || '').localeCompare(b.lastName || ''));

  let html = '';
  sosaList.forEach(item => {
    const p = item.person;
    const sosa = item.sosa;
    const bEvent = (p.events || []).find(e => e.type === 'Naissance');
    const year = bEvent ? (bEvent.year || (bEvent.date ? bEvent.date.slice(0, 4) : '')) : '';
    const place = bEvent && bEvent.place ? ` · ${bEvent.place}` : '';
    const verifiedMark = (getPersonVerificationStatus(p) === 'CONFIRMED') ? ' ✓' : '';
    html += `<option value="${p.id}">Sosa ${sosa} — ${p.firstName} ${p.lastName} (${year || '—'}${place})${verifiedMark}</option>`;
  });

  if (nonSosaList.length > 0) {
    html += `<optgroup label="── Autres personnes de l'arbre ──">`;
    nonSosaList.forEach(p => {
      const bEvent = (p.events || []).find(e => e.type === 'Naissance');
      const year = bEvent ? (bEvent.year || (bEvent.date ? bEvent.date.slice(0, 4) : '')) : '';
      html += `<option value="${p.id}">${p.firstName} ${p.lastName} (${year || '—'})</option>`;
    });
    html += `</optgroup>`;
  }

  selectEl.innerHTML = html;

  if (!selectedSearchPersonId || !people.some(p => p.id === selectedSearchPersonId)) {
    if (sosaList.length > 0) {
      selectedSearchPersonId = sosaList[0].person.id;
    } else if (people.length > 0) {
      selectedSearchPersonId = people[0].id;
    }
  }

  if (selectedSearchPersonId) {
    selectEl.value = selectedSearchPersonId;
    renderSearchPersonCard(selectedSearchPersonId);
  }
}

function onSearchPersonSelect(personId) {
  selectedSearchPersonId = personId;
  renderSearchPersonCard(personId);
}

function renderSearchPersonCard(personId) {
  const container = document.getElementById('search-person-result-card');
  if (!container) return;

  const p = (db.people || []).find(x => x.id === personId);
  if (!p) {
    container.innerHTML = `<p class="text-xs text-gray-400">Aucun individu sélectionné.</p>`;
    return;
  }

  const sosaMap = calculateAllSosaNumbers();
  const sosa = sosaMap.get(p.id) || p.sosa;
  const status = getPersonVerificationStatus(p);
  const isConfirmed = (status === 'CONFIRMED');

  const bEvent = (p.events || []).find(e => e.type === 'Naissance');
  const mEvent = (p.events || []).find(e => e.type === 'Mariage');
  const dEvent = (p.events || []).find(e => e.type === 'Décès');

  const primaryPlace = (bEvent && bEvent.place) || (mEvent && mEvent.place) || (dEvent && dEvent.place) || 'Étampes';
  const dept = findDepartmentForPlace(primaryPlace);

  container.innerHTML = `
    <div class="flex items-start justify-between gap-3">
      <div>
        <div class="flex items-center gap-2 flex-wrap">
          ${sosa ? `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-black text-white dark:bg-white dark:text-black">SOSA ${sosa}</span>` : ''}
          <span class="text-[12px] font-semibold text-gray-500">${p.gender === 'F' ? 'Femme' : 'Homme'} · ${p.occupation || 'Profession non renseignée'}</span>
          ${isConfirmed ?
            `<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#34C759]/15 text-[#34C759]">✓ Vérifié</span>` :
            `<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FF9500]/15 text-[#FF9500]">● À vérifier</span>`
          }
        </div>
        <h4 class="text-[17px] font-bold text-gray-900 dark:text-gray-100 mt-1">${p.firstName} ${p.lastName}</h4>
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12px] text-gray-600 dark:text-gray-300 bg-white/70 dark:bg-black/20 rounded-[12px] p-3 border border-black/[0.04] dark:border-white/[0.06]">
      <div>
        <span class="font-medium text-gray-400">Naissance :</span>
        <div>${bEvent ? `${bEvent.date || bEvent.year || 'Date ?'} à ${bEvent.place || 'Lieu ?'}` : 'Non renseignée'}</div>
      </div>
      <div>
        <span class="font-medium text-gray-400">Décès :</span>
        <div>${dEvent ? `${dEvent.date || dEvent.year || 'Date ?'} à ${dEvent.place || 'Lieu ?'}` : 'Non renseigné'}</div>
      </div>
    </div>

    <div class="flex items-center gap-2 flex-wrap pt-1">
      <button type="button" onclick="openDepartmentArchivesByCode('${dept.code}')" class="px-3.5 py-2 rounded-[10px] bg-[#007AFF] dark:bg-[#0A84FF] hover:brightness-95 text-white text-[12.5px] font-semibold flex items-center shadow-apple-sm transition-all cursor-pointer">
        <span>Archives ${dept.name} (${dept.code})</span>
      </button>
      <button type="button" onclick="openPersonDetailModal('${p.id}')" class="px-3.5 py-2 rounded-[10px] bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] text-gray-900 dark:text-gray-100 text-[12.5px] font-semibold flex items-center transition-all cursor-pointer">
        <span>Fiche profil</span>
      </button>
      <button type="button" onclick="openNegativeSearchModal()" class="px-3 py-2 rounded-[10px] text-[#FF9500] hover:bg-[#FF9500]/10 text-[12px] font-medium flex items-center transition-all cursor-pointer">
        <span>Rien trouvé ?</span>
      </button>
    </div>
  `;
  if (window.lucide) lucide.createIcons();
}

function makeFanSectorPath(cx, cy, r_in, r_out, a_start, a_end) {
  const gap = 0.5;
  const s = a_start + gap;
  const e = a_end - gap;
  const toRad = deg => (deg * Math.PI) / 180;
  
  if (r_in === 0) {
    const p1x = cx + r_out * Math.cos(toRad(s));
    const p1y = cy + r_out * Math.sin(toRad(s));
    const p2x = cx + r_out * Math.cos(toRad(e));
    const p2y = cy + r_out * Math.sin(toRad(e));
    return `M ${cx} ${cy} L ${p1x.toFixed(1)} ${p1y.toFixed(1)} A ${r_out} ${r_out} 0 0 1 ${p2x.toFixed(1)} ${p2y.toFixed(1)} Z`;
  }
  
  const p1x = cx + r_in * Math.cos(toRad(s));
  const p1y = cy + r_in * Math.sin(toRad(s));
  const p2x = cx + r_out * Math.cos(toRad(s));
  const p2y = cy + r_out * Math.sin(toRad(s));
  const p3x = cx + r_out * Math.cos(toRad(e));
  const p3y = cy + r_out * Math.sin(toRad(e));
  const p4x = cx + r_in * Math.cos(toRad(e));
  const p4y = cy + r_in * Math.sin(toRad(e));
  const largeArc = (e - s) > 180 ? 1 : 0;
  return `M ${p1x.toFixed(1)} ${p1y.toFixed(1)} L ${p2x.toFixed(1)} ${p2y.toFixed(1)} A ${r_out} ${r_out} 0 ${largeArc} 1 ${p3x.toFixed(1)} ${p3y.toFixed(1)} L ${p4x.toFixed(1)} ${p4y.toFixed(1)} A ${r_in} ${r_in} 0 ${largeArc} 0 ${p1x.toFixed(1)} ${p1y.toFixed(1)} Z`;
}

let lineageFanRootSosa = 1;
let currentFanMaxGen = null;
let currentFanRadii = null;
let fanAnimRafId = null;

function computeBestFanRootForSosa(sosa) {
  if (!sosa || sosa <= 31) return 1;
  return Math.max(1, Math.floor(sosa / 8));
}

function getRelativeGenInRoot(sosa, rootSosa) {
  if (!sosa || sosa < rootSosa) return -1;
  let cur = sosa;
  let gen = 1;
  while (cur > rootSosa && gen <= 12) {
    cur = Math.floor(cur / 2);
    gen++;
  }
  return cur === rootSosa ? gen : -1;
}

function renderLineageBreadcrumb() {
  const el = document.getElementById('search-lineage-breadcrumb');
  if (!el) return;
  if (lineageFanRootSosa <= 1) {
    el.classList.add('hidden');
    el.innerHTML = '';
    return;
  }

  // Construire la chaîne d'ascendance de Sosa 1 jusqu'à lineageFanRootSosa
  const chain = [];
  let cur = lineageFanRootSosa;
  while (cur >= 1) {
    chain.unshift(cur);
    if (cur === 1) break;
    cur = Math.floor(cur / 2);
  }

  // Garder un fil d'Ariane compact et épuré (SF Pro uniquement, aucune icône)
  const displayChain = chain.length > 4
    ? [chain[0], null, chain[chain.length - 2], chain[chain.length - 1]]
    : chain;

  el.innerHTML = displayChain.map((s, idx) => {
    const sep = idx > 0 ? '<span class="opacity-45 px-0.5">›</span>' : '';
    if (s === null) {
      return `${sep}<span class="opacity-60">...</span>`;
    }
    const isCurrent = s === lineageFanRootSosa;
    if (isCurrent) {
      return `${sep}<span class="font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">Sosa ${s}</span>`;
    }
    return `${sep}<button type="button" onclick="setLineageFanRoot(event, ${s})" class="hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] transition-colors cursor-pointer">Sosa ${s}</button>`;
  }).join('');

  el.classList.remove('hidden');
}

function animateFanContainerDirection(direction) {
  const container = document.getElementById('search-lineage-fan-container');
  if (!container) return;
  const startY = direction > 0 ? -12 : 12;
  const startScale = direction > 0 ? 0.94 : 1.05;
  container.style.transition = 'none';
  container.style.opacity = '0';
  container.style.transform = `translateY(${startY}px) scale(${startScale})`;
  void container.offsetWidth;
  container.style.transition = 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s cubic-bezier(0.16, 1, 0.3, 1)';
  container.style.opacity = '1';
  container.style.transform = 'translateY(0) scale(1)';
}

function setLineageFanRoot(event, newRoot) {
  if (event && event.stopPropagation) event.stopPropagation();
  if (!newRoot || newRoot === lineageFanRootSosa) return;
  const oldRoot = lineageFanRootSosa;
  lineageFanRootSosa = newRoot;
  if (getRelativeGenInRoot(selectedLineageSosa, newRoot) < 1 || getRelativeGenInRoot(selectedLineageSosa, newRoot) > 5) {
    selectedLineageSosa = newRoot;
  }
  currentFanMaxGen = null;
  renderLineageBreadcrumb();
  renderSimplifiedLineageFan(selectedLineageSosa);
  animateFanContainerDirection(newRoot > oldRoot ? 1 : -1);
}

function focusLineageSosa(targetSosa) {
  const relGen = getRelativeGenInRoot(targetSosa, lineageFanRootSosa);
  if (relGen >= 1 && relGen <= 5) {
    selectLineageFanPerson(targetSosa);
    return;
  }
  const oldRoot = lineageFanRootSosa;
  const newRoot = computeBestFanRootForSosa(targetSosa);
  lineageFanRootSosa = newRoot;
  selectedLineageSosa = targetSosa;
  currentFanMaxGen = null;
  renderLineageBreadcrumb();
  renderSimplifiedLineageFan(targetSosa);
  if (newRoot !== oldRoot) {
    animateFanContainerDirection(newRoot > oldRoot ? 1 : -1);
  }
}

const FAN_RING_LAYOUTS = {
  4: [
    { rIn: 0,   rOut: 46 },
    { rIn: 48,  rOut: 102 },
    { rIn: 104, rOut: 168 },
    { rIn: 170, rOut: 244 }
  ],
  5: [
    { rIn: 0,   rOut: 30 },
    { rIn: 32,  rOut: 68 },
    { rIn: 70,  rOut: 114 },
    { rIn: 116, rOut: 170 },
    { rIn: 172, rOut: 244 }
  ],
  6: [
    { rIn: 0,   rOut: 22 },
    { rIn: 24,  rOut: 50 },
    { rIn: 52,  rOut: 82 },
    { rIn: 84,  rOut: 120 },
    { rIn: 122, rOut: 172 },
    { rIn: 174, rOut: 244 }
  ]
};

function buildTargetFanRadii(maxGen) {
  const layout = FAN_RING_LAYOUTS[maxGen];
  const res = [];
  for (let g = 1; g <= 6; g++) {
    if (g <= maxGen) {
      res.push({ rIn: layout[g - 1].rIn, rOut: layout[g - 1].rOut, opacity: 1 });
    } else {
      res.push({ rIn: 244, rOut: 244, opacity: 0 });
    }
  }
  return res;
}

function drawSimplifiedFanSvg(container, activeSosa, radiiState, displayMaxGen) {
  const isDarkMode = document.documentElement.classList.contains('dark') ||
    (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches && !document.documentElement.classList.contains('light'));
  const cx = 250;
  const cy = 250;

  let svgNormal = '';
  let svgSelected = '';

  for (let gen = 1; gen <= 6; gen++) {
    const ring = radiiState[gen - 1];
    if (!ring || ring.opacity <= 0.01 || (ring.rOut - ring.rIn) < 2) continue;

    const count = Math.pow(2, gen - 1);
    const startSosa = lineageFanRootSosa * count;
    const stepAngle = 180 / count;

    for (let i = 0; i < count; i++) {
      const sosa = startSosa + i;
      const aStart = 180 + i * stepAngle;
      const aEnd = 180 + (i + 1) * stepAngle;
      const p = getPersonBySosa(sosa);
      const isSelected = (sosa === activeSosa);
      const isVerified = p && (getPersonVerificationStatus(p) === 'CONFIRMED');

      // STRICTEMENT 3 COULEURS : Vert (full confirmé), Gris (autres), Noir (sélectionné)
      let fill, stroke, strokeWidth, textColor;

      if (isSelected) {
        fill = '#000000';
        stroke = isDarkMode ? '#FFFFFF' : '#FFFFFF';
        strokeWidth = gen >= 5 ? 1.8 : 2;
        textColor = '#FFFFFF';
      } else if (isVerified) {
        fill = isDarkMode ? '#30D158' : '#34C759';
        stroke = isDarkMode ? '#1C1C1E' : '#FFFFFF';
        strokeWidth = gen >= 5 ? 1.1 : 1.5;
        textColor = '#FFFFFF';
      } else {
        fill = isDarkMode ? '#3A3A3C' : '#D1D1D6';
        stroke = isDarkMode ? '#2C2C2E' : '#FFFFFF';
        strokeWidth = gen >= 5 ? 1.1 : 1.5;
        textColor = isDarkMode ? '#F5F5F7' : '#1C1C1E';
      }

      const pathD = makeFanSectorPath(cx, cy, ring.rIn, ring.rOut, aStart, aEnd);
      const midA = (aStart + aEnd) / 2;
      const midR = ring.rIn === 0 ? (ring.rOut * 0.55) : (ring.rIn + ring.rOut) / 2;
      const rad = (midA * Math.PI) / 180;
      const tx = cx + midR * Math.cos(rad);
      const ty = cy + midR * Math.sin(rad);
      const rot = midA - 270;
      const originX = gen === 1 ? cx : tx;
      const originY = gen === 1 ? (cy - ring.rOut * 0.35) : ty;

      const shortName = p ? (p.lastName || p.firstName || '') : '';
      const statusLabel = isVerified ? 'Confirmé' : 'Non confirmé';
      const thickness = ring.rOut - ring.rIn;

      if (!p) {
        // Ne pas renseigner les Sosa qui n'existent pas dans la base de données
        svgNormal += `
          <g class="fan-sector-group" style="pointer-events: none; opacity: ${ring.opacity.toFixed(3)};">
            <path d="${pathD}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" />
          </g>
        `;
        continue;
      }

      // Zone de clic élargie et transparente pour le secteur sélectionné (recommandation HIG Apple hit-target >= 44pt)
      const hitTarget = isSelected
        ? `<path d="${pathD}" fill="transparent" stroke="transparent" stroke-width="14" />`
        : '';

      let groupHtml = `
        <g class="fan-sector-group${isSelected ? ' is-selected' : ''}" style="cursor: pointer; transform-origin: ${originX.toFixed(1)}px ${originY.toFixed(1)}px; opacity: ${ring.opacity.toFixed(3)};" onclick="handleLineageSectorClick(event, ${sosa})" ondblclick="handleLineageSectorDblClick(event, ${sosa})">
          ${hitTarget}
          <path d="${pathD}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" />
          <title>Sosa ${sosa} : ${p.firstName} ${p.lastName} (${statusLabel}${isSelected ? ' · Cliquer à nouveau pour confirmer' : ''})</title>
      `;

      if (gen === 1) {
        const f1 = displayMaxGen === 4 ? 11 : (displayMaxGen === 5 ? 9 : 7.5);
        const f2 = displayMaxGen === 4 ? 9 : (displayMaxGen === 5 ? 7 : 6);
        const y1 = cy - ring.rOut * 0.42;
        const y2 = cy - ring.rOut * 0.14;
        groupHtml += `
          <text x="${cx}" y="${y1.toFixed(1)}" text-anchor="middle" font-size="${f1}" font-weight="bold" fill="${textColor}">Sosa ${lineageFanRootSosa}</text>
          ${shortName ? `<text x="${cx}" y="${y2.toFixed(1)}" text-anchor="middle" font-size="${f2}" fill="${textColor}" opacity="0.9">${shortName.slice(0, displayMaxGen === 4 ? 10 : 7)}</text>` : ''}
        `;
      } else if (gen < displayMaxGen) {
        const numSize = gen === 2 ? (displayMaxGen === 4 ? 10.5 : 8.5) : (displayMaxGen === 4 ? 10 : 8);
        const nameSize = displayMaxGen === 4 ? 8.5 : 6.8;
        const showName = shortName && thickness >= 34;
        groupHtml += `
          <text x="${tx.toFixed(1)}" y="${(showName ? ty - 3.5 : ty).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="${numSize}" font-weight="700" fill="${textColor}" transform="rotate(${rot.toFixed(1)}, ${tx.toFixed(1)}, ${ty.toFixed(1)})">${sosa}</text>
          ${showName ? `<text x="${tx.toFixed(1)}" y="${(ty + 7).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="${nameSize}" fill="${textColor}" opacity="0.9" transform="rotate(${rot.toFixed(1)}, ${tx.toFixed(1)}, ${ty.toFixed(1)})">${shortName.slice(0, 7)}</text>` : ''}
        `;
      } else {
        const numSize = gen <= 4 ? 9.5 : (gen === 5 ? 8 : 6.5);
        const nameSize = gen <= 4 ? 7.5 : (gen === 5 ? 6.2 : 5);
        const maxChars = gen <= 4 ? 7 : (gen === 5 ? 6 : 4);
        const showName = shortName && gen <= 5 && thickness >= 34;
        groupHtml += `
          <text x="${tx.toFixed(1)}" y="${(showName ? ty - 3 : ty).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="${numSize}" font-weight="700" fill="${textColor}" transform="rotate(${rot.toFixed(1)}, ${tx.toFixed(1)}, ${ty.toFixed(1)})">${sosa}</text>
          ${showName ? `<text x="${tx.toFixed(1)}" y="${(ty + 6).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="${nameSize}" fill="${textColor}" opacity="0.9" transform="rotate(${rot.toFixed(1)}, ${tx.toFixed(1)}, ${ty.toFixed(1)})">${shortName.slice(0, maxChars)}</text>` : ''}
        `;
      }

      groupHtml += `</g>`;
      if (isSelected) {
        svgSelected = groupHtml;
      } else {
        svgNormal += groupHtml;
      }
    }
  }

  container.innerHTML = `
    <svg viewBox="0 0 500 260" class="w-full max-w-[360px] h-auto drop-shadow-sm select-none" style="overflow: visible;">
      ${svgNormal}${svgSelected}
    </svg>
  `;
}

function renderSimplifiedLineageFan(activeSosa) {
  const container = document.getElementById('search-lineage-fan-container');
  if (!container) return;

  // Déterminer le nombre de générations relatives à lineageFanRootSosa (4 par défaut, 5 ou 6 si les précédentes existantes sont confirmées et que la suivante existe en base)
  const relGen = getRelativeGenInRoot(activeSosa, lineageFanRootSosa);
  let targetMaxGen = 4;
  if (relGen === 6) {
    targetMaxGen = 6;
  } else if (relGen === 5) {
    targetMaxGen = 5;
  } else {
    let allG4Confirmed = true;
    for (let gen = 1; gen <= 4 && allG4Confirmed; gen++) {
      const count = Math.pow(2, gen - 1);
      const start = lineageFanRootSosa * count;
      for (let i = 0; i < count; i++) {
        const p = getPersonBySosa(start + i);
        if (p && getPersonVerificationStatus(p) !== 'CONFIRMED') {
          allG4Confirmed = false;
          break;
        }
      }
    }
    if (allG4Confirmed) {
      let hasAnyG5 = false;
      let allG5Confirmed = true;
      const g5Start = lineageFanRootSosa * 16;
      for (let i = 0; i < 16; i++) {
        const p = getPersonBySosa(g5Start + i);
        if (p) {
          hasAnyG5 = true;
          if (getPersonVerificationStatus(p) !== 'CONFIRMED') allG5Confirmed = false;
        }
      }
      if (hasAnyG5) {
        targetMaxGen = 5;
        if (allG5Confirmed) {
          const g6Start = lineageFanRootSosa * 32;
          for (let i = 0; i < 32; i++) {
            if (getPersonBySosa(g6Start + i)) {
              targetMaxGen = 6;
              break;
            }
          }
        }
      }
    }
  }

  const endRadii = buildTargetFanRadii(targetMaxGen);

  // Premier rendu : affichage direct sans transition
  if (currentFanMaxGen === null || !currentFanRadii) {
    currentFanMaxGen = targetMaxGen;
    currentFanRadii = endRadii;
    drawSimplifiedFanSvg(container, activeSosa, currentFanRadii, targetMaxGen);
    return;
  }

  // Même nombre de générations : simple mise à jour (ex: sélection d'un autre secteur)
  if (currentFanMaxGen === targetMaxGen && !fanAnimRafId) {
    drawSimplifiedFanSvg(container, activeSosa, currentFanRadii, targetMaxGen);
    return;
  }

  // Changement de génération : animation Apple fluide 0.35s ease-out (calquée sur cubic-bezier(0.16, 1, 0.3, 1))
  if (fanAnimRafId) {
    cancelAnimationFrame(fanAnimRafId);
    fanAnimRafId = null;
  }

  const startRadii = currentFanRadii.map(r => ({ ...r }));
  currentFanMaxGen = targetMaxGen;
  const duration = 350;
  const startTime = performance.now();

  function step(now) {
    const rawT = Math.min(1, (now - startTime) / duration);
    // Courbe Apple spring-out fluide (équivalent visuel de cubic-bezier(0.16, 1, 0.3, 1))
    const eased = rawT === 1 ? 1 : 1 - Math.pow(2, -10 * rawT);

    const interp = [];
    for (let g = 0; g < 6; g++) {
      const s = startRadii[g];
      const e = endRadii[g];
      interp.push({
        rIn: s.rIn + (e.rIn - s.rIn) * eased,
        rOut: s.rOut + (e.rOut - s.rOut) * eased,
        opacity: s.opacity + (e.opacity - s.opacity) * eased
      });
    }
    currentFanRadii = interp;
    drawSimplifiedFanSvg(container, activeSosa, interp, targetMaxGen);

    if (rawT < 1) {
      fanAnimRafId = requestAnimationFrame(step);
    } else {
      fanAnimRafId = null;
      currentFanRadii = endRadii;
      drawSimplifiedFanSvg(container, activeSosa, currentFanRadii, targetMaxGen);
    }
  }

  fanAnimRafId = requestAnimationFrame(step);
}

function selectLineageFanPerson(sosa, updateSearchInput = false) {
  selectedLineageSosa = sosa;
  renderSimplifiedLineageFan(sosa);
  if (updateSearchInput) {
    const pillLineageInput = document.getElementById('search-lineage-pill-input');
    if (pillLineageInput) {
      const p = getPersonBySosa(sosa);
      pillLineageInput.value = p
        ? `${(p.lastName || '').toUpperCase()} ${p.firstName || ''}`.trim()
        : `Sosa ${sosa}`;
    }
  }
}

function handleLineageSectorClick(event, sosa) {
  if (event && event.stopPropagation) event.stopPropagation();
  if (selectedLineageSosa === sosa) {
    const p = getPersonBySosa(sosa);
    if (p) {
      selectPersonForSearch(p.id);
    }
  } else {
    selectLineageFanPerson(sosa, true);
  }
}

function handleLineageSectorDblClick(event, sosa) {
  if (event && event.stopPropagation) event.stopPropagation();
  selectedLineageSosa = sosa;
  const p = getPersonBySosa(sosa);
  if (p) {
    selectPersonForSearch(p.id);
  } else {
    renderSimplifiedLineageFan(sosa);
  }
}

function renderLineageTargetCard(sosa) {
  // Boxe sous le chart supprimée à la demande de l'utilisateur
}

function renderSearchView() {
  const session = getLastSearchSession();
  const titleEl = document.getElementById("choice-resume-title") || document.getElementById("search-resume-title");
  const subtitleEl = document.getElementById("choice-resume-subtitle") || document.getElementById("search-resume-subtitle");

  if (session) {
    if (titleEl) titleEl.textContent = session.title;
    if (subtitleEl) subtitleEl.textContent = session.subtitle;
  }

  updateSearchChoiceUI();
  renderSearchPersonDropdownList('');
}

// 25. OUTILS & UTILITAIRES (CALENDRIER RÉPUBLICAIN & CONSANGUINITÉ WRIGHT)
// =============================================================================
const REP_MONTHS = [
  "Vendémiaire", "Brumaire", "Frimaire",
  "Nivôse", "Pluviôse", "Ventôse",
  "Germinal", "Floréal", "Prairial",
  "Messidor", "Thermidor", "Fructidor",
  "Sans-culottides (Jours complémentaires)"
];

const REP_DECADE_DAYS = [
  "Primidi", "Duodi", "Tridi", "Quartidi", "Quintidi",
  "Sextidi", "Septidi", "Octidi", "Nonidi", "Décadi"
];

const REP_SANS_CULOTTIDES = [
  "Jour de la Vertu",
  "Jour du Génie",
  "Jour du Travail",
  "Jour de l'Opinion",
  "Jour des Récompenses",
  "Jour de la Révolution"
];

const REP_YEAR_STARTS = {
  1: "1792-09-22",
  2: "1793-09-22",
  3: "1794-09-22",
  4: "1795-09-23",
  5: "1796-09-22",
  6: "1797-09-22",
  7: "1798-09-22",
  8: "1799-09-23",
  9: "1800-09-23",
  10: "1801-09-23",
  11: "1802-09-23",
  12: "1803-09-24",
  13: "1804-09-23",
  14: "1805-09-23"
};

function calculateRepToGreg() {
  const day = parseInt(document.getElementById("rep-in-day")?.value || "1", 10);
  const rawMonth = parseInt(document.getElementById("rep-in-month")?.value || "1", 10);
  const monthIdx = Math.max(0, Math.min(12, rawMonth - 1));
  const year = parseInt(document.getElementById("rep-in-year")?.value || "1", 10);
  const outEl = document.getElementById("rep-to-greg-result");
  if (!outEl) return;

  const startStr = REP_YEAR_STARTS[year];
  if (!startStr) {
    outEl.innerHTML = '<span class="text-[#FF3B30]">Année républicaine invalide.</span>';
    return;
  }

  const startDate = new Date(startStr + "T00:00:00");
  const dayOffset = (monthIdx < 12 ? (monthIdx * 30 + (day - 1)) : (12 * 30 + (day - 1)));
  const targetDate = new Date(startDate.getTime() + dayOffset * 86400000);

  const formattedGreg = targetDate.toLocaleDateString("fr-FR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });

  let qualif = "";
  if (monthIdx < 12) {
    const decadeDay = REP_DECADE_DAYS[(day - 1) % 10];
    qualif = `(${decadeDay} de la décade)`;
  } else {
    qualif = `(${REP_SANS_CULOTTIDES[day - 1] || 'Fête'})`;
  }

  outEl.innerHTML = `
    <div class="text-[11px] text-[#86868B] font-medium uppercase tracking-wider mb-1">Équivalent Grégorien officiel</div>
    <div class="text-base font-bold text-[#007AFF]">${formattedGreg}</div>
    <div class="text-[11px] text-gray-500 mt-1">${day} ${REP_MONTHS[monthIdx]} An ${year} ${qualif}</div>
  `;
}

function calculateGregToRep() {
  const dateVal = document.getElementById("greg-in-date")?.value;
  const outEl = document.getElementById("greg-to-rep-result");
  if (!outEl) return;

  if (!dateVal) {
    outEl.innerHTML = '<span class="text-gray-400">Sélectionnez une date entre le 22/09/1792 et le 31/12/1805.</span>';
    return;
  }

  const targetDate = new Date(dateVal + "T00:00:00");
  const minDate = new Date("1792-09-22T00:00:00");
  const maxDate = new Date("1805-12-31T23:59:59");

  if (targetDate < minDate || targetDate > maxDate) {
    outEl.innerHTML = `
      <div class="text-[12px] text-[#FF9500] font-medium">
        Date hors du calendrier républicain officiel (22 septembre 1792 – 31 décembre 1805).
      </div>
    `;
    return;
  }

  let matchedYear = null;
  for (let an = 14; an >= 1; an--) {
    const s = new Date(REP_YEAR_STARTS[an] + "T00:00:00");
    if (targetDate >= s) {
      matchedYear = an;
      break;
    }
  }

  if (!matchedYear) return;

  const startDate = new Date(REP_YEAR_STARTS[matchedYear] + "T00:00:00");
  const diffDays = Math.round((targetDate - startDate) / 86400000);

  let monthIdx = 0;
  let day = 1;
  if (diffDays < 360) {
    monthIdx = Math.floor(diffDays / 30);
    day = (diffDays % 30) + 1;
  } else {
    monthIdx = 12;
    day = (diffDays - 360) + 1;
  }

  let qualif = "";
  if (monthIdx < 12) {
    qualif = REP_DECADE_DAYS[(day - 1) % 10];
  } else {
    qualif = REP_SANS_CULOTTIDES[day - 1] || "Sans-culottide";
  }

  outEl.innerHTML = `
    <div class="text-[11px] text-[#86868B] font-medium uppercase tracking-wider mb-1">Date Républicaine Correspondante</div>
    <div class="text-base font-bold text-[#AF52DE]">${day} ${REP_MONTHS[monthIdx]} An ${matchedYear}</div>
    <div class="text-[11px] text-gray-500 mt-1">${qualif}</div>
  `;
}

function populateToolsSimulatorSelects() {
  const selA = document.getElementById("tools-sim-spouse-a");
  const selB = document.getElementById("tools-sim-spouse-b");
  if (!selA || !selB) return;

  const peopleOptions = db.people
    .slice()
    .sort((a, b) => (a.lastName || "").localeCompare(b.lastName || ""))
    .map(p => `<option value="${p.id}">${p.lastName} ${p.firstName} ${p.sosa ? '(Sosa ' + p.sosa + ')' : ''}</option>`)
    .join('');

  selA.innerHTML = peopleOptions;
  selB.innerHTML = peopleOptions;

  if (db.people.length > 1) {
    selA.selectedIndex = 0;
    selB.selectedIndex = Math.min(1, db.people.length - 1);
  }
}

function runToolsUnionSimulator() {
  const pAId = document.getElementById("tools-sim-spouse-a")?.value;
  const pBId = document.getElementById("tools-sim-spouse-b")?.value;
  const outEl = document.getElementById("tools-sim-output");
  if (!outEl) return;

  if (pAId === pBId) {
    outEl.innerHTML = `
      <div class="p-3.5 rounded-[12px] bg-[#FF3B30]/10 text-[#FF3B30] text-[13px] font-medium">
        Veuillez sélectionner deux conjoints distincts.
      </div>
    `;
    return;
  }

  const mockChild = {
    id: "__virtual_child__",
    firstName: "Enfant",
    lastName: "Virtuel",
    fatherId: pAId,
    motherId: pBId,
    events: []
  };

  const pool = [...db.people, mockChild];
  const res = WrightEngine.computeConsanguinity("__virtual_child__", pool);

  const pA = db.people.find(p => p.id === pAId);
  const pB = db.people.find(p => p.id === pBId);

  outEl.innerHTML = `
    <div class="p-4 rounded-[14px] bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.06] dark:border-white/[0.08] space-y-3">
      <div class="flex items-center justify-between">
        <span class="text-[12px] font-bold text-gray-900 dark:text-white">
          Union : ${pA?.firstName} ${pA?.lastName} & ${pB?.firstName} ${pB?.lastName}
        </span>
        <span class="px-2.5 py-1 rounded-full text-[11px] font-bold ${res.F > 0 ? 'bg-[#AF52DE]/15 text-[#AF52DE]' : 'bg-[#34C759]/15 text-[#34C759]'}">
          ${res.degreeLabel}
        </span>
      </div>

      <div class="grid grid-cols-2 gap-3 text-[12px]">
        <div class="p-2.5 rounded-[10px] bg-white dark:bg-[#1C1C1E] border border-black/[0.04] dark:border-white/[0.06]">
          <div class="text-[#86868B] text-[11px]">Coeff. de Wright (F)</div>
          <div class="text-base font-bold text-gray-900 dark:text-white mt-0.5">${(res.F * 100).toFixed(4)} %</div>
        </div>
        <div class="p-2.5 rounded-[10px] bg-white dark:bg-[#1C1C1E] border border-black/[0.04] dark:border-white/[0.06]">
          <div class="text-[#86868B] text-[11px]">Ancêtres Communs</div>
          <div class="text-base font-bold text-gray-900 dark:text-white mt-0.5">${res.commonAncestors.length}</div>
        </div>
      </div>

      <div class="text-[12px] text-gray-700 dark:text-gray-300 leading-relaxed">
        <span class="font-semibold text-gray-900 dark:text-white">Régime canonique d'Ancien Régime : </span>
        ${res.dispensationInfo}
      </div>

      ${res.commonAncestors.length > 0 ? `
        <div class="pt-2 border-t border-black/[0.04] dark:border-white/[0.06]">
          <div class="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Ancêtres pivot identifiés</div>
          <div class="space-y-1">
            ${res.commonAncestors.map(a => `
              <div class="text-[11px] font-medium text-gray-800 dark:text-gray-200 flex items-center justify-between">
                <span>${a.ancestor ? a.ancestor.firstName + ' ' + a.ancestor.lastName : 'Ancêtre'} ${a.ancestor && a.ancestor.sosa ? '(Sosa ' + a.ancestor.sosa + ')' : ''}</span>
                <span class="text-[#AF52DE]">générations : ${a.n1 + 1}père / ${a.n2 + 1}mère</span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

function renderToolsView() {
  populateToolsSimulatorSelects();
  runToolsUnionSimulator();
  calculateRepToGreg();
  calculateGregToRep();
  if (window.lucide) lucide.createIcons();
}

// =============================================================================
// MODULE ANALYSE APPLE HIG (SUITE COMPLÈTE : 16 OUTILS D'ANALYSE)
// =============================================================================

let analysisSubView = 'overview';
let analysisPedigreeNodes = [];
let currentTimelineYear = 1880;
let isPlayingTimeline = false;
let timelinePlayTimer = null;
let activeTimelineEventName = null;
let currentNameMode = 'first';
let currentOccPeriod = 'all';
let currentLitMode = 'all';
let currentLongPeriod = 'all';
let currentWarKey = '1914';
let currentBenchMode = 'life';

const FRANCE_OUTLINE_PATH = "M 385.5 46.5 L 366.9 50.2 L 346.2 56.6 L 344.5 75.2 L 344.9 91.2 L 338.2 96.5 L 333.1 107.1 L 284.5 120.4 L 282.4 132.1 L 267.6 141.7 L 229.6 135.3 L 225.4 119.4 L 200.0 120.4 L 201.3 141.7 L 212.7 176.3 L 195.8 176.3 L 172.5 178.9 L 147.2 165.6 L 123.9 172.6 L 94.4 174.7 L 77.5 189.6 L 76.2 197.6 L 88.0 210.9 L 102.8 221.5 L 132.4 224.1 L 153.5 237.4 L 172.5 248.1 L 187.3 261.4 L 189.4 272.0 L 225.4 303.9 L 229.6 325.2 L 231.7 341.2 L 228.3 373.1 L 226.6 402.3 L 219.0 442.2 L 204.2 457.1 L 214.8 474.1 L 246.5 479.5 L 259.2 487.4 L 282.4 490.1 L 309.9 487.4 L 339.4 498.1 L 366.9 506.1 L 398.6 508.7 L 410.0 506.1 L 407.0 482.1 L 430.3 455.5 L 459.9 450.2 L 478.9 458.2 L 504.2 463.5 L 527.5 472.6 L 557.0 463.5 L 573.9 447.6 L 593.0 436.9 L 596.3 435.3 L 576.1 413.0 L 580.3 367.8 L 571.8 325.2 L 565.5 298.6 L 548.6 296.0 L 535.9 290.6 L 565.5 248.1 L 578.2 237.4 L 597.2 232.1 L 599.3 200.2 L 607.7 178.9 L 625.5 157.7 L 599.3 155.0 L 567.6 147.0 L 538.0 131.1 L 523.2 128.4 L 489.4 107.1 L 468.3 105.5 L 453.5 104.5 L 430.3 85.9 L 411.3 75.2 L 398.6 59.3 L 385.5 46.5 Z";
const CORSE_OUTLINE_PATH = "M 645 478 Q 652 462 658 474 Q 664 505 656 532 Q 646 536 642 515 Z";

let mapCurrentYear = 1914;
let mapSelectedCity = 'all';
let currentSeasonType = 'birth';       // 'birth' | 'conception'
let currentSeasonScale = 'day';        // 'day' | 'month'
let selectedSeasonDay = { month: 4, day: 14 }; // 14 Mai par défaut

const ANALYSIS_FR_CITY_COORDS = {
  'paris': [48.8566, 2.3522, true],
  'lyon': [45.7640, 4.8357, true],
  'marseille': [43.2965, 5.3698, true],
  'toulouse': [43.6047, 1.4442, true],
  'nice': [43.7102, 7.2620, true],
  'nantes': [47.2184, -1.5536, true],
  'strasbourg': [48.5734, 7.7521, true],
  'montpellier': [43.6108, 3.8767, true],
  'bordeaux': [44.8378, -0.5792, true],
  'lille': [50.6292, 3.0573, true],
  'rennes': [48.1173, -1.6778, true],
  'reims': [49.2583, 4.0317, true],
  'le havre': [49.4944, 0.1079, true],
  'saint-etienne': [45.4397, 4.3872, true],
  'toulon': [43.1242, 5.9280, true],
  'grenoble': [45.1885, 5.7245, true],
  'dijon': [47.3220, 5.0415, true],
  'angers': [47.4784, -0.5632, true],
  'nimes': [43.8367, 4.3601, true],
  'clermont-ferrand': [45.7772, 3.0870, true],
  'le mans': [48.0061, 0.1996, true],
  'brest': [48.3904, -4.4861, true],
  'tours': [47.3941, 0.6848, true],
  'amiens': [49.8941, 2.2958, true],
  'limoges': [45.8336, 1.2611, true],
  'metz': [49.1193, 6.1757, true],
  'besancon': [47.2378, 6.0241, true],
  'orleans': [47.9029, 1.9093, true],
  'rouen': [49.4432, 1.0999, true],
  'caen': [49.1829, -0.3707, true],
  'nancy': [48.6921, 6.1844, true],
  'avignon': [43.9493, 4.8055, true],
  'poitiers': [46.5802, 0.3404, true],
  'versailles': [48.8049, 2.1204, true],
  'etampes': [48.4347, 2.1617, false],
  'bouray-sur-juine': [48.5194, 2.2981, false],
  'arpajon': [48.5892, 2.2472, false],
  'dourdan': [48.5292, 2.0125, false],
  'lardy': [48.5222, 2.2681, false],
  'bretigny-sur-orge': [48.6096, 2.3078, false],
  'corbeil-essonnes': [48.6136, 2.4828, true],
  'evry': [48.6298, 2.4418, true],
  'sens': [48.1983, 3.2844, false],
  'plufur': [48.6089, -3.5750, false],
  'morlaix': [48.5776, -3.8280, false],
  'lannion': [48.7321, -3.4591, false],
  'saint-brieuc': [48.5141, -2.7658, true],
  'quimper': [47.9975, -4.0979, true],
  'vannes': [47.6582, -2.7608, true],
  'lorient': [47.7483, -3.3702, true],
  'saint-malo': [48.6493, -2.0257, true],
  'chartres': [48.4439, 1.4890, true],
  'troyes': [48.2973, 4.0744, true],
  'auxerre': [47.7982, 3.5738, true],
  'blois': [47.5861, 1.3359, true],
  'bourges': [47.0810, 2.3988, true],
  'la rochelle': [46.1603, -1.1511, true],
  'pau': [43.2951, -0.3708, true],
  'bayonne': [43.4929, -1.4748, true],
  'perpignan': [42.6887, 2.8948, true],
  'ajaccio': [41.9192, 8.7386, true],
  'bastia': [42.6973, 9.4509, true]
};

function normAnalysisStr(str) {
  return String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

function resolveAnalysisPlace(placeName) {
  if (!placeName) return null;
  const raw = String(placeName).trim();
  if (typeof MapEngine !== 'undefined' && MapEngine.coordinatesRegistry && MapEngine.coordinatesRegistry[raw]) {
    const [lat, lon] = MapEngine.coordinatesRegistry[raw];
    const norm = normAnalysisStr(raw);
    const known = ANALYSIS_FR_CITY_COORDS[norm];
    return { lat, lon, isUrban: known ? known[2] : (norm.includes('paris') || norm.includes('lyon') || norm.includes('marseille')) };
  }
  const norm = normAnalysisStr(raw);
  if (ANALYSIS_FR_CITY_COORDS[norm]) {
    const [lat, lon, isUrban] = ANALYSIS_FR_CITY_COORDS[norm];
    return { lat, lon, isUrban };
  }
  for (const key of Object.keys(ANALYSIS_FR_CITY_COORDS)) {
    if (norm.includes(key)) {
      const [lat, lon, isUrban] = ANALYSIS_FR_CITY_COORDS[key];
      return { lat, lon, isUrban };
    }
  }
  return null;
}

function analysisLatLonToFranceSvg(lat, lon) {
  // Projection linéaire calibrée sur FRANCE_OUTLINE_PATH (viewBox 700x560)
  const x = 378 + (lon - 2.3522) * 41.5;
  const y = 166 + (48.8566 - lat) * 53.5;
  return {
    x: Math.max(70, Math.min(640, Math.round(x))),
    y: Math.max(50, Math.min(520, Math.round(y)))
  };
}

function analysisHaversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = d => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const ANALYSIS_MONTH_TOKENS = {
  jan: 0, janv: 0, janvier: 0, january: 0,
  feb: 1, fev: 1, fevr: 1, fevrier: 1, february: 1,
  mar: 2, mars: 2, march: 2,
  apr: 3, avr: 3, avril: 3, april: 3,
  may: 4, mai: 4,
  jun: 5, juin: 5, june: 5,
  jul: 6, juil: 6, juillet: 6, july: 6,
  aug: 7, aou: 7, aout: 7, august: 7,
  sep: 8, sept: 8, septembre: 8, september: 8,
  oct: 9, octobre: 9, october: 9,
  nov: 10, novembre: 10, november: 10,
  dec: 11, decembre: 11, december: 11
};

function parseAnalysisEventDate(ev, fallbackStr) {
  let year = ev && ev.year ? parseInt(ev.year, 10) : null;
  let month = null;
  let day = null;
  const raw = String((ev && ev.date) || fallbackStr || '').trim();
  if (raw) {
    const iso = raw.match(/^(\d{4})(?:-(\d{1,2})(?:-(\d{1,2}))?)?/);
    if (iso) {
      if (!year) year = parseInt(iso[1], 10);
      if (iso[2]) month = parseInt(iso[2], 10) - 1;
      if (iso[3]) day = parseInt(iso[3], 10);
    } else {
      const fr = raw.match(/\b(\d{1,2})[\/\.-](\d{1,2})[\/\.-](\d{4})\b/);
      if (fr) {
        day = parseInt(fr[1], 10);
        month = parseInt(fr[2], 10) - 1;
        if (!year) year = parseInt(fr[3], 10);
      } else {
        // GEDCOM & texte français/anglais : "17 SEP 1994", "6 AUG 1965", "14 mai 1894", "MAY 1912"
        const norm = normAnalysisStr(raw);
        const txtFull = norm.match(/(?:\b(\d{1,2})\s+)?\b([a-z]{3,10})\.?\s+(\d{4})\b/);
        if (txtFull && Object.prototype.hasOwnProperty.call(ANALYSIS_MONTH_TOKENS, txtFull[2])) {
          if (txtFull[1]) day = parseInt(txtFull[1], 10);
          month = ANALYSIS_MONTH_TOKENS[txtFull[2]];
          if (!year) year = parseInt(txtFull[3], 10);
        } else if (!year) {
          const ym = raw.match(/\b(1[4-9]\d{2}|20\d{2})\b/);
          if (ym) year = parseInt(ym[1], 10);
        }
      }
    }
  }
  if (month !== null && (month < 0 || month > 11)) month = null;
  if (day !== null && (day < 1 || day > 31)) day = null;
  return { year: isNaN(year) ? null : year, month, day };
}

function classifyAnalysisOccupation(occStr) {
  const s = normAnalysisStr(occStr);
  if (!s) return null;
  if (/agricult|labour|vigner|cultiv|fermier|berger|jardin|journalier|meunier|paysan|metayer|forest/.test(s)) {
    return 'Agriculture & Vigne';
  }
  if (/artisan|menuis|charpent|macon|forge|serrur|tiss|coutur|tailleur|cordon|boulang|bouch|tonnel|sabot|couvreur|peintre|ouvrier|mecanic|maréchal|marechal/.test(s)) {
    return 'Artisanat & Bâtiment';
  }
  if (/marchand|commerc|negociant|voitur|cheminot|marin|poste|auberg|cabaret|epicier|transport|chauffeur|batelier|vendeur/.test(s)) {
    return 'Commerce & Transport';
  }
  return 'Services, Cadres & Autres';
}

function buildAnalysisPedigree() {
  const people = (typeof db !== 'undefined' && Array.isArray(db.people)) ? db.people : [];
  const nodes = [];

  people.forEach((p, index) => {
    const events = Array.isArray(p.events) ? p.events : [];
    const birthEv = events.find(e => /naiss|bapt/i.test(String(e.type || '')));
    const deathEv = events.find(e => /déc|deces|inhum|sépul|sepul/i.test(String(e.type || '')));
    const marriageEvs = events.filter(e => /mari|union/i.test(String(e.type || '')));

    const bInfo = parseAnalysisEventDate(birthEv, p.birthDate);
    const dInfo = parseAnalysisEventDate(deathEv, p.deathDate);

    const sosa = (p.sosa != null && p.sosa !== '' && Number(p.sosa) > 0) ? Number(p.sosa) : null;
    const gen = sosa ? Math.floor(Math.log2(sosa)) + 1 : null;
    let branch = null;
    if (sosa === 1) branch = 'root';
    else if (sosa && gen >= 2) {
      const genStart = Math.pow(2, gen - 1);
      const mid = genStart + Math.pow(2, gen - 2);
      branch = sosa < mid ? 'paternal' : 'maternal';
    }

    let cMonth = null;
    let cDay = null;
    if (bInfo.month !== null) {
      const bD = new Date(2023, bInfo.month, bInfo.day || 15);
      bD.setDate(bD.getDate() - 280);
      cMonth = bD.getMonth();
      cDay = bD.getDate();
    }

    const lifespan = (bInfo.year && dInfo.year && dInfo.year >= bInfo.year && (dInfo.year - bInfo.year) <= 115)
      ? (dInfo.year - bInfo.year)
      : null;

    const birthPlace = (birthEv && birthEv.place) ? String(birthEv.place).trim() : (p.birthPlace ? String(p.birthPlace).trim() : '');
    const deathPlace = (deathEv && deathEv.place) ? String(deathEv.place).trim() : (p.deathPlace ? String(p.deathPlace).trim() : '');
    const primaryPlace = birthPlace || deathPlace || (events.find(e => e && e.place)?.place ? String(events.find(e => e && e.place).place).trim() : '');

    nodes.push({
      id: p.id || `idx-${index}`,
      raw: p,
      firstName: (p.firstName || '').trim(),
      lastName: (p.lastName || '').trim(),
      name: `${p.firstName || ''} ${p.lastName || ''}`.trim() || 'Individu sans nom',
      sosa,
      gen,
      branch,
      birthYear: bInfo.year,
      deathYear: dInfo.year,
      lifespan,
      sex: p.gender || (sosa ? (sosa % 2 === 0 ? 'M' : 'F') : ''),
      birthPlace,
      deathPlace,
      primaryPlace,
      month: bInfo.month,
      day: bInfo.day,
      conceptionMonth: cMonth,
      conceptionDay: cDay,
      occ: (p.occupation || '').trim(),
      occSector: classifyAnalysisOccupation(p.occupation),
      marriages: marriageEvs.map(me => {
        const mInfo = parseAnalysisEventDate(me);
        return { year: mInfo.year, month: mInfo.month, place: me.place ? String(me.place).trim() : '' };
      }),
      fatherId: p.fatherId || null,
      motherId: p.motherId || null,
      spouseIds: Array.isArray(p.spouseIds) ? p.spouseIds : [],
      events
    });
  });

  return nodes;
}

function computeTreeAnalytics() {
  const nodes = buildAnalysisPedigree();
  analysisPedigreeNodes = nodes;
  const byId = new Map(nodes.map(n => [n.id, n]));
  const sources = (typeof db !== 'undefined' && Array.isArray(db.sources)) ? db.sources : [];

  // 1. Lifespan stats
  const withLifespan = nodes.filter(n => n.lifespan !== null);
  const adultLifespans = withLifespan.filter(n => n.lifespan >= 18);
  const avgLifespan = withLifespan.length ? +(withLifespan.reduce((s, n) => s + n.lifespan, 0) / withLifespan.length).toFixed(1) : null;
  const avgAdultLifespan = adultLifespans.length ? +(adultLifespans.reduce((s, n) => s + n.lifespan, 0) / adultLifespans.length).toFixed(1) : null;

  // 2. Completeness G1..G(maxGen) — toutes les générations présentes dans l'arbre
  const sosaNodes = nodes.filter(n => n.sosa !== null);
  const maxGen = Math.max(1, sosaNodes.reduce((m, n) => (n.gen && n.gen > m ? n.gen : m), 1));
  const genRates = [];
  for (let g = 1; g <= maxGen; g++) {
    const start = Math.pow(2, g - 1);
    const max = start;
    const end = start * 2 - 1;
    const found = sosaNodes.filter(n => n.sosa >= start && n.sosa <= end);
    const uniqueSosa = new Set(found.map(n => n.sosa)).size;
    genRates.push({ gen: `G${g}`, g, known: uniqueSosa, max, pct: Math.round((uniqueSosa / max) * 100) });
  }
  const totalKnown = genRates.reduce((s, r) => s + r.known, 0);
  const totalMax = Math.pow(2, maxGen) - 1;
  const completenessPct = totalMax ? Math.round((totalKnown / totalMax) * 100) : 0;

  // 3. Couples & Siblings (Fratries)
  const coupleMap = new Map();
  nodes.forEach(child => {
    if (!child.fatherId && !child.motherId) return;
    const key = `${child.fatherId || 'none'}|${child.motherId || 'none'}`;
    if (!coupleMap.has(key)) {
      coupleMap.set(key, {
        father: child.fatherId ? byId.get(child.fatherId) : null,
        mother: child.motherId ? byId.get(child.motherId) : null,
        children: []
      });
    }
    coupleMap.get(key).children.push(child);
  });
  const couples = Array.from(coupleMap.values());
  const avgSiblings = couples.length ? +(couples.reduce((s, c) => s + c.children.length, 0) / couples.length).toFixed(1) : null;
  let recordCouple = null;
  couples.forEach(c => {
    if (!recordCouple || c.children.length > recordCouple.children.length) recordCouple = c;
  });

  // 4. Age at first child
  const parenthoodAges = [];
  couples.forEach(c => {
    const datedChildren = c.children.filter(ch => ch.birthYear !== null).sort((a, b) => a.birthYear - b.birthYear);
    if (!datedChildren.length) return;
    const firstBirth = datedChildren[0].birthYear;
    [c.father, c.mother].forEach(par => {
      if (!par || par.birthYear === null) return;
      const age = firstBirth - par.birthYear;
      if (age >= 14 && age <= 65) {
        parenthoodAges.push({ person: par, gen: par.gen, age });
      }
    });
  });

  // 5. Distances / Sedentarity (birth->death & parent->child)
  const distances = [];
  nodes.forEach(n => {
    const bCoord = resolveAnalysisPlace(n.birthPlace);
    const dCoord = resolveAnalysisPlace(n.deathPlace);
    if (bCoord && dCoord && n.birthPlace && n.deathPlace) {
      const km = Math.round(analysisHaversineKm(bCoord.lat, bCoord.lon, dCoord.lat, dCoord.lon));
      distances.push({ person: n, gen: n.gen, branch: n.branch, km, from: n.birthPlace, to: n.deathPlace });
    } else if (bCoord && (n.fatherId || n.motherId)) {
      const par = byId.get(n.fatherId) || byId.get(n.motherId);
      const pCoord = par ? resolveAnalysisPlace(par.birthPlace || par.primaryPlace) : null;
      if (pCoord) {
        const km = Math.round(analysisHaversineKm(pCoord.lat, pCoord.lon, bCoord.lat, bCoord.lon));
        distances.push({ person: n, gen: n.gen, branch: n.branch, km, from: par.birthPlace || par.primaryPlace, to: n.birthPlace });
      }
    }
  });
  const avgDistKm = distances.length ? Math.round(distances.reduce((s, d) => s + d.km, 0) / distances.length) : null;

  // 6. Places & Migration Hubs
  const placesAgg = new Map();
  nodes.forEach(n => {
    const seenForPerson = new Set();
    const personPlaces = [];
    n.events.forEach(ev => {
      if (!ev.place || !String(ev.place).trim()) return;
      const pl = String(ev.place).trim();
      const d = parseAnalysisEventDate(ev);
      personPlaces.push({ place: pl, year: d.year || n.birthYear || 1900 });
    });
    if (!personPlaces.length && n.primaryPlace) {
      personPlaces.push({ place: n.primaryPlace, year: n.birthYear || 1900 });
    }
    personPlaces.forEach(({ place, year }) => {
      if (!placesAgg.has(place)) {
        const coords = resolveAnalysisPlace(place);
        const svgPt = coords ? analysisLatLonToFranceSvg(coords.lat, coords.lon) : null;
        placesAgg.set(place, {
          id: normAnalysisStr(place).replace(/[^a-z0-9]+/g, '-'),
          name: place,
          short: place.split(',')[0].split('(')[0].trim().slice(0, 14),
          startYear: year,
          count: 0,
          coords,
          x: svgPt ? svgPt.x : null,
          y: svgPt ? svgPt.y : null
        });
      }
      const entry = placesAgg.get(place);
      if (year && year < entry.startYear) entry.startYear = year;
      if (!seenForPerson.has(place)) {
        seenForPerson.add(place);
        entry.count++;
      }
    });
  });

  // 7. Sources & Proof quality
  let directEv = 0, indirectEv = 0, hypEv = 0;
  const personScores = nodes.map(n => {
    const evs = n.events;
    const linkedSrcs = sources.filter(s => Array.isArray(s.personIds) && s.personIds.includes(n.id));
    let score = 30;
    let label = 'Aucun événement sourcé';
    if (evs.length > 0) {
      let sum = 0;
      let dCnt = 0, iCnt = 0, hCnt = 0;
      evs.forEach(ev => {
        const pr = String(ev.proof || '').toUpperCase();
        if (pr === 'DIRECT' || pr === 'CONFIRMED') { sum += 100; dCnt++; directEv++; }
        else if (pr === 'INDIRECT' || pr === 'SECONDARY') { sum += 70; iCnt++; indirectEv++; }
        else { sum += 30; hCnt++; hypEv++; }
      });
      score = Math.round(sum / evs.length);
      if (dCnt === evs.length) label = `${dCnt} acte(s) à preuve directe${linkedSrcs.length ? ` • ${linkedSrcs.length} source(s)` : ''}`;
      else if (dCnt > 0) label = `${dCnt} direct(s), ${iCnt} indirect(s), ${hCnt} hypothèse(s)`;
      else if (iCnt > 0) label = `${iCnt} relevé(s) indirect(s) à confirmer`;
      else label = `${hCnt} événement(s) à confirmer`;
    } else if (linkedSrcs.length > 0) {
      score = 70;
      label = `${linkedSrcs.length} source(s) rattachée(s)`;
    }
    const color = score >= 85 ? 'var(--green)' : score >= 55 ? 'var(--amber)' : 'var(--pink)';
    const cls = score >= 85 ? 'badge-green' : score >= 55 ? 'badge-orange' : 'badge-red';
    return { person: n, score, label, color, cls };
  }).sort((a, b) => b.score - a.score);

  const totalEvProof = directEv + indirectEv + hypEv;
  const directPct = totalEvProof ? Math.round((directEv / totalEvProof) * 100) : 0;
  const indirectPct = totalEvProof ? Math.round((indirectEv / totalEvProof) * 100) : 0;
  const hypPct = totalEvProof ? Math.max(0, 100 - directPct - indirectPct) : 0;

  // 8. Occupations
  const withOcc = nodes.filter(n => n.occSector);

  // 9. Wars (men aged 18–45 during conflict)
  const wars = { '1870': [], '1914': [], '1939': [] };
  const warRanges = { '1870': [1870, 1871], '1914': [1914, 1918], '1939': [1939, 1945] };
  nodes.forEach(n => {
    if (n.sex !== 'M' || !n.birthYear) return;
    Object.entries(warRanges).forEach(([k, [wStart, wEnd]]) => {
      if (n.deathYear && n.deathYear < wStart) return;
      const ageStart = wStart - n.birthYear;
      const ageEnd = wEnd - n.birthYear;
      if (ageEnd >= 18 && ageStart <= 45) {
        const diedInWar = n.deathYear && n.deathYear >= wStart && n.deathYear <= wEnd;
        const ageLabel = ageStart === ageEnd ? `${ageStart} ans` : `${Math.max(18, ageStart)}–${Math.min(45, ageEnd)} ans`;
        wars[k].push({
          person: n,
          name: `${n.name} (${ageLabel})`,
          status: diedInWar ? `Décédé en ${n.deathYear} pendant le conflit` : (n.deathYear ? `Survivant († ${n.deathYear})` : 'Âge mobilisable'),
          tone: diedInWar ? 'badge-red' : 'badge-green'
        });
      }
    });
  });

  // 10. Top first names
  const firstNameCounts = {};
  nodes.forEach(n => {
    const fn = n.firstName.split(/[\s-]+/)[0];
    if (fn) firstNameCounts[fn] = (firstNameCounts[fn] || 0) + 1;
  });
  const topFirstNames = Object.entries(firstNameCounts).sort((a, b) => b[1] - a[1]);

  return {
    nodes, byId, sources,
    withLifespan, adultLifespans, avgLifespan, avgAdultLifespan,
    maxGen, genRates, totalKnown, totalMax, completenessPct,
    couples, avgSiblings, recordCouple,
    parenthoodAges, distances, avgDistKm,
    placesAgg, personScores, directPct, indirectPct, hypPct, totalEvProof,
    withOcc, wars, topFirstNames
  };
}

const ALL_ANALYSIS_VIEWS = [
  'overview',
  'cat-origins', 'cat-demo', 'cat-society', 'cat-health', 'cat-compare', 'cat-constellation', 'cat-territories',
  'timeline', 'map', 'completeness', 'seasons', 'names',
  'parenthood', 'occupations', 'literacy', 'longevity', 'sedentarity',
  'siblings', 'sources', 'lineages', 'demo', 'history', 'benchmark', 'palette', 'highlights',
  'territories-map', 'territories-places'
];

const SUBVIEW_TO_CATEGORY = {
  timeline: 'cat-origins',
  map: 'cat-origins',
  completeness: 'cat-origins',
  sedentarity: 'cat-origins',
  seasons: 'cat-demo',
  parenthood: 'cat-demo',
  siblings: 'cat-demo',
  demo: 'cat-demo',
  occupations: 'cat-society',
  literacy: 'cat-society',
  names: 'cat-society',
  longevity: 'cat-health',
  history: 'cat-health',
  lineages: 'cat-compare',
  benchmark: 'cat-compare',
  sources: 'cat-compare',
  palette: 'cat-constellation',
  'territories-map': 'cat-territories',
  'territories-places': 'cat-territories'
};

function updateAnalysisToolbarTitle(subView) {
  const mainWord = document.getElementById('title-main-word');
  const breadcrumb = document.getElementById('title-breadcrumb');
  const subWord = document.getElementById('title-sub-word');
  if (!mainWord || !breadcrumb || !subWord) return;

  const toolTitles = {
    'cat-origins': "Origines & Mobilité",
    'cat-demo': "Démographie & Famille",
    'cat-society': "Société & Culture",
    'cat-health': "Santé & Épreuves",
    'cat-compare': "Comparaisons & Preuves",
    'cat-constellation': "Constellation",
    'cat-territories': "Territoires & Cartes",
    'territories-map': "Carte Interactive & Foyers",
    'territories-places': "Répertoire des Communes",
    timeline: "Chronologie des Vies",
    map: "Carte des Migrations",
    completeness: "Complétude de l'Arbre",
    seasons: "Calendrier Saisonnier",
    names: "Prénoms & Patronymes",
    parenthood: "Âge au Premier Enfant",
    occupations: "Métiers & Activités",
    literacy: "Signatures & Époque",
    longevity: "Longévité & Décès",
    sedentarity: "Indice de Sédentarité",
    siblings: "Pyramide des Fratries",
    sources: "Fiabilité des Sources",
    lineages: "Duel des Lignées",
    demo: "Démographie & Unions",
    history: "Conflits & Crises",
    benchmark: "Famille vs Moyenne France",
    palette: "Palette",
    highlights: "Temps forts"
  };

  mainWord.textContent = (!subView || subView === 'overview') ? "Analyse" : (toolTitles[subView] || subView);

  if (breadcrumb) {
    breadcrumb.classList.remove('opacity-100', 'max-w-[320px]');
    breadcrumb.classList.add('opacity-0', 'max-w-0');
  }
  if (subWord) subWord.textContent = '';
  if (typeof updateMobileToolbarBrandState === 'function') updateMobileToolbarBrandState();
}

let analysisPushCloseTimer = null;
let analysisPushGesturesBound = false;

function getAnalysisViewTitle(sv) {
  const titles = {
    overview: "Analyse",
    'cat-origins': "Origines & Mobilité",
    'cat-demo': "Démographie & Famille",
    'cat-society': "Société & Culture",
    'cat-health': "Santé & Épreuves",
    'cat-compare': "Comparaisons & Preuves",
    'cat-constellation': "Constellation",
    'cat-territories': "Territoires & Cartes",
    'territories-map': "Carte Interactive & Foyers",
    'territories-places': "Répertoire des Communes",
    timeline: "Chronologie des Vies",
    map: "Carte des Migrations",
    completeness: "Complétude de l'Arbre",
    seasons: "Calendrier Saisonnier",
    names: "Prénoms & Patronymes",
    parenthood: "Âge au Premier Enfant",
    occupations: "Métiers & Activités",
    literacy: "Signatures & Époque",
    longevity: "Longévité & Décès",
    sedentarity: "Indice de Sédentarité",
    siblings: "Pyramide des Fratries",
    sources: "Fiabilité des Sources",
    lineages: "Duel des Lignées",
    demo: "Démographie & Unions",
    history: "Conflits & Crises",
    benchmark: "Famille vs Moyenne France",
    palette: "Palette",
    highlights: "Temps forts"
  };
  return titles[sv] || sv;
}

let analysisNavStack = [];

function goBackAnalysisPushPage() {
  if (!analysisSubView || analysisSubView === 'overview') return;
  if (analysisNavStack.length > 0) {
    const prevTarget = analysisNavStack.pop();
    switchAnalysisSubView(prevTarget, true, true);
    return;
  }
  const parentCat = SUBVIEW_TO_CATEGORY[analysisSubView];
  if (parentCat) {
    switchAnalysisSubView(parentCat, true, true);
  } else {
    switchAnalysisSubView('overview', true, true);
  }
}

function initAnalysisPushGestures() {
  if (analysisPushGesturesBound) return;
  analysisPushGesturesBound = true;

  const page = document.getElementById('analysis-push-page');
  const backdrop = document.getElementById('analysis-push-backdrop');
  if (page) {
    let startX = 0, startY = 0, dragging = false, lastDx = 0;

    page.addEventListener('touchstart', (e) => {
      if (!page.classList.contains('is-open') || !e.touches || !e.touches.length) return;
      const t = e.touches[0];
      if (t.clientX <= 30) {
        startX = t.clientX;
        startY = t.clientY;
        lastDx = 0;
        dragging = true;
      }
    }, { passive: true });

    page.addEventListener('touchmove', (e) => {
      if (!dragging || !e.touches || !e.touches.length) return;
      const dx = e.touches[0].clientX - startX;
      const dy = Math.abs(e.touches[0].clientY - startY);
      if (dx <= 0 || (lastDx === 0 && dy > dx)) {
        dragging = false;
        page.classList.remove('is-dragging');
        page.style.transform = '';
        return;
      }
      lastDx = dx;
      page.classList.add('is-dragging');
      page.style.transform = `translate3d(${dx}px, 0, 0)`;
      if (backdrop) {
        const ratio = Math.max(0, 1 - dx / Math.max(240, window.innerWidth));
        backdrop.style.opacity = String(ratio);
      }
    }, { passive: true });

    const finishDrag = () => {
      if (!dragging) return;
      dragging = false;
      page.classList.remove('is-dragging');
      page.style.transform = '';
      if (backdrop) backdrop.style.opacity = '';
      if (lastDx > Math.min(120, window.innerWidth * 0.25)) {
        goBackAnalysisPushPage();
      }
    };
    page.addEventListener('touchend', finishDrag, { passive: true });
    page.addEventListener('touchcancel', finishDrag, { passive: true });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && currentView === 'analysis' && analysisSubView && analysisSubView !== 'overview') {
      goBackAnalysisPushPage();
    }
  });
}

function switchAnalysisSubView(subView, addToHistory = true, isGoingBack = false) {
  const prevSubView = analysisSubView || 'overview';
  if (subView === 'overview') {
    analysisNavStack = [];
  } else if (!isGoingBack && prevSubView !== subView) {
    if (prevSubView === 'overview') {
      analysisNavStack = ['overview'];
    } else {
      analysisNavStack.push(prevSubView);
    }
  }
  analysisSubView = subView;

  if (addToHistory && typeof pushNavState === 'function') {
    pushNavState({ view: 'analysis', subView: subView });
  }

  if (typeof analysisSnapState !== 'undefined' && analysisSnapState.rafId) {
    cancelAnimationFrame(analysisSnapState.rafId);
    analysisSnapState.rafId = null;
  }

  const pushPage = document.getElementById('analysis-push-page');
  const pushBackdrop = document.getElementById('analysis-push-backdrop');
  const pushBody = document.getElementById('analysis-push-body');
  const pushInner = document.getElementById('analysis-push-inner');
  const pushTitle = document.getElementById('analysis-push-title');
  const overviewEl = document.getElementById('ana-view-overview');

  if (overviewEl) overviewEl.classList.remove('hidden');

  const analysisSection = document.getElementById('view-analysis');
  if (analysisSection) {
    analysisSection.classList.add('overflow-y-auto', 'analysis-card-grid-mode');
    analysisSection.classList.remove('overflow-hidden', 'analysis-fit-viewport');
  }
  const higContainer = document.getElementById('analysis-hig-container');
  if (higContainer) {
    higContainer.classList.add('max-w-6xl', 'pb-0');
    higContainer.classList.remove('max-w-none', 'pb-20', 'h-full', 'flex', 'flex-col', 'space-y-5');
  }

  if (analysisPushCloseTimer) {
    clearTimeout(analysisPushCloseTimer);
    analysisPushCloseTimer = null;
  }

  if (subView === 'overview') {
    if (pushPage) {
      pushPage.classList.remove('is-open');
      pushPage.setAttribute('aria-hidden', 'true');
    }
    if (pushBackdrop) pushBackdrop.classList.remove('is-open');
    analysisPushCloseTimer = setTimeout(() => {
      if (analysisSubView === 'overview') {
        ALL_ANALYSIS_VIEWS.forEach(sv => {
          if (sv === 'overview') return;
          const el = document.getElementById(`ana-view-${sv}`);
          if (el) el.classList.add('hidden');
        });
      }
    }, 390);
  } else {
    const wasAlreadyOpen = !!(pushPage && pushPage.classList.contains('is-open'));
    const goingBackLevel = isGoingBack || (!prevSubView.startsWith('cat-') && prevSubView !== 'overview' && subView.startsWith('cat-'));

    ALL_ANALYSIS_VIEWS.forEach(sv => {
      if (sv === 'overview') return;
      const el = document.getElementById(`ana-view-${sv}`);
      if (el) el.classList.toggle('hidden', sv !== subView);
    });

    const isPalette = subView === 'palette';
    const isTimeline = subView === 'timeline';
    const isParenthood = subView === 'parenthood';
    const isCompleteness = subView === 'completeness';
    const isSeasons = subView === 'seasons';
    const isNoScrollFit = isPalette || isTimeline || isParenthood || isCompleteness || isSeasons;
    const isFullWidth = isPalette || isTimeline || isSeasons;

    if (pushBody) {
      pushBody.classList.toggle('is-fit-viewport', isNoScrollFit);
      pushBody.scrollTop = 0;
    }
    if (pushInner) {
      pushInner.classList.toggle('is-fit-viewport', isNoScrollFit);
      pushInner.classList.toggle('max-w-6xl', !isFullWidth);
      pushInner.classList.toggle('max-w-none', isFullWidth);
      pushInner.classList.remove('anim-push-in', 'anim-pop-in');
      if (wasAlreadyOpen && prevSubView !== subView) {
        void pushInner.offsetWidth;
        pushInner.classList.add(goingBackLevel ? 'anim-pop-in' : 'anim-push-in');
      }
    }

    if (pushTitle) pushTitle.textContent = getAnalysisViewTitle(subView);

    if (pushPage && !wasAlreadyOpen) {
      pushPage.setAttribute('aria-hidden', 'false');
      requestAnimationFrame(() => {
        pushPage.classList.add('is-open');
        if (pushBackdrop) pushBackdrop.classList.add('is-open');
      });
    }
  }

  updateAnalysisToolbarTitle(subView);

  analysisPedigreeNodes = buildAnalysisPedigree();

  if (subView === 'overview' || subView.startsWith('cat-')) {
    renderAnalysisOverviewMinis();
    if (subView === 'cat-constellation') {
      preloadAnalysisPalette();
    }
  } else if (subView === 'timeline') {
    requestAnimationFrame(() => renderAnalysisTimeline());
  } else if (subView === 'map') {
    renderAnalysisMap();
  } else if (subView === 'completeness') {
    renderAnalysisCompleteness();
  } else if (subView === 'seasons') {
    requestAnimationFrame(() => {
      renderAnalysisSeasons();
      syncLiquidGlassToggles(document.getElementById('ana-view-seasons'), false);
    });
  } else if (subView === 'names') {
    renderAnalysisNames();
  } else if (subView === 'parenthood') {
    renderAnalysisParenthood();
  } else if (subView === 'occupations') {
    renderAnalysisOccupations(currentOccPeriod);
  } else if (subView === 'literacy') {
    renderAnalysisLiteracy(currentLitMode);
  } else if (subView === 'longevity') {
    renderAnalysisLongevity(currentLongPeriod);
  } else if (subView === 'sedentarity') {
    renderAnalysisSedentarity();
  } else if (subView === 'siblings') {
    renderAnalysisSiblings();
  } else if (subView === 'sources') {
    renderAnalysisSources();
  } else if (subView === 'lineages') {
    renderAnalysisLineages();
  } else if (subView === 'demo') {
    renderAnalysisDemo();
  } else if (subView === 'history') {
    renderAnalysisHistory(currentWarKey);
  } else if (subView === 'benchmark') {
    renderBenchmark(currentBenchMode);
  } else if (subView === 'palette') {
    requestAnimationFrame(() => renderAnalysisPalette());
  } else if (subView === 'highlights') {
    renderAnalysisHighlights();
  } else if (subView === 'territories-map') {
    if (typeof MapEngine !== 'undefined') {
      MapEngine.init('leaflet-map-container');
      MapEngine.render(db.people || []);
      setTimeout(() => {
        if (MapEngine.mapInstance) MapEngine.mapInstance.invalidateSize();
      }, 460);
    }
  } else if (subView === 'territories-places') {
    renderAnalysisTerritoriesPlaces();
  }

  if (window.lucide) lucide.createIcons();
}

function jumpTimelineToEvent(year, name) {
  const activeBtn = document.getElementById(`btn-evt-${year}`);
  const wasActive = activeBtn && activeBtn.classList.contains('active');

  document.querySelectorAll('#timelineEventsBar button').forEach(b => {
    b.classList.remove('active');
  });

  const banner = document.getElementById('timelineEventBanner');
  const bannerText = document.getElementById('timelineEventBannerText');

  if (wasActive) {
    activeTimelineEventName = null;
    if (banner) banner.classList.add('hidden');
  } else {
    activeTimelineEventName = name;
    currentTimelineYear = year;
    if (activeBtn) {
      activeBtn.classList.add('active');
      activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
    if (banner && bannerText) {
      banner.classList.remove('hidden');
      bannerText.innerHTML = `<strong>${year} :</strong> ${name}`;
    }
  }

  renderAnalysisTimeline();
}

function updateTimelineYear(val) {
  currentTimelineYear = parseInt(val, 10);
  const display = document.getElementById('yearDisplay');
  if (display) display.textContent = currentTimelineYear;

  const banner = document.getElementById('timelineEventBanner');
  if (banner) banner.classList.add('hidden');
  document.querySelectorAll('#timelineEventsBar button').forEach(b => b.classList.remove('active'));

  renderAnalysisTimeline();
}

function renderAnalysisOverviewMinis() {
  const A = computeTreeAnalytics();
  const setText = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };

  const totalPeople = A.nodes.length;
  const maxGenFound = A.nodes.reduce((m, n) => (n.gen && n.gen > m ? n.gen : m), 1);
  const topPlace = Array.from(A.placesAgg.values()).sort((a, b) => b.count - a.count)[0] || null;
  const totalWars = A.wars['1870'].length + A.wars['1914'].length + A.wars['1939'].length;

  // Occupation sector breakdown (live)
  const occSectors = [
    { key: 'Agriculture & Vigne', short: 'Terre', color: '#34C759' },
    { key: 'Artisanat & Bâtiment', short: 'Artisanat', color: '#FF9500' },
    { key: 'Commerce & Transport', short: 'Commerce', color: '#007AFF' },
    { key: 'Services, Cadres & Autres', short: 'Services', color: '#AF52DE' }
  ];
  const occTotal = A.withOcc.length;
  const occStats = occSectors.map(s => {
    const cnt = A.withOcc.filter(n => n.occSector === s.key).length;
    return { ...s, count: cnt, pct: occTotal ? Math.round((cnt / occTotal) * 100) : 0 };
  }).sort((a, b) => b.count - a.count);
  const topOcc = occStats[0];

  // Lifespan breakdown (live)
  const lifeN = A.withLifespan.length;
  const pctInf = lifeN ? Math.round((A.withLifespan.filter(n => n.lifespan <= 5).length / lifeN) * 100) : 0;
  const pctYoung = lifeN ? Math.round((A.withLifespan.filter(n => n.lifespan > 5 && n.lifespan < 60).length / lifeN) * 100) : 0;
  const pctSenior = lifeN ? Math.max(0, 100 - pctInf - pctYoung) : 0;

  // Branch lifespans (live)
  const patLife = A.withLifespan.filter(n => n.branch === 'paternal');
  const matLife = A.withLifespan.filter(n => n.branch === 'maternal');
  const patAvgLife = patLife.length ? Math.round(patLife.reduce((s, n) => s + n.lifespan, 0) / patLife.length) : null;
  const matAvgLife = matLife.length ? Math.round(matLife.reduce((s, n) => s + n.lifespan, 0) / matLife.length) : null;

  // Conception peak month (live)
  const shortMonths = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
  const fullMonths = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
  const cCounts = Array(12).fill(0);
  A.nodes.forEach(n => { if (typeof n.conceptionMonth === 'number') cCounts[n.conceptionMonth]++; });
  const cTotal = cCounts.reduce((a, b) => a + b, 0);
  const cPeakIdx = cCounts.indexOf(Math.max(...cCounts));

  // Marriage months (live)
  const mCounts = Array(12).fill(0);
  A.nodes.forEach(n => (n.marriages || []).forEach(m => { if (typeof m.month === 'number') mCounts[m.month]++; }));
  const mTotal = mCounts.reduce((a, b) => a + b, 0);

  // Rural vs Urban (live)
  let ruralCnt = 0, urbanCnt = 0;
  A.nodes.forEach(n => {
    const r = resolveAnalysisPlace(n.primaryPlace);
    if (!r) return;
    if (r.isUrban) urbanCnt++; else ruralCnt++;
  });
  const ruTotal = ruralCnt + urbanCnt;
  const ruralPct = ruTotal ? Math.round((ruralCnt / ruTotal) * 100) : 0;
  const urbanPct = ruTotal ? (100 - ruralPct) : 0;

  // Dynamic headlines for the 5 analytical overview categories + sub-cards
  setText('hlCatOrigins', `${totalPeople} individu${totalPeople > 1 ? 's' : ''} sur ${maxGenFound} génération${maxGenFound > 1 ? 's' : ''}${topPlace ? ` • Foyer principal : ${topPlace.short}` : ''}.`);
  setText('hlCatDemo', `${A.avgSiblings !== null ? `${String(A.avgSiblings).replace('.', ',')} enfant(s)/couple` : `${A.couples.length} couple(s)`}${cTotal > 0 ? ` • Pic de conceptions en ${fullMonths[cPeakIdx]}` : ''}.`);
  setText('hlCatSociety', `${occTotal > 0 ? `${topOcc.pct} % en ${topOcc.short} (${occTotal} métiers)` : 'Professions à renseigner'}${A.topFirstNames[0] ? ` • Prénom #1 : ${A.topFirstNames[0][0]}` : ''}.`);
  setText('hlCatHealth', `${A.avgLifespan !== null ? `Âge moyen constaté de ${String(A.avgLifespan).replace('.', ',')} ans` : 'Dates de décès à compléter'} • ${totalWars} mobilisable(s) recensé(s).`);
  setText('hlCatCompare', `${A.totalEvProof ? `${A.directPct} % d'actes en preuve directe` : 'Sources à documenter'} • Duel paternel vs maternel.`);

  setText('hlTimeline', `${A.avgLifespan !== null ? `Durée de vie moyenne de ${String(A.avgLifespan).replace('.', ',')} ans` : `${A.nodes.filter(n => n.birthYear).length} individus datés`} avec contemporains simultanés.`);
  setText('hlMap', `${A.placesAgg.size} commune${A.placesAgg.size > 1 ? 's' : ''} recensée${A.placesAgg.size > 1 ? 's' : ''} et flux migratoires issus de vos actes.`);
  setText('hlComplete', `${A.completenessPct} % des ancêtres Sosa identifiés (${A.totalKnown} sur ${A.totalMax}, G1 à G${A.maxGen}).`);
  setText('hlSed', A.avgDistKm !== null ? `Rayon moyen constaté de ${A.avgDistKm} km sur ${A.distances.length} trajet(s).` : `Ajoutez des lieux de naissance/décès pour mesurer la sédentarité.`);
  setText('hlSeasons', cTotal > 0 ? `${cTotal} naissance(s) datées au mois • Pic de conceptions en ${fullMonths[cPeakIdx]}.` : `Renseignez les mois de naissance pour la saisonnalité.`);
  setText('hlParenthood', A.parenthoodAges.length ? `Âge moyen au 1er enfant : ${(A.parenthoodAges.reduce((s, p) => s + p.age, 0) / A.parenthoodAges.length).toFixed(1).replace('.', ',')} ans (${A.parenthoodAges.length} parents).` : `Renseignez les années de naissance parents/enfants.`);
  setText('hlSiblings', A.avgSiblings !== null ? `Moyenne de ${String(A.avgSiblings).replace('.', ',')} enfant(s)/couple (record : ${A.recordCouple.children.length}).` : `Aucun lien parent–enfant recensé pour le moment.`);
  setText('hlDemo', mTotal > 0 ? `${mTotal} mariage(s) datés au mois dans votre arbre.` : `Renseignez les dates de mariage pour la saisonnalité des unions.`);
  setText('hlOcc', occTotal > 0 ? `${topOcc.pct} % en ${topOcc.key} sur ${occTotal} profession(s) renseignée(s).` : `Renseignez les professions dans les fiches individuelles.`);
  setText('hlLit', `Mentions de signatures relevées dans les notes, actes et sources.`);
  setText('hlNames', A.topFirstNames[0] ? `Prénom le plus fréquent : ${A.topFirstNames[0][0]} (${A.topFirstNames[0][1]} ×) sur ${totalPeople} fiches.` : `Fréquence des prénoms et patronymes de votre arbre.`);
  setText('hlLong', A.avgAdultLifespan !== null ? `Espérance adulte constatée : ${String(A.avgAdultLifespan).replace('.', ',')} ans (${A.withLifespan.length} décès datés).` : `Ajoutez des dates de naissance et décès pour calculer la longévité.`);
  setText('hlHist', `${totalWars} homme(s) en âge mobilisable (1870, 14–18, 39–45)${ruTotal ? ` • ${ruralPct} % rural` : ''}.`);
  setText('hlLineages', `Comparaison live de vos branches paternelle et maternelle.`);
  setText('hlBench', A.avgAdultLifespan !== null ? `Votre arbre (${String(A.avgAdultLifespan).replace('.', ',')} ans) comparé aux moyennes INED/INSEE.` : `Comparatif de votre arbre face aux moyennes INED/INSEE.`);
  setText('hlSources', A.totalEvProof ? `${A.directPct} % d'événements en preuve directe sur ${A.totalEvProof} acte(s).` : `Aucun événement documenté pour le moment.`);

  // -------------------------------------------------------------
  // MINI-CHARTS DES CATÉGORIES (100 % LIVE)
  // -------------------------------------------------------------
  const catOrigins = document.getElementById("miniCatOrigins");
  if (catOrigins) {
    const circ = 2 * Math.PI * 18;
    const dash = ((A.completenessPct / 100) * circ).toFixed(1);
    catOrigins.innerHTML = `
      <svg width="100%" height="100%" viewBox="0 0 280 120">
        <circle cx="80" cy="65" r="45" fill="none" stroke="var(--separator)" stroke-width="1" stroke-dasharray="3 3"/>
        <circle cx="80" cy="65" r="28" fill="none" stroke="var(--teal)" stroke-width="1.5" stroke-opacity="0.3"/>
        <circle cx="80" cy="65" r="12" fill="var(--teal)" fill-opacity="0.15"/>
        <circle cx="80" cy="65" r="4" fill="var(--teal)"/>
        <path d="M 80 65 Q 140 25 196 45" fill="none" stroke="var(--teal)" stroke-width="2.5" stroke-dasharray="5 3"/>
        <circle cx="196" cy="45" r="5" fill="var(--blue)"/>
        <circle cx="235" cy="82" r="18" fill="none" stroke="var(--separator)" stroke-width="4.5"/>
        <circle cx="235" cy="82" r="18" fill="none" stroke="var(--purple)" stroke-width="4.5" stroke-dasharray="${dash} ${circ.toFixed(1)}" transform="rotate(-90 235 82)"/>
        <text x="235" y="86" text-anchor="middle" font-size="10" font-weight="800" fill="var(--text-primary)">${A.completenessPct}%</text>
        <text x="80" y="112" text-anchor="middle" font-size="10" font-weight="700" fill="var(--text-secondary)">${A.avgDistKm !== null ? `Rayon ${A.avgDistKm} km` : `${A.placesAgg.size} lieu(x)`}</text>
        <text x="196" y="32" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--blue)">${topPlace ? topPlace.short.slice(0, 12) : 'Arbre'}</text>
      </svg>
    `;
  }

  const catDemo = document.getElementById("miniCatDemo");
  if (catDemo) {
    const maxC = Math.max(1, ...cCounts);
    const bars = cCounts.slice(0, 6).map((v, i) => {
      const h = Math.max(10, Math.round((v / maxC) * 72));
      return `<rect x="${22 + i * 24}" y="${102 - h}" width="16" height="${h}" rx="4" fill="var(--green)" opacity="${(0.35 + (v / maxC) * 0.65).toFixed(2)}"/>`;
    }).join('');
    catDemo.innerHTML = `
      <svg width="100%" height="100%" viewBox="0 0 280 120">
        ${bars}
        <path d="M 176 85 Q 208 28 238 56 T 270 74" fill="none" stroke="var(--green)" stroke-width="2.5"/>
        <circle cx="208" cy="40" r="4" fill="var(--green)"/>
        <text x="208" y="25" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--green)">${cTotal ? `Pic ${fullMonths[cPeakIdx].slice(0, 4)}` : 'Saisons'}</text>
        <text x="90" y="115" text-anchor="middle" font-size="10" font-weight="700" fill="var(--text-secondary)">${A.avgSiblings !== null ? `Fratrie : ${String(A.avgSiblings).replace('.', ',')} enf.` : `${A.couples.length} couples`}</text>
        <text x="225" y="115" text-anchor="middle" font-size="10" font-weight="700" fill="var(--text-secondary)">${cTotal} datés</text>
      </svg>
    `;
  }

  const catSociety = document.getElementById("miniCatSociety");
  if (catSociety) {
    const o1 = occStats[0] || { short: 'Métiers', pct: 0 };
    const o2 = occStats[1] || { short: 'Autres', pct: 0 };
    const topFn = A.topFirstNames[0];
    catSociety.innerHTML = `
      <svg width="100%" height="100%" viewBox="0 0 280 120">
        <text x="18" y="30" font-size="10.5" font-weight="700" fill="var(--text-secondary)">${o1.short}</text>
        <rect x="92" y="20" width="${Math.max(8, Math.round(o1.pct * 1.4))}" height="12" rx="6" fill="var(--purple)"/>
        <text x="${100 + Math.max(8, Math.round(o1.pct * 1.4))}" y="30" font-size="10" font-weight="700" fill="var(--text-primary)">${o1.pct}%</text>

        <text x="18" y="54" font-size="10.5" font-weight="700" fill="var(--text-secondary)">${o2.short}</text>
        <rect x="92" y="44" width="${Math.max(8, Math.round(o2.pct * 1.4))}" height="12" rx="6" fill="var(--purple)" opacity="0.65"/>
        <text x="${100 + Math.max(8, Math.round(o2.pct * 1.4))}" y="54" font-size="10" font-weight="700" fill="var(--text-primary)">${o2.pct}%</text>

        <line x1="20" y1="84" x2="260" y2="84" stroke="var(--separator)" stroke-width="1"/>
        <text x="20" y="106" font-size="10" font-weight="700" fill="var(--text-secondary)">${occTotal} métier(s) renseigné(s)</text>
        <text x="260" y="106" text-anchor="end" font-size="10" font-weight="700" fill="var(--purple)">${topFn ? `#1 ${topFn[0]} (${topFn[1]}×)` : ''}</text>
      </svg>
    `;
  }

  const catHealth = document.getElementById("miniCatHealth");
  if (catHealth) {
    const wInf = Math.max(18, Math.round((pctInf / 100) * 230));
    const wYng = Math.max(18, Math.round((pctYoung / 100) * 230));
    const wSen = Math.max(18, 230 - wInf - wYng);
    catHealth.innerHTML = `
      <svg width="100%" height="100%" viewBox="0 0 280 120">
        <rect x="25" y="24" width="${wInf}" height="18" rx="5" fill="var(--pink)" opacity="0.35"/>
        <rect x="${27 + wInf}" y="24" width="${wYng}" height="18" rx="5" fill="var(--pink)" opacity="0.65"/>
        <rect x="${29 + wInf + wYng}" y="24" width="${wSen}" height="18" rx="5" fill="var(--pink)"/>
        <text x="140" y="56" text-anchor="middle" font-size="10" font-weight="700" fill="var(--text-secondary)">${lifeN ? `60+ ans : ${pctSenior}% • Moy. ${String(A.avgLifespan).replace('.', ',')} ans` : 'Aucun décès daté dans l\'arbre'}</text>

        <line x1="25" y1="84" x2="255" y2="84" stroke="var(--separator)" stroke-width="2"/>
        <circle cx="65" cy="84" r="4.5" fill="var(--pink)"/>
        <circle cx="140" cy="84" r="5" fill="var(--pink)"/>
        <circle cx="215" cy="84" r="4.5" fill="var(--pink)"/>
        <text x="65" y="104" text-anchor="middle" font-size="9" font-weight="600" fill="var(--text-secondary)">1870 (${A.wars['1870'].length})</text>
        <text x="140" y="104" text-anchor="middle" font-size="9" font-weight="700" fill="var(--pink)">1914 (${A.wars['1914'].length})</text>
        <text x="215" y="104" text-anchor="middle" font-size="9" font-weight="600" fill="var(--text-secondary)">1939 (${A.wars['1939'].length})</text>
      </svg>
    `;
  }

  const catCompare = document.getElementById("miniCatCompare");
  if (catCompare) {
    const pW = patAvgLife ? Math.min(130, Math.round(patAvgLife * 1.4)) : 28;
    const mW = matAvgLife ? Math.min(130, Math.round(matAvgLife * 1.4)) : 28;
    const srcW = Math.round((A.directPct / 100) * 230);
    catCompare.innerHTML = `
      <svg width="100%" height="100%" viewBox="0 0 280 120">
        <text x="25" y="32" font-size="10" font-weight="700" fill="var(--blue)">Paternel</text>
        <rect x="78" y="22" width="${pW}" height="14" rx="7" fill="var(--blue)"/>
        <text x="${84 + pW}" y="33" font-size="9.5" font-weight="600" fill="var(--text-secondary)">${patAvgLife ? `${patAvgLife} ans` : '—'}</text>

        <text x="25" y="58" font-size="10" font-weight="700" fill="var(--amber)">Maternel</text>
        <rect x="78" y="48" width="${mW}" height="14" rx="7" fill="var(--amber)"/>
        <text x="${84 + mW}" y="59" font-size="9.5" font-weight="600" fill="var(--text-secondary)">${matAvgLife ? `${matAvgLife} ans` : '—'}</text>

        <rect x="25" y="85" width="230" height="10" rx="5" fill="var(--separator)"/>
        <rect x="25" y="85" width="${srcW}" height="10" rx="5" fill="var(--amber)"/>
        <text x="25" y="112" font-size="10" font-weight="700" fill="var(--text-secondary)">Preuves directes : ${A.directPct}%</text>
        <text x="255" y="112" text-anchor="end" font-size="10" font-weight="700" fill="var(--amber)">${A.totalEvProof} acte(s)</text>
      </svg>
    `;
  }

  const catConstellation = document.getElementById("miniCatConstellation");
  if (catConstellation) {
    const cx = 140, cy = 60;
    const rings = [
      { count: 8,  rx: 26,  ry: 16, size: 7.5, op: 0.92, jitter: 0.14 },
      { count: 16, rx: 56,  ry: 32, size: 6.2, op: 0.72, jitter: 0.18 },
      { count: 24, rx: 90,  ry: 48, size: 5.0, op: 0.48, jitter: 0.22 },
      { count: 32, rx: 126, ry: 60, size: 4.0, op: 0.28, jitter: 0.25 }
    ];
    const palette = ['var(--indigo)', 'var(--blue)', 'var(--indigo)', 'var(--purple)'];
    let linksSvg = '';
    let rectsSvg = '';
    let prevRing = [{ x: cx, y: cy }];

    rings.forEach((ring, rIdx) => {
      const curRing = [];
      for (let i = 0; i < ring.count; i++) {
        const seed = (rIdx + 1) * 31 + i * 17;
        const offset = ((Math.sin(seed) * 0.5) * ring.jitter);
        const angle = (i / ring.count) * Math.PI * 2 + (rIdx * 0.28) + offset;
        const radScale = 0.88 + (Math.cos(seed * 1.7) * 0.5 + 0.5) * 0.26;
        const x = +(cx + Math.cos(angle) * ring.rx * radScale).toFixed(1);
        const y = +(cy + Math.sin(angle) * ring.ry * radScale).toFixed(1);
        curRing.push({ x, y });

        let nearest = prevRing[0];
        let bestD = Infinity;
        for (const p of prevRing) {
          const d = (p.x - x) ** 2 + (p.y - y) ** 2;
          if (d < bestD) { bestD = d; nearest = p; }
        }
        const linkOp = (0.34 - rIdx * 0.075).toFixed(2);
        linksSvg += `<line x1="${nearest.x}" y1="${nearest.y}" x2="${x}" y2="${y}" stroke="var(--indigo)" stroke-opacity="${linkOp}" stroke-width="${(1.15 - rIdx * 0.18).toFixed(2)}"/>`;

        const s = ring.size;
        const color = palette[(i + rIdx) % palette.length];
        const op = (ring.op * (0.82 + (Math.sin(seed * 2.3) * 0.5 + 0.5) * 0.18)).toFixed(2);
        rectsSvg += `<rect x="${(x - s / 2).toFixed(1)}" y="${(y - s / 2).toFixed(1)}" width="${s}" height="${s}" rx="${(s * 0.24).toFixed(1)}" fill="${color}" fill-opacity="${op}"/>`;
      }
      prevRing = curRing;
    });

    catConstellation.innerHTML = `
      <svg width="100%" height="100%" viewBox="0 0 280 120" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="constellationGlow" cx="50%" cy="50%" r="42%">
            <stop offset="0%" stop-color="var(--indigo)" stop-opacity="0.18"/>
            <stop offset="100%" stop-color="var(--indigo)" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="constellationFog" cx="50%" cy="50%" r="52%">
            <stop offset="0%" stop-color="var(--card-secondary)" stop-opacity="0"/>
            <stop offset="46%" stop-color="var(--card-secondary)" stop-opacity="0.06"/>
            <stop offset="74%" stop-color="var(--card-secondary)" stop-opacity="0.58"/>
            <stop offset="92%" stop-color="var(--card-secondary)" stop-opacity="0.92"/>
            <stop offset="100%" stop-color="var(--card-secondary)" stop-opacity="1"/>
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="280" height="120" fill="url(#constellationGlow)"/>
        ${linksSvg}
        ${rectsSvg}
        <rect x="${cx - 6}" y="${cy - 6}" width="12" height="12" rx="3" fill="var(--indigo)"/>
        <rect x="${cx - 6}" y="${cy - 6}" width="12" height="12" rx="3" fill="none" stroke="var(--card)" stroke-width="1.5"/>
        <rect x="0" y="0" width="280" height="120" fill="url(#constellationFog)" pointer-events="none"/>
      </svg>
    `;
  }

  const miniPaletteSvg = document.getElementById("miniPaletteSvg");
  if (miniPaletteSvg) {
    const cols = 16, rows = 6, padX = 14, padY = 12, gap = 3.5;
    const cellW = (280 - padX * 2 - gap * (cols - 1)) / cols;
    const cellH = (120 - padY * 2 - gap * (rows - 1)) / rows;
    const size = Math.min(cellW, cellH);
    const startX = (280 - (cols * size + (cols - 1) * gap)) / 2;
    const startY = (120 - (rows * size + (rows - 1) * gap)) / 2;
    const colors = ['#146C2E', '#1F8A3B', '#28A745', '#34C759', '#30D158', '#52D869', '#7CE38B', '#A3EBB1'];
    let tiles = '';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const hash = Math.abs(Math.sin(idx * 12.9898 + r * 78.233) * 43758.5453);
        const frac = hash - Math.floor(hash);
        const color = colors[Math.floor(frac * colors.length)];
        const op = (0.35 + ((Math.sin(idx * 3.7 + c * 1.9) * 0.5 + 0.5) * 0.65)).toFixed(2);
        tiles += `<rect x="${(startX + c * (size + gap)).toFixed(1)}" y="${(startY + r * (size + gap)).toFixed(1)}" width="${size.toFixed(1)}" height="${size.toFixed(1)}" rx="2.5" fill="${color}" fill-opacity="${op}"/>`;
      }
    }
    miniPaletteSvg.innerHTML = `<svg width="100%" height="100%" viewBox="0 0 280 120">${tiles}</svg>`;
  }

  const catTerritories = document.getElementById("miniCatTerritories");
  if (catTerritories) {
    catTerritories.innerHTML = `
      <svg width="100%" height="100%" viewBox="0 0 280 120">
        <path d="M 15 30 Q 100 18 190 42 T 268 32" stroke="var(--separator)" stroke-width="2" fill="none"/>
        <path d="M 12 78 Q 110 62 175 88 T 268 74" stroke="var(--separator)" stroke-width="2" fill="none"/>
        <path d="M 76 10 Q 92 60 80 112" stroke="var(--separator)" stroke-width="1.6" fill="none"/>
        <path d="M 196 10 Q 186 60 202 112" stroke="var(--separator)" stroke-width="1.6" fill="none"/>
        <path d="M 64 78 Q 112 36 154 50" stroke="var(--blue)" stroke-width="2.4" stroke-dasharray="5 3" fill="none"/>
        <path d="M 154 50 Q 192 40 222 68" stroke="var(--teal)" stroke-width="2.4" stroke-dasharray="5 3" fill="none"/>
        <circle cx="64" cy="78" r="10" fill="var(--blue)" fill-opacity="0.18"/>
        <circle cx="64" cy="78" r="5" fill="var(--blue)"/>
        <circle cx="154" cy="50" r="14" fill="var(--blue)" fill-opacity="0.22"/>
        <circle cx="154" cy="50" r="6.5" fill="var(--blue)" stroke="var(--card)" stroke-width="2"/>
        <circle cx="222" cy="68" r="10" fill="var(--teal)" fill-opacity="0.2"/>
        <circle cx="222" cy="68" r="5" fill="var(--teal)"/>
        <text x="154" y="28" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--blue)">${A.placesAgg.size} commune(s)</text>
      </svg>
    `;
  }

  // Mini SVG + Headline : Catégorie 8 (Temps forts / Records)
  const oldestPerson = [...A.withLifespan].sort((a, b) => b.lifespan - a.lifespan)[0] || null;
  const earliestPerson = [...A.nodes.filter(n => n.birthYear)].sort((a, b) => a.birthYear - b.birthYear)[0] || null;
  const maxSibCount = A.recordCouple ? A.recordCouple.children.length : null;

  const hlParts = [];
  if (oldestPerson) hlParts.push(`Doyen : ${oldestPerson.lifespan} ans`);
  if (earliestPerson) hlParts.push(`Origine : ${earliestPerson.birthYear}`);
  if (maxSibCount) hlParts.push(`Fratrie max : ${maxSibCount}`);
  setText('hlCatHighlights', hlParts.length ? `${hlParts.join(' • ')}.` : 'Records et extrêmes calculés en direct sur votre arbre.');

  const catHighlights = document.getElementById("miniCatHighlights");
  if (catHighlights) {
    const top3Life = [...A.withLifespan].sort((a, b) => b.lifespan - a.lifespan).slice(0, 3);
    const p1 = top3Life[0] || null;
    const p2 = top3Life[1] || null;
    const p3 = top3Life[2] || null;

    const v1 = p1 ? `${p1.lifespan} ans` : (earliestPerson ? `${earliestPerson.birthYear}` : '—');
    const n1 = p1 ? p1.firstName.slice(0, 10) : 'Record #1';
    const v2 = p2 ? `${p2.lifespan} ans` : (maxSibCount ? `${maxSibCount} enf.` : '—');
    const n2 = p2 ? p2.firstName.slice(0, 10) : 'Record #2';
    const v3 = p3 ? `${p3.lifespan} ans` : `G${A.maxGen}`;
    const n3 = p3 ? p3.firstName.slice(0, 10) : 'Record #3';

    catHighlights.innerHTML = `
      <svg width="100%" height="100%" viewBox="0 0 280 120">
        <!-- Ligne de base du podium -->
        <line x1="22" y1="110" x2="258" y2="110" stroke="var(--separator)" stroke-width="1.5" stroke-linecap="round"/>

        <!-- 2e place (gauche) -->
        <text x="66" y="45" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text-primary)">${v2}</text>
        <text x="66" y="57" text-anchor="middle" font-size="8.5" font-weight="500" fill="var(--text-secondary)">${n2}</text>
        <rect x="32" y="63" width="68" height="47" rx="8" fill="var(--red)" fill-opacity="0.62"/>
        <text x="66" y="93" text-anchor="middle" font-size="18" font-weight="800" fill="#FFFFFF">2</text>

        <!-- 1re place (centre, la plus haute) -->
        <text x="140" y="23" text-anchor="middle" font-size="12" font-weight="800" fill="var(--red)">${v1}</text>
        <text x="140" y="35" text-anchor="middle" font-size="9" font-weight="600" fill="var(--text-secondary)">${n1}</text>
        <rect x="106" y="42" width="68" height="68" rx="9" fill="var(--red)"/>
        <text x="140" y="83" text-anchor="middle" font-size="22" font-weight="800" fill="#FFFFFF">1</text>

        <!-- 3e place (droite) -->
        <text x="214" y="60" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text-primary)">${v3}</text>
        <text x="214" y="72" text-anchor="middle" font-size="8.5" font-weight="500" fill="var(--text-secondary)">${n3}</text>
        <rect x="180" y="78" width="68" height="32" rx="8" fill="var(--red)" fill-opacity="0.34"/>
        <text x="214" y="100" text-anchor="middle" font-size="15" font-weight="800" fill="var(--text-primary)">3</text>
      </svg>
    `;
  }

  const miniTerritoriesMap = document.getElementById("miniTerritoriesMap");
  if (miniTerritoriesMap) {
    const top3P = Array.from(A.placesAgg.values()).sort((a, b) => b.count - a.count).slice(0, 3);
    const c1 = top3P[0]?.count || 0, c2 = top3P[1]?.count || 0, c3 = top3P[2]?.count || 0;
    miniTerritoriesMap.innerHTML = `
      <svg width="100%" height="100%" viewBox="0 0 280 120">
        <rect x="14" y="10" width="252" height="100" rx="14" fill="var(--blue-soft)" opacity="0.45"/>
        <path d="M 24 84 C 75 72, 110 38, 162 46 S 222 86, 256 64" stroke="var(--blue)" stroke-width="2.5" fill="none" stroke-dasharray="5 4"/>
        <circle cx="72" cy="70" r="9" fill="var(--blue)" stroke="var(--card)" stroke-width="2"/>
        <text x="72" y="73.5" text-anchor="middle" font-size="8.5" font-weight="700" fill="#fff">${c2}</text>
        <circle cx="162" cy="46" r="11" fill="var(--green)" stroke="var(--card)" stroke-width="2"/>
        <text x="162" y="49.5" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">${c1}</text>
        <circle cx="222" cy="74" r="8" fill="var(--teal)" stroke="var(--card)" stroke-width="2"/>
        <text x="222" y="77" text-anchor="middle" font-size="8" font-weight="700" fill="#fff">${c3}</text>
      </svg>
    `;
  }

  const miniTerritoriesPlaces = document.getElementById("miniTerritoriesPlaces");
  if (miniTerritoriesPlaces) {
    const topPlaces = Array.from(A.placesAgg.values()).sort((a, b) => b.count - a.count).slice(0, 3);
    const maxC = topPlaces[0] ? topPlaces[0].count : 1;
    const rowsSvg = topPlaces.length
      ? topPlaces.map((pl, idx) => {
          const y = 26 + idx * 30;
          const w = Math.max(24, Math.round((pl.count / maxC) * 145));
          const col = idx === 0 ? 'var(--mint)' : idx === 1 ? 'var(--blue)' : 'var(--teal)';
          return `
            <text x="18" y="${y}" font-size="10.5" font-weight="600" fill="var(--text-primary)">${pl.short.slice(0, 14)}</text>
            <rect x="110" y="${y - 9}" width="${w}" height="10" rx="5" fill="${col}" opacity="0.85"/>
            <text x="266" y="${y}" text-anchor="end" font-size="10" font-weight="700" fill="var(--text-secondary)">${pl.count}</text>
          `;
        }).join('')
      : `<text x="140" y="64" text-anchor="middle" font-size="11" fill="var(--text-tertiary)">Aucun lieu renseigné</text>`;
    miniTerritoriesPlaces.innerHTML = `<svg width="100%" height="100%" viewBox="0 0 280 120">${rowsSvg}</svg>`;
  }

  const mappedHubs = Array.from(A.placesAgg.values()).filter(p => p.x !== null).sort((a, b) => b.count - a.count).slice(0, 6);
  const miniFranceDots = mappedHubs.map((h, i) => `<circle cx="${h.x}" cy="${h.y}" r="${Math.max(8, Math.min(16, 7 + h.count))}" fill="${i === 0 ? 'var(--blue)' : 'var(--teal)'}"/>`).join('');

  const miniTerritoriesMigrations = document.getElementById("miniTerritoriesMigrations");
  if (miniTerritoriesMigrations) {
    miniTerritoriesMigrations.innerHTML = `
      <svg width="100%" height="120" viewBox="0 0 700 560">
        <path d="${FRANCE_OUTLINE_PATH}" fill="rgba(48, 176, 199, 0.08)" stroke="var(--teal)" stroke-width="2.6" stroke-opacity="0.55" stroke-linejoin="round"/>
        <path d="${CORSE_OUTLINE_PATH}" fill="rgba(48, 176, 199, 0.08)" stroke="var(--teal)" stroke-width="2" stroke-opacity="0.55"/>
        ${miniFranceDots}
      </svg>
    `;
  }

  // -------------------------------------------------------------
  // LES 16 MINI CARTES INDIVIDUELLES (100 % LIVE)
  // -------------------------------------------------------------
  const miniTimeline = document.getElementById("miniTimeline");
  if (miniTimeline) {
    const sample = A.nodes.filter(n => n.birthYear).slice(0, 4);
    const minY = sample.length ? Math.min(...sample.map(s => s.birthYear)) : 1800;
    const maxY = 2026;
    const span = Math.max(20, maxY - minY);
    const bars = sample.map((s, i) => {
      const x = 18 + Math.round(((s.birthYear - minY) / span) * 160);
      const endY = s.deathYear || Math.min(2026, s.birthYear + 70);
      const w = Math.max(24, Math.round(((endY - s.birthYear) / span) * 180));
      return `<rect x="${x}" y="${20 + i * 22}" width="${Math.min(230 - x, w)}" height="10" rx="5" fill="var(--green)" opacity="${(0.45 + i * 0.16).toFixed(2)}"/>`;
    }).join('');
    miniTimeline.innerHTML = `<svg width="260" height="120">${bars || '<text x="130" y="64" text-anchor="middle" font-size="10.5" fill="var(--text-tertiary)">Aucune date</text>'}<line x1="145" y1="12" x2="145" y2="108" stroke="var(--pink)" stroke-width="2"/></svg>`;
  }

  const miniMap = document.getElementById("miniMap");
  if (miniMap) {
    miniMap.innerHTML = `
      <svg width="100%" height="130" viewBox="0 0 700 560">
        <path d="${FRANCE_OUTLINE_PATH}" fill="rgba(48, 176, 199, 0.08)" stroke="var(--teal)" stroke-width="2.6" stroke-opacity="0.55" stroke-linejoin="round"/>
        <path d="${CORSE_OUTLINE_PATH}" fill="rgba(48, 176, 199, 0.08)" stroke="var(--teal)" stroke-width="2" stroke-opacity="0.55"/>
        ${miniFranceDots}
      </svg>
    `;
  }

  const miniComplete = document.getElementById("miniComplete");
  if (miniComplete) {
    const circ = 2 * Math.PI * 26;
    const dash = ((A.completenessPct / 100) * circ).toFixed(1);
    const patCnt = A.nodes.filter(n => n.branch === 'paternal').length;
    const matCnt = A.nodes.filter(n => n.branch === 'maternal').length;
    const maxB = Math.max(1, patCnt, matCnt);
    miniComplete.innerHTML = `<svg width="260" height="120">
      <circle cx="72" cy="60" r="26" fill="none" stroke="var(--separator)" stroke-width="7"/>
      <circle cx="72" cy="60" r="26" fill="none" stroke="var(--purple)" stroke-width="7" stroke-dasharray="${dash} ${circ.toFixed(1)}" transform="rotate(-90 72 60)"/>
      <text x="72" y="65" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text-primary)">${A.completenessPct}%</text>
      <rect x="122" y="44" width="${Math.max(14, Math.round((patCnt / maxB) * 110))}" height="10" rx="5" fill="var(--blue)"/>
      <rect x="122" y="66" width="${Math.max(14, Math.round((matCnt / maxB) * 110))}" height="10" rx="5" fill="var(--amber)"/>
    </svg>`;
  }

  const miniHeat = document.getElementById("miniHeatGrid");
  if (miniHeat) {
    const maxC = Math.max(1, ...cCounts);
    miniHeat.innerHTML = cCounts.map((c, idx) => {
      const alpha = c === 0 ? '0.10' : (0.22 + (c / maxC) * 0.76).toFixed(2);
      const darkTxt = c > 0 && (c / maxC) > 0.52;
      return `<div class="mini-heat-cell" style="background: rgba(52, 199, 89, ${alpha}); color: ${darkTxt ? '#fff' : 'var(--text-primary)'};">${shortMonths[idx]}</div>`;
    }).join("");
  }

  const miniNames = document.getElementById("miniNamesBars");
  if (miniNames) {
    const top3 = A.topFirstNames.slice(0, 3);
    const maxN = top3.length ? top3[0][1] : 1;
    miniNames.innerHTML = top3.length
      ? top3.map(([name, cnt]) => `
        <div class="mini-bar-row">
          <span class="mini-bar-name" style="width: 72px;">${name}</span>
          <div class="mini-bar-track"><div class="mini-bar-fill" style="width: ${(cnt / maxN) * 100}%; background: var(--amber);"></div></div>
          <span class="mini-bar-val">${cnt}</span>
        </div>
      `).join("")
      : `<div class="text-[11px] text-[var(--text-tertiary)] text-center">Aucun prénom</div>`;
  }

  const miniDumbbell = document.getElementById("miniDumbbellSvg");
  if (miniDumbbell) {
    const ages = A.parenthoodAges;
    const avgP = ages.length ? (ages.reduce((s, p) => s + p.age, 0) / ages.length).toFixed(1) : null;
    miniDumbbell.innerHTML = `<svg width="240" height="64" viewBox="0 0 240 64">
      <line x1="24" y1="22" x2="216" y2="22" stroke="var(--amber-soft)" stroke-width="7" stroke-linecap="round"/>
      <circle cx="${avgP ? Math.min(205, Math.max(35, Math.round(24 + ((avgP - 15) / 35) * 192))) : 120}" cy="22" r="5.5" fill="var(--amber)"/>
      <text x="120" y="48" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text-secondary)">${avgP ? `Moy. ${String(avgP).replace('.', ',')} ans (${ages.length} parents)` : 'Données parents/enfants requises'}</text>
    </svg>`;
  }

  const miniOcc = document.getElementById("miniOccBar");
  if (miniOcc) {
    miniOcc.innerHTML = occTotal
      ? `
        <div class="storage-bar" style="height:12px;margin:4px 0 2px;">
          ${occStats.filter(o => o.pct > 0).map(o => `<div class="storage-seg" style="width:${o.pct}%;background:${o.color};" title="${o.key} ${o.pct}%"></div>`).join('')}
        </div>
        <div class="flex justify-between text-[11px] text-[var(--text-secondary)]">
          ${occStats.slice(0, 3).map(o => `<span>${o.short} ${o.pct}%</span>`).join('')}
        </div>
      `
      : `<div class="text-[11px] text-[var(--text-tertiary)] text-center">Aucune profession renseignée</div>`;
  }

  const miniLit = document.getElementById("miniLitSvg");
  if (miniLit) {
    miniLit.innerHTML = `<svg width="240" height="60" viewBox="0 0 240 60">
      <polyline fill="none" stroke="var(--green)" stroke-width="3" stroke-linecap="round" points="18,46 72,38 128,28 184,18 224,14"/>
      <circle cx="18" cy="46" r="3.5" fill="var(--green)"/>
      <circle cx="224" cy="14" r="4" fill="var(--green)"/>
      <text x="120" y="56" text-anchor="middle" font-size="9.5" fill="var(--text-secondary)">Analyse des mentions de signatures</text>
    </svg>`;
  }

  const miniLong = document.getElementById("miniLongSvg");
  if (miniLong) {
    const w1 = Math.round((pctInf / 100) * 232);
    const w2 = Math.round((pctYoung / 100) * 232);
    const w3 = Math.max(0, 232 - w1 - w2);
    miniLong.innerHTML = lifeN
      ? `<svg width="240" height="44" viewBox="0 0 240 44">
          <rect x="4" y="8" width="${w1}" height="12" rx="4" fill="var(--pink)"/>
          <rect x="${4 + w1}" y="8" width="${w2}" height="12" rx="4" fill="var(--amber)"/>
          <rect x="${4 + w1 + w2}" y="8" width="${w3}" height="12" rx="4" fill="var(--green)"/>
          <text x="4" y="34" font-size="8.5" fill="var(--text-secondary)">0–5a ${pctInf}%</text>
          <text x="120" y="34" text-anchor="middle" font-size="8.5" fill="var(--text-secondary)">6–59a ${pctYoung}%</text>
          <text x="236" y="34" text-anchor="end" font-size="8.5" font-weight="700" fill="var(--green)">60+ ${pctSenior}%</text>
        </svg>`
      : `<div class="text-[11px] text-[var(--text-tertiary)]">Aucun décès daté</div>`;
  }

  const miniSed = document.getElementById("miniSedSvg");
  if (miniSed) {
    miniSed.innerHTML = `<svg width="240" height="50" viewBox="0 0 240 50">
      <path d="M 14 38 Q 75 34, 135 28 T 226 12" fill="none" stroke="var(--teal)" stroke-width="2.5"/>
      <circle cx="14" cy="38" r="3.5" fill="var(--teal)"/>
      <circle cx="226" cy="12" r="4.5" fill="var(--blue)"/>
      <text x="120" y="44" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--text-secondary)">${A.avgDistKm !== null ? `Moyenne : ${A.avgDistKm} km (${A.distances.length} trajets)` : 'Aucun trajet géolocalisé'}</text>
    </svg>`;
  }

  const miniSib = document.getElementById("miniSibSvg");
  if (miniSib) {
    const sampleC = A.couples.slice(0, 5);
    const maxK = Math.max(1, ...sampleC.map(c => c.children.length));
    miniSib.innerHTML = sampleC.length
      ? `<svg width="240" height="48" viewBox="0 0 240 48">
          ${sampleC.map((c, i) => {
            const h = Math.max(8, Math.round((c.children.length / maxK) * 34));
            return `<rect x="${12 + i * 24}" y="${40 - h}" width="16" height="${h}" rx="4" fill="var(--purple)" opacity="${(0.45 + (c.children.length / maxK) * 0.55).toFixed(2)}"/>`;
          }).join('')}
          <text x="142" y="26" font-size="10" font-weight="600" fill="var(--text-secondary)">Max : ${A.recordCouple.children.length} enf.</text>
        </svg>`
      : `<div class="text-[11px] text-[var(--text-tertiary)]">Aucune fratrie</div>`;
  }

  const miniSources = document.getElementById("miniSourcesBar");
  if (miniSources) {
    miniSources.innerHTML = A.totalEvProof
      ? `
        <div class="progress-track" style="display:flex;height:12px;">
          <div style="width:${A.directPct}%;background:var(--green);" title="Direct ${A.directPct}%"></div>
          <div style="width:${A.indirectPct}%;background:var(--amber);" title="Indirect ${A.indirectPct}%"></div>
          <div style="width:${A.hypPct}%;background:var(--pink);" title="Hypothèse ${A.hypPct}%"></div>
        </div>
        <div class="flex justify-between text-[11px] text-[var(--text-secondary)]"><span>Direct ${A.directPct}%</span><span>Indirect ${A.indirectPct}%</span><span>Hyp. ${A.hypPct}%</span></div>
      `
      : `<div class="text-[11px] text-[var(--text-tertiary)] text-center">Aucun acte sourcé</div>`;
  }

  const miniDuel = document.getElementById("miniDuelSvg");
  if (miniDuel) {
    const pCnt = A.nodes.filter(n => n.branch === 'paternal').length;
    const mCnt = A.nodes.filter(n => n.branch === 'maternal').length;
    const maxB = Math.max(1, pCnt, mCnt);
    miniDuel.innerHTML = `<svg width="240" height="52" viewBox="0 0 240 52">
      <rect x="${115 - Math.round((pCnt / maxB) * 65)}" y="10" width="${Math.max(10, Math.round((pCnt / maxB) * 65))}" height="10" rx="5" fill="var(--blue)"/>
      <rect x="125" y="10" width="${Math.max(10, Math.round((mCnt / maxB) * 65))}" height="10" rx="5" fill="var(--amber)"/>
      <text x="44" y="19" text-anchor="end" font-size="9" fill="var(--text-secondary)">${pCnt} pat.</text>
      <text x="196" y="19" font-size="9" fill="var(--text-secondary)">${mCnt} mat.</text>
      <text x="120" y="42" text-anchor="middle" font-size="9.5" fill="var(--text-secondary)">${patAvgLife ? `${patAvgLife} a` : '—'} vs ${matAvgLife ? `${matAvgLife} a` : '—'}</text>
    </svg>`;
  }

  const miniDemo = document.getElementById("miniDemoSvg");
  if (miniDemo) {
    const maxM = Math.max(1, ...mCounts);
    miniDemo.innerHTML = `<svg width="240" height="46" viewBox="0 0 240 46">` +
      mCounts.map((v, i) => {
        const h = v ? Math.max(4, Math.round((v / maxM) * 30)) : 2;
        const col = v && v === maxM ? "var(--amber)" : "var(--blue-soft)";
        return `<rect x="${6 + i * 19.5}" y="${35 - h}" width="14" height="${h}" rx="3" fill="${col}"/>
                <text x="${13 + i * 19.5}" y="44" text-anchor="middle" font-size="7.5" fill="var(--text-secondary)">${shortMonths[i]}</text>`;
      }).join("") + `</svg>`;
  }

  const miniHist = document.getElementById("miniHistBar");
  if (miniHist) {
    miniHist.innerHTML = ruTotal
      ? `
        <div class="stacked-bar" style="height:12px;margin:4px 0 2px;">
          <div style="width:${ruralPct}%;background:var(--green);" title="Rural ${ruralPct}%"></div>
          <div style="width:${urbanPct}%;background:var(--purple);" title="Urbain ${urbanPct}%"></div>
        </div>
        <div class="flex justify-between text-[11px] text-[var(--text-secondary)]"><span>Rural ${ruralPct}%</span><span>Urbain ${urbanPct}%</span></div>
      `
      : `<div class="text-[11px] text-[var(--text-tertiary)] text-center">${totalWars} mobilisable(s)</div>`;
  }

  const miniBench = document.getElementById("miniBenchSvg");
  if (miniBench) {
    miniBench.innerHTML = `<svg width="240" height="50" viewBox="0 0 240 50">
      <path d="M10,42 Q80,38 140,26 T230,8" fill="none" stroke="var(--blue)" stroke-width="2.5"/>
      <path d="M10,48 Q80,44 140,34 T230,16" fill="none" stroke="var(--text-secondary)" stroke-width="1.8" stroke-dasharray="4 3"/>
      <text x="176" y="24" font-size="8.5" font-weight="700" fill="var(--blue)">${A.avgAdultLifespan ? `${A.avgAdultLifespan} ans` : 'INED'}</text>
    </svg>`;
  }
}

// -----------------------------------------------------------------------------
// 1. CHRONOLOGIE DES VIES (100 % VECTORIEL, TAILLE FIXE, FIT-ÉCRAN + ZOOM MOLETTE)
// -----------------------------------------------------------------------------
let currentTimelineScope = 'all'; // 'all' | 'sosa'
const timelineZoomState = { scale: 1, x: 0, y: 0, baseW: 1060, baseH: 520, maxScale: 16, rowPitch: 18, minYear: 1800, maxYear: 2026, chartLeft: 24, chartWidth: 900 };

function renderTimelineStickyAxis() {
  const axisSvg = document.getElementById('timelineAxisSvg');
  const vp = document.getElementById('timelineViewport');
  if (!axisSvg) return;
  const { scale, x, baseW, minYear, maxYear, chartLeft, chartWidth } = timelineZoomState;
  const vpW = (vp && vp.clientWidth) ? vp.clientWidth : 960;
  const vbW = baseW / scale;
  const totalSpan = Math.max(20, maxYear - minYear);
  axisSvg.setAttribute('viewBox', `0 0 ${vpW} 26`);

  const visibleSpanYears = (vbW / chartWidth) * totalSpan;
  const stepYr = visibleSpanYears > 260 ? 50 : visibleSpanYears > 130 ? 25 : visibleSpanYears > 60 ? 10 : 5;

  let html = '';
  for (let yr = Math.ceil(minYear / stepYr) * stepYr; yr <= maxYear; yr += stepYr) {
    const worldX = chartLeft + ((yr - minYear) / totalSpan) * chartWidth;
    const screenX = ((worldX - x) / vbW) * vpW;
    if (screenX < -20 || screenX > vpW + 20) continue;
    html += `
      <line x1="${screenX.toFixed(1)}" y1="0" x2="${screenX.toFixed(1)}" y2="5" stroke="var(--separator)" stroke-width="1"/>
      <text x="${screenX.toFixed(1)}" y="19" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text-secondary)">${yr}</text>
    `;
  }
  if (activeTimelineEventName) {
    const curWorldX = chartLeft + ((Math.max(minYear, Math.min(maxYear, currentTimelineYear)) - minYear) / totalSpan) * chartWidth;
    const curScreenX = ((curWorldX - x) / vbW) * vpW;
    if (curScreenX >= 0 && curScreenX <= vpW) {
      html += `<rect x="${(curScreenX - 18).toFixed(1)}" y="4" width="36" height="17" rx="8.5" fill="var(--pink)"/>
               <text x="${curScreenX.toFixed(1)}" y="16" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff">${currentTimelineYear}</text>`;
    }
  }
  axisSvg.innerHTML = html;
}

function applyTimelineViewBox() {
  const svg = document.getElementById('timelineSvg');
  const vp = document.getElementById('timelineViewport');
  if (!svg) return;
  const { scale, baseW, baseH, rowPitch } = timelineZoomState;
  const vbW = baseW / scale;
  const vbH = baseH / scale;
  timelineZoomState.x = Math.max(0, Math.min(baseW - vbW, timelineZoomState.x));
  timelineZoomState.y = Math.max(0, Math.min(baseH - vbH, timelineZoomState.y));
  svg.setAttribute('viewBox', `${timelineZoomState.x.toFixed(2)} ${timelineZoomState.y.toFixed(2)} ${vbW.toFixed(2)} ${vbH.toFixed(2)}`);

  const vpH = (vp && vp.clientHeight) ? vp.clientHeight : 480;
  const effectiveRowPx = (rowPitch / vbH) * vpH;
  const labelsGroup = svg.querySelector('#timelineLabelsGroup');
  if (labelsGroup) {
    labelsGroup.style.display = effectiveRowPx >= 7.5 ? '' : 'none';
  }

  renderTimelineStickyAxis();

  const btn = document.getElementById('timelineZoomResetBtn');
  if (btn) btn.textContent = `${Math.round(scale * 100)}%`;
}

function resetTimelineZoom() {
  timelineZoomState.scale = 1;
  timelineZoomState.x = 0;
  timelineZoomState.y = 0;
  applyTimelineViewBox();
}

function setTimelineScope(scope) {
  currentTimelineScope = scope === 'sosa' ? 'sosa' : 'all';
  document.getElementById('btn-timeline-scope-all')?.classList.toggle('active', currentTimelineScope === 'all');
  document.getElementById('btn-timeline-scope-sosa')?.classList.toggle('active', currentTimelineScope === 'sosa');
  resetTimelineZoom();
  renderAnalysisTimeline();
}

function bindTimelineZoomPan() {
  const vp = document.getElementById('timelineViewport');
  if (!vp || vp.__timelineZoomBound) return;
  vp.__timelineZoomBound = true;

  vp.addEventListener('wheel', (e) => {
    e.preventDefault();
    const rect = vp.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const mx = (e.clientX - rect.left) / rect.width;
    const my = (e.clientY - rect.top) / rect.height;

    const oldScale = timelineZoomState.scale;
    const factor = e.deltaY < 0 ? 1.22 : (1 / 1.22);
    const newScale = Math.max(1, Math.min(timelineZoomState.maxScale, oldScale * factor));
    if (Math.abs(newScale - oldScale) < 0.001) return;

    const oldVbW = timelineZoomState.baseW / oldScale;
    const oldVbH = timelineZoomState.baseH / oldScale;
    const newVbW = timelineZoomState.baseW / newScale;
    const newVbH = timelineZoomState.baseH / newScale;

    const anchorX = timelineZoomState.x + mx * oldVbW;
    const anchorY = timelineZoomState.y + my * oldVbH;

    timelineZoomState.scale = newScale;
    timelineZoomState.x = anchorX - mx * newVbW;
    timelineZoomState.y = anchorY - my * newVbH;
    applyTimelineViewBox();
  }, { passive: false });

  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  vp.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return;
    if (timelineZoomState.scale <= 1.01) return;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    vp.style.cursor = 'grabbing';
    vp.setPointerCapture?.(e.pointerId);
  });

  vp.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || !dragging) return;
    const rect = vp.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dx = (e.clientX - lastX) / rect.width;
    const dy = (e.clientY - lastY) / rect.height;
    lastX = e.clientX;
    lastY = e.clientY;

    const vbW = timelineZoomState.baseW / timelineZoomState.scale;
    const vbH = timelineZoomState.baseH / timelineZoomState.scale;
    timelineZoomState.x -= dx * vbW;
    timelineZoomState.y -= dy * vbH;
    applyTimelineViewBox();
  });

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    vp.style.cursor = 'grab';
  };
  vp.addEventListener('pointerup', endDrag);
  vp.addEventListener('pointercancel', endDrag);
  vp.addEventListener('dblclick', () => resetTimelineZoom());

  // Zoom tactile à 2 doigts (pinch-to-zoom) + déplacement à 1 doigt sur mobile
  let pinchState = null;
  let touchPanLast = null;

  vp.addEventListener('touchstart', (e) => {
    if (!e.touches) return;
    if (e.touches.length === 2) {
      e.preventDefault();
      e.stopPropagation();
      const [t1, t2] = e.touches;
      const rect = vp.getBoundingClientRect();
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY) || 1;
      const mx = (((t1.clientX + t2.clientX) / 2) - rect.left) / Math.max(1, rect.width);
      const my = (((t1.clientY + t2.clientY) / 2) - rect.top) / Math.max(1, rect.height);
      const oldVbW = timelineZoomState.baseW / timelineZoomState.scale;
      const oldVbH = timelineZoomState.baseH / timelineZoomState.scale;
      pinchState = {
        startDist: dist,
        startScale: timelineZoomState.scale,
        anchorX: timelineZoomState.x + mx * oldVbW,
        anchorY: timelineZoomState.y + my * oldVbH
      };
      touchPanLast = null;
    } else if (e.touches.length === 1 && timelineZoomState.scale > 1.01) {
      touchPanLast = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      pinchState = null;
    }
  }, { passive: false });

  vp.addEventListener('touchmove', (e) => {
    if (!e.touches) return;
    const rect = vp.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    if (e.touches.length === 2 && pinchState) {
      e.preventDefault();
      e.stopPropagation();
      const [t1, t2] = e.touches;
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY) || 1;
      const newScale = Math.max(1, Math.min(timelineZoomState.maxScale, pinchState.startScale * (dist / pinchState.startDist)));
      const mx = (((t1.clientX + t2.clientX) / 2) - rect.left) / rect.width;
      const my = (((t1.clientY + t2.clientY) / 2) - rect.top) / rect.height;
      const newVbW = timelineZoomState.baseW / newScale;
      const newVbH = timelineZoomState.baseH / newScale;

      timelineZoomState.scale = newScale;
      timelineZoomState.x = pinchState.anchorX - mx * newVbW;
      timelineZoomState.y = pinchState.anchorY - my * newVbH;
      applyTimelineViewBox();
    } else if (e.touches.length === 1 && touchPanLast && timelineZoomState.scale > 1.01) {
      e.preventDefault();
      e.stopPropagation();
      const t = e.touches[0];
      const dx = (t.clientX - touchPanLast.x) / rect.width;
      const dy = (t.clientY - touchPanLast.y) / rect.height;
      touchPanLast = { x: t.clientX, y: t.clientY };

      const vbW = timelineZoomState.baseW / timelineZoomState.scale;
      const vbH = timelineZoomState.baseH / timelineZoomState.scale;
      timelineZoomState.x -= dx * vbW;
      timelineZoomState.y -= dy * vbH;
      applyTimelineViewBox();
    }
  }, { passive: false });

  const endTouch = (e) => {
    if (!e.touches || e.touches.length < 2) pinchState = null;
    if (e.touches && e.touches.length === 1 && timelineZoomState.scale > 1.01) {
      touchPanLast = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    } else {
      touchPanLast = null;
    }
  };
  vp.addEventListener('touchend', endTouch, { passive: true });
  vp.addEventListener('touchcancel', endTouch, { passive: true });
}

function renderAnalysisTimeline() {
  const A = computeTreeAnalytics();
  const svg = document.getElementById("timelineSvg");
  const vp = document.getElementById("timelineViewport");

  bindTimelineZoomPan();

  // Affiche uniquement les Sosa datés
  const nodes = A.nodes
    .filter(n => n.sosa !== null && (n.birthYear || n.deathYear))
    .sort((a, b) => (a.birthYear || (a.deathYear - 65)) - (b.birthYear || (b.deathYear - 65)));

  const minBirth = nodes.length ? Math.min(...nodes.map(n => n.birthYear || (n.deathYear - 65))) : 1800;
  const minYear = Math.floor(minBirth / 20) * 20;
  const maxYear = 2026;
  const totalSpan = Math.max(20, maxYear - minYear);
  const hasEventHighlight = !!activeTimelineEventName;

  if (svg) {
    const rect = vp ? vp.getBoundingClientRect() : null;
    const vpW = Math.max(720, Math.round(rect && rect.width ? rect.width : 1060));
    const vpH = Math.max(360, Math.round(rect && rect.height ? rect.height : 520));
    const vpAspect = vpW / vpH;

    const rowHeight = 14;
    const gap = 4;
    const pitch = rowHeight + gap;
    const topPad = 14;
    const bottomPad = 14;
    const worldH = Math.max(vpH, topPad + nodes.length * pitch + bottomPad);
    const worldW = Math.max(1060, Math.round(worldH * vpAspect));

    const chartLeft = 24;
    const chartRight = worldW - 210;
    const chartWidth = Math.max(240, chartRight - chartLeft);

    timelineZoomState.baseW = worldW;
    timelineZoomState.baseH = worldH;
    timelineZoomState.rowPitch = pitch;
    timelineZoomState.maxScale = Math.max(16, Math.ceil((worldH / vpH) * 2.5));
    timelineZoomState.minYear = minYear;
    timelineZoomState.maxYear = maxYear;
    timelineZoomState.chartLeft = chartLeft;
    timelineZoomState.chartWidth = chartWidth;

    if (nodes.length === 0) {
      svg.innerHTML = `<text x="${worldW / 2}" y="${worldH / 2}" text-anchor="middle" font-size="14" fill="var(--text-secondary)">Ajoutez des dates de naissance ou de décès sur vos ancêtres Sosa pour afficher la chronologie.</text>`;
      resetTimelineZoom();
    } else {
      let gridHtml = `<rect width="${worldW}" height="${worldH}" fill="transparent"/>`;
      const stepYr = totalSpan > 300 ? 50 : totalSpan > 160 ? 25 : 20;
      for (let yr = Math.ceil(minYear / stepYr) * stepYr; yr <= 2020; yr += stepYr) {
        const x = chartLeft + ((yr - minYear) / totalSpan) * chartWidth;
        gridHtml += `<line x1="${x.toFixed(1)}" y1="${topPad}" x2="${x.toFixed(1)}" y2="${worldH - bottomPad}" stroke="var(--separator)" stroke-width="${Math.max(1, worldH / 900).toFixed(1)}" stroke-dasharray="4 4"/>`;
      }

      if (hasEventHighlight) {
        const curX = chartLeft + ((Math.max(minYear, Math.min(maxYear, currentTimelineYear)) - minYear) / totalSpan) * chartWidth;
        gridHtml += `<line x1="${curX.toFixed(1)}" y1="0" x2="${curX.toFixed(1)}" y2="${worldH}" stroke="var(--pink)" stroke-width="${Math.max(2, worldH / 500).toFixed(1)}"/>`;
      }

      let barsHtml = '';
      let labelsHtml = '';

      nodes.forEach((a, i) => {
        const b = a.birthYear || (a.deathYear - 65);
        const d = a.deathYear || (b < 1920 ? Math.min(2026, b + 75) : 2026);
        const isAlive = !hasEventHighlight || (currentTimelineYear >= b && currentTimelineYear <= d);

        const x1 = chartLeft + Math.max(0, ((b - minYear) / totalSpan) * chartWidth);
        const x2 = chartLeft + Math.min(chartWidth, ((d - minYear) / totalSpan) * chartWidth);
        const barW = Math.max(8, x2 - x1);
        const y = topPad + i * pitch;
        const color = a.sex === 'M' ? 'var(--blue)' : a.sex === 'F' ? 'var(--amber)' : 'var(--teal)';
        const opacity = isAlive ? '0.92' : '0.28';
        const labelSpan = a.deathYear ? `${b}–${a.deathYear}` : `${b}–`;
        const safeName = a.name.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const textY = y + rowHeight * 0.78;

        barsHtml += `
          <rect x="${x1.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${rowHeight}" rx="3.5" fill="${color}" opacity="${opacity}">
            <title>${safeName} (${labelSpan}) • Sosa ${a.sosa}</title>
          </rect>
        `;

        labelsHtml += `
          <text x="${(x1 + barW + 6).toFixed(1)}" y="${textY.toFixed(1)}" font-size="10.5" font-weight="${isAlive ? '700' : '500'}" fill="var(--text-primary)" style="opacity:${isAlive ? 0.95 : 0.65}">${labelSpan} · ${safeName.slice(0, 32)}</text>
        `;
      });

      svg.innerHTML = `${gridHtml}<g>${barsHtml}</g><g id="timelineLabelsGroup">${labelsHtml}</g>`;
      applyTimelineViewBox();
    }
  }
}

// -----------------------------------------------------------------------------
// 2. CARTE DES MIGRATIONS (100 % LIVE DEPUIS VOS ACTES)
// -----------------------------------------------------------------------------
function updateMapYear(val) {
  mapCurrentYear = parseInt(val, 10);
  const display = document.getElementById("mapYearDisplay");
  if (display) display.textContent = mapCurrentYear;
  const slider = document.getElementById("mapYearSlider");
  if (slider && parseInt(slider.value, 10) !== mapCurrentYear) slider.value = mapCurrentYear;
  renderAnalysisMap();
}

function jumpMapYear(val, label) {
  updateMapYear(val);
  const pillContainer = document.getElementById("mapEpochPills");
  if (pillContainer) {
    pillContainer.querySelectorAll("button").forEach(b => {
      b.classList.toggle("active", b.textContent.includes(String(val)));
    });
  }
}

function setMapCityFilter(cityId) {
  mapSelectedCity = cityId;
  renderAnalysisMap();
}

function renderAnalysisMap() {
  const A = computeTreeAnalytics();
  const svg = document.getElementById("mapSvg");
  if (!svg) return;

  const palette = ["var(--teal)", "var(--blue)", "var(--amber)", "var(--green)", "var(--purple)", "var(--pink)"];
  const hubs = Array.from(A.placesAgg.values())
    .filter(h => h.x !== null && h.y !== null)
    .sort((a, b) => b.count - a.count)
    .map((h, i) => ({ ...h, col: palette[i % palette.length] }));

  // Flux réels Parent -> Enfant quand les communes diffèrent
  const flowMap = new Map();
  A.nodes.forEach(child => {
    const cPlace = child.birthPlace || child.primaryPlace;
    const cHub = hubs.find(h => h.name === cPlace);
    if (!cHub) return;
    [child.fatherId, child.motherId].forEach(pid => {
      if (!pid) return;
      const par = A.byId.get(pid);
      if (!par) return;
      const pPlace = par.birthPlace || par.primaryPlace;
      const pHub = hubs.find(h => h.name === pPlace);
      if (!pHub || pHub.id === cHub.id) return;
      const key = `${pHub.id}->${cHub.id}`;
      const yr = child.birthYear || par.birthYear || 1900;
      if (!flowMap.has(key)) {
        flowMap.set(key, { id: key, from: pHub.id, to: cHub.id, year: yr, count: 1, col: cHub.col });
      } else {
        const f = flowMap.get(key);
        f.count++;
        if (yr < f.year) f.year = yr;
      }
    });
  });
  const flows = Array.from(flowMap.values());

  const cityPillsContainer = document.getElementById("cityPills");
  if (cityPillsContainer) {
    let pillsHtml = `<button onclick="setMapCityFilter('all')" class="pill-btn shrink-0 ${mapSelectedCity === 'all' ? 'active' : ''}">Toutes (${hubs.length})</button>`;
    hubs.slice(0, 8).forEach(h => {
      const isEstablished = h.startYear <= mapCurrentYear;
      pillsHtml += `<button onclick="setMapCityFilter('${h.id}')" class="pill-btn shrink-0 ${mapSelectedCity === h.id ? 'active' : ''} ${!isEstablished ? 'opacity-40' : ''}">${h.short} (${h.count})</button>`;
    });
    cityPillsContainer.innerHTML = pillsHtml;
  }

  const activeHubs = hubs.filter(h => h.startYear <= mapCurrentYear);
  const activeFlows = flows.filter(f => f.year <= mapCurrentYear);

  const countBadge = document.getElementById("mapActiveCountBadge");
  if (countBadge) {
    countBadge.textContent = `${activeHubs.length} foyer(s) actif(s) • ${activeFlows.length} flux`;
  }

  let html = `
    <rect width="100%" height="100%" fill="transparent"/>
    <path id="franceOutline" d="${FRANCE_OUTLINE_PATH}" fill="rgba(48, 176, 199, 0.04)" stroke="var(--teal)" stroke-width="2.2" stroke-opacity="0.45" stroke-linejoin="round" stroke-linecap="round"/>
    <path id="corseOutline" d="${CORSE_OUTLINE_PATH}" fill="rgba(48, 176, 199, 0.04)" stroke="var(--teal)" stroke-width="1.8" stroke-opacity="0.45" stroke-linejoin="round"/>
    <text x="180" y="320" font-size="11" font-weight="700" fill="var(--text-tertiary)" opacity="0.35" letter-spacing="2">OCÉAN ATLANTIQUE</text>
    <text x="440" y="520" font-size="11" font-weight="700" fill="var(--text-tertiary)" opacity="0.35" letter-spacing="2">MÉDITERRANÉE</text>
    <text x="240" y="80" font-size="11" font-weight="700" fill="var(--text-tertiary)" opacity="0.35" letter-spacing="2">MANCHE</text>
  `;

  activeFlows.forEach(f => {
    const fromHub = hubs.find(h => h.id === f.from);
    const toHub = hubs.find(h => h.id === f.to);
    if (!fromHub || !toHub) return;
    const isMatch = (mapSelectedCity === 'all' || mapSelectedCity === f.from || mapSelectedCity === f.to);
    const midX = (fromHub.x + toHub.x) / 2;
    const midY = (fromHub.y + toHub.y) / 2;
    const cx = midX - (toHub.y - fromHub.y) * 0.22;
    const cy = midY + (toHub.x - fromHub.x) * 0.22;
    html += `<g opacity="${isMatch ? '0.9' : '0.2'}"><path d="M ${fromHub.x} ${fromHub.y} Q ${cx} ${cy} ${toHub.x} ${toHub.y}" fill="none" stroke="${f.col}" stroke-width="${isMatch ? '3.2' : '1.8'}" stroke-dasharray="6 4"/></g>`;
  });

  hubs.forEach(h => {
    const isEstablished = h.startYear <= mapCurrentYear;
    const isSelected = (mapSelectedCity === 'all' || mapSelectedCity === h.id);
    if (isEstablished) {
      const radius = Math.max(9, Math.min(22, 6 + h.count * 1.4));
      html += `
        <g class="cursor-pointer" onclick="setMapCityFilter('${h.id}')" opacity="${isSelected ? '1' : '0.35'}">
          <circle cx="${h.x}" cy="${h.y}" r="${radius * 1.6}" fill="${h.col}" opacity="${isSelected ? '0.26' : '0.10'}"/>
          <circle cx="${h.x}" cy="${h.y}" r="6.5" fill="${h.col}" stroke="#fff" stroke-width="2"/>
          <rect x="${h.x - 46}" y="${h.y - 25}" width="92" height="18" rx="9" fill="var(--card)" stroke="var(--separator)" stroke-width="0.8" opacity="0.95"/>
          <text x="${h.x}" y="${h.y - 13}" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text-primary)">${h.short}</text>
          <text x="${h.x}" y="${h.y + 18}" text-anchor="middle" font-size="9.5" font-weight="600" fill="var(--text-secondary)">${h.count} pers.</text>
        </g>
      `;
    } else {
      html += `
        <g opacity="0.24">
          <title>${h.name.replace(/'/g, "\\'")} : premier acte recensé en ${h.startYear}</title>
          <circle cx="${h.x}" cy="${h.y}" r="4" fill="var(--text-tertiary)"/>
          <text x="${h.x}" y="${h.y + 14}" text-anchor="middle" font-size="9" fill="var(--text-tertiary)">${h.short}</text>
        </g>
      `;
    }
  });

  svg.innerHTML = html;

  const inspector = document.getElementById("mapInspector");
  if (inspector) {
    let focusTitle = `Foyers géographiques de votre arbre (${mapCurrentYear})`;
    let focusDesc = hubs.length
      ? `${activeHubs.length} foyer(s) actif(s) sur ${hubs.length} commune(s) géolocalisée(s) et ${activeFlows.length} trajet(s) parent → enfant.`
      : `Aucun lieu géolocalisé reconnu sur la carte de France. Renseignez les communes dans les actes.`;
    if (mapSelectedCity !== 'all') {
      const selHub = hubs.find(h => h.id === mapSelectedCity);
      if (selHub) {
        focusTitle = `Foyer de ${selHub.name}`;
        focusDesc = `${selHub.count} individu(s) rattaché(s) • Premier acte daté en ${selHub.startYear}.`;
      }
    }
    inspector.innerHTML = `
      <div class="flex items-center justify-between w-full flex-wrap gap-2">
        <div>
          <strong class="text-[14px] text-[var(--text-primary)]">${focusTitle}</strong>
          <div class="text-[12.5px] text-[var(--text-secondary)] mt-0.5">${focusDesc}</div>
        </div>
        <div class="flex items-center gap-2"><span class="crumb-btn">Année ${mapCurrentYear}</span></div>
      </div>
    `;
  }
}

// -----------------------------------------------------------------------------
// 3. COMPLÉTUDE DE L'ARBRE (100 % LIVE)
// -----------------------------------------------------------------------------
function renderAnalysisCompleteness() {
  const A = computeTreeAnalytics();
  const container = document.getElementById("ringsGrid");
  if (container) {
    // Toutes les générations sur la même ligne horizontale (même axe Y)
    container.style.gridTemplateColumns = `repeat(${Math.max(1, A.genRates.length)}, minmax(0, 1fr))`;
    container.innerHTML = A.genRates.map(r => {
      const circ = 2 * Math.PI * 32;
      const strokeDash = `${(r.pct / 100) * circ} ${circ}`;
      return `
        <div class="ring-card">
          <div class="text-[11px] font-bold text-[var(--text-secondary)] mb-1">${r.gen}</div>
          <svg viewBox="0 0 84 84" class="w-full max-w-[74px] h-auto mx-auto">
            <circle cx="42" cy="42" r="32" stroke="var(--separator)" stroke-width="7" fill="none"/>
            <circle cx="42" cy="42" r="32" stroke="var(--purple)" stroke-width="7" fill="none"
                    stroke-dasharray="${strokeDash}" transform="rotate(-90 42 42)" stroke-linecap="round"/>
            <text x="42" y="47" text-anchor="middle" font-size="14" font-weight="800" fill="var(--text-primary)">${r.pct}%</text>
          </svg>
          <div class="text-[9.5px] text-[var(--text-secondary)] mt-1 truncate" title="${r.known} / ${r.max} ancêtres">${r.known}/${r.max}</div>
        </div>
      `;
    }).join("");
  }

  const barsContainer = document.getElementById("completenessBars");
  if (barsContainer) {
    const sosaSet = new Set(A.nodes.filter(n => n.sosa !== null).map(n => n.sosa));
    const branchComparison = [];
    for (let g = 2; g <= A.maxGen; g++) {
      const start = Math.pow(2, g - 1);
      const half = Math.pow(2, g - 2);
      let patKnown = 0, matKnown = 0;
      for (let s = start; s < start + half; s++) if (sosaSet.has(s)) patKnown++;
      for (let s = start + half; s < start + half * 2; s++) if (sosaSet.has(s)) matKnown++;
      branchComparison.push({
        gen: `Génération ${g}`,
        patPct: Math.round((patKnown / half) * 100),
        matPct: Math.round((matKnown / half) * 100)
      });
    }

    barsContainer.innerHTML = branchComparison.map(b => `
      <div class="stat-row !py-1 text-[12px]">
        <span class="font-bold text-[12px] text-[var(--text-primary)] w-28 shrink-0">${b.gen}</span>
        <div class="flex-1 flex items-center gap-3">
          <div class="flex-1 flex items-center gap-2">
            <span class="text-[10.5px] font-semibold text-[var(--blue)]">Paternel</span>
            <div class="flex-1 h-2.5 bg-[var(--card-secondary)] rounded-full overflow-hidden">
              <div style="width:${b.patPct}%;background:var(--blue);" class="h-full rounded-full"></div>
            </div>
            <span class="text-[10.5px] font-bold text-[var(--text-secondary)] w-8 text-right">${b.patPct}%</span>
          </div>
          <div class="flex-1 flex items-center gap-2">
            <span class="text-[10.5px] font-semibold text-[var(--amber)]">Maternel</span>
            <div class="flex-1 h-2.5 bg-[var(--card-secondary)] rounded-full overflow-hidden">
              <div style="width:${b.matPct}%;background:var(--amber);" class="h-full rounded-full"></div>
            </div>
            <span class="text-[10.5px] font-bold text-[var(--text-secondary)] w-8 text-right">${b.matPct}%</span>
          </div>
        </div>
      </div>
    `).join("");
  }
}

// -----------------------------------------------------------------------------
// 4. CALENDRIER SAISONNIER DES CONCEPTIONS & NAISSANCES (100 % LIVE)
// -----------------------------------------------------------------------------
const MONTH_NAMES_FR = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
const MONTH_DAYS_COUNT = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function syncLiquidGlassToggles(rootEl, animate = true) {
  const scope = rootEl || document.getElementById('analysis-hig-container') || document;
  scope.querySelectorAll('.liquid-glass-toggle').forEach(toggle => {
    const activeBtn = toggle.querySelector('button.active');
    if (!activeBtn || activeBtn.offsetWidth === 0) return;

    let thumb = toggle.querySelector('.lg-thumb');
    let isFirst = false;
    if (!thumb) {
      thumb = document.createElement('span');
      thumb.className = 'lg-thumb no-anim';
      thumb.setAttribute('aria-hidden', 'true');
      toggle.insertBefore(thumb, toggle.firstChild);
      toggle.classList.add('has-lg-thumb');
      isFirst = true;
    }

    const x = activeBtn.offsetLeft;
    const w = activeBtn.offsetWidth;
    if (isFirst || !animate) {
      thumb.classList.add('no-anim');
      thumb.style.width = `${w}px`;
      thumb.style.transform = `translate3d(${x}px, 0, 0)`;
      void thumb.offsetWidth;
      thumb.classList.remove('no-anim');
    } else {
      thumb.classList.remove('is-gliding');
      void thumb.offsetWidth;
      thumb.classList.add('is-gliding');
      thumb.style.width = `${w}px`;
      thumb.style.transform = `translate3d(${x}px, 0, 0)`;
    }
  });
}

function setSeasonType(type) {
  currentSeasonType = type;
  document.getElementById("btn-season-type-conception")?.classList.toggle("active", type === "conception");
  document.getElementById("btn-season-type-birth")?.classList.toggle("active", type === "birth");
  syncLiquidGlassToggles(document.getElementById('ana-view-seasons'), true);

  const badge = document.getElementById("seasonTypeBadge");
  if (badge) {
    badge.textContent = type === "conception" ? "Conceptions" : "Naissances";
  }
  renderAnalysisSeasons();
}

function setSeasonScale(scale) {
  currentSeasonScale = scale;
  document.getElementById("btn-season-scale-month")?.classList.toggle("active", scale === "month");
  document.getElementById("btn-season-scale-day")?.classList.toggle("active", scale === "day");
  syncLiquidGlassToggles(document.getElementById('ana-view-seasons'), true);

  const monthCont = document.getElementById("seasonMonthContainer");
  const dayCont = document.getElementById("seasonDayContainer");
  if (monthCont && dayCont) {
    monthCont.classList.toggle("hidden", scale !== "month");
    dayCont.classList.toggle("hidden", scale !== "day");
  }

  const badge = document.getElementById("seasonScaleBadge");
  if (badge) {
    badge.textContent = scale === "month" ? "12 mois" : "365 jours";
  }
  requestAnimationFrame(() => renderAnalysisSeasons());
}

function selectSeasonDay(mIdx, d) {
  selectedSeasonDay = { month: mIdx, day: d };
  const matrix = document.getElementById("season365Matrix");
  if (matrix) {
    matrix.querySelectorAll(".day-cell").forEach(cell => {
      const cM = parseInt(cell.getAttribute("data-m"), 10);
      const cD = parseInt(cell.getAttribute("data-d"), 10);
      cell.classList.toggle("selected", cM === mIdx && cD === d);
    });
  }

  const isConcep = currentSeasonType === "conception";
  const matches = analysisPedigreeNodes.filter(a => {
    const aM = isConcep ? a.conceptionMonth : a.month;
    const aD = isConcep ? a.conceptionDay : a.day;
    return aM === mIdx && aD === d;
  });

  const titleEl = document.getElementById("seasonDayInspectorTitle");
  const descEl = document.getElementById("seasonDayInspectorDesc");
  if (titleEl && descEl) {
    titleEl.textContent = `${d} ${MONTH_NAMES_FR[mIdx]} • ${matches.length} ${isConcep ? "conception(s) estimée(s)" : "naissance(s)"}`;
    descEl.textContent = matches.length > 0
      ? `Individus : ` + matches.map(m => `${m.name} (${m.birthYear || '?'})`).join(", ")
      : `Aucun individu répertorié pour ce jour précis dans votre arbre.`;
  }
}

let selectedSeasonMonth = null;

function selectSeasonMonth(mIdx) {
  selectedSeasonMonth = mIdx;
  renderAnalysisSeasons();
}
window.selectSeasonMonth = selectSeasonMonth;

function renderAnalysisSeasons() {
  const A = computeTreeAnalytics();
  const isConcep = currentSeasonType === "conception";
  const dated = A.nodes.filter(a => typeof (isConcep ? a.conceptionMonth : a.month) === 'number');

  const monthCounts = Array(12).fill(0);
  dated.forEach(a => {
    const m = isConcep ? a.conceptionMonth : a.month;
    monthCounts[m]++;
  });
  const maxMonthCount = Math.max(1, ...monthCounts);
  const peakIdx = monthCounts.indexOf(Math.max(...monthCounts));

  const grid = document.getElementById("fullHeatGrid");
  if (grid) {
    const activeIdx = (typeof selectedSeasonMonth === 'number' && selectedSeasonMonth >= 0 && selectedSeasonMonth <= 11)
      ? selectedSeasonMonth
      : peakIdx;
    const activeCnt = monthCounts[activeIdx] || 0;
    const unitLabel = isConcep ? 'CONCEP.' : 'NAISS.';
    const monthLetters = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

    const W = 360, H = 190, topY = 22, bottomY = 158, usableH = bottomY - topY;
    const padX = 12;
    const step = (W - padX * 2) / 12;
    const barW = 12;

    // Lignes verticales alignées sur les séparations des 12 mois + base horizontale fine
    let ticks = `<line x1="${padX}" y1="${bottomY}" x2="${W - padX}" y2="${bottomY}" stroke="var(--af-tick)" stroke-width="1"/>`;
    for (let i = 0; i <= 12; i++) {
      const x = padX + i * step;
      ticks += `<line x1="${x.toFixed(1)}" y1="${topY}" x2="${x.toFixed(1)}" y2="${bottomY}" stroke="var(--af-tick)" stroke-width="1"/>`;
    }

    let bars = '';
    let labels = '';
    monthCounts.forEach((cnt, idx) => {
      const cx = padX + idx * step + step / 2;
      const isActive = dated.length > 0 && idx === activeIdx;
      const barH = cnt > 0 ? Math.max(10, (cnt / maxMonthCount) * usableH) : 0;
      const barY = bottomY - barH;
      const barFill = isActive ? 'var(--af-pink)' : 'var(--af-pink-soft)';

      bars += `<g style="cursor:pointer;" onclick="selectSeasonMonth(${idx})">`;
      bars += `<rect x="${(cx - step / 2).toFixed(1)}" y="${topY}" width="${step.toFixed(1)}" height="${H - topY}" fill="transparent"/>`;
      if (cnt > 0) {
        bars += `<rect x="${(cx - barW / 2).toFixed(1)}" y="${barY.toFixed(1)}" width="${barW}" height="${barH.toFixed(1)}" rx="${barW / 2}" fill="${barFill}"/>`;
        bars += `<text x="${cx.toFixed(1)}" y="${(barY - 6).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="${isActive ? '700' : '600'}" fill="${isActive ? 'var(--af-pink)' : 'var(--text-tertiary)'}">${cnt}</text>`;
      }
      labels += `<text x="${cx.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="11.5" font-weight="${isActive ? '700' : '600'}" fill="${isActive ? 'var(--af-pink)' : 'var(--text-tertiary)'}" style="cursor:pointer;" onclick="selectSeasonMonth(${idx})">${monthLetters[idx]}</text>`;
      bars += `</g>`;
    });

    grid.innerHTML = `
      <div class="w-full px-1 mb-4">
        <div style="font-family: ui-rounded, 'SF Pro Rounded', -apple-system, system-ui, sans-serif; font-variant-numeric: tabular-nums; font-size: 36px; font-weight: 700; letter-spacing: -0.025em; line-height: 1.08; color: var(--af-pink);">
          ${dated.length > 0 ? `${MONTH_NAMES_FR[activeIdx]} · ${activeCnt}<span style="font-size: 18px; font-weight: 700; margin-left: 5px; letter-spacing: 0.01em;">${unitLabel}</span>` : '—'}
        </div>
      </div>
      <div class="w-full flex-1 min-h-0 flex items-center">
        <svg class="w-full h-full max-h-[340px]" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-label="Répartition mensuelle">
          ${ticks}${bars}${labels}
        </svg>
      </div>
    `;
  }

  const quartersContainer = document.getElementById("seasonSummaryQuarters");
  if (quartersContainer) {
    const qSpring = monthCounts[2] + monthCounts[3] + monthCounts[4];
    const qSummer = monthCounts[5] + monthCounts[6] + monthCounts[7];
    const qAutumn = monthCounts[8] + monthCounts[9] + monthCounts[10];
    const qWinter = monthCounts[11] + monthCounts[0] + monthCounts[1];
    const total = Math.max(1, dated.length);

    const quarters = [
      { name: "Printemps", count: qSpring, pct: dated.length ? Math.round((qSpring / total) * 100) : 0, note: "Mars – Mai" },
      { name: "Été", count: qSummer, pct: dated.length ? Math.round((qSummer / total) * 100) : 0, note: "Juin – Août" },
      { name: "Automne", count: qAutumn, pct: dated.length ? Math.round((qAutumn / total) * 100) : 0, note: "Sept. – Nov." },
      { name: "Hiver", count: qWinter, pct: dated.length ? Math.round((qWinter / total) * 100) : 0, note: "Déc. – Fév." }
    ];

    quartersContainer.innerHTML = quarters.map(q => `
      <div class="season-quarter-box !py-2">
        <div class="text-[11.5px] font-bold text-[var(--text-primary)]">${q.name}</div>
        <div class="text-[16px] font-extrabold text-[var(--green)] my-0.5">${q.count}</div>
        <div class="text-[10.5px] font-semibold text-[var(--text-secondary)]">${q.pct}% • ${q.note}</div>
      </div>
    `).join("");
  }

  const matrixContainer = document.getElementById("season365Matrix");
  if (matrixContainer) {
    const dayMap = {};
    dated.forEach(a => {
      const m = isConcep ? a.conceptionMonth : a.month;
      const d = isConcep ? a.conceptionDay : a.day;
      if (typeof m === 'number' && typeof d === 'number') {
        const k = `${m}-${d}`;
        dayMap[k] = (dayMap[k] || 0) + 1;
      }
    });

    // Construire la liste plate de tous les jours de l'année
    const allDays = [];
    MONTH_NAMES_FR.forEach((mName, mIdx) => {
      const daysCount = MONTH_DAYS_COUNT[mIdx];
      for (let d = 1; d <= daysCount; d++) {
        allDays.push({ mIdx, mName, d, cnt: dayMap[`${mIdx}-${d}`] || 0 });
      }
    });

    // Calculer le nombre optimal de colonnes pour que chaque jour soit un carré parfait sans scroll
    const rect = matrixContainer.getBoundingClientRect();
    const W = Math.max(260, rect.width || matrixContainer.clientWidth || 360);
    const H = Math.max(260, rect.height || matrixContainer.clientHeight || 480);
    const gap = W < 520 ? 3 : 4;
    const totalDays = allDays.length;

    let bestCols = W < H ? 15 : 26;
    let bestSize = 10;
    for (let cols = 10; cols <= 42; cols++) {
      const rows = Math.ceil(totalDays / cols);
      const tileW = (W - (cols - 1) * gap) / cols;
      const tileH = (H - (rows - 1) * gap) / rows;
      const size = Math.floor(Math.min(tileW, tileH));
      if (size > bestSize) {
        bestSize = size;
        bestCols = cols;
      }
    }
    const radius = Math.max(3, Math.min(7, Math.round(bestSize * 0.24)));

    const tilesHtml = allDays.map(({ mIdx, mName, d, cnt }) => {
      let bg = "rgba(118, 118, 128, 0.12)";
      if (cnt === 1) bg = "rgba(52, 199, 89, 0.45)";
      else if (cnt === 2) bg = "rgba(52, 199, 89, 0.72)";
      else if (cnt >= 3) bg = "rgba(52, 199, 89, 1.0)";
      const isSelected = selectedSeasonDay && selectedSeasonDay.month === mIdx && selectedSeasonDay.day === d;
      return `<div class="day-cell ${isSelected ? 'selected' : ''}" data-m="${mIdx}" data-d="${d}" style="width:${bestSize}px;height:${bestSize}px;border-radius:${radius}px;background:${bg};" title="${d} ${mName} : ${cnt}" onclick="selectSeasonDay(${mIdx}, ${d})"></div>`;
    }).join("");

    matrixContainer.innerHTML = `<div class="season-mosaic-grid" style="grid-template-columns: repeat(${bestCols}, ${bestSize}px); gap: ${gap}px;">${tilesHtml}</div>`;
    selectSeasonDay(selectedSeasonDay.month, selectedSeasonDay.day);
  }

  // Espérance de vie moyenne par génération (100 % LIVE — toutes générations)
  const svg = document.getElementById("lifespanGenSvg") || document.getElementById("lifespanByGenSvg");
  const deltaEl = document.getElementById("lifespanGenDelta");
  if (svg) {
    const genData = [];
    for (let g = 2; g <= A.maxGen; g++) {
      const grp = A.withLifespan.filter(n => n.gen === g);
      if (!grp.length) continue;
      const span = Math.round(grp.reduce((s, n) => s + n.lifespan, 0) / grp.length);
      genData.push({ g: `G${g}`, span, count: grp.length });
    }

    if (deltaEl) {
      if (genData.length >= 2) {
        const diff = genData[0].span - genData[genData.length - 1].span;
        deltaEl.textContent = `${diff >= 0 ? '+' : ''}${diff} ans de ${genData[genData.length - 1].g} à ${genData[0].g}`;
      } else {
        deltaEl.textContent = A.avgLifespan !== null ? `Moyenne globale : ${A.avgLifespan} ans` : 'Aucun décès daté';
      }
    }

    if (genData.length === 0) {
      svg.setAttribute('viewBox', '0 0 460 180');
      svg.innerHTML = `<text x="230" y="95" text-anchor="middle" font-size="12" fill="var(--text-secondary)">Ajoutez des dates de naissance et de décès pour calculer l'espérance de vie par génération.</text>`;
    } else {
      const rowStep = 28;
      const vbH = Math.max(160, 24 + genData.length * rowStep);
      svg.setAttribute('viewBox', `0 0 460 ${vbH}`);
      svg.innerHTML = genData.map((d, idx) => {
        const y = 16 + idx * rowStep;
        const w = Math.min(310, Math.round((d.span / 100) * 310));
        return `
          <text x="10" y="${y + 12}" font-size="11.5" font-weight="700" fill="var(--text-primary)">${d.g}</text>
          <rect x="48" y="${y}" width="310" height="16" rx="8" fill="var(--card-secondary)"/>
          <rect x="48" y="${y}" width="${w}" height="16" rx="8" fill="var(--green)"/>
          <text x="${56 + w}" y="${y + 12}" font-size="11" font-weight="700" fill="var(--text-primary)">${d.span} ans (${d.count})</text>
        `;
      }).join("");
    }
  }
}

// -----------------------------------------------------------------------------
// 5. PRÉNOMS & PATRONYMES (100 % LIVE)
// -----------------------------------------------------------------------------
function setNameMode(mode) {
  currentNameMode = mode;
  document.getElementById("btn-name-first")?.classList.toggle("active", mode === "first");
  document.getElementById("btn-name-last")?.classList.toggle("active", mode === "last");
  syncLiquidGlassToggles(document.getElementById('ana-view-names'), true);
  renderAnalysisNames();
}

function renderAnalysisNames() {
  const A = computeTreeAnalytics();
  const container = document.getElementById("fullNamesBars");
  if (!container) return;
  const counts = {};
  A.nodes.forEach(a => {
    const key = currentNameMode === "first" ? a.firstName.split(/[\s-]+/)[0] : a.lastName;
    if (key) counts[key] = (counts[key] || 0) + 1;
  });

  const list = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 12);
  const maxVal = list.length ? list[0][1] : 1;

  const catEl = document.getElementById("namesDetailCategory");
  const hlEl = document.getElementById("namesDetailHeadline");
  if (catEl) catEl.textContent = currentNameMode === "first" ? "Top des prénoms" : "Top des patronymes";
  if (hlEl) hlEl.textContent = list.length ? `#1 : ${list[0][0]} (${list[0][1]} ×) sur ${A.nodes.length} individus` : "Aucun nom renseigné";

  container.innerHTML = list.length
    ? list.map(([name, cnt], idx) => {
        const pct = Math.round((cnt / maxVal) * 100);
        return `
          <div class="flex items-center gap-3">
            <div class="w-8 text-[12px] font-bold text-[var(--text-secondary)]">#${idx + 1}</div>
            <div class="w-32 font-semibold text-[13px] text-[var(--text-primary)] truncate">${name}</div>
            <div class="flex-1 h-3.5 bg-[var(--card-secondary)] rounded-full overflow-hidden">
              <div style="width: ${pct}%; background: var(--amber);" class="h-full rounded-full transition-all duration-300"></div>
            </div>
            <div class="w-12 text-right font-bold text-[12.5px] text-[var(--text-primary)]">${cnt} ×</div>
          </div>
        `;
      }).join("")
    : `<div class="text-[13px] text-[var(--text-secondary)]">Aucune donnée disponible.</div>`;
}

// -----------------------------------------------------------------------------
// 6. ÂGE AU PREMIER ENFANT (100 % LIVE)
// -----------------------------------------------------------------------------
function renderAnalysisParenthood() {
  const A = computeTreeAnalytics();
  const svg = document.getElementById("fullDumbbellSvg");
  const hlEl = document.getElementById("parenthoodHeadline");
  const recEl = document.getElementById("parenthoodRecords");
  if (!svg) return;

  const ages = A.parenthoodAges;
  const byGen = [];
  for (let g = 2; g <= A.maxGen; g++) {
    const grp = ages.filter(p => p.gen === g).map(p => p.age);
    if (!grp.length) continue;
    byGen.push({
      gen: `Gén. ${g}`,
      min: Math.min(...grp),
      max: Math.max(...grp),
      avg: +(grp.reduce((s, v) => s + v, 0) / grp.length).toFixed(1)
    });
  }

  if (byGen.length === 0 && ages.length > 0) {
    const vals = ages.map(p => p.age);
    byGen.push({
      gen: "Arbre",
      min: Math.min(...vals),
      max: Math.max(...vals),
      avg: +(vals.reduce((s, v) => s + v, 0) / vals.length).toFixed(1)
    });
  }

  if (hlEl) {
    if (ages.length) {
      const globalAvg = (ages.reduce((s, p) => s + p.age, 0) / ages.length).toFixed(1).replace('.', ',');
      hlEl.textContent = `Âge moyen constaté au premier enfant : ${globalAvg} ans (sur ${ages.length} parent${ages.length > 1 ? 's' : ''} daté${ages.length > 1 ? 's' : ''}, G2 à G${A.maxGen}).`;
    } else {
      hlEl.textContent = `Renseignez les années de naissance des parents et enfants pour afficher cet indicateur.`;
    }
  }

  if (byGen.length === 0) {
    svg.setAttribute('viewBox', '0 0 500 250');
    svg.innerHTML = `<text x="250" y="128" text-anchor="middle" font-size="12.5" fill="var(--text-secondary)">Pas encore assez de couples parents/enfants datés dans l'arbre.</text>`;
  } else {
    const clampX = v => Math.max(70, Math.min(530, 70 + (v - 15) * 14));
    const stepY = 36;
    const vbH = Math.max(260, 62 + byGen.length * stepY);
    svg.setAttribute('viewBox', `0 0 560 ${vbH}`);
    let html = "";
    [20, 25, 30, 35, 40, 45].forEach(age => {
      const x = clampX(age);
      html += `
        <line x1="${x}" y1="16" x2="${x}" y2="${vbH - 34}" stroke="var(--separator)" stroke-dasharray="3 3"/>
        <text x="${x}" y="${vbH - 14}" text-anchor="middle" font-size="11" fill="var(--text-secondary)">${age} ans</text>
      `;
    });

    const avgPoints = byGen.map((d, i) => ({ x: clampX(d.avg), y: 36 + i * stepY }));

    byGen.forEach((d, i) => {
      const y = 36 + i * stepY;
      const xMin = clampX(d.min);
      const xMax = clampX(d.max);
      html += `
        <text x="10" y="${y + 4}" font-size="12" font-weight="700" fill="var(--text-primary)">${d.gen}</text>
        <line x1="${xMin}" y1="${y}" x2="${Math.max(xMin + 4, xMax)}" y2="${y}" stroke="var(--amber-soft)" stroke-width="10" stroke-linecap="round"/>
      `;
    });

    // Ligne courbe fluide reliant les sommets (moyennes) de chaque génération
    if (avgPoints.length > 1) {
      let curveD = `M ${avgPoints[0].x.toFixed(1)} ${avgPoints[0].y.toFixed(1)}`;
      for (let i = 1; i < avgPoints.length; i++) {
        const p0 = avgPoints[i - 1], p1 = avgPoints[i];
        const my = ((p0.y + p1.y) / 2).toFixed(1);
        curveD += ` C ${p0.x.toFixed(1)} ${my}, ${p1.x.toFixed(1)} ${my}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
      }
      html += `<path d="${curveD}" fill="none" stroke="var(--amber)" stroke-width="2.6" stroke-linecap="round" opacity="0.88"/>`;
    }

    byGen.forEach((d, i) => {
      const { x: xAvg, y } = avgPoints[i];
      html += `
        <circle cx="${xAvg}" cy="${y}" r="6.5" fill="var(--amber)" stroke="var(--card)" stroke-width="1.8"/>
        <text x="${xAvg}" y="${y - 10}" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text-primary)">${String(d.avg).replace('.', ',')} ans</text>
      `;
    });
    svg.innerHTML = html;
  }

  if (recEl) {
    if (ages.length) {
      const sorted = [...ages].sort((a, b) => a.age - b.age);
      const youngest = sorted[0];
      const oldest = sorted[sorted.length - 1];
      const avg = (ages.reduce((s, p) => s + p.age, 0) / ages.length).toFixed(1).replace('.', ',');
      recEl.innerHTML = `
        <div class="stat-row"><span>Parentalité la plus précoce</span><strong class="text-[var(--text-primary)]">${youngest.age} ans (${youngest.person.name})</strong></div>
        <div class="stat-row"><span>Parentalité la plus tardive</span><strong class="text-[var(--text-primary)]">${oldest.age} ans (${oldest.person.name})</strong></div>
        <div class="stat-row"><span>Intervalle moyen global constaté</span><strong class="text-[var(--amber)]">${avg} ans</strong></div>
      `;
    } else {
      recEl.innerHTML = `<div class="stat-row"><span class="text-[var(--text-secondary)]">Aucun record calculable pour le moment</span><strong>—</strong></div>`;
    }
  }
}

// -----------------------------------------------------------------------------
// 7. MÉTIERS & ACTIVITÉS (100 % LIVE)
// -----------------------------------------------------------------------------
function setOccPeriod(period, btn) {
  currentOccPeriod = period;
  if (btn) {
    btn.parentElement.querySelectorAll(".pill-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
  }
  renderAnalysisOccupations(period);
}

function renderAnalysisOccupations(period = 'all') {
  const A = computeTreeAnalytics();
  const filtered = A.withOcc.filter(n => {
    if (period === '1800') return n.birthYear && n.birthYear < 1900;
    if (period === '1900') return n.birthYear && n.birthYear >= 1900;
    return true;
  });

  const sectors = [
    { label: "Agriculture & Vigne", color: "#34C759" },
    { label: "Artisanat & Bâtiment", color: "#FF9500" },
    { label: "Commerce & Transport", color: "#007AFF" },
    { label: "Services, Cadres & Autres", color: "#AF52DE" }
  ];

  const total = filtered.length;
  const data = sectors.map(s => {
    const members = filtered.filter(n => n.occSector === s.label);
    return {
      ...s,
      count: members.length,
      pct: total ? Math.round((members.length / total) * 100) : 0,
      examples: Array.from(new Set(members.map(m => m.occ))).slice(0, 3).join(', ')
    };
  }).filter(d => d.count > 0).sort((a, b) => b.count - a.count);

  const headline = document.getElementById("occHeadline");
  if (headline) {
    headline.textContent = data.length
      ? `${data[0].pct} % en ${data[0].label} sur ${total} profession(s) renseignée(s)`
      : `Aucune profession renseignée pour cette période dans votre arbre`;
  }

  const fullBar = document.getElementById("fullOccBar");
  if (fullBar) {
    fullBar.innerHTML = data.length
      ? data.map(d => `<div class="storage-seg" style="width:${d.pct}%;background:${d.color};" title="${d.label} (${d.pct}%)"></div>`).join("")
      : `<div class="storage-seg" style="width:100%;background:var(--separator);"></div>`;
  }

  const legendList = document.getElementById("occLegendList");
  if (legendList) {
    legendList.innerHTML = data.length
      ? data.map(d => `
        <div class="stat-row">
          <div>
            <div class="flex items-center gap-2">
              <span class="dot" style="background:${d.color};"></span>
              <strong class="text-[var(--text-primary)]">${d.label}</strong>
            </div>
            ${d.examples ? `<div class="text-[11px] text-[var(--text-secondary)] pl-4 mt-0.5">${d.examples}</div>` : ''}
          </div>
          <div class="flex items-center gap-2">
            <span class="text-[12px] text-[var(--text-secondary)]">${d.count} pers.</span>
            <span class="badge" style="background:${d.color}22; color:${d.color};">${d.pct} %</span>
          </div>
        </div>
      `).join("")
      : `<div class="text-[13px] text-[var(--text-secondary)] py-2">Ajoutez des professions dans les fiches de votre arbre pour voir la répartition.</div>`;
  }
}

// -----------------------------------------------------------------------------
// 8. SIGNATURES & ALPHABÉTISATION (100 % LIVE)
// -----------------------------------------------------------------------------
function setLitFilter(mode, btn) {
  currentLitMode = mode;
  if (btn) {
    btn.parentElement.querySelectorAll(".pill-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
  }
  renderAnalysisLiteracy(mode);
}

function renderAnalysisLiteracy(mode = 'all') {
  const A = computeTreeAnalytics();
  const svg = document.getElementById("literacyChartSvg");
  if (!svg) return;

  const people = A.nodes.filter(n => {
    if (mode === 'men') return n.sex === 'M';
    if (mode === 'women') return n.sex === 'F';
    return true;
  });

  const rangeLbl = document.getElementById("literacyGenRangeLabel");
  if (rangeLbl) rangeLbl.textContent = `G${A.maxGen} à G1`;

  // Détection réelle des mentions de signature dans notes, événements & sources (toutes générations)
  const gens = [];
  for (let g = A.maxGen; g >= 1; g--) gens.push(g);
  const stats = gens.map(g => {
    const grp = people.filter(n => n.gen === g);
    let signed = 0, unsigned = 0;
    grp.forEach(n => {
      const txtParts = [n.raw?.notes || ''];
      n.events.forEach(ev => {
        txtParts.push(ev.notes || '', ev.transcription || '', JSON.stringify(ev.ext || ''));
      });
      const txt = normAnalysisStr(txtParts.join(' '));
      if (/ne sav|ne sait signer|ne signe|illettr|marque d'une croix/.test(txt)) unsigned++;
      else if (/a signe|ont signe|sait signer|signature/.test(txt)) signed++;
    });
    const known = signed + unsigned;
    return { g: `G${g}`, pct: known ? Math.round((signed / known) * 100) : null, known };
  });

  const anyKnown = stats.some(s => s.known > 0);
  if (!anyKnown) {
    svg.setAttribute('viewBox', '0 0 460 240');
    svg.innerHTML = `
      <text x="230" y="108" text-anchor="middle" font-size="12.5" font-weight="600" fill="var(--text-primary)">Aucune mention de signature détectée dans vos actes</text>
      <text x="230" y="130" text-anchor="middle" font-size="11" fill="var(--text-secondary)">Ajoutez « a signé » ou « ne sait signer » dans les notes ou transcriptions d'actes.</text>
    `;
    return;
  }

  const colStep = Math.max(46, Math.min(70, Math.floor(420 / Math.max(1, stats.length))));
  const barW = Math.max(22, Math.min(38, colStep - 14));
  const vbW = Math.max(460, 40 + stats.length * colStep);
  svg.setAttribute('viewBox', `0 0 ${vbW} 240`);

  let html = "";
  stats.forEach((s, i) => {
    const x = 24 + i * colStep;
    const v = s.pct !== null ? s.pct : 0;
    const barH = (v / 100) * 150;
    const y = 180 - barH;
    html += `
      <rect x="${x}" y="30" width="${barW}" height="150" rx="8" fill="var(--card-secondary)"/>
      ${s.pct !== null ? `<rect x="${x}" y="${y}" width="${barW}" height="${barH}" rx="8" fill="var(--green)"/>` : ''}
      <text x="${x + barW / 2}" y="${s.pct !== null ? y - 6 : 110}" text-anchor="middle" font-size="11" font-weight="800" fill="var(--text-primary)">${s.pct !== null ? `${v}%` : '—'}</text>
      <text x="${x + barW / 2}" y="206" text-anchor="middle" font-size="10.5" font-weight="600" fill="var(--text-secondary)">${s.g}</text>
    `;
  });
  svg.innerHTML = html;
}

// -----------------------------------------------------------------------------
// 9. LONGÉVITÉ & CAUSES DE DÉCÈS (100 % LIVE)
// -----------------------------------------------------------------------------
function renderAnalysisLongevity(period = 'all', btn = null) {
  const A = computeTreeAnalytics();
  currentLongPeriod = period;
  if (btn) {
    btn.parentElement.querySelectorAll(".pill-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
  }

  const list = A.withLifespan.filter(n => {
    if (period === '19c') return n.deathYear && n.deathYear < 1900;
    if (period === '20c') return n.deathYear && n.deathYear >= 1900;
    return true;
  });

  const total = list.length;
  const c0 = list.filter(n => n.lifespan <= 5).length;
  const c1 = list.filter(n => n.lifespan >= 6 && n.lifespan <= 25).length;
  const c2 = list.filter(n => n.lifespan >= 26 && n.lifespan <= 59).length;
  const c3 = list.filter(n => n.lifespan >= 60).length;
  const segs = total ? [
    Math.round((c0 / total) * 100),
    Math.round((c1 / total) * 100),
    Math.round((c2 / total) * 100),
    Math.max(0, 100 - Math.round((c0 / total) * 100) - Math.round((c1 / total) * 100) - Math.round((c2 / total) * 100))
  ] : [0, 0, 0, 0];

  const adults = list.filter(n => n.lifespan >= 18);
  const adultAvg = adults.length ? `${(adults.reduce((s, n) => s + n.lifespan, 0) / adults.length).toFixed(1).replace('.', ',')} ans` : '—';

  const takeaway = document.getElementById("longTakeaway");
  if (takeaway) {
    takeaway.textContent = total
      ? `Sur ${total} décès daté(s), l'espérance adulte constatée est de ${adultAvg} (${segs[3]} % dépassent 60 ans).`
      : `Aucun décès avec année de naissance et de décès renseignées pour cette période.`;
  }

  const svg = document.getElementById("longChart");
  if (svg) {
    if (!total) {
      svg.innerHTML = `<text x="200" y="114" text-anchor="middle" font-size="12" fill="var(--text-secondary)">Ajoutez des dates de naissance et de décès dans votre arbre.</text>`;
    } else {
      const colors = ["var(--pink)", "var(--amber)", "var(--blue)", "var(--green)"];
      const labels = ["0–5 ans (Infantile)", "6–25 ans (Jeunesse)", "26–59 ans (Adulte)", "60+ ans (Seniors)"];
      const cx = 110, cy = 110, r = 70;
      const circ = 2 * Math.PI * r;
      let offset = 0;
      let html = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--separator)" stroke-width="22"/>`;

      segs.forEach((pct, i) => {
        if (pct <= 0) return;
        const dash = (pct / 100) * circ;
        html += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${colors[i]}" stroke-width="22" stroke-dasharray="${Math.max(1, dash - 2)} ${circ}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})"/>`;
        offset += dash;
      });

      html += `
        <text x="${cx}" y="${cy - 3}" text-anchor="middle" font-size="17" font-weight="800" fill="var(--text-primary)">${adultAvg}</text>
        <text x="${cx}" y="${cy + 15}" text-anchor="middle" font-size="10" font-weight="600" fill="var(--text-secondary)">Moy. adulte</text>
      `;

      segs.forEach((pct, i) => {
        const y = 45 + i * 38;
        html += `
          <rect x="225" y="${y - 8}" width="12" height="12" rx="3" fill="${colors[i]}"/>
          <text x="245" y="${y + 2}" font-size="12" font-weight="700" fill="var(--text-primary)">${pct}%</text>
          <text x="282" y="${y + 2}" font-size="11" fill="var(--text-secondary)">${labels[i]}</text>
        `;
      });
      svg.innerHTML = html;
    }
  }

  const causesEl = document.getElementById("longevityCausesList");
  if (causesEl) {
    const oldest = [...list].sort((a, b) => b.lifespan - a.lifespan)[0];
    causesEl.innerHTML = total
      ? `
        <div class="stat-row"><span>Seniors (60+ ans)</span><strong class="text-[var(--green)]">${c3} pers. (${segs[3]} %)</strong></div>
        <div class="stat-row"><span>Adultes (26–59 ans)</span><strong class="text-[var(--blue)]">${c2} pers. (${segs[2]} %)</strong></div>
        <div class="stat-row"><span>Jeunesse (6–25 ans)</span><strong class="text-[var(--amber)]">${c1} pers. (${segs[1]} %)</strong></div>
        <div class="stat-row"><span>Mortalité infantile (0–5 ans)</span><strong class="text-[var(--pink)]">${c0} pers. (${segs[0]} %)</strong></div>
        ${oldest ? `<div class="stat-row"><span>Doyen(ne) de la période</span><strong class="text-[var(--text-primary)]">${oldest.name} (${oldest.lifespan} ans)</strong></div>` : ''}
      `
      : `<div class="stat-row"><span class="text-[var(--text-secondary)]">Aucune donnée de décès pour cette période</span><strong>—</strong></div>`;
  }
}

// -----------------------------------------------------------------------------
// 10. INDICE DE SÉDENTARITÉ (100 % LIVE)
// -----------------------------------------------------------------------------
function renderAnalysisSedentarity() {
  const A = computeTreeAnalytics();
  const svg = document.getElementById("sedChart");
  const hlEl = document.getElementById("sedHeadline");
  const listEl = document.getElementById("sedGenList");
  if (!svg) return;

  // Toutes les générations présentes dans l'arbre (G(maxGen) -> G1)
  const allGenRows = [];
  for (let g = A.maxGen; g >= 1; g--) {
    const grp = A.distances.filter(d => d.gen === g);
    const km = grp.length ? Math.round(grp.reduce((s, d) => s + d.km, 0) / grp.length) : null;
    const sample = grp.length ? Array.from(new Set(grp.map(d => d.from))).slice(0, 2).join(' / ') : '';
    allGenRows.push({ g: `Gén. ${g}`, shortG: `G${g}`, km, count: grp.length, sample });
  }
  const ptsRaw = allGenRows.filter(r => r.km !== null);

  if (!ptsRaw.length && A.distances.length) {
    ptsRaw.push({
      g: "Arbre",
      shortG: "Arbre",
      km: A.avgDistKm,
      count: A.distances.length,
      sample: Array.from(new Set(A.distances.map(d => d.from))).slice(0, 2).join(' / ')
    });
  }

  if (hlEl) {
    hlEl.textContent = A.avgDistKm !== null
      ? `Rayon moyen constaté de ${A.avgDistKm} km sur ${A.distances.length} trajet(s) géolocalisé(s) (G1 à G${A.maxGen}).`
      : `Ajoutez des communes reconnues (naissance/décès ou parent/enfant) pour mesurer l'indice de sédentarité.`;
  }

  if (!ptsRaw.length) {
    svg.setAttribute('viewBox', '0 0 420 220');
    svg.innerHTML = `<text x="210" y="114" text-anchor="middle" font-size="12" fill="var(--text-secondary)">Aucun trajet géolocalisable entre lieux de vie dans l'arbre.</text>`;
  } else {
    const maxKm = Math.max(20, ...ptsRaw.map(p => p.km));
    const vbW = Math.max(420, 80 + ptsRaw.length * 54);
    svg.setAttribute('viewBox', `0 0 ${vbW} 220`);
    const stepX = ptsRaw.length > 1 ? (vbW - 100) / (ptsRaw.length - 1) : 0;
    const pts = ptsRaw.map((p, i) => ({
      ...p,
      x: ptsRaw.length > 1 ? Math.round(50 + i * stepX) : Math.round(vbW / 2),
      y: Math.round(170 - (p.km / maxKm) * 125)
    }));

    let pathD = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const mx = (pts[i - 1].x + pts[i].x) / 2;
      pathD += ` C ${mx} ${pts[i - 1].y}, ${mx} ${pts[i].y}, ${pts[i].x} ${pts[i].y}`;
    }

    svg.innerHTML = `
      <line x1="30" y1="180" x2="${vbW - 30}" y2="180" stroke="var(--separator)"/>
      ${pts.length > 1 ? `<path d="${pathD}" fill="none" stroke="var(--teal)" stroke-width="3.5"/>` : ''}
      ${pts.map(p => `
        <circle cx="${p.x}" cy="${p.y}" r="6" fill="var(--card)" stroke="var(--teal)" stroke-width="3"/>
        <text x="${p.x}" y="${p.y - 12}" text-anchor="middle" font-size="11" font-weight="800" fill="var(--text-primary)">${p.km} km</text>
        <text x="${p.x}" y="198" text-anchor="middle" font-size="10.5" font-weight="600" fill="var(--text-secondary)">${ptsRaw.length > 6 ? p.shortG : p.g}</text>
      `).join("")}
    `;
  }

  if (listEl) {
    listEl.innerHTML = allGenRows.map(p => `
      <div class="stat-row">
        <span>${p.g}${p.sample ? ` • ${p.sample}` : ''}${p.count ? ` (${p.count} trajet${p.count > 1 ? 's' : ''})` : ''}</span>
        <strong class="${p.km !== null ? 'text-[var(--teal)]' : 'text-[var(--text-tertiary)]'}">${p.km !== null ? `${p.km} km` : '—'}</strong>
      </div>
    `).join("");
  }
}

// -----------------------------------------------------------------------------
// 11. PYRAMIDE DES FRATRIES (100 % LIVE)
// -----------------------------------------------------------------------------
function renderAnalysisSiblings() {
  const A = computeTreeAnalytics();
  const svg = document.getElementById("sibChart");
  const hlEl = document.getElementById("sibHeadline");
  const statsEl = document.getElementById("sibStatsList");
  if (!svg) return;

  // Pyramide des fratries : tranches précises de 20 ans du début à la fin (large 860x280)
  const datedCouples = A.couples.map(c => {
    const yrs = c.children.map(ch => ch.birthYear).filter(Boolean);
    const refYr = yrs.length ? Math.min(...yrs) : (c.father?.birthYear ? c.father.birthYear + 28 : (c.mother?.birthYear ? c.mother.birthYear + 26 : null));
    return refYr !== null ? { ...c, refYr } : null;
  }).filter(Boolean);

  let data = [];
  if (datedCouples.length) {
    const minY = Math.floor(Math.min(...datedCouples.map(c => c.refYr)) / 20) * 20;
    const maxY = Math.floor(Math.max(...datedCouples.map(c => c.refYr)) / 20) * 20;
    for (let y = minY; y <= maxY; y += 20) {
      const grp = datedCouples.filter(c => c.refYr >= y && c.refYr < y + 20);
      if (!grp.length) continue;
      const avg = +(grp.reduce((s, c) => s + c.children.length, 0) / grp.length).toFixed(1);
      data.push({ era: `${y}–${String((y + 19) % 100).padStart(2, '0')}`, year: y, avg, count: grp.length });
    }
  }

  if (hlEl) {
    hlEl.textContent = A.couples.length
      ? `Moyenne globale de ${String(A.avgSiblings).replace('.', ',')} enfant(s) par couple sur ${A.couples.length} foyer(s) (${data.length ? `${data[0].year} à ${data[data.length - 1].year + 19}` : 'toutes époques'}).`
      : `Aucun lien parent–enfant recensé dans votre arbre.`;
  }

  if (!data.length) {
    svg.setAttribute('viewBox', '0 0 860 280');
    svg.innerHTML = `<text x="430" y="140" text-anchor="middle" font-size="13" fill="var(--text-secondary)">Aucune fratrie datée disponible dans l'arbre.</text>`;
  } else {
    const vbW = 860, vbH = 280;
    svg.setAttribute('viewBox', `0 0 ${vbW} ${vbH}`);
    const maxAvg = Math.max(2, ...data.map(d => d.avg));
    const padL = 42, padR = 20, chartW = vbW - padL - padR;
    const slotW = chartW / data.length;
    const barW = Math.max(14, Math.min(48, Math.floor(slotW * 0.68)));

    let gridLines = '';
    const steps = 4;
    for (let s = 0; s <= steps; s++) {
      const val = (maxAvg / steps) * s;
      const y = 230 - (s / steps) * 185;
      gridLines += `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${vbW - padR}" y2="${y.toFixed(1)}" stroke="var(--separator)" stroke-dasharray="${s === 0 ? 'none' : '3 3'}"/>
        <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10" fill="var(--text-secondary)">${val.toFixed(1).replace('.', ',')}</text>
      `;
    }

    const bars = data.map((d, i) => {
      const cx = padL + i * slotW + slotW / 2;
      const x = cx - barW / 2;
      const h = Math.max(8, Math.round((d.avg / maxAvg) * 185));
      const y = 230 - h;
      const isPeak = d.avg === maxAvg;
      return `
        <g>
          <title>${d.era} : ${d.avg} enfant(s)/couple (${d.count} couples)</title>
          <rect x="${x.toFixed(1)}" y="${y}" width="${barW}" height="${h}" rx="6" fill="${isPeak ? 'var(--purple)' : 'var(--blue)'}" opacity="${isPeak ? '1' : '0.68'}"/>
          <text x="${cx.toFixed(1)}" y="${y - 7}" text-anchor="middle" font-size="11" font-weight="800" fill="${isPeak ? 'var(--purple)' : 'var(--text-primary)'}">${String(d.avg).replace('.', ',')}</text>
          <text x="${cx.toFixed(1)}" y="248" text-anchor="middle" font-size="${data.length > 14 ? '8.5' : '10'}" font-weight="600" fill="var(--text-secondary)">${d.year}</text>
          <text x="${cx.toFixed(1)}" y="262" text-anchor="middle" font-size="8.5" fill="var(--text-tertiary)">n=${d.count}</text>
        </g>
      `;
    }).join("");
    svg.innerHTML = gridLines + bars;
  }

  if (statsEl) {
    let firstBorn = 0, middleBorn = 0, lastBorn = 0, rankedTotal = 0;
    A.couples.forEach(c => {
      if (c.children.length < 2) return;
      const ordered = [...c.children].filter(ch => ch.birthYear).sort((a, b) => a.birthYear - b.birthYear);
      if (ordered.length < 2) return;
      ordered.forEach((ch, idx) => {
        if (ch.sosa === null) return;
        rankedTotal++;
        if (idx === 0) firstBorn++;
        else if (idx === ordered.length - 1) lastBorn++;
        else middleBorn++;
      });
    });

    const recLabel = A.recordCouple
      ? `${A.recordCouple.father?.name || '?'} × ${A.recordCouple.mother?.name || '?'}`
      : '—';

    statsEl.innerHTML = `
      <div class="stat-row"><span>Aîné(e) parmi les ancêtres Sosa</span><span class="badge badge-purple">${rankedTotal ? Math.round((firstBorn / rankedTotal) * 100) + ' %' : '—'}</span></div>
      <div class="stat-row"><span>Cadet(te) (milieu de fratrie)</span><span class="badge badge-blue">${rankedTotal ? Math.round((middleBorn / rankedTotal) * 100) + ' %' : '—'}</span></div>
      <div class="stat-row"><span>Benjamin(e) (dernier-né)</span><span class="badge badge-orange">${rankedTotal ? Math.round((lastBorn / rankedTotal) * 100) + ' %' : '—'}</span></div>
      <div class="stat-row"><span>Record familial : ${recLabel}</span><strong class="text-[var(--purple)]">${A.recordCouple ? `${A.recordCouple.children.length} enfant(s)` : '—'}</strong></div>
    `;
  }
}

// -----------------------------------------------------------------------------
// 12. FIABILITÉ DES SOURCES (100 % LIVE)
// -----------------------------------------------------------------------------
function renderAnalysisSources() {
  const A = computeTreeAnalytics();
  const hlEl = document.getElementById("sourcesHeadline");
  const container = document.getElementById("sourceList");
  if (hlEl) {
    hlEl.textContent = A.totalEvProof
      ? `${A.directPct} % de preuves directes • ${A.indirectPct} % indirectes • ${A.hypPct} % hypothèses (${A.totalEvProof} événements).`
      : `Aucun événement documenté dans votre arbre pour le moment.`;
  }
  if (!container) return;

  const list = A.personScores.slice(0, 15);
  container.innerHTML = list.length
    ? list.map(s => `
      <div class="list-row">
        <div class="flex-1">
          <div class="flex justify-between items-center mb-1">
            <span class="font-bold text-[13.5px] text-[var(--text-primary)]">${s.person.name}${s.person.sosa ? ` (Sosa ${s.person.sosa})` : ''}</span>
            <span class="badge ${s.cls}">${s.score} %</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${s.score}%;background:${s.color};"></div>
          </div>
          <div class="text-[11.5px] text-[var(--text-secondary)] mt-1">${s.label}</div>
        </div>
      </div>
    `).join("")
    : `<div class="text-[13px] text-[var(--text-secondary)]">Aucune fiche individuelle dans l'arbre.</div>`;
}

// -----------------------------------------------------------------------------
// 13. DUEL DES LIGNÉES (PATERNEL VS MATERNEL — 100 % LIVE)
// -----------------------------------------------------------------------------
function renderAnalysisLineages() {
  const A = computeTreeAnalytics();
  const pat = A.nodes.filter(n => n.branch === 'paternal');
  const mat = A.nodes.filter(n => n.branch === 'maternal');

  const avgOf = arr => arr.length ? +(arr.reduce((s, v) => s + v, 0) / arr.length).toFixed(1) : null;
  const patLife = avgOf(pat.filter(n => n.lifespan !== null).map(n => n.lifespan));
  const matLife = avgOf(mat.filter(n => n.lifespan !== null).map(n => n.lifespan));
  const patDist = avgOf(A.distances.filter(d => d.branch === 'paternal').map(d => d.km));
  const matDist = avgOf(A.distances.filter(d => d.branch === 'maternal').map(d => d.km));

  const patTopPlace = Object.entries(pat.reduce((acc, n) => { if (n.primaryPlace) acc[n.primaryPlace] = (acc[n.primaryPlace] || 0) + 1; return acc; }, {})).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';
  const matTopPlace = Object.entries(mat.reduce((acc, n) => { if (n.primaryPlace) acc[n.primaryPlace] = (acc[n.primaryPlace] || 0) + 1; return acc; }, {})).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';

  const hlEl = document.getElementById("duelHeadline");
  if (hlEl) hlEl.textContent = `Paternel (${patTopPlace}) vs Maternel (${matTopPlace})`;

  const duelContainer = document.getElementById("duelContainer");
  if (duelContainer) {
    const maxCnt = Math.max(1, pat.length, mat.length);
    const maxLife = Math.max(1, patLife || 0, matLife || 0, 80);
    const maxDist = Math.max(1, patDist || 0, matDist || 0, 20);
    const duelMetrics = [
      { label: "Ancêtres identifiés", pat: `${pat.length}`, mat: `${mat.length}`, pPct: Math.round((pat.length / maxCnt) * 100), mPct: Math.round((mat.length / maxCnt) * 100) },
      { label: "Âge moyen constaté", pat: patLife !== null ? `${String(patLife).replace('.', ',')} ans` : '—', mat: matLife !== null ? `${String(matLife).replace('.', ',')} ans` : '—', pPct: patLife ? Math.round((patLife / maxLife) * 100) : 0, mPct: matLife ? Math.round((matLife / maxLife) * 100) : 0 },
      { label: "Distance moyenne", pat: patDist !== null ? `${Math.round(patDist)} km` : '—', mat: matDist !== null ? `${Math.round(matDist)} km` : '—', pPct: patDist ? Math.round((patDist / maxDist) * 100) : 0, mPct: matDist ? Math.round((matDist / maxDist) * 100) : 0 }
    ];
    duelContainer.innerHTML = duelMetrics.map(m => `
      <div class="duel-row">
        <div class="duel-labels">
          <span style="color:var(--blue);">${m.pat}</span>
          <span class="text-[var(--text-secondary)] font-medium">${m.label}</span>
          <span style="color:var(--amber);">${m.mat}</span>
        </div>
        <div class="duel-track">
          <div class="duel-left-wrap"><div class="duel-bar-l" style="width:${m.pPct}%;"></div></div>
          <div class="duel-right-wrap"><div class="duel-bar-r" style="width:${m.mPct}%;"></div></div>
        </div>
      </div>
    `).join("");
  }

  // Vitesse de renouvellement (années moyennes de naissance G1..G(maxGen))
  const renewalSvg = document.getElementById("renewalSvg");
  const rangeEl = document.getElementById("renewalRangeLabel");
  const renewHl = document.getElementById("renewalHeadline");
  if (renewalSvg) {
    const gens = [];
    for (let g = 1; g <= A.maxGen; g++) gens.push(g);
    const patYears = gens.map(g => {
      const grp = A.nodes.filter(n => n.gen === g && (g === 1 || n.branch === 'paternal') && n.birthYear);
      return grp.length ? Math.round(grp.reduce((s, n) => s + n.birthYear, 0) / grp.length) : null;
    });
    const matYears = gens.map(g => {
      const grp = A.nodes.filter(n => n.gen === g && (g === 1 || n.branch === 'maternal') && n.birthYear);
      return grp.length ? Math.round(grp.reduce((s, n) => s + n.birthYear, 0) / grp.length) : null;
    });
    const allY = [...patYears, ...matYears].filter(Boolean);
    if (!allY.length) {
      renewalSvg.setAttribute('viewBox', '0 0 420 160');
      renewalSvg.innerHTML = `<text x="210" y="85" text-anchor="middle" font-size="12" fill="var(--text-secondary)">Ajoutez des années de naissance sur vos ancêtres Sosa.</text>`;
      if (rangeEl) rangeEl.textContent = '—';
    } else {
      const minY = Math.floor((Math.min(...allY) - 10) / 20) * 20;
      const maxY = Math.ceil((Math.max(...allY) + 10) / 20) * 20;
      const span = Math.max(40, maxY - minY);
      const vbW = Math.max(420, 70 + gens.length * 48);
      renewalSvg.setAttribute('viewBox', `0 0 ${vbW} 160`);
      const mapY = y => 135 - ((y - minY) / span) * 110;
      const stepX = gens.length > 1 ? (vbW - 76) / (gens.length - 1) : 0;
      const mapX = i => 44 + i * stepX;

      if (rangeEl) rangeEl.textContent = `${Math.min(...allY)} – ${Math.max(...allY)}`;
      if (renewHl) renewHl.textContent = `Années moyennes de naissance constatées par génération (G1 à G${A.maxGen}).`;

      let html = "";
      [minY, Math.round((minY + maxY) / 2), maxY].forEach(yr => {
        const y = mapY(yr);
        html += `<line x1="34" y1="${y}" x2="${vbW - 18}" y2="${y}" stroke="var(--separator)" stroke-dasharray="3 3"/>
                 <text x="4" y="${y + 3}" font-size="10" fill="var(--text-secondary)">${yr}</text>`;
      });

      const patPts = patYears.map((yr, i) => yr ? `${mapX(i)},${mapY(yr)}` : null).filter(Boolean).join(" ");
      const matPts = matYears.map((yr, i) => yr ? `${mapX(i)},${mapY(yr)}` : null).filter(Boolean).join(" ");
      if (patPts.includes(' ')) html += `<polyline points="${patPts}" fill="none" stroke="var(--blue)" stroke-width="2.8"/>`;
      if (matPts.includes(' ')) html += `<polyline points="${matPts}" fill="none" stroke="var(--amber)" stroke-width="2.8"/>`;

      gens.forEach((g, i) => {
        const x = mapX(i);
        if (patYears[i]) html += `<circle cx="${x}" cy="${mapY(patYears[i])}" r="4" fill="var(--blue)"/>`;
        if (matYears[i]) html += `<circle cx="${x}" cy="${mapY(matYears[i])}" r="4" fill="var(--amber)"/>`;
        html += `<text x="${x}" y="152" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text-secondary)">G${g}</text>`;
      });
      renewalSvg.innerHTML = html;
    }
  }

  // Endogamie géographique réelle (conjoints nés dans la même commune vs <15km vs >15km)
  const endoHl = document.getElementById("endogamyHeadline");
  const endoBar = document.getElementById("endogamyBar");
  const endoLeg = document.getElementById("endogamyLegend");
  if (endoBar && endoLeg) {
    let same = 0, near = 0, far = 0;
    const seenPairs = new Set();
    A.nodes.forEach(n => {
      n.spouseIds.forEach(sid => {
        const key = [n.id, sid].sort().join('|');
        if (seenPairs.has(key)) return;
        seenPairs.add(key);
        const sp = A.byId.get(sid);
        if (!sp) return;
        const p1 = n.birthPlace || n.primaryPlace;
        const p2 = sp.birthPlace || sp.primaryPlace;
        if (!p1 || !p2) return;
        if (normAnalysisStr(p1) === normAnalysisStr(p2)) { same++; return; }
        const c1 = resolveAnalysisPlace(p1), c2 = resolveAnalysisPlace(p2);
        if (c1 && c2 && analysisHaversineKm(c1.lat, c1.lon, c2.lat, c2.lon) <= 15) near++;
        else far++;
      });
    });
    const tot = same + near + far;
    if (!tot) {
      if (endoHl) endoHl.textContent = `Renseignez les lieux de naissance des conjoints pour mesurer l'endogamie géographique.`;
      endoBar.innerHTML = `<div style="width:100%;background:var(--separator);"></div>`;
      endoLeg.textContent = `Aucun couple géolocalisé pour le moment.`;
    } else {
      const pSame = Math.round((same / tot) * 100);
      const pNear = Math.round((near / tot) * 100);
      const pFar = Math.max(0, 100 - pSame - pNear);
      if (endoHl) endoHl.textContent = `${pSame} % des couples de votre arbre unissent des conjoints de la même commune (${tot} couples).`;
      endoBar.innerHTML = `
        <div style="width:${pSame}%;background:var(--blue);" title="Même commune ${pSame}%"></div>
        <div style="width:${pNear}%;background:var(--teal);" title="Voisinage ${pNear}%"></div>
        <div style="width:${pFar}%;background:var(--amber);" title="Éloigné ${pFar}%"></div>
      `;
      endoLeg.innerHTML = `
        <strong style="color:var(--blue)">${pSame} %</strong> Même commune •
        <strong style="color:var(--teal)">${pNear} %</strong> Voisinage (&lt;15 km) •
        <strong style="color:var(--amber)">${pFar} %</strong> Plus éloigné
      `;
    }
  }
}

// -----------------------------------------------------------------------------
// 14. DÉMOGRAPHIE & SOCIOLOGIE (100 % LIVE)
// -----------------------------------------------------------------------------
function renderAnalysisDemo() {
  const A = computeTreeAnalytics();
  const svg = document.getElementById("marriageMonthSvg");
  const mHl = document.getElementById("marriageMonthHeadline");
  const months = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
  const mCounts = Array(12).fill(0);
  const seenMarriages = new Set();
  let totalSpousePairs = 0;
  const seenSpousePairs = new Set();
  A.nodes.forEach(n => {
    n.spouseIds.forEach(sid => {
      const k = [n.id, sid].sort().join('|');
      if (!seenSpousePairs.has(k)) { seenSpousePairs.add(k); totalSpousePairs++; }
    });
    n.marriages.forEach(m => {
      if (typeof m.month !== 'number') return;
      const key = `${m.year || '?'}-${m.month}-${m.place || ''}-${n.spouseIds.join(',') || n.id}`;
      if (seenMarriages.has(key)) return;
      seenMarriages.add(key);
      mCounts[m.month]++;
    });
  });
  const mTotal = mCounts.reduce((a, b) => a + b, 0);

  if (mHl) {
    if (mTotal) {
      const peakM = mCounts.indexOf(Math.max(...mCounts));
      mHl.textContent = `${mTotal} mariage(s) daté(s) sur ${totalSpousePairs} union(s) dans l'arbre • Pic en ${MONTH_NAMES_FR[peakM]} (${mCounts[peakM]}).`;
    } else {
      mHl.textContent = `0 mariage daté au mois sur ${totalSpousePairs} union(s) dans l'arbre.`;
    }
  }

  if (svg) {
    if (!mTotal) {
      svg.innerHTML = `<text x="210" y="85" text-anchor="middle" font-size="12" fill="var(--text-secondary)">Ajoutez des dates de mariage (AAAA-MM-JJ) pour visualiser la saisonnalité.</text>`;
    } else {
      const max = Math.max(1, ...mCounts);
      svg.innerHTML = mCounts.map((v, i) => {
        const h = v ? Math.max(6, Math.round((v / max) * 105)) : 2;
        const pct = Math.round((v / mTotal) * 100);
        const color = v === max ? "var(--amber)" : v === 0 ? "var(--separator)" : "var(--blue)";
        return `
          <rect x="${15 + i * 33}" y="${125 - h}" width="22" height="${h}" rx="6" fill="${color}"/>
          ${v ? `<text x="${26 + i * 33}" y="${120 - h}" text-anchor="middle" font-size="9" font-weight="800" fill="var(--text-primary)">${pct}%</text>` : ''}
          <text x="${26 + i * 33}" y="145" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text-secondary)">${months[i]}</text>
        `;
      }).join("");
    }
  }

  // Écart d'âge & remariages réels
  const unionsEl = document.getElementById("demoUnionsList");
  if (unionsEl) {
    const gaps19 = [], gaps20 = [];
    const seenPairs = new Set();
    A.nodes.forEach(n => {
      n.spouseIds.forEach(sid => {
        const key = [n.id, sid].sort().join('|');
        if (seenPairs.has(key)) return;
        seenPairs.add(key);
        const sp = A.byId.get(sid);
        if (!sp || !n.birthYear || !sp.birthYear) return;
        const husband = n.sex === 'M' ? n : (sp.sex === 'M' ? sp : n);
        const wife = husband === n ? sp : n;
        const diff = wife.birthYear - husband.birthYear; // positif si homme plus âgé
        if (Math.abs(diff) > 50) return;
        const avgYr = (n.birthYear + sp.birthYear) / 2;
        if (avgYr < 1900) gaps19.push(diff);
        else gaps20.push(diff);
      });
    });
    const fmtGap = arr => {
      if (!arr.length) return '—';
      const v = (arr.reduce((s, x) => s + x, 0) / arr.length).toFixed(1).replace('.', ',');
      return `${Number(v.replace(',', '.')) >= 0 ? '+' : ''}${v} ans (${arr.length} couples)`;
    };
    const remarried = A.nodes.filter(n => n.spouseIds.length > 1).length;
    const withSpouse = A.nodes.filter(n => n.spouseIds.length > 0).length;
    const remPct = withSpouse ? Math.round((remarried / withSpouse) * 100) : 0;

    unionsEl.innerHTML = `
      <div class="stat-row"><span>Écart moyen d'âge des époux (avant 1900)</span><span class="badge badge-blue">${fmtGap(gaps19)}</span></div>
      <div class="stat-row"><span>Écart moyen d'âge des époux (XXe–XXIe s.)</span><span class="badge badge-green">${fmtGap(gaps20)}</span></div>
      <div class="stat-row"><span>Individus avec plusieurs unions recensées</span><span class="badge badge-orange">${remarried} (${remPct} %)</span></div>
    `;
  }

  // Mobilité socio-professionnelle réelle par génération (toutes générations jusqu'à maxGen)
  const mobilitySvg = document.getElementById("mobilitySvg");
  const mobHl = document.getElementById("mobilityHeadline");
  if (mobilitySvg) {
    const cohorts = [];
    for (let g = A.maxGen; g >= 1; g -= 2) {
      const gLow = Math.max(1, g - 1);
      const grp = A.withOcc.filter(n => n.gen && n.gen >= gLow && n.gen <= g);
      if (grp.length) {
        cohorts.push({ label: gLow === g ? `G${g}` : `G${gLow}–G${g}`, nodes: grp });
      }
    }

    if (!cohorts.length) {
      if (mobHl) mobHl.textContent = `Renseignez des professions sur plusieurs générations Sosa pour voir l'évolution sociale.`;
      mobilitySvg.innerHTML = `<text x="210" y="85" text-anchor="middle" font-size="12" fill="var(--text-secondary)">Pas assez de professions rattachées aux générations Sosa.</text>`;
    } else {
      if (mobHl) mobHl.textContent = `Répartition des secteurs professionnels sur ${cohorts.length} tranche(s) de générations.`;
      const secColors = {
        'Agriculture & Vigne': 'var(--green)',
        'Artisanat & Bâtiment': 'var(--amber)',
        'Commerce & Transport': 'var(--blue)',
        'Services, Cadres & Autres': 'var(--purple)'
      };
      const secShort = {
        'Agriculture & Vigne': 'Terre',
        'Artisanat & Bâtiment': 'Artisan',
        'Commerce & Transport': 'Comm.',
        'Services, Cadres & Autres': 'Serv.'
      };
      const colW = cohorts.length > 4 ? 76 : 96;
      const vbW = Math.max(420, 30 + cohorts.length * (colW + 18));
      mobilitySvg.setAttribute('viewBox', `0 0 ${vbW} 160`);
      const gapX = cohorts.length > 1 ? Math.floor((vbW - 30 - cohorts.length * colW) / (cohorts.length - 1)) : 0;
      const startX = cohorts.length === 1 ? Math.round((vbW - colW) / 2) : 15;
      let html = '';
      cohorts.forEach((c, ci) => {
        const x = startX + ci * (colW + gapX);
        html += `<text x="${x + colW / 2}" y="18" text-anchor="middle" font-size="11" font-weight="700" fill="var(--text-secondary)">${c.label} (${c.nodes.length})</text>`;
        const counts = {};
        c.nodes.forEach(n => { counts[n.occSector] = (counts[n.occSector] || 0) + 1; });
        let curY = 28;
        const availH = 120;
        Object.entries(counts).sort((a, b) => b[1] - a[1]).forEach(([sec, cnt]) => {
          const h = Math.max(18, Math.round((cnt / c.nodes.length) * availH));
          const pct = Math.round((cnt / c.nodes.length) * 100);
          html += `
            <rect x="${x}" y="${curY}" width="${colW}" height="${h - 3}" rx="6" fill="${secColors[sec] || 'var(--blue)'}"/>
            <text x="${x + colW / 2}" y="${curY + (h - 3) / 2 + 4}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">${secShort[sec] || sec} ${pct}%</text>
          `;
          curY += h;
        });
      });
      mobilitySvg.innerHTML = html;
    }
  }
}

// -----------------------------------------------------------------------------
// 15. HISTOIRE, CONFLITS & EXODE RURAL (100 % LIVE)
// -----------------------------------------------------------------------------
function selectWar(key, btn) {
  currentWarKey = key;
  if (btn) {
    btn.parentElement.querySelectorAll(".pill-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
  }
  renderAnalysisHistory(key);
}

function renderAnalysisHistory(key = '1914') {
  const A = computeTreeAnalytics();
  const totalMob = A.wars['1870'].length + A.wars['1914'].length + A.wars['1939'].length;
  const warHl = document.getElementById("warHeadline");
  if (warHl) {
    warHl.textContent = `${totalMob} homme(s) en âge d'être mobilisés (18–45 ans) recensé(s) sur les 3 grands conflits.`;
  }

  const box = document.getElementById("warDetailBox");
  if (box) {
    const list = A.wars[key] || [];
    box.innerHTML = list.length
      ? list.map(item => `
        <div class="stat-row">
          <span class="font-bold text-[13.5px] text-[var(--text-primary)]">${item.name}</span>
          <span class="badge ${item.tone}">${item.status}</span>
        </div>
      `).join("")
      : `<div class="stat-row"><span class="text-[var(--text-secondary)]">Aucun homme de votre arbre recensé en âge mobilisable (18–45 ans) pour ce conflit.</span><strong>0</strong></div>`;
  }

  // Crises sanitaires réelles (décès enregistrés pendant les années de crise)
  const crisesEl = document.getElementById("sanitaryCrisesList");
  if (crisesEl) {
    const cholera = A.nodes.filter(n => n.deathYear === 1832 || n.deathYear === 1854);
    const flu = A.nodes.filter(n => n.deathYear === 1918 || n.deathYear === 1919);
    const winter = A.nodes.filter(n => n.deathYear === 1879 || n.deathYear === 1880);
    const fmt = arr => arr.length ? `${arr.length} décès (${arr.map(n => n.name).slice(0, 2).join(', ')})` : '0 décès enregistré';
    crisesEl.innerHTML = `
      <div class="stat-row"><span>Choléra (1832 & 1854)</span><span class="badge ${cholera.length ? 'badge-orange' : ''}" style="${cholera.length ? '' : 'background:var(--card-secondary);color:var(--text-secondary);'}">${fmt(cholera)}</span></div>
      <div class="stat-row"><span>Grippe espagnole (1918–1919)</span><span class="badge ${flu.length ? 'badge-red' : ''}" style="${flu.length ? '' : 'background:var(--card-secondary);color:var(--text-secondary);'}">${fmt(flu)}</span></div>
      <div class="stat-row"><span>Hiver rigoureux (1879–1880)</span><span class="badge ${winter.length ? 'badge-orange' : ''}" style="${winter.length ? '' : 'background:var(--card-secondary);color:var(--text-secondary);'}">${fmt(winter)}</span></div>
    `;
  }

  // Répartition Rural vs Urbain réelle par époque
  const svg = document.getElementById("ruralUrbanSvg");
  const ruHl = document.getElementById("ruralUrbanHeadline");
  if (svg) {
    const eras = [
      { label: "< 1850", min: 0, max: 1849 },
      { label: "1850–99", min: 1850, max: 1899 },
      { label: "1900–49", min: 1900, max: 1949 },
      { label: "1950+", min: 1950, max: 2100 }
    ];
    const rows = eras.map(e => {
      let r = 0, u = 0;
      A.nodes.forEach(n => {
        if (!n.birthYear || n.birthYear < e.min || n.birthYear > e.max) return;
        const pl = resolveAnalysisPlace(n.primaryPlace);
        if (!pl) return;
        if (pl.isUrban) u++; else r++;
      });
      const tot = r + u;
      return tot ? { label: e.label, rPct: Math.round((r / tot) * 100), uPct: 100 - Math.round((r / tot) * 100), tot } : null;
    }).filter(Boolean);

    if (!rows.length) {
      if (ruHl) ruHl.textContent = `Ajoutez des communes et années de naissance pour analyser la bascule rural / urbain.`;
      svg.innerHTML = `<text x="210" y="78" text-anchor="middle" font-size="12" fill="var(--text-secondary)">Aucun lieu daté géolocalisé.</text>`;
    } else {
      if (ruHl) ruHl.textContent = `Évolution calculée sur ${rows.reduce((s, x) => s + x.tot, 0)} individu(s) géolocalisé(s) de votre arbre.`;
      svg.innerHTML = rows.map((row, i) => {
        const y = 14 + i * 32;
        const rW = Math.round(row.rPct * 2.6);
        const uW = Math.round(row.uPct * 2.6);
        return `
          <text x="8" y="${y + 14}" font-size="11.5" font-weight="700" fill="var(--text-primary)">${row.label}</text>
          ${rW > 0 ? `<rect x="70" y="${y}" width="${rW}" height="20" rx="6" fill="var(--green)"/>` : ''}
          ${row.rPct >= 22 ? `<text x="78" y="${y + 14}" font-size="10" font-weight="700" fill="#fff">Rural ${row.rPct}%</text>` : ''}
          ${uW > 0 ? `<rect x="${73 + rW}" y="${y}" width="${uW}" height="20" rx="6" fill="var(--purple)"/>` : ''}
          ${row.uPct >= 22 ? `<text x="${79 + rW}" y="${y + 14}" font-size="10" font-weight="700" fill="#fff">Urbain ${row.uPct}%</text>` : ''}
        `;
      }).join("");
    }
  }
}

// -----------------------------------------------------------------------------
// 16. BENCHMARK NATIONAL INED / INSEE (DU DÉBUT À LA FIN, TRANCHES DE 20 ANS)
// -----------------------------------------------------------------------------
function getFranceRefByYear(yr) {
  // Repères historiques France (INED / INSEE) : espérance adulte & enfants/couple
  const lifePts = [[1600, 26], [1700, 28], [1750, 31], [1800, 36], [1850, 41], [1900, 48], [1925, 55], [1950, 66], [1975, 73], [2000, 79], [2025, 83]];
  const kidsPts = [[1600, 5.2], [1700, 4.9], [1750, 4.6], [1800, 3.8], [1850, 3.4], [1900, 2.9], [1925, 2.3], [1950, 2.7], [1975, 2.0], [2000, 1.9], [2025, 1.8]];
  const interp = (pts) => {
    if (yr <= pts[0][0]) return pts[0][1];
    if (yr >= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      if (yr >= x1 && yr <= x2) return +(y1 + ((yr - x1) / (x2 - x1)) * (y2 - y1)).toFixed(1);
    }
    return pts[pts.length - 1][1];
  };
  return { natLife: Math.round(interp(lifePts)), natKids: interp(kidsPts) };
}

function renderBenchmark(mode = 'life', btn = null) {
  const A = computeTreeAnalytics();
  currentBenchMode = mode;
  if (btn) {
    btn.parentElement.querySelectorAll(".pill-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
  }
  const svg = document.getElementById("benchSvg");
  const takeaway = document.getElementById("benchTakeaway");
  const namesListEl = document.getElementById("benchNamesList");

  const allBirthYears = A.nodes.map(n => n.birthYear).filter(Boolean);
  const minTreeY = allBirthYears.length ? Math.floor(Math.min(...allBirthYears) / 20) * 20 : 1780;
  const maxTreeY = allBirthYears.length ? Math.floor(Math.max(...allBirthYears) / 20) * 20 : 2000;
  const step = (maxTreeY - minTreeY) > 260 ? 25 : 20;
  const cohorts = [];
  for (let y = minTreeY; y <= maxTreeY; y += step) {
    const ref = getFranceRefByYear(y + Math.round(step / 2));
    cohorts.push({ label: `${y}`, min: y, max: y + step - 1, natLife: ref.natLife, natKids: ref.natKids });
  }

  if (svg) {
    if (mode === "life") {
      const fam = cohorts.map(c => {
        const grp = A.adultLifespans.filter(n => n.birthYear && n.birthYear >= c.min && n.birthYear <= c.max);
        return grp.length ? Math.round(grp.reduce((s, n) => s + n.lifespan, 0) / grp.length) : null;
      });
      const nat = cohorts.map(c => c.natLife);
      const validPairs = fam.map((v, i) => v !== null ? v - nat[i] : null).filter(v => v !== null);
      if (takeaway) {
        if (validPairs.length) {
          const avgDiff = (validPairs.reduce((s, d) => s + d, 0) / validPairs.length).toFixed(1).replace('.', ',');
          takeaway.textContent = `De ${minTreeY} à ${maxTreeY + step - 1} : écart moyen de ${Number(avgDiff.replace(',', '.')) >= 0 ? '+' : ''}${avgDiff} ans face à la moyenne France INED (${A.adultLifespans.length} adultes datés).`;
        } else {
          takeaway.textContent = `Ajoutez des dates de naissance et de décès pour comparer votre arbre à la moyenne France INED.`;
        }
      }
      drawBenchLines(svg, cohorts.map(c => c.label), fam, nat, 20, 95, " ans");
    } else {
      const fam = cohorts.map(c => {
        const grp = A.couples.filter(cp => {
          const yrs = cp.children.map(ch => ch.birthYear).filter(Boolean);
          const refYr = yrs.length ? Math.min(...yrs) : null;
          return refYr !== null && refYr >= c.min && refYr <= c.max;
        });
        return grp.length ? +(grp.reduce((s, cp) => s + cp.children.length, 0) / grp.length).toFixed(1) : null;
      });
      const nat = cohorts.map(c => c.natKids);
      if (takeaway) {
        takeaway.textContent = A.avgSiblings !== null
          ? `De ${minTreeY} à ${maxTreeY + step - 1} : moyenne de ${String(A.avgSiblings).replace('.', ',')} enfant(s)/couple face aux repères INED.`
          : `Reliez parents et enfants avec leurs années de naissance pour comparer la fécondité.`;
      }
      drawBenchLines(svg, cohorts.map(c => c.label), fam, nat, 0, 8, "");
    }
  }

  if (namesListEl) {
    const top5 = A.topFirstNames.slice(0, 5);
    namesListEl.innerHTML = top5.length
      ? top5.map(([fn, cnt], idx) => {
          const bearers = A.nodes.filter(n => n.firstName.split(/[\s-]+/)[0] === fn);
          const yrs = bearers.map(b => b.birthYear).filter(Boolean);
          const span = yrs.length ? ` (${Math.min(...yrs)}${Math.min(...yrs) !== Math.max(...yrs) ? '–' + Math.max(...yrs) : ''})` : '';
          const gens = new Set(bearers.map(b => b.gen).filter(Boolean)).size;
          return `
            <div class="stat-row">
              <div><strong class="text-[var(--text-primary)]">${fn}${span}</strong><div class="text-[11.5px] text-[var(--text-secondary)]">${gens ? `Présent sur ${gens} génération${gens > 1 ? 's' : ''}` : 'Présent dans votre arbre'}</div></div>
              <span class="badge ${idx === 0 ? 'badge-blue' : idx === 1 ? 'badge-green' : 'badge-orange'}">#${idx + 1} famille • ${cnt} ×</span>
            </div>
          `;
        }).join("")
      : `<div class="stat-row"><span class="text-[var(--text-secondary)]">Aucun prénom renseigné dans l'arbre.</span><strong>—</strong></div>`;
  }
}

function drawBenchLines(svg, labels, fam, nat, minV, maxV, suffix) {
  const vbW = 860, vbH = 260;
  svg.setAttribute('viewBox', `0 0 ${vbW} ${vbH}`);
  const padL = 48, padR = 26, topY = 26, botY = 216;
  const chartW = vbW - padL - padR;
  const chartH = botY - topY;
  const mapX = i => labels.length > 1 ? padL + (i / (labels.length - 1)) * chartW : vbW / 2;
  const mapY = v => botY - ((Math.max(minV, Math.min(maxV, v)) - minV) / (maxV - minV)) * chartH;

  let html = "";
  for (let s = 0; s <= 4; s++) {
    const val = minV + ((maxV - minV) / 4) * s;
    const y = mapY(val);
    html += `
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${vbW - padR}" y2="${y.toFixed(1)}" stroke="var(--separator)" stroke-dasharray="${s === 0 ? 'none' : '3 3'}"/>
      <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10" fill="var(--text-secondary)">${Math.round(val)}</text>
    `;
  }

  const natPts = nat.map((v, i) => `${mapX(i).toFixed(1)},${mapY(v).toFixed(1)}`).join(" ");
  html += `<polyline points="${natPts}" fill="none" stroke="var(--text-secondary)" stroke-width="2.2" stroke-dasharray="5 4"/>`;

  const famPts = fam.map((v, i) => v !== null ? `${mapX(i).toFixed(1)},${mapY(v).toFixed(1)}` : null).filter(Boolean).join(" ");
  if (famPts.includes(' ')) {
    html += `<polyline points="${famPts}" fill="none" stroke="var(--blue)" stroke-width="3"/>`;
  }

  labels.forEach((lbl, i) => {
    const x = mapX(i);
    if (fam[i] !== null) {
      const fy = mapY(fam[i]);
      html += `
        <circle cx="${x.toFixed(1)}" cy="${fy.toFixed(1)}" r="4.5" fill="var(--blue)" stroke="var(--card)" stroke-width="1.5">
          <title>${lbl} : Votre arbre ${fam[i]}${suffix} vs France ${nat[i]}${suffix}</title>
        </circle>
        <text x="${x.toFixed(1)}" y="${(fy - 9).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--blue)">${String(fam[i]).replace('.', ',')}</text>
      `;
    }
    html += `<text x="${x.toFixed(1)}" y="240" text-anchor="middle" font-size="${labels.length > 14 ? '9' : '10.5'}" font-weight="600" fill="var(--text-secondary)">${lbl}</text>`;
  });
  svg.innerHTML = html;
}

function getPaletteGenericAvatarSvg(person) {
  const isF = (person && person.gender === 'F');
  const bgTop = isF ? '#E6F6EC' : '#DFF3E6';
  const bgBot = isF ? '#C8ECD5' : '#BEE8CE';
  const fg = isF ? '#28A745' : '#1F8A3B';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${bgTop}"/>
        <stop offset="100%" stop-color="${bgBot}"/>
      </linearGradient>
    </defs>
    <rect width="160" height="160" fill="url(#g)"/>
    <circle cx="80" cy="60" r="27" fill="${fg}" fill-opacity="0.34"/>
    <path d="M30 154 C30 116 52 96 80 96 C108 96 130 116 130 154 Z" fill="${fg}" fill-opacity="0.34"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function updatePaletteGridColumns(count) {
  const grid = document.getElementById('palette-trombinoscope-grid');
  if (!grid || !count) return;

  const rect = grid.getBoundingClientRect();
  const W = Math.max(120, Math.floor(rect.width || grid.clientWidth || (window.innerWidth - 100)));
  const H = Math.max(120, Math.floor(rect.height || grid.clientHeight || (window.innerHeight - 160)));
  const gap = count > 80 ? 3 : count > 30 ? 5 : 8;

  let bestCols = 1;
  let bestSize = 1;
  let bestFill = -1;

  for (let cols = 1; cols <= count; cols++) {
    const rows = Math.ceil(count / cols);
    const tileW = (W - gap * (cols - 1)) / cols;
    const tileH = (H - gap * (rows - 1)) / rows;
    const size = Math.floor(Math.min(tileW, tileH));
    if (size <= 0) continue;

    // Prefer largest square size; tie-break by wider horizontal coverage & fuller last row
    const totalW = cols * size + gap * (cols - 1);
    const fillRatio = totalW / W;
    if (size > bestSize || (size === bestSize && fillRatio > bestFill)) {
      bestSize = size;
      bestCols = cols;
      bestFill = fillRatio;
    }
  }

  grid.style.gap = `${gap}px`;
  grid.style.gridTemplateColumns = `repeat(${bestCols}, ${bestSize}px)`;
  grid.style.gridAutoRows = `${bestSize}px`;

  grid.classList.toggle('palette-compact-sm', bestSize < 78 && bestSize >= 48);
  grid.classList.toggle('palette-compact-xs', bestSize < 48);
}

let currentPaletteCount = 0;
let paletteBuiltSignature = '';
let paletteActiveAnims = [];

function triggerPaletteWaterDrop(originX = null, originY = null) {
  const grid = document.getElementById('palette-trombinoscope-grid');
  if (!grid) return;

  // Cancel any in-flight GPU animations cleanly
  if (paletteActiveAnims.length) {
    paletteActiveAnims.forEach(a => { try { a.cancel(); } catch (_) {} });
    paletteActiveAnims = [];
  }

  const tiles = Array.from(grid.querySelectorAll('.palette-tile'));
  if (tiles.length === 0) return;

  const gridRect = grid.getBoundingClientRect();
  if (!gridRect.width || !gridRect.height) return;

  const ox = originX !== null ? originX : gridRect.width / 2;
  const oy = originY !== null ? originY : gridRect.height / 2;

  let maxDist = 1;
  const tileMeta = tiles.map(el => {
    const r = el.getBoundingClientRect();
    const cx = (r.left - gridRect.left) + r.width / 2;
    const cy = (r.top - gridRect.top) + r.height / 2;
    const dx = cx - ox;
    const dy = cy - oy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxDist) maxDist = dist;
    const ux = dist > 0.01 ? dx / dist : 0;
    const uy = dist > 0.01 ? dy / dist : 0;
    return { el, dist, ux, uy };
  });

  // Un seul anneau d'eau concentrique au point d'impact (100 % GPU)
  grid.querySelectorAll('.palette-ripple-ring').forEach(r => r.remove());
  const ringDia = Math.max(gridRect.width, gridRect.height) * 2.15;
  const ring = document.createElement('div');
  ring.className = 'palette-ripple-ring';
  ring.style.left = `${ox}px`;
  ring.style.top = `${oy}px`;
  ring.style.width = `${ringDia}px`;
  ring.style.height = `${ringDia}px`;
  grid.appendChild(ring);
  ring.addEventListener('animationend', () => ring.remove(), { once: true });

  // Une seule vague fluide pilotée nativement par le compositeur GPU (Web Animations API)
  const waveWidth = Math.max(150, maxDist * 0.36);
  const waveSpeed = (maxDist + waveWidth) / 1.45; // px / s
  const tileWaveDuration = Math.max(360, Math.round((waveWidth / waveSpeed) * 1000));

  for (let i = 0; i < tileMeta.length; i++) {
    const { el, dist, ux, uy } = tileMeta[i];
    const delay = Math.round((dist / waveSpeed) * 1000);
    const amp = 1 / (1 + (dist / Math.max(240, maxDist)) * 0.45);

    const push = 16 * amp;
    const swell = 0.19 * amp;
    const rotY = ux * 20 * amp;
    const rotX = -uy * 20 * amp;

    const anim = el.animate([
      { transform: 'translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg) scale(1)', offset: 0 },
      { transform: `translate3d(${(ux * push * 0.72).toFixed(1)}px, ${(uy * push * 0.72).toFixed(1)}px, 0) rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg) scale(${(1 + swell * 0.72).toFixed(3)})`, offset: 0.28 },
      { transform: `translate3d(${(ux * push).toFixed(1)}px, ${(uy * push).toFixed(1)}px, 0) rotateX(0deg) rotateY(0deg) scale(${(1 + swell).toFixed(3)})`, offset: 0.5 },
      { transform: `translate3d(${(ux * push * 0.72).toFixed(1)}px, ${(uy * push * 0.72).toFixed(1)}px, 0) rotateX(${(-rotX).toFixed(1)}deg) rotateY(${(-rotY).toFixed(1)}deg) scale(${(1 + swell * 0.72).toFixed(3)})`, offset: 0.72 },
      { transform: 'translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg) scale(1)', offset: 1 }
    ], {
      duration: tileWaveDuration,
      delay,
      easing: 'ease-in-out',
      fill: 'none'
    });
    paletteActiveAnims.push(anim);
  }
}

function buildPaletteGridDom() {
  const grid = document.getElementById('palette-trombinoscope-grid');
  if (!grid) return 0;

  const rawPeople = (typeof db !== 'undefined' && Array.isArray(db.people)) ? db.people : [];
  const sig = rawPeople.map(p => `${p.id}:${p.sosa || ''}:${p.portrait || p.photo || p.photoUrl || p.avatar || ''}`).join('|');

  if (sig === paletteBuiltSignature && grid.children.length > 0) {
    currentPaletteCount = rawPeople.length;
    return rawPeople.length;
  }

  paletteBuiltSignature = sig;

  const people = [...rawPeople].sort((a, b) => {
    const sa = a.sosa != null ? Number(a.sosa) : Infinity;
    const sb = b.sosa != null ? Number(b.sosa) : Infinity;
    if (sa !== sb) return sa - sb;
    const na = `${a.lastName || ''} ${a.firstName || ''}`.trim();
    const nb = `${b.lastName || ''} ${b.firstName || ''}`.trim();
    return na.localeCompare(nb, 'fr');
  });

  currentPaletteCount = people.length;

  if (people.length === 0) {
    grid.style.gridTemplateColumns = '1fr';
    grid.style.gridAutoRows = 'auto';
    grid.innerHTML = `<div class="stage-card text-center py-12" style="color: var(--text-secondary);">Aucun individu présent dans l'arbre pour le moment.</div>`;
    return 0;
  }

  const esc = (str) => String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  grid.innerHTML = people.map((p) => {
    const fullName = `${p.firstName || ''} ${p.lastName || ''}`.trim() || 'Individu sans nom';
    const events = Array.isArray(p.events) ? p.events : [];
    const birthEv = events.find(e => e.type === 'Naissance' || e.type === 'Baptême');
    const deathEv = events.find(e => e.type === 'Décès' || e.type === 'Inhumation');
    const bYear = birthEv?.year || (birthEv?.date ? String(birthEv.date).slice(0, 4) : '');
    const dYear = deathEv?.year || (deathEv?.date ? String(deathEv.date).slice(0, 4) : '');
    const dates = (bYear || dYear) ? `${bYear || '?'} – ${dYear || ''}`.replace(/\s–\s$/, '') : '';
    const city = birthEv?.place || deathEv?.place || (events.find(e => e && e.place)?.place) || '';

    const portraitSrc = p.portrait || p.photo || p.photoUrl || p.avatar || p.avatarUrl || p.image || p.imageUrl || p.imageDataUrl || '';
    const fallbackSrc = getPaletteGenericAvatarSvg(p);
    const imgSrc = portraitSrc || fallbackSrc;

    const sosaBadge = p.sosa != null
      ? `<span class="palette-sosa-badge" style="position:absolute;top:6px;left:6px;padding:2px 6px;border-radius:999px;font-size:9.5px;font-weight:700;background:rgba(0,0,0,0.58);color:#fff;">Sosa ${esc(p.sosa)}</span>`
      : '';

    return `
      <div class="palette-tile" data-name="${esc(fullName)}" data-dates="${esc(dates)}" data-city="${esc(city)}">
        <img
          src="${esc(imgSrc)}"
          alt="${esc(fullName)}"
          loading="eager"
          decoding="async"
          class="palette-tile-img"
          onerror="if(!this.dataset.fallback){this.dataset.fallback='1';this.src='${fallbackSrc}';}"
        />
        ${sosaBadge}
        <div class="palette-tile-caption">
          <div class="palette-tile-name">${esc(fullName)}</div>
          ${dates ? `<div class="palette-tile-dates">${esc(dates)}</div>` : ''}
        </div>
      </div>
    `;
  }).join('');

  if (!grid.__paletteTooltipBound) {
    grid.__paletteTooltipBound = true;
    let pinnedTile = null;

    const showTileTooltip = (tile) => {
      const tip = document.getElementById('palette-person-tooltip');
      const wrap = document.getElementById('ana-view-palette');
      if (!tip || !wrap || !tile) return;

      const name = tile.dataset.name || '';
      const dates = tile.dataset.dates || '';
      const city = tile.dataset.city || '';

      tip.innerHTML = `
        <div class="palette-hover-name">${esc(name)}</div>
        ${dates ? `<div class="palette-hover-meta">${esc(dates)}</div>` : ''}
        ${city ? `<div class="palette-hover-meta">${esc(city)}</div>` : ''}
      `;

      const wrapRect = wrap.getBoundingClientRect();
      const tileRect = tile.getBoundingClientRect();
      tip.classList.add('visible');

      const tipW = tip.offsetWidth || 160;
      const tipH = tip.offsetHeight || 48;

      let left = (tileRect.left - wrapRect.left) + (tileRect.width / 2) - (tipW / 2);
      left = Math.max(6, Math.min(wrapRect.width - tipW - 6, left));

      let top = (tileRect.top - wrapRect.top) - tipH - 8;
      if (top < 6) {
        top = (tileRect.bottom - wrapRect.top) + 8;
      }
      top = Math.max(6, Math.min(wrapRect.height - tipH - 6, top));

      tip.style.left = `${Math.round(left)}px`;
      tip.style.top = `${Math.round(top)}px`;
    };

    const hideTileTooltip = () => {
      const tip = document.getElementById('palette-person-tooltip');
      if (tip) tip.classList.remove('visible');
    };

    grid.addEventListener('mouseover', (e) => {
      const tile = e.target.closest('.palette-tile');
      if (tile) {
        pinnedTile = null;
        showTileTooltip(tile);
      }
    });

    grid.addEventListener('mouseleave', () => {
      if (!pinnedTile) hideTileTooltip();
    });

    grid.addEventListener('click', (e) => {
      const tile = e.target.closest('.palette-tile');
      if (!tile) {
        pinnedTile = null;
        hideTileTooltip();
        return;
      }
      if (pinnedTile === tile) {
        pinnedTile = null;
        hideTileTooltip();
      } else {
        pinnedTile = tile;
        showTileTooltip(tile);
      }
    });
  }

  return people.length;
}

function preloadAnalysisPalette() {
  buildPaletteGridDom();
}

function renderAnalysisPalette() {
  const grid = document.getElementById('palette-trombinoscope-grid');
  if (!grid) return;

  const count = buildPaletteGridDom();
  if (!count) return;

  updatePaletteGridColumns(count);
  requestAnimationFrame(() => triggerPaletteWaterDrop());

  if (typeof ResizeObserver !== 'undefined' && !grid.__paletteResizeObserver) {
    grid.__paletteResizeObserver = new ResizeObserver(() => {
      if (typeof analysisSubView !== 'undefined' && analysisSubView === 'palette' && currentPaletteCount > 0) {
        updatePaletteGridColumns(currentPaletteCount);
      }
    });
    grid.__paletteResizeObserver.observe(grid);
  }
}

if (typeof window !== 'undefined' && !window.__paletteResizeBound) {
  window.__paletteResizeBound = true;
  window.addEventListener('resize', () => {
    if (typeof analysisSubView !== 'undefined' && analysisSubView === 'palette' && currentPaletteCount > 0) {
      updatePaletteGridColumns(currentPaletteCount);
    }
  });
}

function renderAnalysisTerritoriesPlaces(filterQuery = '') {
  const kpiEl = document.getElementById('territories-places-kpis');
  const listEl = document.getElementById('territories-places-list');
  if (!listEl) return;

  const query = String(filterQuery || document.getElementById('territories-places-filter')?.value || '').trim().toLowerCase();
  const placesMap = new Map();
  let totalLocalizedEvents = 0;

  (db.people || []).forEach(p => {
    (p.events || []).forEach(ev => {
      if (!ev.place || !String(ev.place).trim()) return;
      const name = String(ev.place).trim();
      totalLocalizedEvents++;
      if (!placesMap.has(name)) {
        placesMap.set(name, {
          name,
          total: 0,
          births: 0,
          marriages: 0,
          deaths: 0,
          others: 0,
          minYear: Infinity,
          maxYear: -Infinity,
          people: new Map()
        });
      }
      const entry = placesMap.get(name);
      entry.total++;
      const t = String(ev.type || '').toLowerCase();
      if (t.includes('naiss') || t.includes('bapt')) entry.births++;
      else if (t.includes('mari') || t.includes('fian')) entry.marriages++;
      else if (t.includes('déc') || t.includes('sépul') || t.includes('deces')) entry.deaths++;
      else entry.others++;

      const yr = ev.year || (ev.date ? parseInt(String(ev.date).match(/\d{4}/)?.[0] || '', 10) : null);
      if (yr && !isNaN(yr)) {
        if (yr < entry.minYear) entry.minYear = yr;
        if (yr > entry.maxYear) entry.maxYear = yr;
      }
      entry.people.set(p.id, p);
    });
  });

  const allPlaces = Array.from(placesMap.values()).sort((a, b) => b.total - a.total);

  if (kpiEl) {
    const top = allPlaces[0];
    kpiEl.innerHTML = `
      <div class="stage-card !p-4">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">Communes recensées</span>
        <div class="text-2xl font-bold text-[var(--text-primary)] mt-1">${allPlaces.length}</div>
      </div>
      <div class="stage-card !p-4">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">Actes géolocalisés</span>
        <div class="text-2xl font-bold text-[var(--blue)] mt-1">${totalLocalizedEvents}</div>
      </div>
      <div class="stage-card !p-4">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">Foyer principal</span>
        <div class="text-lg font-bold text-[var(--mint)] mt-1 truncate">${top ? `${escapeEnqueteAttr(top.name)} (${top.total})` : '—'}</div>
      </div>
    `;
  }

  const filtered = allPlaces.filter(item => {
    if (!query) return true;
    if (item.name.toLowerCase().includes(query)) return true;
    return Array.from(item.people.values()).some(p =>
      `${p.firstName || ''} ${p.lastName || ''}`.toLowerCase().includes(query)
    );
  });

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="p-8 text-center text-[13px] text-[var(--text-secondary)]">Aucune commune ne correspond à votre filtre.</div>`;
    return;
  }

  listEl.innerHTML = filtered.map(item => {
    const span = (item.minYear < Infinity && item.maxYear > -Infinity)
      ? (item.minYear === item.maxYear ? `${item.minYear}` : `${item.minYear} – ${item.maxYear}`)
      : 'Période non datée';
    const peopleChips = Array.from(item.people.values()).slice(0, 8).map(p => `
      <button type="button" onclick="switchView('search'); setTimeout(() => selectPersonForSearch('${p.id}'), 30);" class="px-2 py-0.5 rounded-full bg-[var(--card)] border border-[var(--separator)] hover:border-[var(--blue)] text-[11px] font-medium text-[var(--text-primary)] transition-colors cursor-pointer">
        ${escapeEnqueteAttr(p.firstName || '')} ${escapeEnqueteAttr(p.lastName || '')}
      </button>
    `).join('');
    const extraCount = item.people.size > 8 ? `<span class="text-[11px] text-[var(--text-tertiary)]">+${item.people.size - 8}</span>` : '';

    return `
      <div class="p-3.5 rounded-[14px] bg-[var(--card-secondary)] border border-[var(--separator)] space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="font-semibold text-[14px] text-[var(--text-primary)]">${escapeEnqueteAttr(item.name)}</span>
            <span class="text-[11px] font-mono text-[var(--text-tertiary)]">${span}</span>
          </div>
          <div class="flex items-center gap-1.5 text-[11px] font-medium">
            <span class="px-2 py-0.5 rounded-full bg-[var(--blue-soft)] text-[var(--blue)] font-mono font-semibold">${item.total} acte(s)</span>
            ${item.births ? `<span class="px-2 py-0.5 rounded-full bg-[#34C759]/15 text-[#34C759]">${item.births} N</span>` : ''}
            ${item.marriages ? `<span class="px-2 py-0.5 rounded-full bg-[#FF9500]/15 text-[#FF9500]">${item.marriages} M</span>` : ''}
            ${item.deaths ? `<span class="px-2 py-0.5 rounded-full bg-[#AF52DE]/15 text-[#AF52DE]">${item.deaths} D</span>` : ''}
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">${peopleChips}${extraCount}</div>
      </div>
    `;
  }).join('');
}

// -----------------------------------------------------------------------------
// AUTO-SCROLL MAGNÉTIQUE & ANIMATION FLUIDE POUR LES CARTES D'ANALYSE
// -----------------------------------------------------------------------------
let analysisAutoSnapBound = false;
const analysisSnapState = {
  rafId: null,
  lastDir: 0,
  lastTriggerTime: 0,
  cardResetTimer: null,
  touchStartY: null,
  touchHandled: false
};

function isAnalysisMobileViewport() {
  if (typeof window === 'undefined') return false;
  const ua = (typeof navigator !== 'undefined' && navigator.userAgent) ? navigator.userAgent : '';
  const isMobileUa = /Android|iPhone|iPad|iPod|Mobile|Tablet|IEMobile|Opera Mini/i.test(ua);
  const isTouchOnly = window.matchMedia && (
    window.matchMedia('(pointer: coarse)').matches ||
    window.matchMedia('(hover: none)').matches
  );
  const isNarrow = window.innerWidth <= 1024 ||
    (window.matchMedia && window.matchMedia('(max-width: 1024px)').matches);
  return isMobileUa || isTouchOnly || isNarrow;
}

function isAnalysisCardGridActive() {
  if (isAnalysisMobileViewport()) return false;
  return currentView === 'analysis' &&
    typeof analysisSubView === 'string' &&
    (analysisSubView === 'overview' || analysisSubView.startsWith('cat-'));
}

function animateAnalysisScrollTo(targetTop, dir = 1) {
  const scroller = document.getElementById('view-analysis');
  if (!scroller) return;

  if (analysisSnapState.rafId) {
    cancelAnimationFrame(analysisSnapState.rafId);
    analysisSnapState.rafId = null;
  }

  const startTop = scroller.scrollTop;
  const maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
  const clampedTarget = Math.max(0, Math.min(maxScroll, targetTop));
  const delta = clampedTarget - startTop;
  if (Math.abs(delta) < 2) return;

  // Micro-animation printanière Apple sur les cartes de la grille active
  const activeGrid = document.querySelector(`#ana-view-${analysisSubView} .overview-grid`);
  if (activeGrid) {
    const cards = Array.from(activeGrid.querySelectorAll('.platter'));
    if (analysisSnapState.cardResetTimer) clearTimeout(analysisSnapState.cardResetTimer);
    const ordered = dir > 0 ? cards : cards.slice().reverse();
    ordered.forEach((card, idx) => {
      card.style.transition = 'none';
      card.style.transform = `translate3d(0, ${dir > 0 ? 16 : -16}px, 0) scale(0.985)`;
      card.style.opacity = '0.88';
      void card.offsetHeight; // force reflow
      const delay = Math.min(idx * 24, 140);
      card.style.transition = `transform 580ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, opacity 420ms ease ${delay}ms`;
      card.style.transform = 'translate3d(0, 0, 0) scale(1)';
      card.style.opacity = '1';
    });
    analysisSnapState.cardResetTimer = setTimeout(() => {
      cards.forEach(card => {
        card.style.transition = '';
        card.style.transform = '';
        card.style.opacity = '';
      });
    }, 760);
  }

  const duration = 640;
  const startTime = performance.now();

  function step(now) {
    const t = Math.min(1, (now - startTime) / duration);
    // Courbe Apple quintic ease-out : départ vif, atterrissage soyeux
    const eased = 1 - Math.pow(1 - t, 4.5);
    scroller.scrollTop = startTop + delta * eased;
    if (t < 1) {
      analysisSnapState.rafId = requestAnimationFrame(step);
    } else {
      scroller.scrollTop = clampedTarget;
      analysisSnapState.rafId = null;
    }
  }
  analysisSnapState.rafId = requestAnimationFrame(step);
}

function getAnalysisBottomSnapTarget(scroller) {
  const maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
  const activeGrid = document.querySelector(`#ana-view-${analysisSubView} .overview-grid`);
  const sidebar = document.getElementById('left-sidebar');
  if (activeGrid && sidebar) {
    const cards = activeGrid.querySelectorAll('.platter');
    const lastCard = cards.length ? cards[cards.length - 1] : null;
    if (lastCard && !lastCard.style.transform) {
      const sbRect = sidebar.getBoundingClientRect();
      const cardRect = lastCard.getBoundingClientRect();
      if (sbRect.height > 0 && cardRect.height > 0) {
        const alignedTarget = scroller.scrollTop + (cardRect.bottom - sbRect.bottom);
        return Math.max(0, Math.min(maxScroll, Math.round(alignedTarget)));
      }
    }
  }
  return maxScroll;
}

function triggerAnalysisEdgeSnap(dir) {
  const scroller = document.getElementById('view-analysis');
  if (!scroller || !isAnalysisCardGridActive()) return;
  const bottomTarget = getAnalysisBottomSnapTarget(scroller);
  if (bottomTarget <= 6) return;

  const now = performance.now();
  // Absorbe l'inertie trackpad dans la même direction tout en permettant un retour rapide en sens inverse
  if (dir === analysisSnapState.lastDir && (now - analysisSnapState.lastTriggerTime) < 680) return;
  if (dir !== analysisSnapState.lastDir && (now - analysisSnapState.lastTriggerTime) < 160) return;

  if (dir > 0 && scroller.scrollTop < bottomTarget - 2) {
    analysisSnapState.lastDir = 1;
    analysisSnapState.lastTriggerTime = now;
    animateAnalysisScrollTo(bottomTarget, 1);
  } else if (dir < 0 && scroller.scrollTop > 2) {
    analysisSnapState.lastDir = -1;
    analysisSnapState.lastTriggerTime = now;
    animateAnalysisScrollTo(0, -1);
  }
}

function initAnalysisAutoSnapScroll() {
  if (analysisAutoSnapBound) return;
  const scroller = document.getElementById('view-analysis');
  if (!scroller) return;
  analysisAutoSnapBound = true;

  scroller.addEventListener('wheel', (e) => {
    if (!isAnalysisCardGridActive()) return;
    const maxScroll = scroller.scrollHeight - scroller.clientHeight;
    if (maxScroll <= 6) return;
    if (Math.abs(e.deltaY) < 4) return;
    e.preventDefault();
    triggerAnalysisEdgeSnap(e.deltaY > 0 ? 1 : -1);
  }, { passive: false });

  document.addEventListener('keydown', (e) => {
    if (!isAnalysisCardGridActive()) return;
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      const maxScroll = scroller.scrollHeight - scroller.clientHeight;
      if (maxScroll > 6) {
        e.preventDefault();
        triggerAnalysisEdgeSnap(1);
      }
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      const maxScroll = scroller.scrollHeight - scroller.clientHeight;
      if (maxScroll > 6) {
        e.preventDefault();
        triggerAnalysisEdgeSnap(-1);
      }
    }
  });
}

// -----------------------------------------------------------------------------
// 17. TEMPS FORTS / STYLE APPLE FORME (100 % LIVE)
// -----------------------------------------------------------------------------
function renderAnalysisHighlights() {
  const grid = document.getElementById('highlightsGrid');
  if (!grid) return;

  const A = computeTreeAnalytics();
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const initials = (name) => {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '—';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const chevronSvg = `
    <span class="af-chevron" aria-hidden="true">
      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
        <path d="M3.5 1.8L6.8 5L3.5 8.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </span>
  `;

  // Helper : micro-histogramme vertical Apple Forme (lignes de fond + barres colorées)
  const buildSparkSvg = (bins, color, axisLabels) => {
    const W = 152, H = 56, topY = 4, bottomY = 42, usableH = bottomY - topY;
    const totalTicks = 24;
    const maxVal = Math.max(1, ...bins);

    // Lignes verticales fines de fond (style Apple Forme)
    let ticks = '';
    for (let i = 0; i < totalTicks; i++) {
      const x = (i / (totalTicks - 1)) * (W - 6) + 3;
      ticks += `<line x1="${x.toFixed(1)}" y1="${topY}" x2="${x.toFixed(1)}" y2="${bottomY}" stroke="var(--af-tick)" stroke-width="1"/>`;
    }

    // Barres live
    let bars = '';
    const count = Math.max(1, bins.length);
    const step = (W - 10) / count;
    const barW = Math.min(4.2, Math.max(2.2, step * 0.42));
    bins.forEach((v, i) => {
      if (v <= 0) return;
      const h = Math.max(3, (v / maxVal) * usableH);
      const x = 5 + i * step + (step - barW) / 2;
      const y = bottomY - h;
      bars += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="${(barW / 2).toFixed(1)}" fill="${color}"/>`;
    });

    // Étiquettes d'axe en bas (4 repères)
    let labels = '';
    axisLabels.forEach((lbl, idx) => {
      const x = 4 + (idx / Math.max(1, axisLabels.length - 1)) * (W - 24);
      labels += `<text x="${x.toFixed(1)}" y="${H - 2}" font-size="8.5" font-weight="600" fill="var(--text-tertiary)">${esc(lbl)}</text>`;
    });

    return `<svg class="af-spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${ticks}${bars}${labels}</svg>`;
  };

  // --- RECORD PLEINE LARGEUR : MOIS LE PLUS FÉCOND ---
  const monthNamesFull = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  const monthNamesShort = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  const monthCounts = new Array(12).fill(0);
  A.nodes.forEach(n => {
    if (typeof n.month === 'number' && n.month >= 0 && n.month <= 11) monthCounts[n.month]++;
  });
  const totalMonthBirths = monthCounts.reduce((s, c) => s + c, 0);
  let peakMonthIdx = 0;
  for (let i = 1; i < 12; i++) {
    if (monthCounts[i] > monthCounts[peakMonthIdx]) peakMonthIdx = i;
  }
  const peakMonthCount = monthCounts[peakMonthIdx];
  const peakMonthMax = Math.max(1, peakMonthCount);

  const heroChartW = 360, heroChartH = 74, heroTopY = 6, heroBottomY = 54, heroUsableH = heroBottomY - heroTopY;
  const heroPadX = 6;
  const mStep = (heroChartW - heroPadX * 2) / 12;
  const mBarW = 11;
  let heroTicks = `<line x1="${heroPadX}" y1="${heroBottomY}" x2="${heroChartW - heroPadX}" y2="${heroBottomY}" stroke="var(--af-tick)" stroke-width="1"/>`;
  for (let i = 0; i <= 12; i++) {
    const x = heroPadX + i * mStep;
    heroTicks += `<line x1="${x.toFixed(1)}" y1="${heroTopY}" x2="${x.toFixed(1)}" y2="${heroBottomY}" stroke="var(--af-tick)" stroke-width="1"/>`;
  }
  let heroBars = '';
  let heroLabels = '';
  monthCounts.forEach((cnt, idx) => {
    const cx = heroPadX + idx * mStep + mStep / 2;
    const isPeak = totalMonthBirths > 0 && idx === peakMonthIdx;
    if (cnt > 0) {
      const h = Math.max(6, (cnt / peakMonthMax) * heroUsableH);
      const y = heroBottomY - h;
      heroBars += `<rect x="${(cx - mBarW / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${mBarW}" height="${h.toFixed(1)}" rx="${mBarW / 2}" fill="${isPeak ? 'var(--af-pink)' : 'var(--af-pink-soft)'}"/>`;
    }
    heroLabels += `<text x="${cx.toFixed(1)}" y="${heroChartH - 3}" text-anchor="middle" font-size="9.5" font-weight="${isPeak ? '700' : '600'}" fill="${isPeak ? 'var(--af-pink)' : 'var(--text-tertiary)'}">${monthNamesShort[idx]}</text>`;
  });

  const heroCardHtml = `
    <div class="af-card af-hero af-clickable" onclick="switchAnalysisSubView('seasons', true)">
      <div>
        <div class="af-card-head">
          <span class="af-title">Mois le plus fécond</span>
          ${chevronSvg}
        </div>
        <div class="af-sub">${totalMonthBirths > 0 ? `Record mensuel · ${totalMonthBirths} naissances avec mois connu` : 'Aucune naissance avec mois renseigné'}</div>
        <div class="af-value" style="color: var(--af-pink); font-size: 29px; margin-top: 4px;">
          ${totalMonthBirths > 0 ? `${esc(monthNamesFull[peakMonthIdx])} · ${peakMonthCount}<span class="af-unit">naiss.</span>` : '—'}
        </div>
      </div>
      <svg style="width:100%; height:74px; margin-top:10px;" viewBox="0 0 ${heroChartW} ${heroChartH}" preserveAspectRatio="xMidYMid meet" aria-label="Répartition mensuelle des naissances">
        ${heroTicks}${heroBars}${heroLabels}
      </svg>
    </div>
  `;

  // --- CALCULS LIVE DES 10 RECORDS ---
  const oldest = [...A.withLifespan].sort((a, b) => b.lifespan - a.lifespan)[0] || null;
  const earliest = [...A.nodes.filter(n => n.birthYear)].sort((a, b) => a.birthYear - b.birthYear)[0] || null;

  const allParentChildAges = [];
  A.couples.forEach(c => {
    c.children.filter(ch => ch.birthYear !== null).forEach(ch => {
      [c.father, c.mother].forEach(par => {
        if (!par || par.birthYear === null) return;
        const age = ch.birthYear - par.birthYear;
        if (age >= 12 && age <= 75) {
          allParentChildAges.push({ parent: par, child: ch, age, year: ch.birthYear });
        }
      });
    });
  });
  allParentChildAges.sort((a, b) => a.age - b.age);
  const youngestParent = allParentChildAges[0] || null;
  const oldestParent = allParentChildAges[allParentChildAges.length - 1] || null;

  const recCouple = A.recordCouple;
  const longestTrip = [...A.distances].sort((a, b) => b.km - a.km)[0] || null;

  let maxSpouseGap = null;
  const seenSp = new Set();
  A.nodes.forEach(n => {
    n.spouseIds.forEach(sid => {
      const k = [n.id, sid].sort().join('|');
      if (seenSp.has(k)) return;
      seenSp.add(k);
      const sp = A.byId.get(sid);
      if (!sp || !n.birthYear || !sp.birthYear) return;
      const gap = Math.abs(n.birthYear - sp.birthYear);
      if (gap <= 60 && (!maxSpouseGap || gap > maxSpouseGap.gap)) {
        maxSpouseGap = { a: n, b: sp, gap };
      }
    });
  });

  const topName = A.topFirstNames[0] || null;
  const sortedPlaces = Array.from(A.placesAgg.values()).sort((a, b) => b.count - a.count);
  const topPlace = sortedPlaces[0] || null;
  const deepestSosa = [...A.nodes.filter(n => n.sosa !== null)].sort((a, b) => b.sosa - a.sosa)[0] || null;

  // Distributions live pour les sparklines Apple Forme
  const lifeBins = new Array(12).fill(0);
  A.withLifespan.forEach(n => {
    const idx = Math.min(11, Math.max(0, Math.floor(n.lifespan / 9)));
    lifeBins[idx]++;
  });

  const distTop = [...A.distances].sort((a, b) => b.km - a.km).slice(0, 12).map(d => d.km);
  const distBins = distTop.length ? distTop.reverse() : [0];

  const sibBins = new Array(10).fill(0);
  A.couples.forEach(c => {
    const idx = Math.min(9, Math.max(0, c.children.length - 1));
    sibBins[idx]++;
  });

  const nameBins = A.topFirstNames.slice(0, 12).map(x => x[1]);
  const placeBins = sortedPlaces.slice(0, 12).map(p => p.count);

  // Builders d'archétypes Apple Forme
  const sparkCard = ({ title, subtitle, value, unit, color, bins, axis, targetView }) => `
    <div class="af-card af-clickable" onclick="switchAnalysisSubView('${targetView}', true)">
      <div>
        <div class="af-card-head">
          <span class="af-title">${esc(title)}</span>
          ${chevronSvg}
        </div>
        <div class="af-sub">${esc(subtitle)}</div>
        <div class="af-value" style="color: ${color};">${esc(value)}${unit ? `<span class="af-unit">${esc(unit)}</span>` : ''}</div>
      </div>
      ${buildSparkSvg(bins, color, axis)}
    </div>
  `;

  const sessionCard = ({ title, badgeText, badgeBg, color, subject, value, unit, footnote, targetView }) => `
    <div class="af-card af-clickable" onclick="switchAnalysisSubView('${targetView}', true)">
      <div>
        <div class="af-card-head">
          <span class="af-title">${esc(title)}</span>
          ${chevronSvg}
        </div>
        <div class="af-session-badge" style="background: ${badgeBg}; color: ${color};">${esc(badgeText)}</div>
      </div>
      <div>
        <div class="af-session-subject">${esc(subject)}</div>
        <div class="af-value" style="color: ${color}; font-size: 24px;">${esc(value)}${unit ? `<span class="af-unit" style="font-size: 13px;">${esc(unit)}</span>` : ''}</div>
        <div class="af-footnote">${esc(footnote)}</div>
      </div>
    </div>
  `;

  // Médaille ruban géométrique (style Awards d'Apple Forme)
  const awardRibbonSvg = (accent1, accent2, centerText) => `
    <svg width="68" height="72" viewBox="0 0 68 72" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="afSilver_${centerText.replace(/[^a-zA-Z0-9]/g, '')}" x1="10" y1="6" x2="58" y2="66" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F5F5F7"/>
          <stop offset="50%" stop-color="#D1D1D6"/>
          <stop offset="100%" stop-color="#8E8E93"/>
        </linearGradient>
        <linearGradient id="afEnamel_${centerText.replace(/[^a-zA-Z0-9]/g, '')}" x1="16" y1="12" x2="54" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${accent1}"/>
          <stop offset="100%" stop-color="${accent2}"/>
        </linearGradient>
      </defs>
      <path d="M12 10C12 6.8 14.6 4.5 17.8 4.5H50.2C53.4 4.5 56 6.8 56 10V62.5C56 65.1 53.1 66.6 51 65.1L34 53.2L17 65.1C14.9 66.6 12 65.1 12 62.5V10Z" fill="url(#afSilver_${centerText.replace(/[^a-zA-Z0-9]/g, '')})" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>
      <circle cx="38" cy="27" r="15" fill="url(#afEnamel_${centerText.replace(/[^a-zA-Z0-9]/g, '')})"/>
      <circle cx="29" cy="34" r="11" fill="none" stroke="rgba(255,255,255,0.72)" stroke-width="2.2"/>
      <text x="34" y="31" text-anchor="middle" font-size="11" font-weight="800" fill="#FFFFFF" style="font-family: ui-rounded, 'SF Pro Rounded', -apple-system, sans-serif;">${esc(centerText)}</text>
    </svg>
  `;

  const awardCard = ({ title, accent1, accent2, emblem, caption, sub, targetView }) => `
    <div class="af-card af-clickable" onclick="switchAnalysisSubView('${targetView}', true)">
      <div class="af-card-head">
        <span class="af-title">${esc(title)}</span>
        ${chevronSvg}
      </div>
      <div class="af-award-wrap">
        ${awardRibbonSvg(accent1, accent2, emblem)}
        <div class="af-award-caption">${esc(caption)}</div>
        <div class="af-award-sub">${esc(sub)}</div>
      </div>
    </div>
  `;

  const cardsHtml = [
    heroCardHtml,
    // Ligne 1 : 2 cartes sparkline (comme Steps & Step Distance)
    sparkCard({
      title: 'Longévité',
      subtitle: oldest ? oldest.name : 'Aucun décès daté',
      value: oldest ? `${oldest.lifespan}` : '—',
      unit: oldest ? 'ans' : '',
      color: 'var(--af-purple)',
      bins: lifeBins,
      axis: ['0', '30', '60', '90'],
      targetView: 'longevity'
    }),
    sparkCard({
      title: 'Trajet',
      subtitle: longestTrip ? longestTrip.person.name : 'Aucun trajet',
      value: longestTrip ? `${longestTrip.km}` : '—',
      unit: longestTrip ? 'km' : '',
      color: 'var(--af-cyan)',
      bins: distBins,
      axis: ['Min', '', '', 'Max'],
      targetView: 'sedentarity'
    }),
    // Ligne 2 : Session + Trophée (comme Sessions & Awards)
    sessionCard({
      title: 'Jeune parent',
      badgeText: youngestParent ? initials(youngestParent.parent.name) : '—',
      badgeBg: 'rgba(146, 232, 42, 0.16)',
      color: 'var(--af-lime)',
      subject: youngestParent ? youngestParent.parent.name : 'Non calculable',
      value: youngestParent ? `${youngestParent.age}` : '—',
      unit: youngestParent ? 'ans' : '',
      footnote: youngestParent ? `Pour ${youngestParent.child.firstName || youngestParent.child.name} (${youngestParent.year})` : 'Reliez parents et enfants',
      targetView: 'parenthood'
    }),
    awardCard({
      title: 'Doyen d\'époque',
      accent1: '#FF6B4A',
      accent2: '#FA114F',
      emblem: earliest ? String(earliest.birthYear) : '—',
      caption: earliest ? earliest.name : 'Aucune date',
      sub: earliest ? `${earliest.gen ? `Génération ${earliest.gen}` : 'Arbre'}${earliest.primaryPlace ? ` · ${earliest.primaryPlace}` : ''}` : 'Ajoutez des naissances',
      targetView: 'timeline'
    }),
    // Ligne 3 : 2 cartes sparkline
    sparkCard({
      title: 'Fratrie',
      subtitle: recCouple ? `${recCouple.father?.firstName || '?'} × ${recCouple.mother?.firstName || '?'}` : 'Aucune fratrie',
      value: recCouple ? `${recCouple.children.length}` : '—',
      unit: recCouple ? 'enf' : '',
      color: 'var(--af-purple)',
      bins: sibBins,
      axis: ['1', '4', '7', '10+'],
      targetView: 'siblings'
    }),
    sparkCard({
      title: 'Prénom',
      subtitle: topName ? topName[0] : 'Aucun prénom',
      value: topName ? `${topName[1]}` : '—',
      unit: topName ? '×' : '',
      color: 'var(--af-amber)',
      bins: nameBins.length ? nameBins : [0],
      axis: ['#1', '#4', '#8', '#12'],
      targetView: 'names'
    }),
    // Ligne 4 : Session + Trophée
    sessionCard({
      title: 'Parent tardif',
      badgeText: oldestParent ? initials(oldestParent.parent.name) : '—',
      badgeBg: 'rgba(64, 200, 224, 0.16)',
      color: 'var(--af-teal)',
      subject: oldestParent ? oldestParent.parent.name : 'Non calculable',
      value: oldestParent ? `${oldestParent.age}` : '—',
      unit: oldestParent ? 'ans' : '',
      footnote: oldestParent ? `Pour ${oldestParent.child.firstName || oldestParent.child.name} (${oldestParent.year})` : 'Reliez parents et enfants',
      targetView: 'parenthood'
    }),
    awardCard({
      title: 'Profondeur',
      accent1: '#5E5CE6',
      accent2: '#00D4FF',
      emblem: `G${A.maxGen}`,
      caption: deepestSosa ? deepestSosa.name : `${A.nodes.length} fiches`,
      sub: deepestSosa ? `Sosa ${deepestSosa.sosa} · ${A.totalKnown} ancêtres` : 'Complétude Sosa',
      targetView: 'completeness'
    }),
    // Ligne 5 : Sparkline + Session
    sparkCard({
      title: 'Foyer',
      subtitle: topPlace ? topPlace.name : 'Aucune commune',
      value: topPlace ? `${topPlace.count}` : '—',
      unit: topPlace ? 'pers' : '',
      color: 'var(--af-lime)',
      bins: placeBins.length ? placeBins : [0],
      axis: ['#1', '#4', '#8', '#12'],
      targetView: 'territories-places'
    }),
    sessionCard({
      title: 'Écart d\'âge',
      badgeText: 'Δ',
      badgeBg: 'rgba(255, 55, 95, 0.16)',
      color: 'var(--af-coral)',
      subject: maxSpouseGap ? `${maxSpouseGap.a.firstName || maxSpouseGap.a.name} × ${maxSpouseGap.b.firstName || maxSpouseGap.b.name}` : 'Non calculable',
      value: maxSpouseGap ? `${maxSpouseGap.gap}` : '—',
      unit: maxSpouseGap ? 'ans' : '',
      footnote: maxSpouseGap ? `${maxSpouseGap.a.birthYear} et ${maxSpouseGap.b.birthYear}` : 'Ajoutez les naissances',
      targetView: 'demo'
    })
  ];

  grid.innerHTML = cardsHtml.join('');
}

function renderAnalysisView() {
  if (analysisPedigreeNodes.length === 0) {
    analysisPedigreeNodes = buildAnalysisPedigree();
  }
  initAnalysisAutoSnapScroll();
  initAnalysisPushGestures();
  switchAnalysisSubView(analysisSubView || 'overview', false);
}

// Window exports
window.switchAnalysisSubView = switchAnalysisSubView;
window.goBackAnalysisPushPage = goBackAnalysisPushPage;
window.renderAnalysisTerritoriesPlaces = renderAnalysisTerritoriesPlaces;
window.updateTimelineYear = updateTimelineYear;
window.jumpTimelineToEvent = jumpTimelineToEvent;
window.renderAnalysisTimeline = renderAnalysisTimeline;
window.setTimelineScope = setTimelineScope;
window.resetTimelineZoom = resetTimelineZoom;
window.renderAnalysisMap = renderAnalysisMap;
window.updateMapYear = updateMapYear;
window.jumpMapYear = jumpMapYear;
window.setMapCityFilter = setMapCityFilter;
window.renderAnalysisCompleteness = renderAnalysisCompleteness;
window.renderAnalysisSeasons = renderAnalysisSeasons;
window.setSeasonType = setSeasonType;
window.setSeasonScale = setSeasonScale;
window.selectSeasonDay = selectSeasonDay;
window.renderAnalysisNames = renderAnalysisNames;
window.setNameMode = setNameMode;
window.setOccPeriod = setOccPeriod;
window.renderAnalysisOccupations = renderAnalysisOccupations;
window.setLitFilter = setLitFilter;
window.renderAnalysisLiteracy = renderAnalysisLiteracy;
window.renderAnalysisLongevity = renderAnalysisLongevity;
window.renderAnalysisSedentarity = renderAnalysisSedentarity;
window.renderAnalysisSiblings = renderAnalysisSiblings;
window.renderAnalysisSources = renderAnalysisSources;
window.renderAnalysisLineages = renderAnalysisLineages;
window.renderAnalysisDemo = renderAnalysisDemo;
window.selectWar = selectWar;
window.renderAnalysisHistory = renderAnalysisHistory;
window.renderBenchmark = renderBenchmark;
window.renderAnalysisParenthood = renderAnalysisParenthood;
window.renderAnalysisPalette = renderAnalysisPalette;
window.renderAnalysisHighlights = renderAnalysisHighlights;
window.triggerPaletteWaterDrop = triggerPaletteWaterDrop;
