import { inject, Injectable, signal } from '@angular/core';
import { enviroment } from '../../../enviroments/enviroment';
import { Observable, tap } from 'rxjs';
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
  settingsData = signal<ISettings | null>(null);

  private http = inject(HttpClient)

  //nie jest pewien, czy tak jest OK

  getUserSettings(id: number): void {
    this.http.get<ISettings>(`${this.apiUrl}/users/${id}/settings`).subscribe(settings => this.settingsData.set(settings));
  }

  updateUserSettings(newSettings: ISettings): Observable<ISettings> {
    return this.http.put<ISettings>(`${this.apiUrl}/users/${newSettings.OwnerId}/settings`, newSettings);
  }

}

