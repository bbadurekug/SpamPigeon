import { inject, Injectable, signal } from '@angular/core';
import { PrivateChatService } from './private-chat-service';
import { Auth } from './auth';

@Injectable({
  providedIn: 'root'
})
export class PrivateChatMessageEvents {

  private refreshSignal = signal<number>(0);
  private selectedChat = signal<number | null>(null);
  refreshTrigger = this.refreshSignal.asReadonly();

  notifyChanged() {
    this.refreshSignal.update(n => n + 1);
  }

}
