import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ImageConverter {
  fileToBase64(file: File | null): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = error => reject(error);
      reader.readAsDataURL(file);
    });
  }

  base64ToFile(base64: string, filename: string = 'image.png'): File {
    const arr = base64.split(',');
    const mime = arr[0].match("/:(.*?);/")?.[1] || '';
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename);
  }
}
