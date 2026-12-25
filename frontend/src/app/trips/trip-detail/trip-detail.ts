import { Component, inject, input } from '@angular/core';
import { DatePipe, DecimalPipe, PercentPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { rxResource } from '@angular/core/rxjs-interop';
import { TripApi } from '../trip-api';
import { TripMap } from '../trip-map/trip-map';
import { consumption, evShare } from '../trip-stats';

@Component({
  imports: [DatePipe, DecimalPipe, PercentPipe, RouterLink, TripMap],
  selector: 'app-trip-detail',
  templateUrl: './trip-detail.html',
})
export class TripDetail {
  private readonly tripApi = inject(TripApi);

  readonly id = input.required<string>();

  protected readonly trip = rxResource({
    params: () => this.id(),
    stream: ({ params: id }) => this.tripApi.get(id),
  });

  protected readonly consumption = consumption;
  protected readonly evShare = evShare;
}
