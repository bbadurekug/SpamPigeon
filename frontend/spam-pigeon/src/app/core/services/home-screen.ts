import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class HomeScreen {
  activeScreen = signal("overview");
}
