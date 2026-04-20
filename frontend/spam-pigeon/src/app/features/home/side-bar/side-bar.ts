import { Component, inject, OnInit } from '@angular/core';
import { Nests } from '../../../core/services/nests';
import { MatDialog } from '@angular/material/dialog';
import { HomeScreen } from '../../../core/services/home-screen';
import { IonIcon } from "@ionic/angular/standalone";
import { NestsEventsService } from '../../../core/services/events/nests-events-service';
import { AddNestDialog } from '../dialogs/add-nest-dialog/add-nest-dialog';
import { HomeOverview } from '../../../core/services/home-overview';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Base64ImagePipe } from '../../../shared/pipes/base64-image-pipe';
import { NestOverview } from '../../../core/services/nest-overview';
import { TopBarContent } from '../../../core/services/top-bar-content';
import { PrivateChatMessageEvents } from '../../../core/services/events/private-chat-message-events';

@Component({
  selector: 'app-side-bar',
  standalone: true,
  imports: [IonIcon, MatProgressSpinnerModule, Base64ImagePipe],
  templateUrl: './side-bar.html',
  styleUrl: './side-bar.scss'
})
export class SideBar implements OnInit {

  userNests = [];
  private nestsService = inject(Nests);
  private matDialog = inject(MatDialog);
  private homeScreen = inject(HomeScreen);
  private nestEventsService = inject(NestsEventsService);
  private homeOverview = inject(HomeOverview);
  private nestOverview = inject(NestOverview);
  private topBarContentService = inject(TopBarContent);
  private privateChatMessageEventsService = inject(PrivateChatMessageEvents);

  protected nestsResource = this.nestsService.nestsResource;
  protected selectedNestId = this.nestEventsService.selectedNest;

  ngOnInit(): void {
    this.nestsResource.reload();
  }

  switchToOverviewScreen(): void {
    this.nestEventsService.changeSelectedNest(null);
    this.nestEventsService.changeSelectedTextChannel(null);
      this.nestEventsService.changeSelectedVoiceChannel(null);
    this.privateChatMessageEventsService.changeSelectedChat(null);
    this.homeScreen.activeScreen.set("overview");
    this.topBarContentService.updateTopBarMessage("Znajomi");
    this.topBarContentService.setDefaultTopBarImage();
    this.homeOverview.activeOverviewScreen.set("friends");
  }

  swtichToNestScreen(): void {
    this.privateChatMessageEventsService.changeSelectedChat(null);
    this.homeScreen.activeScreen.set("nest");
  }

  openAddNestDialog(): void {
    this.matDialog.open(AddNestDialog);
  }

  selectNest(nestId: number, nestName: string, nestImage: string): void {
    this.nestEventsService.changeSelectedNest(nestId);
    this.nestEventsService.changeSelectedTextChannel(this.nestsService.firstChatId());
    this.nestOverview.activeOverviewScreen.set("text");
    this.topBarContentService.updateTopBarMessage(nestName);
    this.topBarContentService.updateTopBarImage(nestImage)
  }

}
