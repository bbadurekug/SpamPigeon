import { Component, inject } from '@angular/core';
import { FormsModule } from "@angular/forms";
import { MatDialogRef } from '@angular/material/dialog'
import { InvitationsService } from '../../../../core/services/invitations';
import { Auth } from '../../../../core/services/auth';

@Component({
  selector: 'app-add-friend-dialog',
  imports: [FormsModule],
  templateUrl: './add-friend-dialog.html',
  styleUrl: './add-friend-dialog.scss'
})
export class AddFriendDialog {
  receiverNick: string = '';

  private invitationsService = inject(InvitationsService);
  private authService = inject(Auth);
  private dialogRef = inject(MatDialogRef<AddFriendDialog>)

  async onAddFriend(): Promise<void> {
    const userId = this.authService.getUserId();
    if (userId == null) return;
    this.invitationsService.addInvitation(userId, this.receiverNick).subscribe({
      next: () => this.dialogRef.close('added'),
      error: err => console.error("Error ", err)
    });
  }

}
