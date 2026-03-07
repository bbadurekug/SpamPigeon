import { Component, inject, OnInit } from '@angular/core';
import { Channels } from '../../../../core/services/channels';
import { MatDialogRef } from '@angular/material/dialog';
import { FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import { IonIcon } from '@ionic/angular/standalone';

@Component({
  selector: 'app-settings-channel-dialog',
  imports: [ReactiveFormsModule, IonIcon],
  templateUrl: './settings-channel-dialog.html',
  styleUrl: './settings-channel-dialog.scss',
})
export class SettingsChannelDialog implements OnInit {
  private channelsSerrvice = inject(Channels);
  private dialogRef = inject(MatDialogRef<SettingsChannelDialog>);
  private fb = inject(FormBuilder);

  protected channelResource = this.channelsSerrvice.textChannelResource;

  form = this.fb.group({
    name: ['', Validators.required]
  });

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

    this.channelsSerrvice.modifyTextChannel(channelId, channelName).subscribe({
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

    this.channelsSerrvice.deleteTextChannel(channelId).subscribe({
      next: () => this.dialogRef.close(),
      error: err => console.error("Error: ", err)
    });
  }

  closeDialog() {
    this.dialogRef.close();
  }
}
