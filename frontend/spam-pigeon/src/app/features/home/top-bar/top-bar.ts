import { Component, OnDestroy, OnInit } from '@angular/core';
import { TopBarContent } from '../../../core/services/top-bar-content';
import { Subscription } from 'rxjs';
import { IonIcon } from "@ionic/angular/standalone";

@Component({
  selector: 'app-top-bar',
  imports: [IonIcon],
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
