import { Component, effect, inject, input, model, output, untracked } from '@angular/core';
import { PrivateChatMessage } from '../../../../core/services/private-chat-service';
import { DatePipe } from '@angular/common';
import { IonIcon } from '@ionic/angular/standalone';
import { Base64ImagePipe } from '../../../../shared/pipes/base64-image-pipe';
import { User } from '../../../../core/services/user';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MessageDeletionConfirmationDialog } from '../../dialogs/message-deletion-confirmation-dialog/message-deletion-confirmation-dialog';
import { Auth } from '../../../../core/services/auth';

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
  private authService = inject(Auth);

  public message = input.required<PrivateChatMessage>(); //TODO co zrobic jezeli undefined moze to usuanc zeby dzialolo bez | unidefined i wi pozostalych tez
  public author = input.required<User | undefined>();
  public editingMessageId = model.required<number | null>();

  protected isReplying = input<boolean>(false);
  protected replyingToMessage = input<ReplyingToMessageData>();
  protected isRepeating = input<boolean>(false);

  protected localUserId = this.authService.getUserId();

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
    this.editingMessageId.set(null);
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
