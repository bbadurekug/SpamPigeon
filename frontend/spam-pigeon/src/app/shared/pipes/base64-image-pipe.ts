import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'base64Image'
})
export class Base64ImagePipe implements PipeTransform {

  transform(
    base64: string | null | undefined,
    mimeType: string = 'image/png',
    fallback: string = 'assets/icons/logo.svg'
  ): string {
    if (!base64) {
      return fallback;
    }

    if (base64.startsWith('/assets')) {
      return base64;
    }

    return `data:${mimeType};base64,${base64}`;
  }

}
