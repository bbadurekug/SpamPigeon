import { computed, inject, Injectable } from '@angular/core';
import { enviroment } from '../../../enviroments/enviroment';
import { rxResource } from '@angular/core/rxjs-interop';
import { Observable, of, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Auth } from './auth';
import { NestsEventsService } from './events/nests-events-service';
import { ModifyNestPayload } from '../../features/home/dialogs/settings-nest-dialog/settings-nest-dialog';

export interface NestUser {
  nestId: number;
  userId: number;
  joinedAt: string;
}

export interface NestUserViewModel extends NestUser {
  nick: string;
  displayedName: string;
  imageData: string;
}

export interface NestTextChannel {
  id: number;
  nestId: number;
  name: string;
}

export interface NestVoiceChannel {
  id: number;
  nestId: number;
  name: string;
}

interface BaseNest<TMember> {
  id: number;
  name: string;
  ownerId: number;
  imageData: string;
  createdAt: string;
  joinCode: string;
  members: TMember[];
  textChannels: NestTextChannel[];
  voiceChannels: NestVoiceChannel[];
}

export type Nest = BaseNest<NestUser>;

export type NestViewModel = BaseNest<NestUserViewModel>;

export type ChannelType = 'TEXT' | 'VOICE';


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
      return this.http.get<NestViewModel>(`${this.apiUrl}/nests/${params.nestId}`, { withCredentials: true });
    }
  });

  readonly firstChatId = computed<number | null>(() => {
    const nestsResourceData = this.nestsResource.value();
    
    if (!nestsResourceData) return null;

    const selectedNestResource = nestsResourceData.find(n => n.id == this.nestsEventsService.selectedNest());

    if (!selectedNestResource) return null;

    const nestTextChannels = selectedNestResource.textChannels;

    if (!nestTextChannels) return null;

    const nestTextChannelsIds = nestTextChannels.map(c => c.id).sort((a, b) => {
        return a - b;
      }) ?? [];

    if (!nestTextChannelsIds) return null;


    return nestTextChannelsIds[0];
  });

  addNest( name: string, ownerId: number | null, imageData: string | null): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/nests`, { name, ownerId, imageData }, { withCredentials: true })
    .pipe(
      tap(() => this.nestsEventsService.notifyDataChange())
    )
  }

  joinToNest(joinCode: string): Observable<void> {
    const userId = this.auth.getUserId();
    return this.http.post<void>(`${this.apiUrl}/nests/users`, { userId, joinCode }, { withCredentials: true })
    .pipe(
      tap(() => this.nestsEventsService.notifyDataChange())
    );
  }

  modifyNest(payload: ModifyNestPayload) {
    return this.http.put<Nest>(`${this.apiUrl}/nests/`, payload, { withCredentials: true })
    .pipe(
      tap(() => this.nestsEventsService.notifyDataChange())
    );
  }

  deleteNest(nestId: number) {
    return this.http.delete<void>(`${this.apiUrl}/nests/${nestId}`, { withCredentials: true })
    .pipe(
      tap(() => this.nestsEventsService.notifyDataChange())
    )
  }

}
