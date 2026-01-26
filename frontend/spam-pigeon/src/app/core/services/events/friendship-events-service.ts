import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class FriendshipEventsService {

  private _version = signal(0);
  private _selectedFriend = signal<number | null>(null);

  readonly version = this._version.asReadonly();
  readonly selectedFriend = this._selectedFriend.asReadonly();

  notifyDataChange() {
    this._version.update(v => v + 1);
  }

  changeSelectedFriend(id: number | null) {
    this._selectedFriend.set(id);
  }
}
