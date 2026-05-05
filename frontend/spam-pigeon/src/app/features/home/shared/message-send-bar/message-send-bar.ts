import { Component, effect, ElementRef, inject, input, model, output, viewChild } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { ChatUser } from '../message-chat-history/message-chat-history';
import { FileData, FilerService } from '../../../../core/services/filer/filer-service';

@Component({
  selector: 'app-message-send-bar',
  imports: [ IonIcon, FormsModule ],
  templateUrl: './message-send-bar.html',
  styleUrl: './message-send-bar.scss'
})
export class MessageSendBar {

  private messageEditInput = viewChild<ElementRef>('messageEditInput');
  private fileInput = viewChild<ElementRef>('fileInput');

  private filerService = inject(FilerService);

  public replyingToUser = input.required<ChatUser | undefined>();
  public replyingToMessageId = model.required<number | null>();

  protected sendMessageOutput = output<string>();

  protected messageContent = model<string>('');
  public filesData = this.filerService.filesData;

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
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      
      const files = Array.from(input.files);

      files.forEach(file => {
        const fileData : FileData = {
          file : file,
          previewURL : ''
        }

        if (this.isImageFile(file.name)) {
          const previewURL = this.getPreviewURL(file);

          fileData.previewURL = previewURL;
        }

        this.filesData.update(filesData => [...filesData, fileData]);
      })

      const element = this.fileInput()?.nativeElement;
      if (element) {
        element.value = '';
      }
    }
  }

  protected removeFile(fileData: FileData) {
    URL.revokeObjectURL(fileData.file.name);

    this.filesData.update(filesData => filesData.filter(fd => fd !== fileData));
  }

  protected isImageFile(filePath: string) : boolean {
    const extension = filePath.split('.').pop()?.toLowerCase();

    return (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(extension ?? ''));
  }

  protected getPreviewURL(file : File) : string {
    return URL.createObjectURL(file);
  }

}