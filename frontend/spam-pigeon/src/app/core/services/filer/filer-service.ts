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

  uploadFile(file: File, chatId: number, authorId: number) {
    const guid = crypto.randomUUID();

    const filePath = `${this.filerApiUrl}/private-chat/${chatId}/user/${authorId}/${guid}/${file.name}`;

    const formData = new FormData();
    formData.append('file', file, file.name);

    return this.http.post(filePath, formData).pipe(
      map(() => filePath)
    );
  }

}
