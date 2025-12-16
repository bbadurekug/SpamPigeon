import { Component, inject } from '@angular/core';
import { HomeOverviewOutlet } from '../home-overview-outlet/home-overview-outlet';
import { ChannelScreen } from '../channel-screen/channel-screen';
import { HomeScreen } from '../../../core/services/home-screen';

@Component({
  selector: 'app-home-screen-outlet',
  imports: [HomeOverviewOutlet, ChannelScreen],
  templateUrl: './home-screen-outlet.html',
  styleUrl: './home-screen-outlet.scss'
})
export class HomeScreenOutlet {
  private homeScreen = inject(HomeScreen);

  activeScreen = this.homeScreen.activeScreen;
}
