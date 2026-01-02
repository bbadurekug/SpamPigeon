import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { enviroment } from '../../../enviroments/enviroment';
import { NestsEventsService } from './events/nests-events-service';
import { rxResource } from '@angular/core/rxjs-interop';
import { of, tap } from 'rxjs';

export interface Channel {
  NestId: number;
  Name: string;
  Type: string;
}

@Injectable({
  providedIn: 'root'
})


export class Channels {
  private apiUrl = enviroment.apiUrl;
  private http = inject(HttpClient);
  private nestsEventsService = inject(NestsEventsService);

  readonly channelsResource = rxResource({
    params: () => ({
      nestId: this.nestsEventsService.selectedNest(),
      v : this.nestsEventsService.channelsVersion()
    }),
    stream: ({ params }) => {
      if (!params.nestId) return of(null);
      return this.http.get<Channel[]>(`${this.apiUrl}/nests/${params.nestId}/channels`, {withCredentials: true});
    }
  });

  addChannel(nestId: number, channelName: string, channelType: string) {
    return this.http.post<void>(`${this.apiUrl}/nests/${nestId}/channels`, { channelName, channelType }, { withCredentials: true }).pipe(
      tap(() => this.nestsEventsService.notifyChannelDataChange())
    )
  }
}
