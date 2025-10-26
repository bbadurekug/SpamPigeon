import { Injectable } from '@angular/core';
import { enviroment } from '../../../enviroments/enviroment';
import { Observable } from 'rxjs';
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

  constructor(private http: HttpClient) {}

  getUserChannels(id: number | null): Observable<Channel[]> {
    return this.http.get<Channel[]>(`${this.apiUrl}/users/${id}/channels`)
  }

}
