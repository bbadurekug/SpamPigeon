import { Component, ElementRef, inject, viewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { IonIcon } from "@ionic/angular/standalone";

@Component({
  selector: 'app-attachment-deletion-confirmation',
  imports: [IonIcon],
  templateUrl: './attachment-deletion-confirmation.html',
  styleUrl: './attachment-deletion-confirmation.scss',
})
export class AttachmentDeletionConfirmation {

  private actions = viewChild<ElementRef>('actions');

  private dialog = inject(MatDialog);
  
  protected data = inject(MAT_DIALOG_DATA);

  constructor() {
    this.actions()?.nativeElement.focus();
  }

  protected confirmDeletion() : void {
    console.log(this.data.id);
    this.data.action(this.data.id);
    this.closeDialog();
  }

  protected closeDialog() : void {
    this.dialog.closeAll();
  }

}
