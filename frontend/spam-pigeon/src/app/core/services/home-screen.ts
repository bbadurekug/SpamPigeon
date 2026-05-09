import { inject, Injectable, signal } from '@angular/core';
import { NestsEventsService } from './events/nests-events-service';
import { TopBarContent } from './top-bar-content';

@Injectable({
  providedIn: 'root'
})
export class HomeScreen {

  private nestsEventsService = inject(NestsEventsService);
  private topBarService = inject(TopBarContent);

  activeScreen = signal("overview");

  navigateToNest(id: number) : void {
    this.activeScreen.set("nest");
    this.nestsEventsService.changeSelectedNest(id);
  }

  navigateToOverview() : void {
    this.activeScreen.set("overview");
    this.topBarService.updateTopBarMessage("Znajomi");
    this.topBarService.setDefaultTopBarImage();
    this.nestsEventsService.changeSelectedNest(null);
    this.nestsEventsService.changeSelectedChannel(null);
  }
}
