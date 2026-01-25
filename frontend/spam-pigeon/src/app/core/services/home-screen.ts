import { inject, Injectable, signal } from '@angular/core';
import { NestsEventsService } from './events/nests-events-service';

@Injectable({
  providedIn: 'root'
})
export class HomeScreen {

  private nestsEventsService = inject(NestsEventsService);

  activeScreen = signal("overview");

  navigateToNest(id: number) : void {
    this.activeScreen.set("nest");
    this.nestsEventsService.changeSelectedNest(id);
  }
}
