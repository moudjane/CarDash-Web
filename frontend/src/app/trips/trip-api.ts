import { Service, inject } from '@angular/core';
import { TripSummary, TripDetail } from './trip.model';
import { HttpClient } from '@angular/common/http';

@Service()
export class TripApi {
  private readonly http = inject(HttpClient);

  list() {
    return this.http.get<TripSummary[]>('/api/trips');
  }

  get(id: string) {
    return this.http.get<TripDetail>(`/api/trips/${id}`);
  }
}
