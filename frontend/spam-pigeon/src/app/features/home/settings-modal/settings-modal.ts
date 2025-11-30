import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { IonIcon } from "@ionic/angular/standalone";
import { ISettings, Settings } from '../../../core/services/settings';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-settings-modal',
  imports: [FormsModule, IonIcon],
  templateUrl: './settings-modal.html',
  styleUrl: './settings-modal.scss'
})
export class SettingsModal implements OnInit {

  settingsData: ISettings = {
    Id: 1,
    OwnerId: 1,
    Settings: {
      TestFeature1: false,
      TestFeature2: false
    }
  };

  private testUserId : Number = 1;
  private settingsSubscription = new Subscription();

  constructor(
    public dialogRef : MatDialogRef<SettingsModal>,
    private settingsService : Settings,
    private cdr : ChangeDetectorRef
  ) {}

  ngOnInit(){
    this.settingsSubscription = this.settingsService.getUserSettings(this.testUserId).subscribe((data : ISettings[]) => {
      this.settingsData = data[0];
      this.cdr.detectChanges();
    });
  }

  ngOnDestroy(){
    this.settingsSubscription.unsubscribe();
  }

  close() : void {
    this.dialogRef.close();
  }

  saveSettings() : void {
    this.settingsService.updateUserSettings(this.settingsData).subscribe();
    console.log('saved!');
  }

}
