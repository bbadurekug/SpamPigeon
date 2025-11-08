import { Component, inject } from '@angular/core';
import { Channels } from '../../../../core/services/channels';
import { Auth } from '../../../../core/services/auth';
import { FormsModule } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { ImageConverter } from '../../../../core/services/utils/image-converter';

@Component({
  selector: 'app-add-channel-dialog',
  imports: [FormsModule],
  templateUrl: './add-channel-dialog.html',
  styleUrl: './add-channel-dialog.scss'
})
export class AddChannelDialog {

  channelName: string = '';
  channelImage: File | null = null;
  previewImageData: string | null = null;

  private channelsService = inject(Channels);
  private authService = inject(Auth);
  private dialogRef = inject(MatDialogRef<AddChannelDialog>);
  private imageConverter = inject(ImageConverter);


  async onAddChannel(): Promise<void> {
    const userId = this.authService.getUserId();

    let channelImageData: string | null = null;

    if (this.channelImage) {
      channelImageData = await this.imageConverter.fileToBase64(this.channelImage);
    }


    this.channelsService.addChannel(userId, this.channelName, channelImageData).subscribe({
      next: () => this.dialogRef.close('added'),
      error: err => console.error("Error: ", err)
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.channelImage = input.files[0];
      this.previewImageData = URL.createObjectURL(this.channelImage);
    } else {
      this.channelImage = null;
    }
  }
}
