import { Component, inject, OnDestroy, OnInit } from '@angular/core';
<<<<<<< HEAD
=======
import { OverlayModule } from '@angular/cdk/overlay';
import { MatDialog } from '@angular/material/dialog'
>>>>>>> d4508d9a054e13abc4e29dc75ed9e0b5df253ed7
import { TopBarContent } from '../../../core/services/top-bar-content';
import { Subscription } from 'rxjs';
import { AddFriendDialog } from '../dialogs/add-friend-dialog/add-friend-dialog';
import { InboxOverlay } from '../overlays/inbox-overlay/inbox-overlay';
import { IonIcon } from "@ionic/angular/standalone";

@Component({
  selector: 'app-top-bar',
  imports: [IonIcon, InboxOverlay, OverlayModule],
  templateUrl: './top-bar.html',
  styleUrl: './top-bar.scss'
})
<<<<<<< HEAD
export class TopBar implements OnInit{

  private topBarContent = inject(TopBarContent);

  protected message : string = '';

  ngOnInit() {
    this.message = this.topBarContent.topBarMessage();
=======
export class TopBar {

  private topBarContent = inject(TopBarContent);
  private matDialog = inject(MatDialog);

  protected topBarMessage = this.topBarContent.topBarMessage;
  inboxOverlayOpen = false;


  openAddFriendDialog() {
    this.matDialog.open(AddFriendDialog);
  }

  toggleInboxOverlay() {
    this.inboxOverlayOpen = !this.inboxOverlayOpen;
  }

  closeInboxOverlay() {
    this.inboxOverlayOpen = false;
>>>>>>> d4508d9a054e13abc4e29dc75ed9e0b5df253ed7
  }

}
