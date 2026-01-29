import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { MatDialogRef } from '@angular/material/dialog'
import { InvitationsService } from '../../../../core/services/invitations';
import { Auth } from '../../../../core/services/auth';
import { IonIcon } from '@ionic/angular/standalone';

@Component({
  selector: 'app-add-friend-dialog',
  imports: [ReactiveFormsModule, IonIcon],
  templateUrl: './add-friend-dialog.html',
  styleUrl: './add-friend-dialog.scss'
})
export class AddFriendDialog {
  errorMessage = signal<string | null>(null);

  private invitationsService = inject(InvitationsService);
  private authService = inject(Auth);
  private dialogRef = inject(MatDialogRef<AddFriendDialog>)
  private fb = inject(FormBuilder);

  addFriendForm = this.fb.nonNullable.group({
    receiverNick: ['', Validators.required]
  })

  async onAddFriend(): Promise<void> {

    const userId = this.authService.getUserId();
    if (userId == null) return;
    const { receiverNick } = this.addFriendForm.getRawValue()
    this.invitationsService.addInvitation(userId, receiverNick).subscribe({
      next: () => this.dialogRef.close('added'),
      error: err => {
        switch(err.status) {
          case 400:
            this.errorMessage.set('Nie odnaleziono użytkownika!');
            break;
          default:
            this.errorMessage.set('Coś poszło nie tak!');
        }
      }
    });
  }

  closeDialog() {
    this.dialogRef.close();
  }

}
