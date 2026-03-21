import { Component, effect, ElementRef, input, model, output, viewChild } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { ChatUser } from '../message-chat-history/message-chat-history';

@Component({
  selector: 'app-message-send-bar',
  imports: [ IonIcon, FormsModule ],
  templateUrl: './message-send-bar.html',
  styleUrl: './message-send-bar.scss'
})
export class MessageSendBar {

  private messageEditInput = viewChild<ElementRef>('messageEditInput');

  public replyingToUser = input.required<ChatUser | undefined>();
  public replyingToMessageId = model.required<number | null>();

  protected sendMessageOutput = output<string>();

  protected messageContent = model<string>('');

  constructor() {
    effect(() => {
      this.replyingToMessageId();

      const input = this.messageEditInput();

      if (input) {
        input.nativeElement.focus();
      }
    })
  }

  sendMessage() : void {
    this.sendMessageOutput.emit(this.messageContent());
    this.messageContent.set('');
    this.replyingToMessageId.set(null);
  }

  cancelReplying() : void {
    this.replyingToMessageId.set(null);
  }

}
