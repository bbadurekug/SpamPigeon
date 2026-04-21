import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { enviroment } from '../../../../enviroments/enviroment';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class FilerService {
  
  private filerApiUrl = enviroment.filerApiUrl;

  private http = inject(HttpClient);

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

    //TODO moze usunac pipe() jak url jest znany z gory
    return this.http.post(fileUrl, formData).pipe(
      map(() => fileUrl)
    );
  }

  deleteFile(filePath: string) {
    if (!filePath.includes(this.filerApiUrl)) filePath = `${this.filerApiUrl}${filePath}`;

    const folderUrl = filePath.substring(0, filePath.lastIndexOf('/') + 1);

    const requestUrl = `${folderUrl}?recursive=true`;

    return this.http.delete(requestUrl);
  }

}
