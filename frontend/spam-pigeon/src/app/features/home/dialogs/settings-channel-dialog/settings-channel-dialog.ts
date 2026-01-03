import { Component, inject, OnInit } from '@angular/core';
import { Channels } from '../../../../core/services/channels';
import { MatDialogRef } from '@angular/material/dialog';
import { FormBuilder, ReactiveFormsModule, Validators} from '@angular/forms';
import { MatProgressSpinner } from "@angular/material/progress-spinner";

@Component({
  selector: 'app-settings-channel-dialog',
  imports: [ReactiveFormsModule, MatProgressSpinner],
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
    this.form.patchValue({ name: this.channelResource.value()?.Name });
  }

  onModifyChannel() {
    const channelName = this.form.value.name;
    const channelId = this.channelResource.value()?.Id;

    if (!channelName || !channelId || channelName === this.channelResource.value()?.Name) {
      this.dialogRef.close()
      return;
    }

    this.channelsSerrvice.modifyChannel(channelId, channelName).subscribe({
      next: () => this.dialogRef.close(),
      error: err => console.error("Error: ", err)
    });
  }
}
