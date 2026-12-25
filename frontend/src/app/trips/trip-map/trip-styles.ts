import { setWorkerUrl, Map, type StyleSpecification } from 'maplibre-gl';

// The bundler moves MapLibre, so its worker is copied to /maplibre/ (angular.json assets).
setWorkerUrl('/maplibre/maplibre-gl-worker.mjs');

export type Theme = 'dark' | 'light';

export const THEMES: Record<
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

export function brightenLabels(map: Map): void {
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
