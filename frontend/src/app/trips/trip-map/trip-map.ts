import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { LngLatBounds, Map, setWorkerUrl, type StyleSpecification } from 'maplibre-gl';
import type { Feature, FeatureCollection, LineString, Point, Position } from 'geojson';
import { TripPoint } from '../trip.model';

// The bundler moves MapLibre, so its worker is copied to /maplibre/ (angular.json assets).
setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');

type Theme = 'dark' | 'light';

const THEMES: Record<
  Theme,
  { url: string; edge: string; marker: string; building: string; brighten: boolean }
> = {
  dark: {
    url: 'https://tiles.openfreemap.org/styles/dark',
    edge: '#000000',
    marker: '#ededed',
    building: '#1c1c1c',
    brighten: true,
  },
  light: {
    url: 'https://tiles.openfreemap.org/styles/liberty',
    edge: '#ffffff',
    marker: '#111111',
    building: 'hsl(35, 8%, 85%)',
    brighten: false,
  },
};

const MOVING_KMH = 3;
const ENGINE_ON_RPM = 200;

const MIN_STRETCH = 5;

const PITCH_3D = 60;
const BEARING_3D = -20;

const BUTTON =
  'px-3 py-1 text-sm text-fg hover:bg-fg hover:text-bg aria-pressed:bg-fg aria-pressed:text-bg';

@Component({
  selector: 'app-trip-map',
  template: `
    <div #frame class="relative bg-bg">
      <div
        #container
        class="w-full border border-dashed border-line"
        [class]="fullscreen() ? 'h-screen' : 'h-[28rem]'"
      ></div>
      <div class="absolute top-3 right-3 flex border border-line bg-bg/80 backdrop-blur">
        <button
          type="button"
          (click)="setTheme('dark')"
          [attr.aria-pressed]="theme() === 'dark'"
          class="${BUTTON}"
          i18n="@@map.dark"
        >
          Dark
        </button>
        <button
          type="button"
          (click)="setTheme('light')"
          [attr.aria-pressed]="theme() === 'light'"
          class="${BUTTON}"
          i18n="@@map.light"
        >
          Light
        </button>
        <button
          type="button"
          (click)="toggle3d()"
          [attr.aria-pressed]="is3d()"
          class="${BUTTON} border-l border-line"
        >
          3D
        </button>
        <button
          type="button"
          (click)="toggleFullscreen()"
          [attr.aria-label]="fullscreen() ? text.exitFullscreen : text.fullscreen"
          [title]="fullscreen() ? text.exitFullscreenHint : text.fullscreen"
          class="${BUTTON} border-l border-line"
        >
          {{ fullscreen() ? '✕' : '⛶' }}
        </button>
      </div>
    </div>
  `,
})
export class TripMap {
  readonly points = input.required<TripPoint[]>();

  protected readonly theme = signal<Theme>('dark');
  protected readonly is3d = signal(false);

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

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const located = this.points().filter((p) => p.lat !== null && p.lon !== null);
      if (located.length < 2) {
        return;
      }
      const route = toRoute(located);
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

      // 'style.load' also fires after each setStyle, which drops our layers.
      map.on('style.load', () => drawOverlays(map, THEMES[this.theme()], route, ends));
    });
  }
}

function drawOverlays(
  map: Map,
  theme: (typeof THEMES)[Theme],
  route: FeatureCollection<LineString, { electric: boolean }>,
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
  const css = getComputedStyle(document.documentElement);
  const color = (name: string) => css.getPropertyValue(name).trim();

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
  map.addLayer({
    id: 'route',
    type: 'line',
    source: 'route',
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: {
      'line-width': 5,
      'line-color': ['case', ['get', 'electric'], color('--color-ev'), color('--color-engine')],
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

function modes(points: TripPoint[]): boolean[] {
  const out: boolean[] = [];
  let electric = true;
  for (const p of points) {
    if ((p.speed ?? 0) >= MOVING_KMH) {
      electric = p.rpm !== null && p.rpm < ENGINE_ON_RPM;
    }
    out.push(electric);
  }
  return out;
}

function smooth(modes: boolean[]): boolean[] {
  const out = [...modes];
  let start = 0;
  while (start < out.length) {
    let end = start;
    while (end + 1 < out.length && out[end + 1] === out[start]) end++;
    const inside = start > 0 && end < out.length - 1;
    if (inside && end - start + 1 < MIN_STRETCH && out[start - 1] === out[end + 1]) {
      out.fill(out[start - 1], start, end + 1);
      start = Math.max(0, start - 1);
      while (start > 0 && out[start - 1] === out[start]) start--;
      continue;
    }
    start = end + 1;
  }
  return out;
}

function toRoute(points: TripPoint[]): FeatureCollection<LineString, { electric: boolean }> {
  const electric = smooth(modes(points));
  const features: Feature<LineString, { electric: boolean }>[] = [];

  points.forEach((p, i) => {
    const coord: Position = [p.lon!, p.lat!];
    const last = features.at(-1);
    if (last && last.properties.electric === electric[i]) {
      last.geometry.coordinates.push(coord);
    } else {
      const start = last ? [last.geometry.coordinates.at(-1)!] : [];
      features.push({
        type: 'Feature',
        properties: { electric: electric[i] },
        geometry: { type: 'LineString', coordinates: [...start, coord] },
      });
    }
  });
  return { type: 'FeatureCollection', features };
}

function endsOf(points: TripPoint[]): FeatureCollection<Point, { end: 'start' | 'arrival' }> {
  const at = (
    p: TripPoint,
    end: 'start' | 'arrival',
  ): Feature<Point, { end: 'start' | 'arrival' }> => ({
    type: 'Feature',
    properties: { end },
    geometry: { type: 'Point', coordinates: [p.lon!, p.lat!] },
  });
  return {
    type: 'FeatureCollection',
    features: [at(points[0], 'start'), at(points.at(-1)!, 'arrival')],
  };
}

function boundsOf(points: TripPoint[]): LngLatBounds {
  const bounds = new LngLatBounds();
  for (const p of points) {
    bounds.extend([p.lon!, p.lat!]);
  }
  return bounds;
}

function brightenLabels(map: Map): void {
  for (const layer of map.getStyle().layers) {
    if (layer.type !== 'symbol') {
      continue;
    }
    if (layer.id.startsWith('place_')) {
      const big = /city|town|state|country/.test(layer.id);
      map.setPaintProperty(layer.id, 'text-color', big ? '#ededed' : '#a1a1a1');
      map.setPaintProperty(layer.id, 'text-halo-color', '#000000');
      map.setPaintProperty(layer.id, 'text-halo-width', 1.5);
    } else if (layer.id.startsWith('highway_name')) {
      map.setPaintProperty(layer.id, 'text-color', '#8a8a8a');
    } else if (layer.id === 'water_name') {
      map.setPaintProperty(layer.id, 'text-color', '#5a7aa8');
      map.setPaintProperty(layer.id, 'text-halo-color', '#000000');
    }
  }

  void addLibertyLabels(map);
}

const LIBERTY_LABELS = ['poi_r20', 'poi_r7', 'poi_r1', 'highway-shield-non-us'];

let libertyStyle: Promise<StyleSpecification> | undefined;

async function addLibertyLabels(map: Map): Promise<void> {
  libertyStyle ??= fetch(THEMES.light.url).then((response) => response.json());
  const style = await libertyStyle;
  for (const id of LIBERTY_LABELS) {
    const layer = style.layers.find((l) => l.id === id);
    // The style may have changed while Liberty was downloading.
    if (layer?.type !== 'symbol' || map.getLayer(id) || !map.getSource('openmaptiles')) {
      continue;
    }
    map.addLayer(
      {
        ...layer,
        paint: {
          ...layer.paint,
          'text-color': '#a1a1a1',
          'text-halo-color': '#000000',
        },
      },
      map.getLayer('route-casing') ? 'route-casing' : undefined,
    );
  }
}
