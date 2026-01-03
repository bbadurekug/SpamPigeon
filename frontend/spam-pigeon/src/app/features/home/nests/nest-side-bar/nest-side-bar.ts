import { Component, computed, inject, OnInit } from '@angular/core';
import { NestsEventsService } from '../../../../core/services/events/nests-events-service';
import { Nests } from '../../../../core/services/nests';
import { Channels } from '../../../../core/services/channels';
import { IonIcon } from "@ionic/angular/standalone";
import { MatDialog } from '@angular/material/dialog';
import { AddChannelDialog } from '../../dialogs/add-channel-dialog/add-channel-dialog';
import { MatProgressSpinner } from "@angular/material/progress-spinner";
import { InviteNestDialog } from '../../dialogs/invite-nest-dialog/invite-nest-dialog';
import { SettingsNestDialog } from '../../dialogs/settings-nest-dialog/settings-nest-dialog';

@Component({
  selector: 'app-nest-side-bar',
  imports: [IonIcon, MatProgressSpinner],
  templateUrl: './nest-side-bar.html',
  styleUrl: './nest-side-bar.scss'
})
export class NestSideBar implements OnInit{
  private nestsService = inject(Nests);
  private matDialog = inject(MatDialog);
  private nestEventsService = inject(NestsEventsService);

  protected nestResource = this.nestsService.nestResource;
  protected selectedChannelId = this.nestEventsService.selectedChannel;

  ngOnInit(): void {
    this.nestResource.reload();
  }

  openInviteNestDialog() : void {
    const joinCode = this.nestResource.value()?.JoinCode;
    console.log(joinCode);
    this.matDialog.open(InviteNestDialog, {data: joinCode });
  }

  openNestSettingsDialog() : void {
    this.matDialog.open(SettingsNestDialog);
  }

  openAddChannelDialog() : void {
    this.matDialog.open(AddChannelDialog);
  }

  selectChannel(channelId: number) : void {
    this.nestEventsService.changeSelectedChannel(channelId);
  }
}
