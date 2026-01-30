import { Component, inject } from '@angular/core';
import { Channels } from '../../../../core/services/channels';
import { FormsModule } from '@angular/forms';
import { NestsEventsService } from '../../../../core/services/events/nests-events-service';
import { MatDialogRef } from '@angular/material/dialog';
import { IonIcon } from '@ionic/angular/standalone';

@Component({
  selector: 'app-add-channel-dialog',
  imports: [FormsModule, IonIcon],
  templateUrl: './add-channel-dialog.html',
  styleUrl: './add-channel-dialog.scss'
})
export class AddChannelDialog {
  channelName: string = '';
  channelType: string = 'text';

  private channelsService = inject(Channels);
  private nestsEventService = inject(NestsEventsService);
  private dialogRef = inject(MatDialogRef<AddChannelDialog>);

  async onAddChannel(): Promise<void> {
    const selectedNestId = this.nestsEventService.selectedNest();
    if (selectedNestId != null) {
      this.channelsService.addChannel(selectedNestId, this.channelName, this.channelType).subscribe({
        next: () => this.dialogRef.close('added'),
        error: err => console.error("Error ", err)
      });
    }
  }

  closeDialog() {
    this.dialogRef.close();
  }
}
