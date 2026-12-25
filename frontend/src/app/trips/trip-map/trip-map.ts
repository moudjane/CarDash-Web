import {
  Component,
  DestroyRef,
  LOCALE_ID,
  ElementRef,
  afterNextRender,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { Map, Popup } from 'maplibre-gl';
import type { FeatureCollection, LineString, Point } from 'geojson';
import { TripPoint } from '../trip.model';
import {
  boundsOf,
  colorFor,
  endsOf,
  toSegments,
  type ColorBy,
  type SegmentProps,
} from './trip-route';
import { THEMES, type Theme, brightenLabels } from './trip-styles';

const PITCH_3D = 60;
const BEARING_3D = -20;

@Component({
  selector: 'app-trip-map',
  templateUrl: './trip-map.html',
})
export class TripMap {
  readonly points = input.required<TripPoint[]>();

  protected readonly theme = signal<Theme>('dark');
  protected readonly is3d = signal(false);
  protected readonly colorBy = signal<ColorBy>('mode');

  private readonly container = viewChild.required<ElementRef<HTMLDivElement>>('container');
  private map?: Map;

  protected readonly fullscreen = signal(false);
  protected readonly text = {
    fullscreen: $localize`:@@map.fullscreen:Full screen`,
    exitFullscreen: $localize`:@@map.exitFullscreen:Exit full screen`,
    exitFullscreenHint: $localize`:@@map.exitFullscreenHint:Exit full screen (Esc)`,
  };
  private readonly frame = viewChild.required<ElementRef<HTMLDivElement>>('frame');

  protected toggleFullscreen(): void {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void this.frame().nativeElement.requestFullscreen();
    }
  }

  protected toggle3d(): void {
    const on = !this.is3d();
    this.is3d.set(on);
    this.map?.easeTo({ pitch: on ? PITCH_3D : 0, bearing: on ? BEARING_3D : 0, duration: 1000 });
  }

  protected setTheme(theme: Theme): void {
    if (theme === this.theme()) {
      return;
    }
    this.theme.set(theme);
    this.map?.setStyle(THEMES[theme].url);
  }

  protected setColorBy(by: ColorBy): void {
    this.colorBy.set(by);
    this.map?.setPaintProperty('route', 'line-color', routeColor(by));
  }

  constructor() {
    const destroyRef = inject(DestroyRef);
    const locale = inject(LOCALE_ID);

    afterNextRender(() => {
      const located = this.points().filter((p) => p.lat !== null && p.lon !== null);
      if (located.length < 2) {
        return;
      }
      const route = toSegments(located);
      const ends = endsOf(located);

      const map = new Map({
        container: this.container().nativeElement,
        style: THEMES[this.theme()].url,
        bounds: boundsOf(located),
        fitBoundsOptions: { padding: 48 },
        attributionControl: { compact: true },
        cooperativeGestures: true,
        locale: {
          'CooperativeGesturesHandler.WindowsHelpText': $localize`:@@map.zoomWindows:Use Ctrl + scroll to zoom`,
          'CooperativeGesturesHandler.MacHelpText': $localize`:@@map.zoomMac:Use ⌘ + scroll to zoom`,
          'CooperativeGesturesHandler.MobileHelpText': $localize`:@@map.zoomMobile:Use two fingers to move the map`,
        },
      });
      this.map = map;
      destroyRef.onDestroy(() => map.remove());

      const onFullscreen = () => {
        const on = document.fullscreenElement === this.frame().nativeElement;
        this.fullscreen.set(on);
        if (on) {
          map.cooperativeGestures.disable();
        } else {
          map.cooperativeGestures.enable();
        }
      };
      document.addEventListener('fullscreenchange', onFullscreen);
      destroyRef.onDestroy(() => document.removeEventListener('fullscreenchange', onFullscreen));

      showValuesOnHover(map, locale);

      // 'style.load' also fires after each setStyle, which drops our layers.
      map.on('style.load', () =>
        drawOverlays(map, THEMES[this.theme()], this.colorBy(), route, ends),
      );
    });
  }
}

function drawOverlays(
  map: Map,
  theme: (typeof THEMES)[Theme],
  colorBy: ColorBy,
  route: FeatureCollection<LineString, SegmentProps>,
  ends: FeatureCollection<Point, { end: 'start' | 'arrival' }>,
): void {
  if (theme.brighten) {
    brightenLabels(map);
  }
  for (const id of ['poi_transit', 'airport']) {
    if (map.getLayer(id)) {
      map.setLayoutProperty(id, 'visibility', 'none');
    }
  }
  if (!map.getLayer('building-3d')) {
    // Below the labels, or the buildings hide the names.
    const firstLabel = map.getStyle().layers.find((layer) => layer.type === 'symbol')?.id;
    map.addLayer(
      {
        id: 'building-3d',
        type: 'fill-extrusion',
        source: 'openmaptiles',
        'source-layer': 'building',
        minzoom: 13,
        filter: ['!', ['has', 'hide_3d']],
        paint: {
          'fill-extrusion-base': ['get', 'render_min_height'],
          'fill-extrusion-height': ['get', 'render_height'],
          'fill-extrusion-color': theme.building,
          'fill-extrusion-opacity': 0.9,
        },
      },
      firstLabel,
    );
  }

  map.addSource('route', { type: 'geojson', data: route });
  map.addLayer({
    id: 'route-casing',
    type: 'line',
    source: 'route',
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': theme.edge, 'line-width': 9 },
  });
  // Invisible and wider than the route: easier to hover.
  map.addLayer({
    id: 'route-hover',
    type: 'line',
    source: 'route',
    paint: { 'line-color': '#000000', 'line-opacity': 0, 'line-width': 18 },
  });
  map.addLayer({
    id: 'route',
    type: 'line',
    source: 'route',
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: {
      'line-width': 5,
      'line-color': routeColor(colorBy),
    },
  });

  map.addSource('ends', { type: 'geojson', data: ends });
  map.addLayer({
    id: 'ends',
    type: 'circle',
    source: 'ends',
    paint: {
      'circle-radius': 6,
      'circle-color': ['match', ['get', 'end'], 'start', theme.edge, theme.marker],
      'circle-stroke-color': theme.marker,
      'circle-stroke-width': 2.5,
    },
  });
}

function routeColor(by: ColorBy) {
  return colorFor(by, cssColor('--color-ev'), cssColor('--color-engine'));
}

function cssColor(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/** A bubble with the segment's values under the mouse: speed, power, fuel, mode and time. */
function showValuesOnHover(map: Map, locale: string): void {
  const popup = new Popup({ closeButton: false, closeOnClick: false, offset: 12 });
  const number = (value: number, digits: number) =>
    value.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const electric = $localize`:@@map.hover.electric:Electric`;
  const engine = $localize`:@@map.hover.engine:Petrol`;

  map.on('mousemove', 'route-hover', (e) => {
    const p = e.features?.[0]?.properties as SegmentProps | undefined;
    if (!p) {
      return;
    }
    const minutes = Math.floor(p.elapsed / 60);
    const seconds = String(Math.floor(p.elapsed % 60)).padStart(2, '0');
    map.getCanvas().style.cursor = 'pointer';
    popup
      .setLngLat(e.lngLat)
      .setText(
        `${minutes}:${seconds} · ${number(p.speed, 0)} km/h · ${number(p.kw, 1)} kW · ` +
          `${number(p.fuel, 1)} L/h · ${p.electric ? electric : engine}`,
      )
      .addTo(map);
  });
  map.on('mouseleave', 'route-hover', () => {
    map.getCanvas().style.cursor = '';
    popup.remove();
  });
}
