import { Component, computed, effect, ElementRef, inject, input, model, output, OutputEmitterRef, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { IonIcon } from '@ionic/angular/standalone';
import { FormControl, FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MessageDeletionConfirmationDialog } from '../../dialogs/message-deletion-confirmation-dialog/message-deletion-confirmation-dialog';
import { ChatMessage, ChatUser } from '../message-chat-history/message-chat-history';
import { AttachmentDeletionConfirmation } from '../../dialogs/attachment-deletion-confirmation/attachment-deletion-confirmation';
import { UploadedFileData } from '../../../../core/services/filer/filer-service';
import { FileUrlPipe } from "../../../../shared/pipes/file-url-pipe";

export interface AttachmentDeletedPayload {
  messageId: number,
  fileId: number
}

@Component({
  selector: 'app-single-message',
  imports: [DatePipe, IonIcon, FormsModule, FileUrlPipe],
  templateUrl: './single-message.html',
  styleUrl: './single-message.scss',
})
export class SingleMessage {

  private messageEdit = viewChild<ElementRef>('messageEdit');
  private matDialog = inject(MatDialog);

  protected messageEditInput = new FormControl();

  public message = input.required<ChatMessage>();
  public author = input.required<ChatUser | undefined>();
  public replyingToMessage = input.required<ChatMessage | undefined>();
  public replyingToMessageAuthor = input.required<ChatUser | undefined>();
  public uploadedFiles = input.required<UploadedFileData[]>();

  public localUser = input.required<boolean>();
  public isRepeating = input.required<boolean>();
  public highlightedMessageId = model.required<number | null>();
  public editingMessageId = model.required<number | null>();
  public replyingToMessageId = model.required<number | null>();

  protected deleteMessageOutput = output<number>();
  protected messageEditedOutput = output<string>();
  protected scrollToMessageOutput = output<number>();
  protected attachmentDeletedOutput = output<AttachmentDeletedPayload>();
  protected resendLocalMessageOutput = output<number>();

  protected editedMessageContent = model<string>("");

  constructor() {
    effect(() => {
      const messageContent = this.message().content;

      this.editedMessageContent.set(messageContent);
      this.messageEditInput.setValue(messageContent, { emitEvent: false });
    });

    effect(() => {
      const isHighlighted = this.isHighlighted();

      if (isHighlighted) this.endHighlight();
    });
  }

  private endHighlight() : void {
    setTimeout(() => {
      if (this.isHighlighted()) this.highlightedMessageId.set(null);
    }, 3000)
  }

  protected isReplying = computed<boolean>(() => {
    return this.replyingToMessageId() === this.message().id ? true : false;
  });

  protected isHighlighted = computed<boolean>(() => {
    return this.highlightedMessageId() === this.message().id ? true : false;
  });

  protected notifyMessageEdited() : void {
    this.messageEditedOutput.emit(this.editedMessageContent());
    this.editingMessageId.set(null);
  }

  protected closeEdit() : void {
    this.editingMessageId.set(null);
  }

  protected replyToMessage() : void {
    this.replyingToMessageId.set(this.message().id);
  }

  protected setEditingMessage() : void {
    this.editingMessageId.set(this.message().id);
    setTimeout(() => {
      this.messageEdit()?.nativeElement.focus();
    }, 0);
  }

  protected resendLocalMessage() : void {
    this.resendLocalMessageOutput.emit(this.message().id);
  }

  protected openMessageDeletionConfirmationDialog() : void {
    this.matDialog.open(MessageDeletionConfirmationDialog, {data : this.deleteMessage.bind(this)});
  }

  private deleteMessage() : void {
    this.deleteMessageOutput.emit(this.message().id);
  }

  protected openAttachmentDeletionConfirmationDialog(fileId : number) : void {
    this.matDialog.open(AttachmentDeletionConfirmation, {
      data : {
        action: this.deleteAttachment.bind(this),
        id: fileId
      }
    });
  }

  private deleteAttachment(fileId : number) : void {
    const payload : AttachmentDeletedPayload = {
      messageId: this.message().id,
      fileId: fileId
    }

    this.attachmentDeletedOutput.emit(payload);
  }

  protected scrollToMessage(replyToMessageId: number) : void {
    this.scrollToMessageOutput.emit(replyToMessageId);
  }

  protected isImageFile(filePath: string) : boolean {
    const extension = filePath.split('.').pop()?.toLowerCase();

    return (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension ?? ''));
  }

}
