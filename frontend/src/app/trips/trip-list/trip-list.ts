import { Component, inject } from '@angular/core';
import { DecimalPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { TripApi } from '../trip-api';
import { consumption } from '../trip-stats';

@Component({
  imports: [DecimalPipe, DatePipe, RouterLink],
  selector: 'app-trip-list',
  templateUrl: './trip-list.html',
})
export class TripList {
  private readonly tripApi = inject(TripApi);

  protected readonly trips = toSignal(this.tripApi.list(), { initialValue: [] });
  protected readonly consumption = consumption;
}
