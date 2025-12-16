import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { OverlayModule } from '@angular/cdk/overlay';
import { MatDialog } from '@angular/material/dialog'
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
export class TopBar implements OnInit, OnDestroy {

  message = '';

  inboxOverlayOpen = false;

  private messageSubscription : Subscription = new Subscription;
  private matDialog = inject(MatDialog);

  constructor(private topBarContent : TopBarContent) {}

  ngOnInit() {
    this.messageSubscription = this.topBarContent.currentTopBarMessage$.subscribe(msg => {
      this.message = msg;
    });
  }

  openAddFriendDialog() {
    this.matDialog.open(AddFriendDialog);
  }

  toggleInboxOverlay() {
    this.inboxOverlayOpen = !this.inboxOverlayOpen;
  }

  closeInboxOverlay() {
    this.inboxOverlayOpen = false;
  }

  ngOnDestroy() {
    if (this.messageSubscription) {
      this.messageSubscription.unsubscribe();
    }
  }

}
