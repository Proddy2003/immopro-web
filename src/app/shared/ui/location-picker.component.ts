import { AfterViewInit, Component, ElementRef, OnDestroy, output, viewChild } from '@angular/core';
import * as L from 'leaflet';

@Component({
  selector: 'ui-location-picker',
  standalone: true,
  template: `<div #carte class="h-full w-full rounded-xl z-0 cursor-crosshair"></div>`,
})
export class LocationPickerComponent implements AfterViewInit, OnDestroy {
  /** Émet {lat, lng} à chaque clic sur la carte */
  readonly positionChoisie = output<{ lat: number; lng: number }>();

  private readonly conteneur = viewChild.required<ElementRef<HTMLDivElement>>('carte');
  private map?: L.Map;
  private marqueur?: L.Marker;

  ngAfterViewInit(): void {
    this.map = L.map(this.conteneur().nativeElement, {
      center: [14.7167, -17.4677], // Dakar
      zoom: 12,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
    }).addTo(this.map);

    this.map.on('click', (e: L.LeafletMouseEvent) => {
      const icone = L.divIcon({
        className: '',
        html: `<div style="background:#2563EB;width:18px;height:18px;border-radius:50%;
                 border:3px solid #fff;box-shadow:0 2px 8px rgb(30 58 138/.45)"></div>`,
        iconAnchor: [9, 9],
      });

      if (this.marqueur) this.marqueur.setLatLng(e.latlng);
      else this.marqueur = L.marker(e.latlng, { icon: icone }).addTo(this.map!);

      this.positionChoisie.emit({ lat: e.latlng.lat, lng: e.latlng.lng });
    });
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }
}
