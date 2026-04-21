import { Component, effect, ElementRef, inject, input, model, output, viewChild } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { ChatUser } from '../message-chat-history/message-chat-history';

export interface FileData {
  file : File;
  previewURL? : string;
}

@Component({
  selector: 'app-message-send-bar',
  imports: [ IonIcon, FormsModule ],
  templateUrl: './message-send-bar.html',
  styleUrl: './message-send-bar.scss'
})
export class MessageSendBar {

  private messageEditInput = viewChild<ElementRef>('messageEditInput');

  public replyingToUser = input.required<ChatUser | undefined>();
  public replyingToMessageId = model.required<number | null>();
  public filesData = model.required<FileData[]>();

  protected sendMessageOutput = output<string>();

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
    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {
      const file = input.files[0];

      const fileData : FileData = {
        file : file,
        previewURL : ''
      }

      if (this.isImageFile(file.name)) {
        const previewURL = this.getPreviewURL(file);

        fileData.previewURL = previewURL;
      }

      this.filesData.update(filesData => [...filesData, fileData]);
    }
  }

  /*protected removeFile(filePath: string) {
    this.filerService.deleteFile(filePath).subscribe({
      next: () => {
        this.filePaths.update(filePaths => filePaths.filter(path => path !== filePath));
      }
    });
  }*/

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