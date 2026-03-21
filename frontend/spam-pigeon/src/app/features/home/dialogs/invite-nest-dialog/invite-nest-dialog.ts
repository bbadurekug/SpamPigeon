import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-invite-nest-dialog',
  imports: [],
  templateUrl: './invite-nest-dialog.html',
  styleUrl: './invite-nest-dialog.scss'
})
export class InviteNestDialog {
  private dialogRef = inject(MatDialog);
  protected data = inject(MAT_DIALOG_DATA) as string;

  close() {
    this.dialogRef.closeAll();
  }
}
