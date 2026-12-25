import { LngLatBounds } from 'maplibre-gl';
import type { Feature, FeatureCollection, LineString, Point, Position } from 'geojson';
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

export function toRoute(points: TripPoint[]): FeatureCollection<LineString, { electric: boolean }> {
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
