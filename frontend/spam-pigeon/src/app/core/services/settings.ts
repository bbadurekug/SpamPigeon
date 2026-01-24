import { Injectable } from '@angular/core';
import { enviroment } from '../../../enviroments/enviroment';
import { BehaviorSubject, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';

export interface ISettingsJSON {
  TestFeature1: boolean,
  TestFeature2: boolean
}

export interface ISettings {
  Id: number;
  OwnerId: number;
  Settings : ISettingsJSON
}

@Injectable({
  providedIn: 'root'
})
export class Settings {
  
  private apiUrl = enviroment.apiUrl;
  private settingsData = new BehaviorSubject<Settings | null>(null);

  constructor(private http: HttpClient) {}

  getUserSettings(id: Number | null): Observable<ISettings[]> {
    return this.http.get<ISettings[]>(`${this.apiUrl}/users/${id}/settings`);
  }

  updateUserSettings(newSettings: ISettings): Observable<ISettings> {
    return this.http.put<ISettings>(`${this.apiUrl}/users/${newSettings.OwnerId}/settings`, newSettings);
  }

}

