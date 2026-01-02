import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class NestsEventsService {
  private _version = signal(0);
  private _selectedNest = signal<number | null>(null);
  private _selectedChannel = signal<number | null>(null);

  readonly version = this._version.asReadonly();
  readonly selectedNest = this._selectedNest.asReadonly();
  readonly selectedChannel = this._selectedChannel.asReadonly();

  notifyNestDataChange() {
    this._version.update(v => v + 1);
  }

  notifyChannelDataChange() {
    this._version.update(v => v + 1);
  }

  changeSelectedNest(id: number | null) {
    this._selectedNest.set(id);
  }

  changeSelectedChannel(id: number | null) {
    this._selectedChannel.set(id);
  }


}
