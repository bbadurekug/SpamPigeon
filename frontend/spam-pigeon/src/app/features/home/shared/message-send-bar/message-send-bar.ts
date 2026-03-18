import { Component, effect, ElementRef, input, model, output, viewChild } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import { FormControl, FormsModule } from '@angular/forms';
import { User } from '../../../../core/services/user';

@Component({
  selector: 'app-message-send-bar',
  imports: [ IonIcon, FormsModule ],
  templateUrl: './message-send-bar.html',
  styleUrl: './message-send-bar.scss'
})
export class MessageSendBar {

  public replyingToUser = input.required<User | undefined>();
  public replyingToMessageId = model.required<number | null>();

  protected sendMessageOutput = output<string>();

  protected messageContent = model<string>('');
  private messageEditInput = viewChild<ElementRef>('messageEditInput');

  constructor() {
    effect(() => {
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
