import { Injectable, signal } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TopBarContent {

  //TODO centralny system sterowania wiadmoscia na top barze

  private _topBarMessage = signal("Witaj w SpamPigeon!");

  readonly topBarMessage = this._topBarMessage.asReadonly();


  updateTopBarMessage(newMessage : string) {
    this._topBarMessage.set(newMessage);
  }

  setDefaultTopBarMessage() {
    this._topBarMessage.set("Witaj w SpamPigeon!");
  }

}
