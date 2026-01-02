import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { enviroment } from '../../../enviroments/enviroment';
import { NestsEventsService } from './events/nests-events-service';
import { rxResource } from '@angular/core/rxjs-interop';
import { of, tap } from 'rxjs';

export interface Channel {
  Id: number;
  NestId: number;
  Name: string;
}

@Injectable({
  providedIn: 'root'
})


export class Channels {
  private apiUrl = enviroment.apiUrl;
  private http = inject(HttpClient);
  private nestsEventsService = inject(NestsEventsService);


  addChannel(nestId: number, name: string, channelType: string) {
    // if (channelType === 'text') {
    return this.http.post<void>(`${this.apiUrl}/nests/text-channels`, { nestId, name }, { withCredentials: true }).pipe(
      tap(() => this.nestsEventsService.notifyDataChange())
    )
  }
}
