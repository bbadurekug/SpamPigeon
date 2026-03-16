import { Component, effect, inject, input, model, output, untracked } from '@angular/core';
import { PrivateChatMessage } from '../../../../core/services/private-chat-service';
import { DatePipe } from '@angular/common';
import { IonIcon } from '@ionic/angular/standalone';
import { Base64ImagePipe } from '../../../../shared/pipes/base64-image-pipe';
import { User } from '../../../../core/services/user';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MessageDeletionConfirmationDialog } from '../../dialogs/message-deletion-confirmation-dialog/message-deletion-confirmation-dialog';

export interface ReplyingToMessageData {
  content : string;
  nickname : string;
  picture : string;
}

@Component({
  selector: 'app-single-message',
  imports: [DatePipe, IonIcon, Base64ImagePipe, ReactiveFormsModule],
  templateUrl: './single-message.html',
  styleUrl: './single-message.scss',
})
export class SingleMessage {

  private matDialog = inject(MatDialog);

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
  protected messageEditInput = new FormControl();

  constructor() {
    effect(() => {
      untracked(() => {
        const messageContent = this.message().content;

        this.editedMessageContent.set(messageContent);
        this.messageEditInput.setValue(messageContent, { emitEvent: false });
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

  protected openDeletionConfirmationDialog() : void {
    this.matDialog.open(MessageDeletionConfirmationDialog, {data : this.deleteMessage()});
  }

  private deleteMessage() : void {
    this.deleteMessageOutput.emit(this.message());
  }

}
