import { Component, effect, ElementRef, inject, input, model, output, viewChild } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { ChatUser } from '../message-chat-history/message-chat-history';
import { FilerService } from '../../../../core/services/filer/filer-service';
import { PrivateChatMessageEvents } from '../../../../core/services/events/private-chat-message-events';
import { Auth } from '../../../../core/services/auth';

@Component({
  selector: 'app-message-send-bar',
  imports: [ IonIcon, FormsModule ],
  templateUrl: './message-send-bar.html',
  styleUrl: './message-send-bar.scss'
})
export class MessageSendBar {

  private filerService = inject(FilerService);

  private messageEditInput = viewChild<ElementRef>('messageEditInput');

  public replyingToUser = input.required<ChatUser | undefined>();
  public replyingToMessageId = model.required<number | null>();
  public filePaths = model.required<string[]>();

  protected sendMessageOutput = output<string>();
  protected uploadFileOutput = output<Event>();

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

  protected sendMessage() : void {
    this.sendMessageOutput.emit(this.messageContent());
    this.messageContent.set('');
  }

  protected cancelReplying() : void {
    this.replyingToMessageId.set(null);
  }

  protected onFileAdded(event: Event) : void {
    this.uploadFileOutput.emit(event);
  }

  protected removeFile(filePath: string) {
    this.filerService.deleteFile(filePath).subscribe({
      next: () => {
        this.filePaths.update(filePaths => filePaths.filter(path => path !== filePath));
      }
    });
  }

  protected isImageFile(filePath: string) : boolean {
    const extension = filePath.split('.').pop()?.toLowerCase();

    return (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension ?? ''));
  }

}