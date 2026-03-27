import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class TopBarContent {

  //TODO centralny system sterowania wiadmoscia na top barze

  private _topBarMessage = signal("Witaj w SpamPigeon!");
  private _topBarImage = signal("/assets/icons/logo.svg");

  readonly topBarMessage = this._topBarMessage.asReadonly();
  readonly topBarImage = this._topBarImage.asReadonly();


  updateTopBarMessage(newMessage : string) {
    this._topBarMessage.set(newMessage);
  }

  setDefaultTopBarMessage() {
    this._topBarMessage.set("Witaj w SpamPigeon!");
  }

  updateTopBarImage(newImage : string) {
    this._topBarImage.set(newImage);
  }

  setDefaultTopBarImage() {
    this._topBarImage.set("/assets/icons/logo.svg");
  }

}
