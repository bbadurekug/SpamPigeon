import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { enviroment } from '../../../enviroments/enviroment';
import { NestsEventsService } from './events/nests-events-service';
import { of, tap } from 'rxjs';
import { NestTextChannel } from './nests';
import { rxResource } from '@angular/core/rxjs-interop';


@Injectable({
  providedIn: 'root'
})


export class Channels {
  private apiUrl = enviroment.apiUrl;
  private http = inject(HttpClient);
  private nestsEventsService = inject(NestsEventsService);

  readonly textChannelResource = rxResource({
    params: () => ({
      channelId: this.nestsEventsService.selectedChannel(),
      v: this.nestsEventsService.version()
    }),

    stream: ({ params }) => {
      if (!params.channelId) return of(null);
      return this.http.get<NestTextChannel>(`${this.apiUrl}/nests/text-channels/${params.channelId}`, { withCredentials: true });
    }
  })

  addChannel(nestId: number, name: string, channelType: string) {
    return this.http.post<void>(`${this.apiUrl}/nests/text-channels`, { nestId, name }, { withCredentials: true }).pipe(
      tap(() => this.nestsEventsService.notifyDataChange())
    );
  }

  modifyChannel(id: number, name: string) {
    return this.http.put<NestTextChannel>(`${this.apiUrl}/nests/text-channels`, { id, name }, { withCredentials: true }).pipe(
      tap(() => this.nestsEventsService.notifyDataChange())
    );
  }

  deleteChannel(id: number) {
    return this.http.delete<void>(`${this.apiUrl}/nests/text-channels/${id}`, {body: { id }, withCredentials: true }).pipe(
      tap(() => this.nestsEventsService.notifyDataChange())
    );
  }

}
