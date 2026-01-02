import { inject, Injectable } from '@angular/core';
import { enviroment } from '../../../enviroments/enviroment';
import { rxResource } from '@angular/core/rxjs-interop';
import { Observable, of, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Auth } from './auth';
import { NestsEventsService } from './events/nests-events-service';


export interface Nest {
  Id: number;
  Name: string;
  ImageData: string;
  OwnerId: number;
  Members: number[];
}


@Injectable({
  providedIn: 'root'
})

export class Nests {

  private apiUrl = enviroment.apiUrl;
  private http = inject(HttpClient);
  private auth = inject(Auth);
  private nestsEventsService = inject(NestsEventsService);

  readonly nestsResource = rxResource({
    params: () => ({
      userId: this.auth.getUserId(),
      v: this.nestsEventsService.nestsVersion()
    }),

    stream: ({ params }) => {
      if (!params.userId) return of([]);

      return this.http.get<Nest[]>(`${this.apiUrl}/nests`, {
        params: { memberId: params.userId.toString() }, withCredentials: true
      })
    }
  });

  readonly nestResource = rxResource({
    params: () => ({ nestId: this.nestsEventsService.selectedNest() }),
    stream: ({ params }) => {
      if (!params.nestId || params.nestId == null) return of(null);
      return this.http.get<Nest>(`${this.apiUrl}/nests/${params.nestId}`, {withCredentials: true});
    }
  });

  addNest(ownerId: number | null, nestName: string, nestImageData: string | null): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/nests`, { ownerId, nestName, nestImageData }, { withCredentials: true })
    .pipe(
      tap(() => this.nestsEventsService.notifyNestDataChange())
    )
  }

  joinToNest(joinCode: string): Observable<void> {
    const userId = this.auth.getUserId();
    return this.http.post<void>(`${this.apiUrl}/nests/join`, { userId, joinCode }, {withCredentials: true})
    .pipe(
      tap(() => this.nestsEventsService.notifyNestDataChange())
    );
  }

}
