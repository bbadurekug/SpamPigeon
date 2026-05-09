import { Component, Inject, inject, OnInit, ResourceRef } from '@angular/core';
import { TextChannelsService } from '../../../../core/services/text-channels-service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import { IonIcon } from '@ionic/angular/standalone';
import { NestsEventsService } from '../../../../core/services/events/nests-events-service';
import { VoiceChannelsService } from '../../../../core/services/voice-channels-service';
import { ChannelType } from '../../../../core/services/nests';

@Component({
  selector: 'app-settings-channel-dialog',
  imports: [ReactiveFormsModule, IonIcon],
  templateUrl: './settings-channel-dialog.html',
  styleUrl: './settings-channel-dialog.scss',
})
export class SettingsChannelDialog implements OnInit {
  
  private channelType = inject(MAT_DIALOG_DATA) as ChannelType;
  private textChannelsService = inject(TextChannelsService);
  private voiceChannelsService = inject(VoiceChannelsService);
  private dialogRef = inject(MatDialogRef<SettingsChannelDialog>);
  private fb = inject(FormBuilder);

  form = this.fb.group({
    name: ['', Validators.required]
  });

  private get channelService() {
    return this.channelType === 'TEXT'
      ? this.textChannelsService
      : this.voiceChannelsService;
  }

  private get channelResource() {
    return this.channelService.channelResource
  }

  ngOnInit() : void {
    this.form.patchValue({ name: this.channelResource.value()?.name });
  }

  onModifyChannel() {
    const channelName = this.form.value.name;
    const channelId = this.channelResource.value()?.id;

    if (!channelName || !channelId || channelName === this.channelResource.value()?.name) {
      this.dialogRef.close();
      return;
    }

    this.channelService.modifyChannel(channelId, channelName).subscribe({
      next: () => this.dialogRef.close(),
      error: err => console.error("Error: ", err)
    });
  }

  onDeleteChannel() {
    const channelId = this.channelResource.value()?.id;

    if (!channelId) {
      this.dialogRef.close();
      return;
    }

    this.channelService.deleteChannel(channelId).subscribe({
      next: () => this.dialogRef.close(),
      error: err => console.error("Error: ", err)
    });
  }

  closeDialog() {
    this.dialogRef.close();
  }
}
