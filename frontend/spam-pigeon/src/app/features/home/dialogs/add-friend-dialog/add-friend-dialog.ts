import { Component, inject } from '@angular/core';
import { FormsModule } from "@angular/forms";
import { MatDialogRef } from '@angular/material/dialog'

@Component({
  selector: 'app-add-friend-dialog',
  imports: [FormsModule],
  templateUrl: './add-friend-dialog.html',
  styleUrl: './add-friend-dialog.scss'
})
export class AddFriendDialog {
  // addedFriendNick: string = '';

  // private friendsService = inject(Friends);
  // private dialogRef = inject(MatDialogRef<AddFriendDialog>)

  // async onAddFriend(): Promise<void> {

  // }

}
