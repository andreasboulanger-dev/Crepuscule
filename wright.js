/**
 * Lignée Pro — Moteur de Consanguinité, Implexe & Dispenses Historiques
 * Triplet méthodologique d'excellence :
 * 1. Coefficient de consanguinité de Sewall Wright (F)
 * 2. Taux d'implexe généalogique de Chassaigne / Jacquard (I)
 * 3. Degrés canoniques & civils d'Ancien Régime (Dispenses diocésaines / Vatican)
 */

const WrightEngine = {
  /**
   * Identifie tous les chemins d'ascendance menant à chaque ancêtre.
   */
  getAncestorPaths(personId, people, maxGen = 12, existingMap = null) {
    const pathsByAncestor = new Map();
    const peopleMap = existingMap || new Map(people.map(p => [p.id, p]));

    function dfs(currId, steps, currentPath) {
      if (!currId || steps > maxGen || currentPath.includes(currId)) return;
      const p = peopleMap.get(currId);
      if (!p) return;

      const nextPath = [...currentPath, currId];
      if (!pathsByAncestor.has(currId)) {
        pathsByAncestor.set(currId, []);
      }
      pathsByAncestor.get(currId).push({ steps, path: nextPath });

      if (p.fatherId) dfs(p.fatherId, steps + 1, nextPath);
      if (p.motherId) dfs(p.motherId, steps + 1, nextPath);
    }

    dfs(personId, 0, []);
    return pathsByAncestor;
  },

  /**
   * Calcule le coefficient de Wright (F), le taux d'implexe (I) et les dispenses.
   */
  computeConsanguinity(personId, people, existingMap = null, memoF = new Map()) {
    const peopleMap = existingMap || new Map(people.map(p => [p.id, p]));
    const p = peopleMap.get(personId);
    if (!p || !p.fatherId || !p.motherId) {
      memoF.set(personId, 0);
      return {
        F: 0,
        implexRate: 0,
        commonAncestors: [],
        degreeLabel: 'Aucune consanguinité détectée',
        dispensationInfo: 'Aucune dispense requise (branches indépendantes).'
      };
    }

    const fatherPaths = this.getAncestorPaths(p.fatherId, people, 10, peopleMap);
    const motherPaths = this.getAncestorPaths(p.motherId, people, 10, peopleMap);

    let totalF = 0;
    const commonAncestors = [];

    fatherPaths.forEach((fList, ancId) => {
      if (motherPaths.has(ancId)) {
        const mList = motherPaths.get(ancId);
        const ancPerson = peopleMap.get(ancId);
        let subF = 0;
        if (memoF.has(ancId)) {
          subF = memoF.get(ancId);
        } else {
          subF = this.computeConsanguinity(ancId, people, peopleMap, memoF).F;
          memoF.set(ancId, subF);
        }

        fList.forEach(fp => {
          mList.forEach(mp => {
            const intersection = fp.path.filter(id => id !== ancId && mp.path.includes(id));
            if (intersection.length === 0) {
              const n1 = fp.steps;
              const n2 = mp.steps;
              const contribution = Math.pow(0.5, n1 + n2 + 1) * (1 + subF);
              totalF += contribution;

              const canon1 = n1 + 1;
              const canon2 = n2 + 1;
              const canonLabel = canon1 === canon2
                ? `${canon1}e degré égal`
                : `du ${Math.min(canon1, canon2)}e au ${Math.max(canon1, canon2)}e degré inégal`;

              commonAncestors.push({
                ancestor: ancPerson,
                n1,
                n2,
                contribution,
                canonicalDegree: Math.max(canon1, canon2),
                canonicalLabel: canonLabel,
                civilDegree: canon1 + canon2
              });
            }
          });
        });
      }
    });

    memoF.set(personId, totalF);

    let degreeLabel = 'Aucune consanguinité détectée';
    let dispensationInfo = 'Aucune dispense requise.';

    if (totalF > 0 && commonAncestors.length > 0) {
      const minCanon = Math.min(...commonAncestors.map(c => c.canonicalDegree));
      if (minCanon === 2) {
        degreeLabel = 'Cousins germains (2e degré canonique)';
        dispensationInfo = 'Dispense du 2e degré requise sous l’Ancien Régime (Officialité diocésaine / Archevêché — Série G des Archives départementales).';
      } else if (minCanon === 3) {
        degreeLabel = 'Cousins issus de germains (3e degré canonique)';
        dispensationInfo = 'Dispense du 3e degré requise sous l’Ancien Régime (requête en dispense, enquête de commodo et incommodo).';
      } else if (minCanon === 4) {
        degreeLabel = 'Cousins au 4e degré canonique';
        dispensationInfo = 'Dispense du 4e degré requise avant 1917 (registres paroissiaux d’Ancien Régime).';
      } else {
        degreeLabel = `Parenté au ${minCanon}e degré canonique`;
        dispensationInfo = `Parenté éloignée (${minCanon}e degré canonique).`;
      }
    }

    // Calcul du taux d'implexe sur 5 générations
    const implexCounts = this.computeImplexCounts(personId, people);
    const distinctAncestors = Object.keys(implexCounts).length;
    // Théorique sur 5 générations (31 personnes incluant le sujet)
    const theoretical5Gen = 31;
    const implexRate = distinctAncestors > 0 ? Math.max(0, 1 - (distinctAncestors / theoretical5Gen)) : 0;

    return {
      F: totalF,
      implexRate,
      commonAncestors,
      degreeLabel,
      dispensationInfo
    };
  },

  /**
   * Simule la consanguinité de l'enfant d'une union hypothétique.
   */
  simulateUnion(spouseAId, spouseBId, people) {
    if (!spouseAId || !spouseBId || spouseAId === spouseBId) {
      return { F: 0, commonAncestors: [], sharedSummary: [], dispensationNeeded: false, dispensationText: 'Sélectionnez deux conjoints distincts.' };
    }

    const peopleMap = new Map(people.map(p => [p.id, p]));
    const pathsA = this.getAncestorPaths(spouseAId, people, 10);
    const pathsB = this.getAncestorPaths(spouseBId, people, 10);

    let F = 0;
    const sharedSummary = [];
    const commonAncestors = [];

    pathsA.forEach((listA, ancId) => {
      if (pathsB.has(ancId)) {
        const listB = pathsB.get(ancId);
        const anc = peopleMap.get(ancId);

        listA.forEach(pa => {
          listB.forEach(pb => {
            const inter = pa.path.filter(id => id !== ancId && pb.path.includes(id));
            if (inter.length === 0) {
              const n1 = pa.steps;
              const n2 = pb.steps;
              const contribution = Math.pow(0.5, n1 + n2 + 1);
              F += contribution;

              const c1 = n1 + 1;
              const c2 = n2 + 1;
              const canon = Math.max(c1, c2);
              const canonLabel = c1 === c2 ? `${c1}e degré` : `du ${Math.min(c1, c2)}e au ${Math.max(c1, c2)}e`;

              commonAncestors.push({ ancestor: anc, n1, n2, canon, canonLabel, contribution });
              sharedSummary.push(`${anc.firstName} ${anc.lastName} (${canonLabel} canonique · +${(contribution * 100).toFixed(2)}%)`);
            }
          });
        });
      }
    });

    let dispensationNeeded = F > 0;
    let dispensationText = 'Aucun lien de consanguinité détecté entre ces deux conjoints (F = 0,00 %).';

    if (F > 0) {
      const minCanon = Math.min(...commonAncestors.map(c => c.canon));
      if (minCanon === 2) {
        dispensationText = 'Cousins germains (2e degré canonique) : Dispense de consanguinité indispensable sous l’Ancien Régime (série G des AD, fonds de l’Archevêché).';
      } else if (minCanon === 3) {
        dispensationText = 'Cousins issus de germains (3e degré canonique) : Dispense épiscopale obligatoire sous l’Ancien Régime.';
      } else if (minCanon === 4) {
        dispensationText = 'Cousins au 4e degré canonique : Dispense requise sous l’Ancien Régime (droit tridentin).';
      } else {
        dispensationText = `Parenté au ${minCanon}e degré canonique détectée.`;
      }
    }

    return { F, commonAncestors, sharedSummary, dispensationNeeded, dispensationText };
  },

  /**
   * Compte les occurrences d'apparition de chaque ancêtre dans l'ascendance.
   */
  computeImplexCounts(rootPersonId, people, existingMap = null) {
    const counts = {};
    const peopleMap = existingMap || new Map(people.map(p => [p.id, p]));
    const root = peopleMap.get(rootPersonId);
    if (!root) return counts;

    function traverse(pId, depth, pathSet) {
      if (!pId || depth > 12 || pathSet.has(pId)) return;
      counts[pId] = (counts[pId] || 0) + 1;
      const p = peopleMap.get(pId);
      if (!p) return;
      const nextSet = new Set(pathSet);
      nextSet.add(pId);
      if (p.fatherId) traverse(p.fatherId, depth + 1, nextSet);
      if (p.motherId) traverse(p.motherId, depth + 1, nextSet);
    }

    traverse(root.id, 0, new Set());
    return counts;
  },

  /**
   * MOTEUR DE GRAPHE DYNAMIQUE (4 CERCLES CONCENTRIQUES DE PARENTÉ & FAN)
   * 
   * Cercle 1 : Ascendance pure (Sosa) via liens PARENT_CHILD validés
   * Cercle 2 : Collatéraux & Alliés (descendance des ascendants et conjoints validés)
   * Cercle 3 : Satellites & Réseau FAN (personnes reliées uniquement par un acte/rôle événementiel)
   * Cercle 4 : Isolés / Bac à sable / Hypothèses non rattachées
   *
   * @param {string} rootPersonId - Identifiant de la souche / De Cujus (Sosa 1)
   * @param {Array} people - Liste de tous les individus
   * @param {Array} edges - Liens généalogiques (PARENT_CHILD, SPOUSE) avec validationStatus
   * @param {Array} eventRoles - Rôles événementiels (WITNESS, GODPARENT, etc.)
   * @returns {Object} { circleByPersonId, circles: { 1: [], 2: [], 3: [], 4: [] }, sosaMap }
   */
  classifyCircles(rootPersonId, people = [], edges = [], eventRoles = []) {
    const peopleMap = new Map(people.map(p => [p.id, p]));
    const root = peopleMap.get(rootPersonId);

    const circleByPersonId = {};
    const sosaMap = {};
    const circles = { 1: [], 2: [], 3: [], 4: [] };

    people.forEach(p => {
      p.sosa = null;
      p.circle = 4;
    });

    if (!root) {
      people.forEach(p => {
        circleByPersonId[p.id] = 4;
        circles[4].push(p.id);
      });
      return { circleByPersonId, circles, sosaMap };
    }

    // Indexation des arêtes généalogiques (avec déduplication)
    const parentOf = new Map();   // childId -> [parentId]
    const childrenOf = new Map(); // parentId -> [childId]
    const spousesOf = new Map();  // personId -> [spouseId]

    function addUniqueLink(map, key, val) {
      if (!map.has(key)) map.set(key, []);
      const arr = map.get(key);
      if (!arr.includes(val)) arr.push(val);
    }

    if (edges && edges.length > 0) {
      edges.forEach(e => {
        const isValid = (e.validationStatus === 'PROVEN' || e.validation_status === 'PROVEN');
        const s = e.sourcePersonId || e.source_person_id;
        const t = e.targetPersonId || e.target_person_id;
        const rel = e.relationType || e.relation_type;
        if (isValid && s && t) {
          if (rel === 'PARENT_CHILD') {
            addUniqueLink(parentOf, t, s);
            addUniqueLink(childrenOf, s, t);
          } else if (rel === 'SPOUSE') {
            addUniqueLink(spousesOf, s, t);
            addUniqueLink(spousesOf, t, s);
          }
        }
      });
    } else {
      // Dérivation à la volée depuis fatherId, motherId, spouseIds
      people.forEach(p => {
        if (p.fatherId) {
          addUniqueLink(parentOf, p.id, p.fatherId);
          addUniqueLink(childrenOf, p.fatherId, p.id);
        }
        if (p.motherId) {
          addUniqueLink(parentOf, p.id, p.motherId);
          addUniqueLink(childrenOf, p.motherId, p.id);
        }
        (p.spouseIds || []).forEach(spId => {
          addUniqueLink(spousesOf, p.id, spId);
          addUniqueLink(spousesOf, spId, p.id);
        });
      });
    }

    // -------------------------------------------------------------------------
    // CERCLE 1 : ASCENDANCE PURE (SOSA)
    // -------------------------------------------------------------------------
    const c1Set = new Set();
    sosaMap[root.id] = 1;
    c1Set.add(root.id);

    const sosaQueue = [{ id: root.id, sosa: 1 }];
    while (sosaQueue.length > 0) {
      const curr = sosaQueue.shift();
      const p = peopleMap.get(curr.id);
      if (!p) continue;

      const parents = parentOf.get(curr.id) || [];
      parents.forEach(parId => {
        const par = peopleMap.get(parId);
        if (par && !c1Set.has(parId)) {
          c1Set.add(parId);
          let parSosa;
          if (par.gender === 'F') {
            parSosa = curr.sosa * 2 + 1;
          } else {
            parSosa = curr.sosa * 2;
          }
          sosaMap[parId] = parSosa;
          sosaQueue.push({ id: parId, sosa: parSosa });
        }
      });
    }

    c1Set.forEach(id => {
      circleByPersonId[id] = 1;
      circles[1].push(id);
      const person = peopleMap.get(id);
      if (person) {
        person.circle = 1;
        person.sosa = sosaMap[id] || null;
      }
    });

    // -------------------------------------------------------------------------
    // CERCLE 2 : COLLATÉRAUX & ALLIÉS
    // -------------------------------------------------------------------------
    const c2Set = new Set();
    const c2Queue = [...c1Set];
    const visitedGenealogy = new Set(c1Set);

    while (c2Queue.length > 0) {
      const currId = c2Queue.shift();

      const children = childrenOf.get(currId) || [];
      children.forEach(chId => {
        if (!visitedGenealogy.has(chId)) {
          visitedGenealogy.add(chId);
          c2Set.add(chId);
          c2Queue.push(chId);
        }
      });

      const spouses = spousesOf.get(currId) || [];
      spouses.forEach(spId => {
        if (!visitedGenealogy.has(spId)) {
          visitedGenealogy.add(spId);
          c2Set.add(spId);
          c2Queue.push(spId);
        }
      });
    }

    c2Set.forEach(id => {
      circleByPersonId[id] = 2;
      circles[2].push(id);
      const person = peopleMap.get(id);
      if (person) {
        person.circle = 2;
        person.sosa = null;
      }
    });

    // -------------------------------------------------------------------------
    // CERCLE 3 : SATELLITES & RÉSEAU FAN (LIENS ÉVÉNEMENTIELS STRICTS)
    // -------------------------------------------------------------------------
    const c3Set = new Set();
    const familyPersonIds = new Set([...c1Set, ...c2Set]);
    const familyEventIds = new Set();

    people.forEach(p => {
      if (familyPersonIds.has(p.id) && p.events) {
        p.events.forEach(ev => { if (ev.id) familyEventIds.add(ev.id); });
      }
    });

    if (eventRoles && eventRoles.length > 0) {
      eventRoles.forEach(r => {
        const pId = r.personId || r.person_id;
        const evId = r.eventId || r.event_id;
        if (pId && !familyPersonIds.has(pId)) {
          if (familyEventIds.has(evId)) {
            c3Set.add(pId);
          }
        }
      });
    }

    c3Set.forEach(id => {
      circleByPersonId[id] = 3;
      circles[3].push(id);
      const person = peopleMap.get(id);
      if (person) {
        person.circle = 3;
        person.sosa = null;
      }
    });

    // -------------------------------------------------------------------------
    // CERCLE 4 : ISOLÉS / BAC À SABLE / HYPOTHÈSES NON RELIÉES
    // -------------------------------------------------------------------------
    people.forEach(p => {
      if (!circleByPersonId[p.id]) {
        circleByPersonId[p.id] = 4;
        circles[4].push(p.id);
        p.circle = 4;
        p.sosa = null;
      }
    });

    return { circleByPersonId, circles, sosaMap };
  },

  /**
   * Calcule la numérotation Sosa-Stradonitz et classifie l'ensemble du graphe.
   * RÈGLE CRITIQUE : Le Sosa 1 ne change jamais lors d'une simple navigation ou sélection.
   */
  recalculateSosa(rootPersonId, people, edges = [], eventRoles = []) {
    return this.classifyCircles(rootPersonId, people, edges, eventRoles);
  }
};

window.WrightEngine = WrightEngine;
