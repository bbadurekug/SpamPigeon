import { Pipe, PipeTransform } from '@angular/core';
import { enviroment } from '../../../enviroments/enviroment';

@Pipe({
  name: 'fileUrlPipe'
})
export class FileUrlPipe implements PipeTransform {

  private filerApiUrl = enviroment.filerApiUrl;

  transform(path: string | undefined | null, fallback: string = 'assets/icons/logo.svg') : string {

    if (!path) return fallback;

    if (path.startsWith("/assets/")) return path;

    return `${this.filerApiUrl}/${path}`;
  }

}
