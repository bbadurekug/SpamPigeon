import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog'
import { TopBarContent } from '../../../core/services/top-bar-content';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-top-bar',
  imports: [],
  templateUrl: './top-bar.html',
  styleUrl: './top-bar.scss'
})
export class TopBar implements OnInit, OnDestroy {

  message = '';
  private messageSubscription : Subscription = new Subscription;
  private matDialog = inject(MatDialog);

  constructor(private topBarContent : TopBarContent) {}

  ngOnInit() {
    this.messageSubscription = this.topBarContent.currentTopBarMessage$.subscribe(msg => {
      this.message = msg;
    });
  }

  openAddFriendModal() {
    this.matDialog.open(AddFriendDialog)
  }

  ngOnDestroy() {
    if (this.messageSubscription) {
      this.messageSubscription.unsubscribe();
    }
  }

}
