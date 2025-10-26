import { Component, OnDestroy, OnInit } from '@angular/core';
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

  constructor(private topBarContent : TopBarContent) {}

  ngOnInit() {
    this.messageSubscription = this.topBarContent.currentTopBarMessage$.subscribe(msg => {
      this.message = msg;
    });
  }

  ngOnDestroy() {
    if (this.messageSubscription) {
      this.messageSubscription.unsubscribe();
    }
  }

}
