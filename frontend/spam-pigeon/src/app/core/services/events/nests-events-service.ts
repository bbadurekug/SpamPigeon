import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class NestsEventsService {
  private _version = signal(0);
  private _selectedNest = signal<number | null>(null);
  private _selectedTextChannel = signal<number | null>(null);
  private _selectedVoiceChannel = signal<number | null>(null);


  readonly version = this._version.asReadonly();
  readonly selectedNest = this._selectedNest.asReadonly();
  readonly selectedTextChannel = this._selectedTextChannel.asReadonly();
  readonly selectedVoiceChannel = this._selectedVoiceChannel.asReadonly();

  

  notifyDataChange() {
    this._version.update(v => v + 1);
  }

  changeSelectedNest(id: number | null) {
    this._selectedNest.set(id);
  }

  changeSelectedVoiceChannel(id: number | null) {
    this._selectedVoiceChannel.set(id);
  }

  changeSelectedTextChannel(id: number | null) {
    this._selectedTextChannel.set(id);
  }

}
