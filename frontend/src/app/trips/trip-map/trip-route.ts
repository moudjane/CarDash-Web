import { type ExpressionSpecification, LngLatBounds } from 'maplibre-gl';
import type { Feature, FeatureCollection, LineString, Point } from 'geojson';
import { TripPoint } from '../trip.model';

const MOVING_KMH = 3;
const ENGINE_ON_RPM = 200;
const MIN_STRETCH = 5;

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

export function endsOf(
  points: TripPoint[],
): FeatureCollection<Point, { end: 'start' | 'arrival' }> {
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

export function boundsOf(points: TripPoint[]): LngLatBounds {
  const bounds = new LngLatBounds();
  for (const p of points) {
    bounds.extend([p.lon!, p.lat!]);
  }
  return bounds;
}

export type ColorBy = 'mode' | 'power' | 'speed' | 'fuel';

export function colorFor(by: ColorBy, ev: string, engine: string): ExpressionSpecification {
  switch (by) {
    case 'mode':
      return ['case', ['get', 'electric'], ev, engine];
    case 'speed':
      return [
        'interpolate',
        ['linear'],
        ['get', 'speed'],
        0,
        '#3b82f6',
        30,
        '#a3e635',
        50,
        '#facc15',
        70,
        '#ef4444',
        90,
        '#ec4899',
        110,
        '#a855f7',
        130,
        '#6d28d9',
      ];
    case 'power':
      return [
        'interpolate',
        ['linear'],
        ['get', 'kw'],
        -15,
        '#3b82f6',
        0,
        '#9ca3af',
        8,
        '#facc15',
        15,
        '#ef4444',
      ];
    case 'fuel':
      return ['interpolate', ['linear'], ['get', 'fuel'], 0, '#4b5563', 2, '#fb923c', 6, '#ef4444'];
  }
}

export interface SegmentProps {
  electric: boolean;
  speed: number;
  kw: number;
  fuel: number;
  /** Seconds since the start of the trip. */
  elapsed: number;
}

export function toSegments(points: TripPoint[]): FeatureCollection<LineString, SegmentProps> {
  const electric = smooth(modes(points));
  const features: Feature<LineString, SegmentProps>[] = [];

  for (let i = 0; i < points.length - 1; i++) {
    const p = points[i];
    const next = points[i + 1];

    features.push({
      type: 'Feature',
      properties: {
        electric: electric[i],
        speed: p.speed ?? 0,
        kw: p.kw ?? 0,
        fuel: p.fuelRate ?? 0,
        elapsed: p.t - points[0].t,
      },
      geometry: {
        type: 'LineString',
        coordinates: [
          [p.lon!, p.lat!],
          [next.lon!, next.lat!],
        ],
      },
    });
  }

  return { type: 'FeatureCollection', features: features };
}
