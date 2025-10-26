import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TopBarContent {
  
  private topBarMessage = new BehaviorSubject<string>('Welcome to SpamPigeon!');

  public currentTopBarMessage$ = this.topBarMessage.asObservable();

  updateTopBarMessage(newMessage : string) {
    this.topBarMessage.next(newMessage);
  }

}
