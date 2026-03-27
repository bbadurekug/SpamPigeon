import { Injectable, signal } from '@angular/core';
import { PrivateChatMessage } from '../private-chat-service';
import { PrivateChatMessageUpdated } from '../notifications/private-chat-notification-service';

@Injectable({
  providedIn: 'root'
})
export class PrivateChatMessageEvents {

  private _refreshTrigger = signal<number>(0);
  private _selectedChat = signal<number | null>(null);
  private _messages = signal<PrivateChatMessage[]>([]);

  readonly refreshTrigger = this._refreshTrigger.asReadonly();
  readonly selectedChat = this._selectedChat.asReadonly();
  readonly messages = this._messages.asReadonly();

  notifyChanged() {
    this._refreshTrigger.update(n => n + 1);
  }

  changeSelectedChat(id: number | null) {
    this._selectedChat.set(id);
  }

  setMessages(messages: PrivateChatMessage[]) {
    this._messages.set(messages);
  }
  
  addMessage(newMessage: PrivateChatMessage) {
    this._messages.update(prev => [...prev, newMessage]);
  }

  updateMessage(updatedMessage: PrivateChatMessageUpdated) {
    this._messages.update(messages =>
      messages.map(m => m.id === updatedMessage.id ? { ...m, ...updatedMessage } : m)
    );
  }

  deleteMessage(id: number) {
    this._messages.update(messages => messages.filter(m => m.id !== id));
  }

}
