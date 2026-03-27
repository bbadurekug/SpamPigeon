import { Injectable, signal } from '@angular/core';
import { NestTextChatMessage } from '../nest-text-chat-service';
import { NestUserMessageUpdated } from '../notifications/nest-text-chat-notification-service';

@Injectable({
  providedIn: 'root'
})
export class NestTextChatMessageEvents {
  
  private _refreshSignal = signal<number>(0);
  private _messages = signal<NestTextChatMessage[]>([]);

  readonly refreshTrigger = this._refreshSignal.asReadonly();
  readonly messages = this._messages.asReadonly();

  notifyChanged() {
    this._refreshSignal.update(n => n + 1);
  }

  setMessages(messages: NestTextChatMessage[]) {
    this._messages.set(messages);
  }
  
  addMessage(newMessage: NestTextChatMessage) {
    this._messages.update(prev => [...prev, newMessage]);
  }

  updateMessage(updatedMessage: NestUserMessageUpdated) {
    this._messages.update(messages =>
      messages.map(m => m.id === updatedMessage.id ? { ...m, ...updatedMessage } : m)
    );
  }

  deleteMessage(id: number) {
    this._messages.update(messages => messages.filter(m => m.id !== id));
  }

}
