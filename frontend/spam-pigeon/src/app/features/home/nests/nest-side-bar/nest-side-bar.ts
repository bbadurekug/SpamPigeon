import { Component, computed, inject, OnInit } from '@angular/core';
import { NestsEventsService } from '../../../../core/services/events/nests-events-service';
import { ChannelType, Nests } from '../../../../core/services/nests';
import { IonIcon } from "@ionic/angular/standalone";
import { MatDialog } from '@angular/material/dialog';
import { AddChannelDialog } from '../../dialogs/add-channel-dialog/add-channel-dialog';
import { MatProgressSpinner } from "@angular/material/progress-spinner";
import { InviteNestDialog } from '../../dialogs/invite-nest-dialog/invite-nest-dialog';
import { SettingsNestDialog } from '../../dialogs/settings-nest-dialog/settings-nest-dialog';
import { Auth } from '../../../../core/services/auth';
import { SettingsChannelDialog } from '../../dialogs/settings-channel-dialog/settings-channel-dialog';
import { NestTextChatService } from '../../../../core/services/nest-text-chat-service';
import { NestOverview } from '../../../../core/services/nest-overview';
import { CallService } from '../../../../core/services/call-service';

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
  private auth = inject(Auth);
  private nestTextChatService = inject(NestTextChatService);
  private nestOverview = inject(NestOverview);
  private callService = inject(CallService);

  protected nestResource = this.nestsService.nestResource;
  protected selectedTextChannelId = this.nestEventsService.selectedTextChannel;
  protected selectedVoiceChannelId = this.nestEventsService.selectedVoiceChannel;
  protected userId = this.auth.getUserId();

  ngOnInit(): void {
    this.nestResource.reload();
  }

  openInviteNestDialog() : void {
    const joinCode = this.nestResource.value()?.joinCode;
    this.matDialog.open(InviteNestDialog, {data: joinCode });
  }

  openNestSettingsDialog() : void {
    this.matDialog.open(SettingsNestDialog, {
      height: '50vh',
      width: '30vw',
      maxWidth: '100vw',
      maxHeight: '100vh',
      panelClass: 'custom-dialog-panel'
    });
  }

  openAddChannelDialog() : void {
    if (!this.isOwner()) return;
    this.matDialog.open(AddChannelDialog);
  }

  openChannelSettingsDialog(channelType: ChannelType) : void {
    this.matDialog.open(SettingsChannelDialog, { data: channelType });
  }

  selectTextChannel(channelId: number) : void {
    this.nestEventsService.changeSelectedTextChannel(channelId);
    this.nestOverview.activeOverviewScreen.set("text");
  }

  selectVoiceChannel(channelId: number) : void {
    this.nestEventsService.changeSelectedVoiceChannel(channelId);
    this.callService.joinChannel(channelId.toString());
    this.nestOverview.activeOverviewScreen.set("voice");
  }

  isOwner() {
    return this.userId === this.nestResource.value()?.ownerId;
  }
}
