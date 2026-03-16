import { Component, input, model, output } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import { FormControl, FormsModule } from '@angular/forms';

@Component({
  selector: 'app-message-send-bar',
  imports: [ IonIcon, FormsModule ],
  templateUrl: './message-send-bar.html',
  styleUrl: './message-send-bar.scss'
})
export class MessageSendBar {

  public replyingToNickname = input.required<string | undefined>();
  public isReplying = model.required<boolean>(); //TODO try to avoid using both replyingToNickname and isReplying maybe there is a way to consolidate

  protected sendMessageOutput = output<string>();

  protected messageContent = model<string>('');
  protected messageEditInput = new FormControl();

  sendMessage() : void {
    this.sendMessageOutput.emit(this.messageContent());
    this.messageContent.set('');
    if (this.isReplying()) this.isReplying.set(false);
  }

  cancelReplying() : void {
    this.isReplying.set(false);
  }

}
