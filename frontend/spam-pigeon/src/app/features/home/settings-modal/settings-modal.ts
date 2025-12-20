import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { KeyValuePipe } from '@angular/common';
import { IonIcon } from "@ionic/angular/standalone";
import { ISettingsJSON, Settings } from '../../../core/services/settings';
import { Auth } from '../../../core/services/auth';

@Component({
  selector: 'app-settings-modal',
  imports: [FormsModule, IonIcon, KeyValuePipe],
  templateUrl: './settings-modal.html',
  styleUrl: './settings-modal.scss'
})

export class SettingsModal implements OnInit{

  public dialogRef = inject(MatDialogRef<SettingsModal>);
  private settingsService = inject(Settings);
  private authService = inject(Auth);

  //TODO dodac two way binding na opcjach

  //TODO dodac mozliwosc wyswietlania opcij dynamicznie
  //jezeli boolean to checkbox, int to number, string to text itd.

  settingsData = this.settingsService.settingsData;

  private userId : number | null = this.authService.getUserId();

  ngOnInit(){
    if (this.userId)
      this.settingsService.getUserSettings(this.userId).subscribe({
        next: settings => {
          this.settingsData.set(settings)
        }
      });
  }

  close() : void {
    this.dialogRef.close();
  }

  saveSettings() : void {
    const settings = this.settingsData()
    if (settings !== null)
      this.settingsService.updateUserSettings(settings);
      console.log('saved!');
  }
}
