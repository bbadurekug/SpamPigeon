import { inject, Injectable } from '@angular/core';
import { enviroment } from '../../../enviroments/enviroment';
import { NestsEventsService } from './events/nests-events-service';
import { rxResource } from '@angular/core/rxjs-interop';
import { of, tap } from 'rxjs';
import { NestVoiceChannel } from './nests';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})

export class VoiceChannelsService {
  
  private apiUrl = enviroment.apiUrl;
  private http = inject(HttpClient);
  private nestsEventsService = inject(NestsEventsService);

  readonly channelResource = rxResource({
    params: () => ({
      channelId: this.nestsEventsService.selectedVoiceChannel(),
      v: this.nestsEventsService.version()
    }),

    stream: ({ params }) => {
      if (!params.channelId) return of(null);
      return this.http.get<NestVoiceChannel>(`${this.apiUrl}/nests/voice-channels/${params.channelId}`, { withCredentials: true });
    }
  });
  
  addChannel(nestId: number, name: string) {
    return this.http.post<void>(`${this.apiUrl}/nests/voice-channels`, { nestId, name }, { withCredentials: true }).pipe(
      tap(() => this.nestsEventsService.notifyDataChange())
    );
  }

  modifyChannel(id: number, name: string) {
    return this.http.put<NestVoiceChannel>(`${this.apiUrl}/nests/voice-channels`, { id, name }, { withCredentials: true }).pipe(
      tap(() => this.nestsEventsService.notifyDataChange())
    );
  }

  deleteChannel(id: number) {
    return this.http.delete<void>(`${this.apiUrl}/nests/voice-channels/${id}`, {body: { id }, withCredentials: true }).pipe(
      tap(() => this.nestsEventsService.notifyDataChange())
    );
  }
}
