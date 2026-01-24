import { inject, Injectable, signal } from '@angular/core';
import { PrivateChatService } from './private-chat-service';
import { Auth } from './auth';

@Injectable({
  providedIn: 'root'
})
export class PrivateChatMessageEvents {

  private _refreshTrigger = signal<number>(0);
  private _selectedChat = signal<number | null>(null);

  readonly refreshTrigger = this._refreshTrigger.asReadonly();
  readonly selectedChat = this._selectedChat.asReadonly();

  notifyChanged() {
    this._refreshTrigger.update(n => n + 1);
  }

  changeSelectedChat(id: number | null) {
    this._selectedChat.set(id);
  }

}
