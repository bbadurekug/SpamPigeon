import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { IonIcon } from "@ionic/angular/standalone";
import { TopBarContent } from '../../../core/services/top-bar-content';

@Component({
  selector: 'app-settings-modal',
  imports: [FormsModule, IonIcon],
  templateUrl: './settings-modal.html',
  styleUrl: './settings-modal.scss'
})
export class SettingsModal {

  public setUsername : string = '';
  public testSetting : boolean = true;

  constructor(public dialogRef : MatDialogRef<SettingsModal>) {}

  close() : void {
    this.dialogRef.close();
  }

}
