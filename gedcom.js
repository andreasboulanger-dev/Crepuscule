/**
 * Lignée Pro — Moteur Universel GEDCOM (5.5 / 5.5.1 / 7.0) & JSON (v1 / v2 / GEDCOM-JSON)
 * Import multi-versions tolérant et export conforme aux standards internationaux.
 */

const GedcomEngine = {
  _escapeText(val, version = '5.5.1') {
    const str = String(val == null ? '' : val).trim();
    if (version === '7.0') {
      // GEDCOM 7.0 : échappe uniquement un '@' en début de chaîne (leading '@')
      return str.startsWith('@') ? '@' + str : str;
    }
    return str.replace(/@/g, '@@');
  },

  _unescapeText(val) {
    return String(val == null ? '' : val).replace(/@@/g, '@');
  },

  _isFamilyEventType(typeStr) {
    const t = String(typeStr || '').toLowerCase();
    return /mari|union|marr|contrat|fian|divorc|annul|pacs/.test(t);
  },

  _familyTagForType(typeStr) {
    const t = String(typeStr || '').toLowerCase();
    if (t.includes('contrat')) return 'MARC';
    if (t.includes('fian')) return 'ENGA';
    if (t.includes('divorc')) return 'DIV';
    if (t.includes('annul')) return 'ANUL';
    if (t.includes('mari') || t.includes('union') || t === 'marr') return 'MARR';
    return 'EVEN';
  },

  _indiTagForType(typeStr) {
    const t = String(typeStr || '').toLowerCase();
    if (t.includes('naiss') || t === 'birt') return 'BIRT';
    if (t.includes('bapt') || t === 'chr' || t === 'bapm') return 'BAPM';
    if (t.includes('déc') || t.includes('deces') || t === 'deat') return 'DEAT';
    if (t.includes('inhum') || t.includes('sépul') || t.includes('sepul') || t === 'buri') return 'BURI';
    if (t.includes('crém') || t.includes('crem')) return 'CREM';
    if (t.includes('résid') || t.includes('resid')) return 'RESI';
    if (t.includes('recens') || t === 'cens') return 'CENS';
    return 'EVEN';
  },

  _extractYear(dateStr) {
    if (!dateStr) return null;
    const m = String(dateStr).match(/\b(1[0-9]{3}|20[0-9]{2})\b/);
    return m ? parseInt(m[1], 10) : null;
  },

  _computeImportedProof(ev, hasSource) {
    const rawDate = String((ev && ev.date) || '').trim();
    const rawPlace = String((ev && ev.place) || '').trim();
    const isApprox = /\b(ABT|EST|CAL|BEF|AFT|BET|VERS|ENV)\b/i.test(rawDate);
    if (isApprox) return 'HYPOTHESIS';
    if (hasSource || rawDate || rawPlace) return 'TO_VERIFY';
    return 'INCOMPLETE';
  },

  /**
   * Construit les familles normalisées à partir d'une liste d'individus.
   */
  _buildFamilies(people) {
    const peopleMap = new Map(people.map(p => [p.id, p]));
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

    function getOrCreateFamily(p1Id, p2Id) {
      const k1 = `${p1Id || 'none'}_${p2Id || 'none'}`;
      const k2 = `${p2Id || 'none'}_${p1Id || 'none'}`;
      if (familyMap.has(k1)) return familyMap.get(k1);
      if (p1Id && p2Id && familyMap.has(k2)) return familyMap.get(k2);

      let husbId = p1Id || null;
      let wifeId = p2Id || null;
      if (p1Id && p2Id) {
        const p1 = peopleMap.get(p1Id);
        const p2 = peopleMap.get(p2Id);
        if (p1 && p1.gender === 'F' && (!p2 || p2.gender !== 'F')) {
          husbId = p2Id;
          wifeId = p1Id;
        }
      }

      const famId = `FAM-${famCounter++}`;
      const fam = { id: famId, husbId, wifeId, childrenIds: [] };
      familyMap.set(k1, fam);
      addIndex(famsByPerson, husbId, famId);
      addIndex(famsByPerson, wifeId, famId);
      return fam;
    }

    people.forEach(p => {
      if (p.fatherId || p.motherId) {
        const fam = getOrCreateFamily(p.fatherId, p.motherId);
        if (!fam.childrenIds.includes(p.id)) fam.childrenIds.push(p.id);
        addIndex(famcByPerson, p.id, fam.id);
      }
      (p.spouseIds || []).forEach(spouseId => {
        if (!spouseId) return;
        getOrCreateFamily(p.id, spouseId);
      });
    });

    return { peopleMap, familyMap, famcByPerson, famsByPerson };
  },

  /**
   * Exporte l'arbre généalogique en GEDCOM 5.5, 5.5.1 ou 7.0.
   * @param {Object} db - { people, sources, rootPersonId }
   * @param {Object} [options] - { version: '5.5' | '5.5.1' | '7.0' }
   * @returns {string}
   */
  exportToGedcom(db, options = {}) {
    const version = ['5.5', '5.5.1', '7.0'].includes(options.version) ? options.version : '5.5.1';
    const people = (db && Array.isArray(db.people)) ? db.people : [];
    const { peopleMap, familyMap, famcByPerson, famsByPerson } = this._buildFamilies(people);

    let lines;
    if (version === '7.0') {
      // En-tête strict FamilySearch GEDCOM 7.0 (UTF-8 implicite, sans 2 FORM ni 1 CHAR)
      lines = [
        '0 HEAD',
        '1 GEDC',
        '2 VERS 7.0',
        '1 SOUR LIGNEE_PRO',
        '2 VERS 2026.2',
        '2 NAME Lignée Pro',
        '1 SUBM @SUBM1@',
        '0 @SUBM1@ SUBM',
        '1 NAME Lignée Pro'
      ];
    } else {
      // En-tête strict GEDCOM 5.5 ou 5.5.1
      lines = [
        '0 HEAD',
        '1 SOUR LIGNEE_PRO',
        '2 NAME Lignée Pro',
        '2 VERS 2026.2',
        '1 DEST ANY',
        '1 GEDC',
        `2 VERS ${version}`,
        '2 FORM LINEAGE-LINKED',
        '1 CHAR UTF-8',
        '1 LANG French',
        '1 SUBM @SUBM1@',
        '0 @SUBM1@ SUBM',
        '1 NAME Lignée Pro'
      ];
    }

    // Individus (événements individuels uniquement)
    people.forEach(p => {
      const firstName = this._escapeText(p.firstName || '', version);
      const lastName = this._escapeText(p.lastName || '', version);
      lines.push(`0 @${p.id}@ INDI`);
      lines.push(`1 NAME ${firstName} /${lastName}/`);
      if (firstName) lines.push(`2 GIVN ${firstName}`);
      if (lastName) lines.push(`2 SURN ${lastName}`);
      if (p.gender === 'M' || p.gender === 'F') lines.push(`1 SEX ${p.gender}`);
      if (p.occupation) lines.push(`1 OCCU ${this._escapeText(p.occupation, version)}`);

      (p.events || []).forEach(ev => {
        if (!ev || this._isFamilyEventType(ev.type)) return;
        const tag = this._indiTagForType(ev.type);
        const dateVal = this._escapeText(ev.date || (ev.year ? String(ev.year) : ''), version);
        const placeVal = this._escapeText(ev.place || '', version);
        if (!dateVal && !placeVal && tag === 'EVEN' && !ev.type) return;

        lines.push(`1 ${tag}`);
        if (ev.type && tag === 'EVEN') lines.push(`2 TYPE ${this._escapeText(ev.type, version)}`);
        if (dateVal) lines.push(`2 DATE ${dateVal}`);
        if (placeVal) lines.push(`2 PLAC ${placeVal}`);
      });

      (famcByPerson.get(p.id) || []).forEach(famId => {
        lines.push(`1 FAMC @${famId}@`);
      });
      (famsByPerson.get(p.id) || []).forEach(famId => {
        lines.push(`1 FAMS @${famId}@`);
      });

      if (p.notes) {
        const noteLines = String(p.notes).split(/\r?\n/);
        lines.push(`1 NOTE ${this._escapeText(noteLines[0], version)}`);
        for (let i = 1; i < noteLines.length; i++) {
          lines.push(`2 CONT ${this._escapeText(noteLines[i], version)}`);
        }
      }
    });

    // Familles (avec événements familiaux MARR/MARC/ENGA/DIV dédupliqués)
    familyMap.forEach(fam => {
      lines.push(`0 @${fam.id}@ FAM`);
      if (fam.husbId) lines.push(`1 HUSB @${fam.husbId}@`);
      if (fam.wifeId) lines.push(`1 WIFE @${fam.wifeId}@`);
      fam.childrenIds.forEach(cId => {
        lines.push(`1 CHIL @${cId}@`);
      });

      const seenFamEv = new Set();
      [peopleMap.get(fam.husbId), peopleMap.get(fam.wifeId)].forEach(spouse => {
        if (!spouse || !Array.isArray(spouse.events)) return;
        spouse.events.forEach(ev => {
          if (!ev || !this._isFamilyEventType(ev.type)) return;
          const tag = this._familyTagForType(ev.type);
          const dateVal = this._escapeText(ev.date || (ev.year ? String(ev.year) : ''), version);
          const placeVal = this._escapeText(ev.place || '', version);
          const dedupKey = `${tag}|${dateVal.toLowerCase()}|${placeVal.toLowerCase()}`;
          if (seenFamEv.has(dedupKey)) return;
          seenFamEv.add(dedupKey);

          lines.push(`1 ${tag}`);
          if (ev.type && tag === 'EVEN') lines.push(`2 TYPE ${this._escapeText(ev.type, version)}`);
          if (dateVal) lines.push(`2 DATE ${dateVal}`);
          if (placeVal) lines.push(`2 PLAC ${placeVal}`);
        });
      });
    });

    lines.push('0 TRLR');
    return lines.join('\n');
  },

  /**
   * Exporte un objet GEDCOM-JSON interopérable (individuals + families).
   */
  exportToGedcomJson(db) {
    const people = (db && Array.isArray(db.people)) ? db.people : [];
    const { peopleMap, familyMap } = this._buildFamilies(people);
    const families = [];
    familyMap.forEach(fam => {
      const events = [];
      const seen = new Set();
      [peopleMap.get(fam.husbId), peopleMap.get(fam.wifeId)].forEach(sp => {
        if (!sp || !Array.isArray(sp.events)) return;
        sp.events.forEach(ev => {
          if (!ev || !this._isFamilyEventType(ev.type)) return;
          const k = `${ev.type}|${ev.date || ''}|${ev.place || ''}`.toLowerCase();
          if (seen.has(k)) return;
          seen.add(k);
          events.push({ type: ev.type, date: ev.date || '', year: ev.year || null, place: ev.place || '', proof: ev.proof || 'INCOMPLETE' });
        });
      });
      families.push({ id: fam.id, husbId: fam.husbId, wifeId: fam.wifeId, childrenIds: fam.childrenIds, events });
    });

    return {
      _format: 'gedcom-json',
      _version: '7.0',
      exportedAt: new Date().toISOString(),
      rootPersonId: db ? db.rootPersonId : (people[0]?.id || null),
      individuals: people,
      families,
      sources: (db && Array.isArray(db.sources)) ? db.sources : []
    };
  },

  /**
   * Import universel GEDCOM : compatible toutes versions (4.x, 5.5, 5.5.1, 7.0 et variantes).
   * Prend en charge INDI, FAM, SOUR, SNOTE/NOTE partagées, OBJE (médias/documents),
   * ASSO/ROLE/RELA (témoins/cercle FAN), NICK, PAGE, PHRASE et NO (GEDCOM 7.0).
   * @param {string} gedcomText
   * @returns {{people: Array, sources: Array, rootPersonId: string, detectedVersion: string}}
   */
  importFromGedcom(gedcomText) {
    if (!gedcomText || typeof gedcomText !== 'string') {
      return { people: [], sources: [], rootPersonId: null, detectedVersion: 'inconnu' };
    }
    const cleanText = gedcomText.replace(/^\uFEFF/, '');
    const lines = cleanText.split(/\r?\n/);
    const people = [];
    const families = new Map();
    const sourceRecords = new Map();   // xref -> { id, title, cote, date, proof, transcription, imageUrl, personIds }
    const sharedNotes = new Map();     // xref -> string (GEDCOM 5.5.1 NOTE & 7.0 SNOTE)
    const mediaRecords = new Map();    // xref -> { id, title, url, form }

    let inHead = false;
    let inGedc = false;
    let detectedVersion = '5.5.1';
    let currentPerson = null;
    let currentFamily = null;
    let currentSourceRec = null;
    let currentNoteRecXref = null;
    let currentMediaRec = null;
    let currentEvent = null;
    let currentFamEvent = null;
    let currentEventSourXref = null;
    let currentFamEventSourXref = null;
    let currentAsso = null;
    let currentInlineObje = null;
    let inPersonName = false;
    let inPersonNote = false;
    let inSourceText = false;
    let evSeq = 1;

    const INDI_EVENT_MAP = {
      BIRT: 'Naissance',
      CHR: 'Baptême',
      BAPM: 'Baptême',
      DEAT: 'Décès',
      BURI: 'Inhumation',
      CREM: 'Crémation',
      RESI: 'Résidence',
      CENS: 'Recensement',
      MARR: 'Mariage',
      EVEN: 'Événement',
      FACT: 'Fait'
    };

    const FAM_EVENT_MAP = {
      MARR: 'Mariage',
      MARC: 'Contrat de mariage',
      ENGA: 'Fiançailles',
      DIV: 'Divorce',
      ANUL: 'Annulation',
      EVEN: 'Union'
    };

    const finalizeEventProof = (evObj) => {
      if (!evObj) return;
      evObj.proof = this._computeImportedProof(evObj, !!evObj._hasSource);
      delete evObj._hasSource;
    };

    const extractXref = (v) => {
      const m = String(v || '').trim().match(/^@([^@]+)@$/);
      return m ? m[1] : null;
    };

    lines.forEach(line => {
      const trimmed = line.trim();
      if (!trimmed) return;

      const m = trimmed.match(/^(\d+)\s+(@[^@]+@\s+)?([A-Za-z0-9_]+)\s*(.*)$/);
      if (!m) return;

      const level = parseInt(m[1], 10);
      const xref = m[2] ? m[2].trim().replace(/@/g, '') : null;
      const tag = m[3].toUpperCase();
      const val = this._unescapeText(m[4].trim());

      if (level === 0) {
        if (currentEvent) finalizeEventProof(currentEvent);
        if (currentFamEvent) finalizeEventProof(currentFamEvent);
        if (currentPerson) people.push(currentPerson);
        inHead = (tag === 'HEAD');
        inGedc = false;
        currentPerson = null;
        currentFamily = null;
        currentSourceRec = null;
        currentNoteRecXref = null;
        currentMediaRec = null;
        currentEvent = null;
        currentFamEvent = null;
        currentEventSourXref = null;
        currentFamEventSourXref = null;
        currentAsso = null;
        currentInlineObje = null;
        inPersonName = false;
        inPersonNote = false;
        inSourceText = false;

        if (tag === 'INDI' && xref) {
          currentPerson = {
            id: xref,
            sosa: null,
            firstName: 'Inconnu',
            lastName: 'Inconnu',
            nickname: '',
            gender: 'M',
            occupation: '',
            fatherId: null,
            motherId: null,
            spouseIds: [],
            events: [],
            witnesses: [],
            documents: [],
            falseLeads: [],
            notes: '',
            _noteRefs: [],
            _objeRefs: [],
            _assoRefs: []
          };
        } else if (tag === 'FAM' && xref) {
          currentFamily = { id: xref, husbId: null, wifeId: null, childrenIds: [], events: [] };
          families.set(xref, currentFamily);
        } else if (tag === 'SOUR' && xref) {
          currentSourceRec = {
            id: xref,
            title: '',
            cote: '',
            date: '',
            proof: 'TO_VERIFY',
            transcription: '',
            imageUrl: '',
            personIds: []
          };
          sourceRecords.set(xref, currentSourceRec);
        } else if ((tag === 'SNOTE' || tag === 'NOTE') && xref) {
          currentNoteRecXref = xref;
          sharedNotes.set(xref, val || '');
        } else if (tag === 'OBJE' && xref) {
          currentMediaRec = { id: xref, title: '', url: '', form: '' };
          mediaRecords.set(xref, currentMediaRec);
        }
      } else if (inHead) {
        if (level === 1) inGedc = (tag === 'GEDC');
        else if (level === 2 && inGedc && tag === 'VERS' && val) {
          detectedVersion = val;
        }
      } else if (currentSourceRec) {
        if (level === 1) inSourceText = false;
        if (level === 1 && tag === 'TITL') {
          currentSourceRec.title = val;
        } else if (level === 2 && (tag === 'CONT' || tag === 'CONC') && !inSourceText && currentSourceRec.title) {
          currentSourceRec.title += (tag === 'CONT' ? ' ' : '') + val;
        } else if (level === 1 && (tag === 'ABBR' || tag === 'AUTH' || tag === 'PUBL')) {
          if (!currentSourceRec.cote && val) currentSourceRec.cote = val;
          else if (!currentSourceRec.title && val) currentSourceRec.title = val;
        } else if (level === 1 && tag === 'TEXT') {
          currentSourceRec.transcription = val;
          inSourceText = true;
        } else if (level === 2 && inSourceText && (tag === 'CONT' || tag === 'CONC')) {
          currentSourceRec.transcription += (tag === 'CONT' ? '\n' : '') + val;
        }
      } else if (currentNoteRecXref) {
        if (level === 1 && (tag === 'CONT' || tag === 'CONC')) {
          const prev = sharedNotes.get(currentNoteRecXref) || '';
          sharedNotes.set(currentNoteRecXref, prev + (tag === 'CONT' ? '\n' : '') + val);
        }
      } else if (currentMediaRec) {
        if (level === 1 && tag === 'FILE') {
          currentMediaRec.url = val;
        } else if ((level === 1 || level === 2) && tag === 'TITL' && val) {
          currentMediaRec.title = val;
        } else if ((level === 1 || level === 2) && tag === 'FORM' && val) {
          currentMediaRec.form = val;
        }
      } else if (currentPerson) {
        if (level === 1) {
          if (currentEvent) finalizeEventProof(currentEvent);
          currentEvent = null;
          currentEventSourXref = null;
          currentAsso = null;
          currentInlineObje = null;
          inPersonName = false;
          inPersonNote = false;
        }
        if (level === 1 && tag === 'NAME') {
          inPersonName = true;
          const nm = val.match(/^([^/]*)\/([^/]*)\//);
          if (nm) {
            currentPerson.firstName = nm[1].trim() || 'Inconnu';
            currentPerson.lastName = nm[2].trim() || 'Inconnu';
          } else if (val) {
            const parts = val.split(/\s+/);
            currentPerson.lastName = parts.pop() || '';
            currentPerson.firstName = parts.join(' ') || 'Inconnu';
          }
        } else if (level === 2 && inPersonName && tag === 'GIVN' && val) {
          if (currentPerson.firstName === 'Inconnu' || !currentPerson.firstName) currentPerson.firstName = val;
        } else if (level === 2 && inPersonName && tag === 'SURN' && val) {
          if (currentPerson.lastName === 'Inconnu' || !currentPerson.lastName) currentPerson.lastName = val;
        } else if (level === 2 && inPersonName && tag === 'NICK' && val) {
          currentPerson.nickname = val;
        } else if (level === 1 && tag === 'SEX') {
          currentPerson.gender = val.toUpperCase().startsWith('F') ? 'F' : 'M';
        } else if (level === 1 && tag === 'OCCU') {
          if (val) {
            if (!currentPerson.occupation) currentPerson.occupation = val;
            else if (!currentPerson.occupation.toLowerCase().includes(val.toLowerCase())) {
              currentPerson.occupation += ` / ${val}`;
            }
          }
        } else if (level === 1 && Object.prototype.hasOwnProperty.call(INDI_EVENT_MAP, tag)) {
          currentEvent = {
            id: `ev-${evSeq++}-${Math.random().toString(36).slice(2, 6)}`,
            type: INDI_EVENT_MAP[tag],
            date: '',
            year: null,
            place: '',
            proof: 'INCOMPLETE',
            _hasSource: false,
            _sourceRefs: []
          };
          currentPerson.events.push(currentEvent);
        } else if (level === 2 && currentEvent && tag === 'TYPE') {
          if (val) currentEvent.type = val;
        } else if (level === 2 && currentEvent && tag === 'DATE') {
          currentEvent.date = val;
          currentEvent.year = this._extractYear(val);
        } else if (level === 3 && currentEvent && tag === 'PHRASE' && val) {
          if (!currentEvent.date) {
            currentEvent.date = val;
            currentEvent.year = this._extractYear(val);
          }
        } else if (level === 2 && currentEvent && tag === 'PLAC') {
          currentEvent.place = val;
        } else if (level === 2 && currentEvent && tag === 'SOUR') {
          currentEvent._hasSource = true;
          const sXref = extractXref(val);
          currentEventSourXref = sXref;
          if (sXref) currentEvent._sourceRefs.push({ xref: sXref, page: '' });
          else if (val) currentEvent.sources = currentEvent.sources ? `${currentEvent.sources} ; ${val}` : val;
        } else if (level === 3 && currentEvent && currentEventSourXref && tag === 'PAGE' && val) {
          const lastRef = currentEvent._sourceRefs[currentEvent._sourceRefs.length - 1];
          if (lastRef && lastRef.xref === currentEventSourXref) lastRef.page = val;
        } else if (level === 1 && tag === 'SOUR') {
          const sXref = extractXref(val);
          if (sXref) {
            if (!currentPerson._directSourceRefs) currentPerson._directSourceRefs = [];
            currentPerson._directSourceRefs.push(sXref);
          }
        } else if (level === 1 && (tag === 'NOTE' || tag === 'SNOTE')) {
          const nXref = extractXref(val);
          if (nXref) {
            currentPerson._noteRefs.push(nXref);
          } else if (val) {
            currentPerson.notes = currentPerson.notes ? `${currentPerson.notes}\n${val}` : val;
            inPersonNote = true;
          }
        } else if (level === 2 && inPersonNote && (tag === 'CONT' || tag === 'CONC')) {
          currentPerson.notes += (tag === 'CONT' ? '\n' : '') + val;
        } else if (level === 1 && tag === 'OBJE') {
          const oXref = extractXref(val);
          if (oXref) {
            currentPerson._objeRefs.push(oXref);
          } else {
            currentInlineObje = {
              id: `doc-ged-${evSeq++}`,
              title: 'Document GEDCOM',
              category: 'Archive',
              status: 'TO_VERIFY',
              cote: '',
              notes: '',
              url: '',
              mimeType: '',
              createdAt: new Date().toISOString()
            };
            currentPerson.documents.push(currentInlineObje);
          }
        } else if (level === 2 && currentInlineObje && tag === 'FILE' && val) {
          currentInlineObje.url = val;
          if (currentInlineObje.title === 'Document GEDCOM') currentInlineObje.title = val.split(/[\\/]/).pop() || val;
        } else if (level === 2 && currentInlineObje && tag === 'TITL' && val) {
          currentInlineObje.title = val;
        } else if (level === 1 && tag === 'ASSO') {
          const aXref = extractXref(val);
          currentAsso = { xref: aXref, name: aXref ? '' : val, role: '' };
          currentPerson._assoRefs.push(currentAsso);
        } else if (level === 2 && currentAsso && (tag === 'RELA' || tag === 'ROLE') && val) {
          currentAsso.role = val;
        } else if (level === 2 && currentAsso && tag === 'PHRASE' && val && !currentAsso.name) {
          currentAsso.name = val;
        } else if (level === 1 && tag === 'NO' && val) {
          // GEDCOM 7.0 : assertion négative (ex: 1 NO MARR)
          currentPerson.falseLeads.push({
            id: `lead-ged-${evSeq++}`,
            title: `Assertion négative GEDCOM (${val})`,
            reason: 'Importé via tag GEDCOM 7.0 NO',
            sourceRef: '',
            createdAt: new Date().toISOString()
          });
        }
      } else if (currentFamily) {
        if (level === 1) {
          if (currentFamEvent) finalizeEventProof(currentFamEvent);
          currentFamEvent = null;
          currentFamEventSourXref = null;
        }
        if (level === 1 && tag === 'HUSB') {
          currentFamily.husbId = val.replace(/@/g, '');
        } else if (level === 1 && tag === 'WIFE') {
          currentFamily.wifeId = val.replace(/@/g, '');
        } else if (level === 1 && tag === 'CHIL') {
          const cid = val.replace(/@/g, '');
          if (cid && !currentFamily.childrenIds.includes(cid)) {
            currentFamily.childrenIds.push(cid);
          }
        } else if (level === 1 && Object.prototype.hasOwnProperty.call(FAM_EVENT_MAP, tag)) {
          currentFamEvent = {
            type: FAM_EVENT_MAP[tag],
            date: '',
            year: null,
            place: '',
            proof: 'INCOMPLETE',
            _hasSource: false,
            _sourceRefs: []
          };
          currentFamily.events.push(currentFamEvent);
        } else if (level === 2 && currentFamEvent && tag === 'TYPE') {
          if (val) currentFamEvent.type = val;
        } else if (level === 2 && currentFamEvent && tag === 'DATE') {
          currentFamEvent.date = val;
          currentFamEvent.year = this._extractYear(val);
        } else if (level === 3 && currentFamEvent && tag === 'PHRASE' && val) {
          if (!currentFamEvent.date) {
            currentFamEvent.date = val;
            currentFamEvent.year = this._extractYear(val);
          }
        } else if (level === 2 && currentFamEvent && tag === 'PLAC') {
          currentFamEvent.place = val;
        } else if (level === 2 && currentFamEvent && tag === 'SOUR') {
          currentFamEvent._hasSource = true;
          const sXref = extractXref(val);
          currentFamEventSourXref = sXref;
          if (sXref) currentFamEvent._sourceRefs.push({ xref: sXref, page: '' });
        } else if (level === 3 && currentFamEvent && currentFamEventSourXref && tag === 'PAGE' && val) {
          const lastRef = currentFamEvent._sourceRefs[currentFamEvent._sourceRefs.length - 1];
          if (lastRef && lastRef.xref === currentFamEventSourXref) lastRef.page = val;
        }
      }
    });

    if (currentEvent) finalizeEventProof(currentEvent);
    if (currentFamEvent) finalizeEventProof(currentFamEvent);
    if (currentPerson) people.push(currentPerson);

    // Résolution des pointeurs (SNOTE, OBJE, ASSO, SOUR) et des liaisons familiales
    const peopleMap = new Map(people.map(p => [p.id, p]));

    const linkSourceToPerson = (sXref, personId) => {
      const src = sourceRecords.get(sXref);
      if (src && personId && !src.personIds.includes(personId)) {
        src.personIds.push(personId);
      }
      return src;
    };

    people.forEach(p => {
      // Notes partagées (SNOTE GEDCOM 7.0 & NOTE 5.5.1)
      (p._noteRefs || []).forEach(nXref => {
        const txt = sharedNotes.get(nXref);
        if (txt) p.notes = p.notes ? `${p.notes}\n${txt}` : txt;
      });
      if (!p.notes) p.notes = 'Importé depuis GEDCOM';

      // Médias / Documents liés (OBJE)
      (p._objeRefs || []).forEach((oXref, idx) => {
        const med = mediaRecords.get(oXref);
        if (med) {
          p.documents.push({
            id: `doc-ged-${oXref}-${idx}`,
            title: med.title || (med.url ? med.url.split(/[\\/]/).pop() : 'Document'),
            category: med.form || 'Archive',
            status: 'TO_VERIFY',
            cote: '',
            notes: '',
            url: med.url || '',
            mimeType: '',
            createdAt: new Date().toISOString()
          });
        }
      });

      // Témoins / Cercle FAN (ASSO)
      (p._assoRefs || []).forEach(a => {
        let label = a.name;
        if (a.xref && peopleMap.has(a.xref)) {
          const target = peopleMap.get(a.xref);
          label = `${target.firstName} ${target.lastName}`.trim();
        }
        if (label) {
          const full = a.role ? `${label} (${a.role})` : label;
          if (!p.witnesses.includes(full)) p.witnesses.push(full);
        }
      });

      // Sources directes sur INDI
      (p._directSourceRefs || []).forEach(sXref => linkSourceToPerson(sXref, p.id));

      // Sources sur événements individuels
      (p.events || []).forEach(ev => {
        if (Array.isArray(ev._sourceRefs) && ev._sourceRefs.length > 0) {
          const labels = [];
          ev._sourceRefs.forEach(ref => {
            const src = linkSourceToPerson(ref.xref, p.id);
            const title = (src && (src.title || src.cote)) || ref.xref;
            labels.push(ref.page ? `${title} (${ref.page})` : title);
          });
          if (labels.length > 0) {
            ev.sources = ev.sources ? `${ev.sources} ; ${labels.join(' ; ')}` : labels.join(' ; ');
          }
        }
        delete ev._sourceRefs;
      });

      delete p._noteRefs;
      delete p._objeRefs;
      delete p._assoRefs;
      delete p._directSourceRefs;
    });

    families.forEach(fam => {
      const husb = peopleMap.get(fam.husbId);
      const wife = peopleMap.get(fam.wifeId);

      if (husb && wife) {
        if (!husb.spouseIds.includes(wife.id)) husb.spouseIds.push(wife.id);
        if (!wife.spouseIds.includes(husb.id)) wife.spouseIds.push(husb.id);
      }

      (fam.events || []).forEach(fev => {
        if (!fev.date && !fev.place) return;
        const srcLabels = [];
        (fev._sourceRefs || []).forEach(ref => {
          [husb, wife].forEach(sp => { if (sp) linkSourceToPerson(ref.xref, sp.id); });
          const src = sourceRecords.get(ref.xref);
          const title = (src && (src.title || src.cote)) || ref.xref;
          srcLabels.push(ref.page ? `${title} (${ref.page})` : title);
        });
        [husb, wife].forEach(sp => {
          if (!sp) return;
          const alreadyExists = sp.events.some(existing =>
            existing.type === fev.type &&
            String(existing.date || '').toLowerCase() === String(fev.date || '').toLowerCase() &&
            String(existing.place || '').toLowerCase() === String(fev.place || '').toLowerCase()
          );
          if (!alreadyExists) {
            const newEv = {
              id: `ev-${evSeq++}-${Math.random().toString(36).slice(2, 6)}`,
              type: fev.type,
              date: fev.date,
              year: fev.year,
              place: fev.place,
              proof: fev.proof
            };
            if (srcLabels.length > 0) newEv.sources = srcLabels.join(' ; ');
            sp.events.push(newEv);
          }
        });
      });

      fam.childrenIds.forEach(cId => {
        const child = peopleMap.get(cId);
        if (child) {
          if (fam.husbId) child.fatherId = fam.husbId;
          if (fam.wifeId) child.motherId = fam.wifeId;
        }
      });
    });

    const sources = Array.from(sourceRecords.values()).map(s => ({
      ...s,
      title: s.title || s.cote || `Source ${s.id}`
    }));

    return {
      people,
      sources,
      rootPersonId: people.length > 0 ? people[0].id : null,
      detectedVersion
    };
  },

  /**
   * Import universel JSON : accepte Lignée Pro v1, v2, GEDCOM-JSON, tableau brut d'individus,
   * ou schémas généalogiques externes ({ individuals, families } / { persons }).
   */
  normalizeJsonImport(parsed) {
    if (!parsed) return null;

    let rawPeople = null;
    let sources = [];
    let rootPersonId = null;
    let selectedPersonId = null;
    let genealogicalEdges = [];
    let eventRoles = [];
    let detectedFormat = 'JSON';
    let families = [];

    if (Array.isArray(parsed)) {
      rawPeople = parsed;
      detectedFormat = 'JSON tableau';
    } else if (parsed._format === 'lignee-pro-backup' && parsed.db && Array.isArray(parsed.db.people)) {
      rawPeople = parsed.db.people;
      sources = Array.isArray(parsed.db.sources) ? parsed.db.sources : [];
      rootPersonId = parsed.db.rootPersonId || null;
      selectedPersonId = parsed.db.selectedPersonId || null;
      genealogicalEdges = Array.isArray(parsed.db.genealogicalEdges) ? parsed.db.genealogicalEdges : [];
      eventRoles = Array.isArray(parsed.db.eventRoles) ? parsed.db.eventRoles : [];
      detectedFormat = `JSON Lignée Pro v${parsed._version || 2}`;
    } else if (Array.isArray(parsed.people)) {
      rawPeople = parsed.people;
      sources = Array.isArray(parsed.sources) ? parsed.sources : [];
      rootPersonId = parsed.rootPersonId || null;
      selectedPersonId = parsed.selectedPersonId || null;
      genealogicalEdges = Array.isArray(parsed.genealogicalEdges) ? parsed.genealogicalEdges : [];
      eventRoles = Array.isArray(parsed.eventRoles) ? parsed.eventRoles : [];
      detectedFormat = 'JSON Lignée Pro v1';
    } else if (Array.isArray(parsed.individuals)) {
      rawPeople = parsed.individuals;
      families = Array.isArray(parsed.families) ? parsed.families : [];
      sources = Array.isArray(parsed.sources) ? parsed.sources : [];
      rootPersonId = parsed.rootPersonId || null;
      detectedFormat = parsed._format === 'gedcom-json' ? `GEDCOM-JSON ${parsed._version || ''}`.trim() : 'JSON Généalogique';
    } else if (Array.isArray(parsed.persons)) {
      // Format type GEDCOM-X
      rawPeople = parsed.persons.map((gp, idx) => {
        const display = gp.display || {};
        const fullName = String(display.name || gp.name || '').trim();
        const parts = fullName ? fullName.split(/\s+/) : [];
        const lastName = parts.length > 1 ? parts.pop() : '';
        const firstName = parts.join(' ') || fullName || 'Inconnu';
        const gender = /female|^f/i.test(String(display.gender || gp.gender?.type || gp.gender || '')) ? 'F' : 'M';
        const events = [];
        if (display.birthDate || display.birthPlace) {
          events.push({ id: `gx-b-${idx}`, type: 'Naissance', date: display.birthDate || '', year: this._extractYear(display.birthDate), place: display.birthPlace || '', proof: 'INCOMPLETE' });
        }
        if (display.deathDate || display.deathPlace) {
          events.push({ id: `gx-d-${idx}`, type: 'Décès', date: display.deathDate || '', year: this._extractYear(display.deathDate), place: display.deathPlace || '', proof: 'INCOMPLETE' });
        }
        return {
          id: gp.id || `P-${idx + 1}`,
          sosa: null,
          firstName,
          lastName,
          gender,
          occupation: '',
          fatherId: null,
          motherId: null,
          spouseIds: [],
          events,
          witnesses: [],
          notes: 'Importé depuis GEDCOM-X JSON'
        };
      });
      detectedFormat = 'GEDCOM-X JSON';
    }

    if (!Array.isArray(rawPeople) || rawPeople.length === 0) return null;

    // Normaliser chaque fiche individu sans perte de champs enrichis (Enquête, Fiche, Documents, Fausses pistes)
    const people = rawPeople.map((p, idx) => {
      const evs = Array.isArray(p.events) ? p.events.map((ev, eIdx) => {
        const dStr = String(ev.date || '').trim();
        const yr = ev.year != null ? parseInt(ev.year, 10) : this._extractYear(dStr);
        return {
          ...ev,
          id: ev.id || `ev-j-${idx}-${eIdx}`,
          type: ev.type || 'Événement',
          date: dStr,
          year: isNaN(yr) ? null : yr,
          place: String(ev.place || '').trim(),
          proof: ev.proof || this._computeImportedProof({ date: dStr, place: ev.place }, !!(ev.sources || ev.source || (Array.isArray(ev.sourceFiles) && ev.sourceFiles.length > 0)))
        };
      }) : [];

      return {
        ...p,
        id: String(p.id || `P-${idx + 1}`),
        sosa: p.sosa != null ? p.sosa : null,
        firstName: String(p.firstName || p.first_name || p.givenName || 'Inconnu').trim(),
        lastName: String(p.lastName || p.last_name || p.surname || '').trim(),
        nickname: String(p.nickname || p.surnom || '').trim(),
        gender: String(p.gender || p.sex || 'M').toUpperCase().startsWith('F') ? 'F' : 'M',
        occupation: String(p.occupation || '').trim(),
        fatherId: p.fatherId || p.father_id || null,
        motherId: p.motherId || p.mother_id || null,
        spouseIds: Array.isArray(p.spouseIds) ? [...p.spouseIds] : [],
        events: evs,
        witnesses: Array.isArray(p.witnesses) ? p.witnesses : [],
        documents: Array.isArray(p.documents) ? p.documents.map(d => ({ ...d, status: d.status || 'TO_VERIFY' })) : [],
        falseLeads: Array.isArray(p.falseLeads) ? p.falseLeads : [],
        notes: p.notes != null ? String(p.notes) : ''
      };
    });

    // Si des familles externes sont présentes (GEDCOM-JSON), propager liens et événements familiaux
    if (families.length > 0) {
      const byId = new Map(people.map(p => [p.id, p]));
      families.forEach((fam, fIdx) => {
        const husb = byId.get(fam.husbId);
        const wife = byId.get(fam.wifeId);
        if (husb && wife) {
          if (!husb.spouseIds.includes(wife.id)) husb.spouseIds.push(wife.id);
          if (!wife.spouseIds.includes(husb.id)) wife.spouseIds.push(husb.id);
        }
        (fam.childrenIds || []).forEach(cId => {
          const ch = byId.get(cId);
          if (ch) {
            if (fam.husbId && !ch.fatherId) ch.fatherId = fam.husbId;
            if (fam.wifeId && !ch.motherId) ch.motherId = fam.wifeId;
          }
        });
        (fam.events || []).forEach((fev, eIdx) => {
          [husb, wife].forEach(sp => {
            if (!sp) return;
            const exists = sp.events.some(e => e.type === fev.type && e.date === (fev.date || '') && e.place === (fev.place || ''));
            if (!exists) {
              sp.events.push({
                id: `ev-jf-${fIdx}-${eIdx}-${sp.id}`,
                type: fev.type || 'Mariage',
                date: fev.date || '',
                year: fev.year || this._extractYear(fev.date),
                place: fev.place || '',
                proof: fev.proof || this._computeImportedProof(fev, false)
              });
            }
          });
        });
      });
    }

    return {
      db: {
        rootPersonId: rootPersonId || people[0].id,
        selectedPersonId: selectedPersonId || rootPersonId || people[0].id,
        people,
        sources,
        genealogicalEdges,
        eventRoles
      },
      detectedFormat
    };
  }
};

window.GedcomEngine = GedcomEngine;
