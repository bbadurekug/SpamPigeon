import { Injectable } from '@angular/core';
import { enviroment } from '../../../enviroments/enviroment';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';



export interface Channel {
  Id: number;
  Name: string;
  ImageData: string;
  OwnerId: number;
  Members: number[];
}


@Injectable({
  providedIn: 'root'
})

export class Channels {

  private apiUrl = enviroment.apiUrl;

  private userChannelSubject = new BehaviorSubject<Channel[]>([]);
  public userChannels$ = this.userChannelSubject.asObservable();

  constructor(private http: HttpClient) {}

  getUserChannels(id: number | null): Observable<Channel[]> {
    return this.http.get<Channel[]>(`${this.apiUrl}/users/${id}/channels`)
      .pipe(
        tap(channels => this.userChannelSubject.next(channels))
    );
  }

  addChannel(id: number | null, channelName: string, channelImageData: string | null): Observable<Channel> {
    return this.http.post<Channel>(`${this.apiUrl}/users/${id}/channels`, { channelName, channelImageData }).pipe(
      tap(() => {
        this.getUserChannels(id).subscribe();
      })
    );
  }

}
