import { Injectable, signal } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TopBarContent {

  private _topBarMessage = signal("Welcome to SpamPigeon!")

  readonly topBarMessage = this._topBarMessage.asReadonly();


  updateTopBarMessage(newMessage : string) {
    this._topBarMessage.set(newMessage);
  }

  setDefaultTopBarMessage() {
    this._topBarMessage.set("Welcome to SpamPigeon!");
  }

}
