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
  private privateChatMessageEventsService = inject(PrivateChatMessageEvents);
  private authService = inject(Auth);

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
    this.replyingToMessageId.set(null);
  }

  protected cancelReplying() : void {
    this.replyingToMessageId.set(null);
  }

  protected onFileAdded(event: Event) : void {
    
    this.uploadFileOutput.emit(event);
    /*const input = event.target as HTMLInputElement;
    const chatId = this.privateChatMessageEventsService.selectedChat();
    const authorId = this.authService.getUserId();

    if (authorId === null) return;
    
    if (input.files && input.files.length > 0) {
      const file = input.files[0];

      this.filerService.uploadFile(file, chatId!, authorId).subscribe({
        next: (filePath) => {
          console.log('Plik dodany pod adresem: ', filePath);
          this.filePaths.update(filePaths => [...filePaths, filePath]);
          input.value = '';
        }
      });
    }*/
  }

  protected removeFile(filePath: string) {
    this.filerService.deleteFile(filePath).subscribe({
      next: () => {
        this.filePaths.update(filePaths => filePaths.filter(path => path !== filePath));
        console.log(`Plik ${filePath} usunięty.`);
      }
    });
  }

}