import { Component, inject } from '@angular/core';
import { FormsModule } from "@angular/forms";
import { MatDialogRef } from '@angular/material/dialog'
import { Invites } from '../../../../core/services/invites';
import { Auth } from '../../../../core/services/auth';

@Component({
  selector: 'app-add-friend-dialog',
  imports: [FormsModule],
  templateUrl: './add-friend-dialog.html',
  styleUrl: './add-friend-dialog.scss'
})
export class AddFriendDialog {
  receiverNick: string = '';

  private invitesService = inject(Invites);
  private authService = inject(Auth);
  private dialogRef = inject(MatDialogRef<AddFriendDialog>)

  async onAddFriend(): Promise<void> {
    const userId = this.authService.getUserId();
    console.log(userId);
    this.invitesService.addInvitation(userId, this.receiverNick).subscribe({
      next: () => this.dialogRef.close('added'),
      error: err => console.error("Error ", err)
    });
  }

}
