import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class NestsEventsService {
  private _version = signal(0);

  readonly version = this._version.asReadonly();

  notifyDataChange() {
    this._version.update(v => v + 1);
  }
}
