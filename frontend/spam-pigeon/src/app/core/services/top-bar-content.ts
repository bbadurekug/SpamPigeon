import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class TopBarContent {
  
  topBarMessage = signal<string>('Welcome to SpamPigeon!');

}
