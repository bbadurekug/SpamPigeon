import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class NestTextChatMessageEvents {
  
  private refreshSignal = signal<number>(0);
  refreshTrigger = this.refreshSignal.asReadonly();

  notifyChanged() {
    this.refreshSignal.update(n => n + 1);
  }

}
