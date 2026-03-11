import { Component, effect, ElementRef, input, model, output, untracked, viewChild } from '@angular/core';
import { PrivateChatMessage } from '../../../../core/services/private-chat-service';
import { DatePipe } from '@angular/common';
import { IonIcon } from '@ionic/angular/standalone';
import { Base64ImagePipe } from '../../../../shared/pipes/base64-image-pipe';
import { User } from '../../../../core/services/user';
import { FormsModule } from '@angular/forms';

export interface ReplyingToMessageData {
  content : string;
  nickname : string;
  picture : string;
}

@Component({
  selector: 'app-single-message',
  imports: [ DatePipe, IonIcon, Base64ImagePipe, FormsModule ],
  templateUrl: './single-message.html',
  styleUrl: './single-message.scss',
})
export class SingleMessage {

  private messageEditInput = viewChild<ElementRef>('messageEditInput');

  protected message = input.required<PrivateChatMessage>();
  protected author = input.required<User>();
  protected isLocalUsers = input.required<boolean>();

  protected isEdited = model<boolean>(false); //to bedzie input od parenta jezeli jakis inny child stwierdzi ze on teraz jest edytowany
  protected isReplying = input<boolean>(false);
  protected replyingToMessage = input<ReplyingToMessageData>();
  protected isRepeating = input<boolean>(false);

  protected replyToMessageOutput = output<PrivateChatMessage>();
  protected setEditingMessageOutput = output<PrivateChatMessage>();
  protected deleteMessageOutput = output<PrivateChatMessage>();

  protected messageEditedOutput = output<string>();

  protected editedMessageContent = model<string>("");

  constructor() {
    effect(() => {
      untracked(() => {
        this.editedMessageContent.set(this.message().content);
      });
    }, { allowSignalWrites: true });
  }

  protected notifyMessageEdited() : void {
    this.messageEditedOutput.emit(this.editedMessageContent());
  }

  protected closeEdit() : void {
    this.isEdited.set(false);
  }

  protected replyToMessage() : void {
    this.replyToMessageOutput.emit(this.message());
  }

  protected setEditingMessage() : void {
    this.setEditingMessageOutput.emit(this.message());
  }

  protected deleteMessage() : void {
    this.deleteMessageOutput.emit(this.message());
  }

}
