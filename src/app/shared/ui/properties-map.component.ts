import { AfterViewInit, Component, ElementRef, OnDestroy, input, viewChild } from '@angular/core';
import * as L from 'leaflet';

export interface MapMarkerData {
  titre: string;
  prix: number;
  image: string;
  lat: number;
  lng: number;
}

@Component({
  selector: 'ui-properties-map',
  standalone: true,
  template: `<div #carte class="h-full w-full rounded-xl z-0"></div>`,
})
export class PropertiesMapComponent implements AfterViewInit, OnDestroy {
  readonly marqueurs = input.required<MapMarkerData[]>();
  private readonly conteneur = viewChild.required<ElementRef<HTMLDivElement>>('carte');
  private map?: L.Map;

  ngAfterViewInit(): void {
    // Centre : Dakar
    this.map = L.map(this.conteneur().nativeElement, {
      center: [14.7167, -17.4677],
      zoom: 12,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
    }).addTo(this.map);

    for (const m of this.marqueurs()) {
      // Marqueur personnalisé : le prix sur une pastille bleue
      const icone = L.divIcon({
        className: '',
        html: `<div style="background:#2563EB;color:#fff;font:700 11px Inter,sans-serif;
                 padding:5px 10px;border-radius:999px;white-space:nowrap;
                 box-shadow:0 2px 8px rgb(30 58 138/.35)">
                 ${(m.prix / 1_000_000).toFixed(0)} M</div>`,
        iconAnchor: [30, 15],
      });

      L.marker([m.lat, m.lng], { icon: icone }).addTo(this.map).bindPopup(`
          <div style="font-family:Inter,sans-serif;width:190px">
            <img src="${m.image}" style="width:100%;height:90px;object-fit:cover;
                 border-radius:10px" />
            <p style="font-weight:700;margin:8px 0 2px;font-size:13px">${m.titre}</p>
            <p style="color:#2563EB;font-weight:800;margin:0;font-size:13px">
              ${new Intl.NumberFormat('fr-FR').format(m.prix)} FCFA</p>
          </div>
        `);
    }
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }
}
