import { TripSummary } from './trip.model';

export function consumption(trip: TripSummary): number | null {
  if (trip.distanceKm < 0.5 || trip.fuelSource === 'NONE') {
    return null;
  }
  return (trip.fuelUsedLitres / trip.distanceKm) * 100;
}

export function evShare(trip: TripSummary): number {
  return trip.distanceKm > 0 ? trip.evKm / trip.distanceKm : 0;
}
