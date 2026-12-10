/**
 * Lignée Pro — Carte des Foyers & Migrations
 * Visualisation géographique style Apple Plans avec projection des actes et trajets
 */

const MapEngine = {
  mapInstance: null,
  markersLayer: null,
  linesLayer: null,
  offlineGridLayer: null,
  onlineTileLayer: null,
  _leafletLoading: null,
  _lastPeople: null,

  getAccentBlue() {
    const isDark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
    return isDark ? '#0091FF' : '#0088FF';
  },

  getCartoTileUrl() {
    const isDark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
    return isDark
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';
  },

  refreshTheme() {
    if (!this.mapInstance) return;
    if (this.offlineGridLayer && typeof this.offlineGridLayer.redraw === 'function') {
      try { this.offlineGridLayer.redraw(); } catch (e) {}
    }
    if (this.onlineTileLayer && typeof this.onlineTileLayer.setUrl === 'function') {
      try { this.onlineTileLayer.setUrl(this.getCartoTileUrl()); } catch (e) {}
    }
    if (this._lastPeople) {
      this.render(this._lastPeople);
    }
  },

  // Coordonnées GPS réelles des principaux foyers historiques (Île-de-France & Essonne)
  coordinatesRegistry: {
    'Étampes': [48.4347, 2.1617],
    'Bouray-sur-Juine': [48.5194, 2.2981],
    'Arpajon': [48.5892, 2.2472],
    'Dourdan': [48.5292, 2.0125],
    'Lardy': [48.5222, 2.2681],
    'Paris': [48.8566, 2.3522],
    'Sens': [48.1983, 3.2844],
    'Versailles': [48.8049, 2.1204],
    'Corbeil-Essonnes': [48.6136, 2.4828]
  },

  ensureLeafletLoaded() {
    if (typeof L !== 'undefined') return Promise.resolve(true);
    if (this._leafletLoading) return this._leafletLoading;

    this._leafletLoading = new Promise((resolve) => {
      if (!document.getElementById('local-leaflet-css')) {
        const link = document.createElement('link');
        link.id = 'local-leaflet-css';
        link.rel = 'stylesheet';
        link.href = 'vendor/leaflet/leaflet.css?v=1.9.4';
        document.head.appendChild(link);
      }
      const script = document.createElement('script');
      script.src = 'vendor/leaflet/leaflet.js?v=1.9.4';
      script.onload = () => resolve(typeof L !== 'undefined');
      script.onerror = () => resolve(false);
      document.head.appendChild(script);
    });
    return this._leafletLoading;
  },

  init(containerId = 'leaflet-map-container') {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (typeof L === 'undefined') {
      this.ensureLeafletLoaded().then((ok) => {
        if (ok) {
          this.init(containerId);
          if (this._lastPeople) this.render(this._lastPeople);
        }
      });
      return;
    }

    if (this.mapInstance) {
      setTimeout(() => {
        if (this.mapInstance) this.mapInstance.invalidateSize();
      }, 50);
      return;
    }

    // Centré par défaut sur la région d'Étampes / Bouray-sur-Juine
    this.mapInstance = L.map(containerId, {
      center: [48.48, 2.22],
      zoom: 11,
      zoomControl: false
    });

    L.control.zoom({ position: 'bottomright' }).addTo(this.mapInstance);

    // Couche de grille vectorielle locale (fonctionne 100 % hors-ligne)
    const OfflineGridLayer = L.GridLayer.extend({
      createTile: function (coords) {
        const tile = document.createElement('canvas');
        const size = this.getTileSize();
        tile.width = size.x;
        tile.height = size.y;
        const ctx = tile.getContext('2d');
        const isDark = document.documentElement.classList.contains('dark');
        ctx.fillStyle = isDark ? '#1E1E1E' : '#F5F5F7';
        ctx.fillRect(0, 0, size.x, size.y);
        ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
        ctx.lineWidth = 1;
        ctx.strokeRect(0.5, 0.5, size.x - 1, size.y - 1);
        ctx.beginPath();
        ctx.moveTo(size.x / 2, 0);
        ctx.lineTo(size.x / 2, size.y);
        ctx.moveTo(0, size.y / 2);
        ctx.lineTo(size.x, size.y / 2);
        ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.025)';
        ctx.stroke();
        return tile;
      }
    });
    this.offlineGridLayer = new OfflineGridLayer().addTo(this.mapInstance);

    // Fond de carte en ligne (CartoDB Positron / Dark Matter) uniquement si connecté, avec repli silencieux hors-ligne
    if (typeof navigator === 'undefined' || navigator.onLine !== false) {
      this.onlineTileLayer = L.tileLayer(this.getCartoTileUrl(), {
        attribution: '© OpenStreetMap, © CARTO',
        subdomains: 'abcd',
        maxZoom: 19,
        errorTileUrl: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
      });
      this.onlineTileLayer.addTo(this.mapInstance);
    }

    this.markersLayer = L.layerGroup().addTo(this.mapInstance);
    this.linesLayer = L.layerGroup().addTo(this.mapInstance);
  },

  render(people = []) {
    this._lastPeople = people;
    // Calcul des statistiques par commune
    const placesMap = new Map();
    const peopleMap = new Map(people.map(p => [p.id, p]));

    people.forEach(p => {
      (p.events || []).forEach(ev => {
        if (!ev.place) return;
        const placeName = ev.place.trim();
        if (!placesMap.has(placeName)) {
          placesMap.set(placeName, {
            name: placeName,
            count: 0,
            people: new Set(),
            events: []
          });
        }
        const data = placesMap.get(placeName);
        data.count++;
        data.people.add(p);
        data.events.push({ person: p, event: ev });
      });
    });

    // Rendu dans la liste latérale
    const listContainer = document.getElementById('places-list-container');
    if (listContainer) {
      const sorted = Array.from(placesMap.values()).sort((a, b) => b.count - a.count);
      listContainer.innerHTML = `
        <div class="bg-white dark:bg-[#2C2C2E] hairline-all rounded-[18px] p-4 shadow-apple-sm space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="font-semibold text-[14.5px]">Foyers géographiques recensés</h3>
            <span class="text-[11px] font-mono text-[#86868B]">${sorted.length} communes</span>
          </div>
          <div class="space-y-2 max-h-96 overflow-y-auto">
            ${sorted.map(item => `
              <div class="p-2.5 rounded-[11px] bg-[#F5F5F7] dark:bg-[#1C1C1E] hairline-all space-y-1">
                <div class="flex justify-between items-center text-[13px]">
                  <span class="font-semibold text-[#1D1D1F] dark:text-white">${item.name}</span>
                  <span class="font-mono text-[11px] px-2 py-0.5 rounded-full apple-map-count-badge font-medium">${item.count} acte(s)</span>
                </div>
                <div class="text-[11.5px] text-[#86868B] truncate">
                  ${Array.from(item.people).map(p => `${p.firstName} ${p.lastName}`).slice(0, 3).join(', ')}${item.people.size > 3 ? '...' : ''}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    // Si Leaflet est actif, placer les repères
    if (this.mapInstance && this.markersLayer && this.linesLayer) {
      this.markersLayer.clearLayers();
      this.linesLayer.clearLayers();

      const bounds = [];
      const accentBlue = this.getAccentBlue();

      placesMap.forEach(item => {
        const coords = this.coordinatesRegistry[item.name];
        if (coords) {
          bounds.push(coords);
          const customIcon = L.divIcon({
            className: 'apple-map-pin',
            html: `
              <div style="background-color: ${accentBlue}; color: white; border-radius: 9999px; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; box-shadow: 0 4px 12px rgba(0,136,255,0.35); border: 2px solid white;">
                ${item.count}
              </div>
            `,
            iconSize: [28, 28],
            iconAnchor: [14, 14]
          });

          const marker = L.marker(coords, { icon: customIcon }).addTo(this.markersLayer);
          const popupHtml = `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, sans-serif; padding: 4px;">
              <h4 style="font-weight: 700; font-size: 13.5px; margin: 0 0 4px 0;">${item.name}</h4>
              <p style="font-size: 11.5px; opacity: 0.65; margin: 0 0 6px 0;">${item.count} acte(s) répertorié(s)</p>
              <div style="font-size: 12px; max-height: 120px; overflow-y: auto;">
                ${Array.from(item.people).map(p => `• <b>${p.firstName} ${p.lastName}</b>`).join('<br/>')}
              </div>
            </div>
          `;
          marker.bindPopup(popupHtml);
        }
      });

      // Tracé des migrations familiales (Parent -> Enfant lorsque les lieux diffèrent)
      people.forEach(p => {
        const pBirth = (p.events || []).find(e => e.type === 'Naissance')?.place;
        if (!pBirth || !this.coordinatesRegistry[pBirth]) return;

        [p.fatherId, p.motherId].forEach(parId => {
          if (!parId) return;
          const parent = peopleMap.get(parId);
          const parBirth = (parent?.events || []).find(e => e.type === 'Naissance')?.place;
          if (parBirth && parBirth !== pBirth && this.coordinatesRegistry[parBirth]) {
            const line = L.polyline([this.coordinatesRegistry[parBirth], this.coordinatesRegistry[pBirth]], {
              color: accentBlue,
              weight: 2.5,
              opacity: 0.72,
              dashArray: '5, 6'
            });
            line.addTo(this.linesLayer);
          }
        });
      });

      if (bounds.length > 0) {
        this.mapInstance.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 });
      }
    }
  }
};

window.MapEngine = MapEngine;
