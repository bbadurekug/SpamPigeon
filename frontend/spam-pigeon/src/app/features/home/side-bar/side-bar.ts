import { Component, inject, OnInit } from '@angular/core';
import { Channel, Channels } from '../../../core/services/channels';
import { Auth } from '../../../core/services/auth';
import { Observable } from 'rxjs';
import { AsyncPipe } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { AddChannelDialog } from '../dialogs/add-channel-dialog/add-channel-dialog';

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
  private matDialog = inject(MatDialog);

  userChannels$: Observable<Channel[]> = this.channelsService.userChannels$;
  selectedChannelId: number | null = null;

  ngOnInit(): void {
    const id = this.authService.getUserId();
    this.channelsService.getUserChannels(id).subscribe();
  }

  openAddChannelDialog(): void {
    this.matDialog.open(AddChannelDialog);
  }

  selectChannel(channelId: number): void {
    this.selectedChannelId = channelId;
  }

}
