import { Component, inject } from '@angular/core';
import { TripApi } from '../trip-api';
import { toSignal } from '@angular/core/rxjs-interop';
import { TripSummary } from '../trip.model';
import { DecimalPipe, DatePipe } from '@angular/common';

@Component({
  imports: [DecimalPipe, DatePipe],
  selector: 'app-trip-list',
  templateUrl: './trip-list.html',
})
export class TripList {
  private readonly tripApi = inject(TripApi);

  protected readonly trips = toSignal(this.tripApi.list(), { initialValue: [] });

  protected consumption(trip: TripSummary): number | null {
    if (trip.distanceKm < 0.5 || trip.fuelSource === 'NONE') {
      return null;
    }
    return (trip.fuelUsedLitres / trip.distanceKm) * 100;
  }
}
