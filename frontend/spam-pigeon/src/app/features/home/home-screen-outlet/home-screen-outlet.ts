import { Component, inject } from '@angular/core';
import { HomeOverviewOutlet } from '../private-chats/home-overview-outlet/home-overview-outlet';
import { HomeScreen } from '../../../core/services/home-screen';
import { NestOutlet } from '../nests/nest-outlet/nest-outlet';

@Component({
  selector: 'app-home-screen-outlet',
  imports: [HomeOverviewOutlet, NestOutlet],
  templateUrl: './home-screen-outlet.html',
  styleUrl: './home-screen-outlet.scss'
})
export class HomeScreenOutlet {
  private homeScreen = inject(HomeScreen);

  activeScreen = this.homeScreen.activeScreen;
  
}
