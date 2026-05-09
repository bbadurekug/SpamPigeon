import { Component, inject } from '@angular/core';
import { TextChannelsService } from '../../../../core/services/text-channels-service';
import { FormsModule } from '@angular/forms';
import { NestsEventsService } from '../../../../core/services/events/nests-events-service';
import { MatDialogRef } from '@angular/material/dialog';
import { IonIcon } from '@ionic/angular/standalone';
import { VoiceChannelsService } from '../../../../core/services/voice-channels-service';

@Component({
  selector: 'app-add-channel-dialog',
  imports: [FormsModule, IonIcon],
  templateUrl: './add-channel-dialog.html',
  styleUrl: './add-channel-dialog.scss'
})
export class AddChannelDialog {
  channelName: string = '';
  channelType: string = 'text';

  private textChannelsService = inject(TextChannelsService);
  private voiceChannelsService = inject(VoiceChannelsService);
  private nestsEventService = inject(NestsEventsService);
  private dialogRef = inject(MatDialogRef<AddChannelDialog>);

  private get channelService() {
    return this.channelType === 'text'
      ? this.textChannelsService
      : this.voiceChannelsService;
  }

  async onAddChannel(): Promise<void> {
    const selectedNestId = this.nestsEventService.selectedNest();
    if (selectedNestId != null) {
      this.channelService.addChannel(selectedNestId, this.channelName).subscribe({
        next: () => this.dialogRef.close('added'),
        error: err => console.error("Error ", err)
      });
    }
  }

  closeDialog() {
    this.dialogRef.close();
  }
}
