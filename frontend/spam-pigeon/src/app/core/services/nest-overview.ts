import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class NestOverview {
  
  activeOverviewScreen = signal<String>("text");

}
