/**
 * Lignée Pro — Moteur GEDCOM 5.5.1 & Sauvegardes Universelles
 * Conforme aux standards généalogiques internationaux (UTF-8, Lineage-Linked)
 */

const GedcomEngine = {
  /**
   * Exporte l'arbre généalogique au format GEDCOM 5.5.1
   * @param {Object} db - { people, sources, rootPersonId }
   * @returns {string} Fichier GEDCOM textuel
   */
  exportToGedcom(db) {
    const people = (db && Array.isArray(db.people)) ? db.people : [];
    const lines = [
      '0 HEAD',
      '1 SOUR LIGNEE_PRO_GOLDEN_GATE_2026',
      '2 NAME Lignée Pro',
      '2 VERS 2026.1',
      '1 GEDC',
      '2 VERS 5.5.1',
      '2 FORM LINEAGE-LINKED',
      '1 CHAR UTF-8',
      '1 LANG French'
    ];

    // Construction des familles (unions parents-enfants) et pré-indexation O(1) par individu
    const familyMap = new Map();
    const famcByPerson = new Map();
    const famsByPerson = new Map();
    let famCounter = 1;

    function addIndex(map, personId, famId) {
      if (!personId) return;
      if (!map.has(personId)) map.set(personId, []);
      const list = map.get(personId);
      if (!list.includes(famId)) list.push(famId);
    }

    people.forEach(p => {
      // 1. Famille où p est enfant (ses parents)
      if (p.fatherId || p.motherId) {
        const key = `${p.fatherId || 'none'}_${p.motherId || 'none'}`;
        if (!familyMap.has(key)) {
          const famId = `FAM-${famCounter++}`;
          familyMap.set(key, {
            id: famId,
            husbId: p.fatherId,
            wifeId: p.motherId,
            childrenIds: []
          });
          addIndex(famsByPerson, p.fatherId, famId);
          addIndex(famsByPerson, p.motherId, famId);
        }
        const fam = familyMap.get(key);
        fam.childrenIds.push(p.id);
        addIndex(famcByPerson, p.id, fam.id);
      }

      // 2. Familles issues de ses conjoints
      (p.spouseIds || []).forEach(spouseId => {
        const key1 = `${p.id}_${spouseId}`;
        const key2 = `${spouseId}_${p.id}`;
        if (!familyMap.has(key1) && !familyMap.has(key2)) {
          const husb = p.gender === 'M' ? p.id : spouseId;
          const wife = p.gender === 'F' ? p.id : spouseId;
          const famId = `FAM-${famCounter++}`;
          familyMap.set(key1, {
            id: famId,
            husbId: husb,
            wifeId: wife,
            childrenIds: []
          });
          addIndex(famsByPerson, husb, famId);
          addIndex(famsByPerson, wife, famId);
        }
      });
    });

    // Écriture de chaque individu
    people.forEach(p => {
      lines.push(`0 @${p.id}@ INDI`);
      lines.push(`1 NAME ${p.firstName} /${p.lastName}/`);
      if (p.gender) lines.push(`1 SEX ${p.gender}`);
      if (p.occupation) lines.push(`1 OCCU ${p.occupation}`);

      // Événements vitaux
      (p.events || []).forEach(ev => {
        let tag = 'EVEN';
        if (ev.type === 'Naissance') tag = 'BIRT';
        else if (ev.type === 'Baptême') tag = 'BAPM';
        else if (ev.type === 'Décès') tag = 'DEAT';
        else if (ev.type === 'Mariage') tag = 'MARR';

        lines.push(`1 ${tag}`);
        if (ev.type && tag === 'EVEN') lines.push(`2 TYPE ${ev.type}`);
        if (ev.date) lines.push(`2 DATE ${ev.date}`);
        if (ev.place) lines.push(`2 PLAC ${ev.place}`);
      });

      // Liens familiaux (lookup O(1) pré-indexé)
      (famcByPerson.get(p.id) || []).forEach(famId => {
        lines.push(`1 FAMC @${famId}@`);
      });
      (famsByPerson.get(p.id) || []).forEach(famId => {
        lines.push(`1 FAMS @${famId}@`);
      });

      if (p.notes) {
        lines.push(`1 NOTE ${p.notes.replace(/\r?\n/g, ' ')}`);
      }
    });

    // Écriture des familles
    familyMap.forEach(fam => {
      lines.push(`0 @${fam.id}@ FAM`);
      if (fam.husbId) lines.push(`1 HUSB @${fam.husbId}@`);
      if (fam.wifeId) lines.push(`1 WIFE @${fam.wifeId}@`);
      fam.childrenIds.forEach(cId => {
        lines.push(`1 CHIL @${cId}@`);
      });
    });

    lines.push('0 TRLR');
    return lines.join('\n');
  },

  /**
   * Importe un fichier GEDCOM textuel et reconstruit les fiches individus et filiations.
   * @param {string} gedcomText 
   * @returns {{people: Array, rootPersonId: string}}
   */
  importFromGedcom(gedcomText) {
    if (!gedcomText || typeof gedcomText !== 'string') {
      return { people: [], rootPersonId: null };
    }
    const lines = gedcomText.split(/\r?\n/);
    const people = [];
    const families = new Map();
    let currentPerson = null;
    let currentFamily = null;
    let currentEvent = null;

    lines.forEach(line => {
      const trimmed = line.trim();
      if (!trimmed) return;

      const m = trimmed.match(/^(\d+)\s+(@[^@]+@\s+)?(\w+)\s*(.*)$/);
      if (!m) return;

      const level = parseInt(m[1], 10);
      const xref = m[2] ? m[2].trim().replace(/@/g, '') : null;
      const tag = m[3];
      const val = m[4].trim();

      if (level === 0) {
        if (currentPerson) people.push(currentPerson);
        currentPerson = null;
        currentFamily = null;
        currentEvent = null;

        if (tag === 'INDI' && xref) {
          currentPerson = {
            id: xref,
            sosa: null,
            firstName: 'Inconnu',
            lastName: 'Inconnu',
            gender: 'M',
            occupation: '',
            fatherId: null,
            motherId: null,
            spouseIds: [],
            events: [],
            witnesses: [],
            notes: 'Importé depuis GEDCOM'
          };
        } else if (tag === 'FAM' && xref) {
          currentFamily = { id: xref, husbId: null, wifeId: null, childrenIds: [] };
          families.set(xref, currentFamily);
        }
      } else if (currentPerson) {
        if (level === 1) {
          currentEvent = null;
        }
        if (level === 1 && tag === 'NAME') {
          const nm = val.match(/^([^/]*)\/([^/]*)\//);
          if (nm) {
            currentPerson.firstName = nm[1].trim() || 'Inconnu';
            currentPerson.lastName = nm[2].trim() || 'Inconnu';
          } else {
            const parts = val.split(/\s+/);
            currentPerson.lastName = parts.pop() || '';
            currentPerson.firstName = parts.join(' ') || 'Inconnu';
          }
        } else if (level === 1 && tag === 'SEX') {
          currentPerson.gender = val.toUpperCase().startsWith('F') ? 'F' : 'M';
        } else if (level === 1 && tag === 'OCCU') {
          currentPerson.occupation = val;
        } else if (level === 1 && (tag === 'BIRT' || tag === 'DEAT' || tag === 'MARR' || tag === 'BAPM' || tag === 'EVEN')) {
          const tName = tag === 'BIRT' ? 'Naissance' : tag === 'DEAT' ? 'Décès' : tag === 'BAPM' ? 'Baptême' : tag === 'MARR' ? 'Mariage' : 'Événement';
          currentEvent = {
            id: 'ev-' + Math.random().toString(36).slice(2, 8),
            type: tName,
            date: '',
            year: null,
            place: '',
            proof: 'DIRECT'
          };
          currentPerson.events.push(currentEvent);
        } else if (level === 2 && currentEvent && tag === 'TYPE') {
          if (val) currentEvent.type = val;
        } else if (level === 2 && currentEvent && tag === 'DATE') {
          currentEvent.date = val;
          const ym = val.match(/(\d{4})/);
          if (ym) currentEvent.year = parseInt(ym[1], 10);
        } else if (level === 2 && currentEvent && tag === 'PLAC') {
          currentEvent.place = val;
        } else if (level === 1 && tag === 'NOTE') {
          currentPerson.notes = val;
        } else if (level === 2 && (tag === 'CONT' || tag === 'CONC') && currentPerson.notes) {
          currentPerson.notes += (tag === 'CONT' ? '\n' : '') + val;
        }
      } else if (currentFamily) {
        if (level === 1 && tag === 'HUSB') {
          currentFamily.husbId = val.replace(/@/g, '');
        } else if (level === 1 && tag === 'WIFE') {
          currentFamily.wifeId = val.replace(/@/g, '');
        } else if (level === 1 && tag === 'CHIL') {
          currentFamily.childrenIds.push(val.replace(/@/g, ''));
        }
      }
    });

    if (currentPerson) people.push(currentPerson);

    // Résolution des liaisons familiales
    const peopleMap = new Map(people.map(p => [p.id, p]));
    families.forEach(fam => {
      const husb = peopleMap.get(fam.husbId);
      const wife = peopleMap.get(fam.wifeId);

      if (husb && wife) {
        if (!husb.spouseIds.includes(wife.id)) husb.spouseIds.push(wife.id);
        if (!wife.spouseIds.includes(husb.id)) wife.spouseIds.push(husb.id);
      }

      fam.childrenIds.forEach(cId => {
        const child = peopleMap.get(cId);
        if (child) {
          if (fam.husbId) child.fatherId = fam.husbId;
          if (fam.wifeId) child.motherId = fam.wifeId;
        }
      });
    });

    return {
      people,
      rootPersonId: people.length > 0 ? people[0].id : null
    };
  }
};

window.GedcomEngine = GedcomEngine;
