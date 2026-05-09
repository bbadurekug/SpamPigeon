import { Component, inject } from '@angular/core';
import { OverlayModule } from '@angular/cdk/overlay';
import { MatDialog } from '@angular/material/dialog'
import { TopBarContent } from '../../../core/services/top-bar-content';
import { AddFriendDialog } from '../dialogs/add-friend-dialog/add-friend-dialog';
import { InboxOverlay } from '../overlays/inbox-overlay/inbox-overlay';
import { IonIcon } from "@ionic/angular/standalone";
import { FileUrlPipe } from "../../../shared/pipes/file-url-pipe";

@Component({
  selector: 'app-top-bar',
  imports: [IonIcon, InboxOverlay, OverlayModule, FileUrlPipe],
  templateUrl: './top-bar.html',
  styleUrl: './top-bar.scss'
})
export class TopBar {

  private topBarContent = inject(TopBarContent);
  private matDialog = inject(MatDialog);

  protected topBarMessage = this.topBarContent.topBarMessage;
  protected topBarImage = this.topBarContent.topBarImage;

  inboxOverlayOpen = false;


  openAddFriendDialog() {
    this.matDialog.open(AddFriendDialog);
  }

  toggleInboxOverlay() {
    this.inboxOverlayOpen = !this.inboxOverlayOpen;
  }

  closeInboxOverlay() {
    this.inboxOverlayOpen = false;
  }

}
