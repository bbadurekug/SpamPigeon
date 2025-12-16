import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class HomeOverview {
  activeOverviewScreen = signal("private-chat");
}
