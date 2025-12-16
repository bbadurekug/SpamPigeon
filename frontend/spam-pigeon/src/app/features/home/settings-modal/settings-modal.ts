import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { IonIcon } from "@ionic/angular/standalone";
import { Settings } from '../../../core/services/settings';
import { Auth } from '../../../core/services/auth';

@Component({
  selector: 'app-settings-modal',
  imports: [FormsModule, IonIcon],
  templateUrl: './settings-modal.html',
  styleUrl: './settings-modal.scss'
})
export class SettingsModal implements OnInit {

  public dialogRef = inject(MatDialogRef<SettingsModal>);
  private settingsService = inject(Settings);
  private cdr = inject(ChangeDetectorRef);
  private authService = inject(Auth);

  settingsData = this.settingsService.settingsData;

  private userId = this.authService.getUserId();

  ngOnInit(){
    if (this.userId)
      this.settingsService.getUserSettings(this.userId);
    this.cdr.detectChanges();
  }

  close() : void {
    this.dialogRef.close();
  }

  saveSettings() : void {
    const settings = this.settingsData()
    if (settings)
      this.settingsService.updateUserSettings(settings).subscribe();
    console.log('saved!');
  }

}
