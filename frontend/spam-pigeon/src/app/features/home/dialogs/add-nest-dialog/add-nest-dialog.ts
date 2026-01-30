import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Nests } from '../../../../core/services/nests';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { CreateNestDialog } from '../create-nest-dialog/create-nest-dialog';
import { IonIcon } from '@ionic/angular/standalone';

@Component({
  selector: 'app-add-nest-dialog',
  imports: [ReactiveFormsModule, IonIcon],
  templateUrl: './add-nest-dialog.html',
  styleUrl: './add-nest-dialog.scss'
})
export class AddNestDialog {
  private nestsService = inject(Nests);
  private matDialog = inject(MatDialog);
  private dialogRef = inject(MatDialogRef<AddNestDialog>);
  private fb = inject(FormBuilder);

  errorMessage = signal<string | null>(null);

  joinToNestForm = this.fb.nonNullable.group({
    nestJoinCode: ['', Validators.required]
  });

  async onJoinToNest(): Promise<void> {
    const { nestJoinCode } = this.joinToNestForm.getRawValue()
    this.nestsService.joinToNest(nestJoinCode).subscribe({
      next: () => this.dialogRef.close('added'),
      error: err => {
        switch(err.status) {
          case 400:
            this.errorMessage.set("Niepoprawny kod dołączenia!");
            break;
          default:
            this.errorMessage.set("Coś poszło nie tak!");
        }
      }
    })
  }

  openCreateNestDialog() {
    this.matDialog.open(CreateNestDialog);
    this.dialogRef.close();
  }

  closeDialog() {
    this.dialogRef.close();
  }
}
