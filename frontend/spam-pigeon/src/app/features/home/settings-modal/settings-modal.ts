import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { IonIcon } from "@ionic/angular/standalone";

@Component({
  selector: 'app-settings-modal',
  imports: [FormsModule, IonIcon],
  templateUrl: './settings-modal.html',
  styleUrl: './settings-modal.scss'
})
export class SettingsModal {

  public testSetting : boolean = true;

  constructor(public dialogRef : MatDialogRef<SettingsModal>) {}

  close() : void {
    this.dialogRef.close();
  }

}
