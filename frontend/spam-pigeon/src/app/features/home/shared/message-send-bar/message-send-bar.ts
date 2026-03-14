import { Component, inject, input, model, output } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import { PrivateChatService } from '../../../../core/services/private-chat-service';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-message-send-bar',
  imports: [ IonIcon, ReactiveFormsModule ],
  templateUrl: './message-send-bar.html',
  styleUrl: './message-send-bar.scss'
})
export class MessageSendBar {

  protected isReplying = model.required<boolean>();
  protected replyingToNickname = input<string>();

  protected sendMessageOutput = output<string>();

  protected messageContent = model<string>('');
  protected messageEditInput = new FormControl();

  sendMessage() : void {
    this.sendMessageOutput.emit(this.messageContent())
  }

  cancelReplying() : void {
    this.isReplying.set(false);
  }

}
