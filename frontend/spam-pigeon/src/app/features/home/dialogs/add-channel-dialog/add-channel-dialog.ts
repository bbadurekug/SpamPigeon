import { Component, inject } from '@angular/core';
import { Channels } from '../../../../core/services/channels';
import { Auth } from '../../../../core/services/auth';
import { FormsModule } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-add-channel-dialog',
  imports: [FormsModule],
  templateUrl: './add-channel-dialog.html',
  styleUrl: './add-channel-dialog.scss'
})
export class AddChannelDialog {

  channelName: string = '';

  private channelsService = inject(Channels);
  private authService = inject(Auth);
  private dialogRef = inject(MatDialogRef<AddChannelDialog>);


  onAddChannel(): void {
    const userId = this.authService.getUserId();
    this.channelsService.addChannel(userId, this.channelName).subscribe({
      next: () => this.dialogRef.close('added'),
      error: err => console.error("Error: ", err)
    });
  }
}
