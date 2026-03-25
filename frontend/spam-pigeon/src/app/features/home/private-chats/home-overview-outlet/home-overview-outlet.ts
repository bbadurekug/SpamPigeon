import { Component, inject } from '@angular/core';
import { SearchBar } from '../search-bar/search-bar';
import { MessageBar } from '../message-bar/message-bar';
import { HomeOverview } from '../../../../core/services/home-overview';
import { FriendsView } from '../../views/friends-view/friends-view';
import { PrivateChat } from '../../private-chat/private-chat';
import { VoiceChat } from "../../voice-chat/voice-chat";


@Component({
  selector: 'app-home-overview-outlet',
  imports: [SearchBar, MessageBar, FriendsView, PrivateChat, VoiceChat],
  templateUrl: './home-overview-outlet.html',
  styleUrl: './home-overview-outlet.scss'
})
export class HomeOverviewOutlet {
  private homeOverview = inject(HomeOverview);

  activeOverviewScreen = this.homeOverview.activeOverviewScreen;
}
