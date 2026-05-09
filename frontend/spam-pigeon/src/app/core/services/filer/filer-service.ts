import { inject, Injectable, signal } from '@angular/core';
import { HttpClient, HttpEventType, HttpHeaders } from '@angular/common/http';
import { enviroment } from '../../../../enviroments/enviroment';
import { catchError, filter, forkJoin, map, Observable, of, switchMap, tap } from 'rxjs';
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

type ChatType = 'private-chat' | 'nests';

@Injectable({
  providedIn: 'root',
})
export class FilerService {
  
  private filerApiUrl = enviroment.filerApiUrl;
  private apiUrl = enviroment.apiUrl;

  private http = inject(HttpClient);
  private authService = inject(Auth);
  private privateChatMessageEventsService = inject(PrivateChatMessageEvents);
  private nestEventsService = inject(NestsEventsService);

  public filesData = signal<FileData[]>([]);
  public uploadedFiles = signal<UploadedFileData[]>([]);

  //TODO wytlumaczyc o co chodzi z id1, id2

  private getPresignedUrl(file: File, type: string, id1?: number, id2?: number): Observable<{url: string, filePath: string}> {
    const body = {
      fileName: file.name,
      contentType: file.type,
      type: type,
      id1: id1,
      id2: id2
    };

    return this.http.post<{url: string, filePath: string}>(`${this.apiUrl}/files/presigned-url`, body, { withCredentials: true });
  }

  //TODO trackowanie progresu

  uploadFile(file: File, type: string, id1?: number, id2?: number): Observable<string> {
    return this.getPresignedUrl(file, type, id1, id2).pipe(
      switchMap(response => {
        const presignedUrl = response.url;
        const filePath = response.filePath;

        const headers = new HttpHeaders({ 'Content-Type': file.type });

        return this.http.put(presignedUrl, file, {
          headers,
          reportProgress: true,
          observe: 'events'
        }).pipe(
          filter(event => event.type === HttpEventType.Response),
          map(() => filePath)
        );
      })
    );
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

    let id1: number | null = null;
    let id2: number | null = null;

    if (chatType === 'private-chat') {
      chatId = this.privateChatMessageEventsService.selectedChat();
      if (!chatId) return of([]);

      id1 = chatId;
    } else if (chatType === 'nests') {
      nestId = this.nestEventsService.selectedNest();
      channelId = this.nestEventsService.selectedChannel();
      if (!nestId || !channelId) return of ([]);

      id1 = nestId;
      id2 = channelId;
    }

    if (reupload) {
      const filesToReupload = this.uploadedFiles().filter(f => f.messageId === messageId);

      const uploadTasks$ = filesToReupload.map(fileData => {
        return this.getPresignedUrl(fileData.file, chatType, id1!, id2!).pipe(
          switchMap(response => {
            const presignedUrl = response.url;
            const filePath = response.filePath;

            fileData.filePath = filePath;
            this.updateFileProgress(filePath, 0);

            const headers = new HttpHeaders({ 'Content-Type': fileData.file.type });

            return this.http.put(presignedUrl, fileData.file, {
              headers,
              reportProgress: true,
              observe: 'events'
            }).pipe(
              tap(event => {
                if (event.type === HttpEventType.UploadProgress && event.total) {
                  const progress = Math.round((100 * event.loaded) / event.total);
                  this.updateFileProgress(filePath, progress);
                }
              }),
              filter(event => event.type === HttpEventType.Response),
              map(() => filePath)
            );
          }),
          catchError(err => {
            this.updateFileProgress(fileData.filePath, -1);
            throw err;
          })
        );
      });

      return forkJoin(uploadTasks$);
    } else if (this.filesData().length > 0) {
      const uploadTasks$ = this.filesData().map(fileData => {

        return this.getPresignedUrl(fileData.file, chatType, id1!, id2!).pipe(
          switchMap(response => {
            const presignedUrl = response.url;
            const filePath = response.filePath;

            this.uploadedFiles.update(files => [...files, { messageId: messageId, file: fileData.file, filePath: filePath, progress: 0, previewURL: fileData.previewURL }]);

            const headers = new HttpHeaders({ 'Content-Type': fileData.file.type });

            return this.http.put(presignedUrl, fileData.file, {
              headers,
              reportProgress: true,
              observe: 'events'
            }).pipe(
              tap(event => {
                if (event.type === HttpEventType.UploadProgress && event.total) {
                  const progress = Math.round((100 * event.loaded) / event.total);
                  this.updateFileProgress(filePath, progress);
                }
              }),
              filter(event => event.type === HttpEventType.Response),
              map(() => filePath)
            );
          }),
          catchError(err => {
            throw err;
          })
        );
      });

      this.filesData.set([]);

      return forkJoin(uploadTasks$);
    }

    return of ([]);
  }

  deleteFile(filePath: string) : Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/files/${filePath}`, {
      withCredentials: true
    });
  }

}
