import { inject, Injectable } from '@angular/core';
import { enviroment } from '../../../enviroments/enviroment';
import { rxResource } from '@angular/core/rxjs-interop';
import { Observable, of, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Auth } from './auth';
import { NestsEventsService } from './events/nests-events-service';

export interface NestUser {
  NestId: number;
  UserId: number;
  JoinedAt: string;
}

export interface NestTextChannel {
  Id: number;
  NestId: number;
  Name: string;
}


export interface Nest {
  Id: number;
  Name: string;
  OwnerId: number;
  ImageData: string;
  CreatedAt: string;
  JoinCode: string;
  Members: NestUser[];
  TextChannels: NestTextChannel[]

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
        params: { memberId: params.userId.toString() }, withCredentials: true
      })
    }
  });

  readonly nestResource = rxResource({
    params: () => ({ 
      nestId: this.nestsEventsService.selectedNest(),
      v: this.nestsEventsService.version() 
    }),
    stream: ({ params }) => {
      if (!params.nestId || params.nestId == null) return of(null);
      return this.http.get<Nest>(`${this.apiUrl}/nests/${params.nestId}`, {withCredentials: true});
    }
  });

  addNest(ownerId: number | null, nestName: string, nestImageData: string | null): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/nests`, { ownerId, nestName, nestImageData }, { withCredentials: true })
    .pipe(
      tap(() => this.nestsEventsService.notifyDataChange())
    )
  }

  joinToNest(joinCode: string): Observable<void> {
    const userId = this.auth.getUserId();
    return this.http.post<void>(`${this.apiUrl}/nests/users`, { userId, joinCode }, {withCredentials: true})
    .pipe(
      tap(() => this.nestsEventsService.notifyDataChange())
    );
  }

  modifyNest(id: number, ownerId: number | null, name: string | null, imageData: string | null) {
    return this.http.put<void>(`${this.apiUrl}/nests/`, {id, name, ownerId, imageData}, {withCredentials: true})
    .pipe(
      tap(() => this.nestsEventsService.notifyDataChange())
    );
  }

}
