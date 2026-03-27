import { Component, ElementRef, inject, viewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { IonIcon } from "@ionic/angular/standalone";

@Component({
  selector: 'app-message-deletion-confirmation-dialog',
  imports: [ IonIcon ],
  templateUrl: './message-deletion-confirmation-dialog.html',
  styleUrl: './message-deletion-confirmation-dialog.scss',
})
export class MessageDeletionConfirmationDialog {

  private actions = viewChild<ElementRef>('actions');

  private dialog = inject(MatDialog);
  
  protected deleteMessage = inject(MAT_DIALOG_DATA);

  constructor() {
    this.actions()?.nativeElement.focus();
  }

  protected confirmDeletion() : void {
    this.deleteMessage();
    this.closeDialog();
  }

  protected closeDialog() : void {
    this.dialog.closeAll();
  }

}
