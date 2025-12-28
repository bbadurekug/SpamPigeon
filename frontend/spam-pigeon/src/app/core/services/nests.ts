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
      v: this.nestsEventsService.version()
    }),

    stream: ({ params }) => {
      if (!params.userId) return of([]);

      return this.http.get<Nest[]>(`${this.apiUrl}/nests`, {
        params: { members: params.userId.toString() }, withCredentials: true
      })
    }
  });

  addNest(ownerId: number | null, nestName: string, nestImageData: string | null): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/nests`, { ownerId, nestName, nestImageData }, { withCredentials: true })
    .pipe(
      tap(() => this.nestsEventsService.notifyDataChange())
    )
  }

}
