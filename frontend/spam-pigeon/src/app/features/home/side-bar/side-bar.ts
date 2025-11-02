import { Component, inject, OnInit } from '@angular/core';
import { Channel, Channels } from '../../../core/services/channels';
import { Auth } from '../../../core/services/auth';
import { Router } from '@angular/router';
import { Observable, Subscription } from 'rxjs';
import { AsyncPipe } from '@angular/common';

@Component({
  selector: 'app-side-bar',
  standalone: true,
  imports: [AsyncPipe],
  templateUrl: './side-bar.html',
  styleUrl: './side-bar.scss'
})
export class SideBar implements OnInit {

  userChannels = [];
  private channelsService = inject(Channels);
  private authService = inject(Auth);

  userChannels$: Observable<Channel[]> = this.channelsService.userChannels$;

  ngOnInit(): void {
    const id = this.authService.getUserId();
    this.channelsService.getUserChannels(id).subscribe();
  }

}
