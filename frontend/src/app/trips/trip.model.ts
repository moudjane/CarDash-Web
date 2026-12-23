export interface TripPoint {
  t: number;
  speed: number | null;
  kw: number | null;
  soc: number | null;
  rpm: number | null;
  fuelRate: number | null;
  lat: number | null;
  lon: number | null;
}

export interface TripSummary {
  id: string;
  startedAt: string;
  endedAt: string;
  distanceKm: number;
  movingSeconds: number;
  evSeconds: number;
  evKm: number;
  engineSeconds: number;
  maxSpeed: number;
  fuelUsedLitres: number;
  kwhOut: number;
  kwhRegen: number;
  maxKw: number;
  maxRegenKw: number;
  fuelSource: 'MAF' | 'TANK' | 'NONE';
  fuelStartPct: number | null;
  fuelEndPct: number | null;
  socStart: number | null;
  socEnd: number | null;
  socMin: number | null;
  socMax: number | null;
  coolantMax: number | null;
  hvTempMax: number | null;
  ambient: number | null;
}

export interface TripDetail extends TripSummary {
  points: TripPoint[];
}
