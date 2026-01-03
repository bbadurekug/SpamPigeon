import { inject, Injectable } from '@angular/core';
import { enviroment } from '../../../enviroments/enviroment';
import { HttpClient } from '@angular/common/http';
import { NestsEventsService } from './events/nests-events-service';
import { tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})

export class NestMembersService {
  private apiUrl = enviroment.apiUrl;
  private http = inject(HttpClient);
  private nestsEventsService = inject(NestsEventsService);

  deleteMember(nestId: number, userId: number) {
    return this.http.delete<void>(`${this.apiUrl}/nests/users`, { body: { nestId, userId }, withCredentials: true})
      .pipe(
        tap(() => this.nestsEventsService.notifyDataChange())
      )
  }
}
