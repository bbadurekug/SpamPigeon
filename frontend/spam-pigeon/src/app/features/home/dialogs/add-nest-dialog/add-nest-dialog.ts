import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Nests } from '../../../../core/services/nests';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { NestsEventsService } from '../../../../core/services/events/nests-events-service';
import { CreateNestDialog } from '../create-nest-dialog/create-nest-dialog';

@Component({
  selector: 'app-add-nest-dialog',
  imports: [FormsModule],
  templateUrl: './add-nest-dialog.html',
  styleUrl: './add-nest-dialog.scss'
})
export class AddNestDialog {
  nestJoinCode: string = '';

  private nestsService = inject(Nests);
  private matDialog = inject(MatDialog);
  private dialogRef = inject(MatDialogRef<AddNestDialog>);

  async onJoinToNest(): Promise<void> {
    this.nestsService.joinToNest(this.nestJoinCode).subscribe({
      next: () => this.dialogRef.close('added'),
      error: err => console.error("Error: ", err)
    })
  }

  openCreateNestDialog() {
    this.matDialog.open(CreateNestDialog);
    this.dialogRef.close();
  }
}
