import { inject, Injectable, signal } from '@angular/core';
import { enviroment } from '../../../enviroments/enviroment';
import { Observable, tap } from 'rxjs';
import { HttpClient, HttpRequest, httpResource } from '@angular/common/http';

export interface ISettingsJSON {
  TestFeature1: boolean,
  TestFeature2: number,
  TestFeature3: string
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
  settingsData = signal<ISettings | null>(null);

  private http = inject(HttpClient)

  getUserSettings(id: number): Observable<ISettings> {
    return this.http.get<ISettings>(`${this.apiUrl}/users/${id}/settings`);
  }

  userSettingsResource = (id : number) => httpResource<ISettings>(
    () => `${this.apiUrl}/users/${id}/settings`
  );

  updateUserSettings(newSettings: ISettings): Observable<ISettings> {
    return this.http.put<ISettings>(`${this.apiUrl}/users/${newSettings.OwnerId}/settings`, newSettings);
  }

}

