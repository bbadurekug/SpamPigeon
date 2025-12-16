import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { TopBarContent } from '../../../core/services/top-bar-content';
import { Subscription } from 'rxjs';
import { IonIcon } from "@ionic/angular/standalone";

@Component({
  selector: 'app-top-bar',
  imports: [IonIcon],
  templateUrl: './top-bar.html',
  styleUrl: './top-bar.scss'
})
export class TopBar implements OnInit{

  private topBarContent = inject(TopBarContent);

  protected message : string = '';

  ngOnInit() {
    this.message = this.topBarContent.topBarMessage();
  }

}
