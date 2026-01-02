import { Component, inject, OnInit } from '@angular/core';
import { NestsEventsService } from '../../../../core/services/events/nests-events-service';
import { Nests } from '../../../../core/services/nests';
import { Channels } from '../../../../core/services/channels';
import { IonIcon } from "@ionic/angular/standalone";
import { MatDialog } from '@angular/material/dialog';
import { AddChannelDialog } from '../../dialogs/add-channel-dialog/add-channel-dialog';

@Component({
  selector: 'app-nest-side-bar',
  imports: [IonIcon],
  templateUrl: './nest-side-bar.html',
  styleUrl: './nest-side-bar.scss'
})
export class NestSideBar implements OnInit{
  private nestsService = inject(Nests);
  private channelsService = inject(Channels);
  private matDialog = inject(MatDialog);
  private nestEventsService = inject(NestsEventsService);

  protected nestResource = this.nestsService.nestResource;
  protected channelsResource = this.channelsService.channelsResource;

  ngOnInit(): void {
    this.nestResource.reload();
    this.channelsResource.reload();
  }

  openAddChannelDialog() : void {
    this.matDialog.open(AddChannelDialog);
  }

  selectChannel(channelId: number) : void {
    this.nestEventsService.changeSelectedChannel(channelId);
  }
}
