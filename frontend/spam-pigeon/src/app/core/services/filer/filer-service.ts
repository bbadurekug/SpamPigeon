import { inject, Injectable, signal } from '@angular/core';
import { HttpClient, HttpEventType } from '@angular/common/http';
import { enviroment } from '../../../../enviroments/enviroment';
import { catchError, filter, forkJoin, map, Observable, of, tap } from 'rxjs';
import { Auth } from '../auth';
import { PrivateChatMessageEvents } from '../events/private-chat-message-events';
import { NestsEventsService } from '../events/nests-events-service';

export interface FileData {
  file : File;
  previewURL? : string;
}

export interface UploadedFileData {
  messageId : number;
  file : File;
  filePath : string;
  progress : number;
  previewURL? : string;
}

type ChatType = 'private' | 'nest';

@Injectable({
  providedIn: 'root',
})
export class FilerService {
  
  private filerApiUrl = enviroment.filerApiUrl;

  private http = inject(HttpClient);
  private authService = inject(Auth);
  private privateChatMessageEventsService = inject(PrivateChatMessageEvents);
  private nestEventsService = inject(NestsEventsService);

  public filesData = signal<FileData[]>([]);
  public uploadedFiles = signal<UploadedFileData[]>([]);

  getPrivateChatFileUrl(file: File, chatId: number, authorId: number) {
    const guid = crypto.randomUUID();

    const fileUrl = `${this.filerApiUrl}/private-chat/${chatId}/user/${authorId}/${guid}/${file.name}`;

    return fileUrl;
  }

  getNestTextChatFileUrl(file: File, nestId: number, textChannelId: number, authorId: number) {
    const guid = crypto.randomUUID();

    const fileUrl = `${this.filerApiUrl}/nests/${nestId}/text-channels/${textChannelId}/user/${authorId}/${guid}/${file.name}`;
    
    return fileUrl;
  }

  getUserProfilePictureUrl(file: File, userId: number) {
    const guid = crypto.randomUUID();

    const fileUrl = `${this.filerApiUrl}/user-profile-pictures/${userId}/${guid}/${file.name}`;
    
    return fileUrl;
  }

  //nie uzywam nestId, bo nie jest znane w momencie tworzenia gniazka
  getNestPictureUrl(file: File) {
    const guid = crypto.randomUUID();

    const fileUrl = `${this.filerApiUrl}/nest-pictures/${guid}/${file.name}`;
    
    return fileUrl;
  }

  uploadFile(file: File, fileUrl: string) {
    const formData = new FormData();
    formData.append('file', file, file.name);

    return this.http.post(fileUrl, formData, {
      reportProgress: true,
      observe: 'events'
    });
  }

  public clearUploadedFilesData(messageId : number) : void {
    for (const fileData of this.uploadedFiles()) {
      if (fileData.previewURL) {
        URL.revokeObjectURL(fileData.previewURL);
      }
    }

    this.uploadedFiles.update(files => files.filter(f => f.messageId !== messageId));
  }

  private updateFileProgress(filePath : string, progress: number) {
    this.uploadedFiles.update(files =>
      files.map(f => f.filePath === filePath ? { ...f, progress } : f)
    );
  }

  public uploadFiles(messageId : number, chatType : ChatType, reupload? : boolean) : Observable<string[]> {
    const authorId = this.authService.getUserId();

    if (authorId === null) return of([]);

    let chatId: number | null = 0;
    let nestId: number | null = 0;
    let channelId: number | null = 0;

    if (chatType === 'private') {
      chatId = this.privateChatMessageEventsService.selectedChat();
      if (!chatId) return of([]);

    } else if (chatType === 'nest') {
      nestId = this.nestEventsService.selectedNest();
      channelId = this.nestEventsService.selectedChannel();
      if (!nestId || !channelId) return of ([]);

    }

    if (reupload) {
      const filesToReupload = this.uploadedFiles().filter(f => f.messageId === messageId);

      const uploadTasks$ = filesToReupload.map(fileData => {
        const filePath = fileData.filePath;
        this.updateFileProgress(filePath, 0);

        return this.uploadFile(fileData.file, filePath).pipe(
          tap(event => {
            if (event.type === HttpEventType.UploadProgress) {
              const progress = Math.round((100 * event.loaded) / event.total!);
              this.updateFileProgress(filePath, progress);
            }
          }),
          filter(event => event.type === HttpEventType.Response),
          map(() => filePath),
          catchError(err => {
            this.updateFileProgress(filePath, -1);
            throw err;
          })
        );
      });

      return forkJoin(uploadTasks$);
    } else if (this.filesData().length > 0) {
      const uploadTasks$ = this.filesData().map(fileData => {

        const filePath = chatType === 'private'
          ? this.getPrivateChatFileUrl(fileData.file, chatId, authorId)
          : this.getNestTextChatFileUrl(fileData.file, nestId, channelId, authorId);
        
        this.uploadedFiles.update(files => [...files, { messageId: messageId, file: fileData.file, filePath: filePath, progress: 0, previewURL: fileData.previewURL }]);

        return this.uploadFile(fileData.file, filePath).pipe(
          tap(event => {
            if (event.type === HttpEventType.UploadProgress) {
              const progress = Math.round((100 * event.loaded) / event.total!);
              this.updateFileProgress(filePath, progress);
            }
          }),
          filter(event => event.type === HttpEventType.Response),
          map(() => filePath),
          catchError(err => {
            this.updateFileProgress(filePath, -1);
            throw err;
          })
        );
      });

      this.filesData.set([]);

      return forkJoin(uploadTasks$);
    }

    return of ([]);
  }

  deleteFile(filePath: string) {
    if (!filePath.includes(this.filerApiUrl)) filePath = `${this.filerApiUrl}${filePath}`;

    const folderUrl = filePath.substring(0, filePath.lastIndexOf('/') + 1);

    const requestUrl = `${folderUrl}?recursive=true`;

    return this.http.delete(requestUrl);
  }

}
