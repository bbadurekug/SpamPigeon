import { Component, EventEmitter, Output } from '@angular/core';
import { IonIcon } from "@ionic/angular/standalone";

@Component({
  selector: 'app-user-bar',
  imports: [IonIcon],
  templateUrl: './user-bar.html',
  styleUrl: './user-bar.scss'
})
export class UserBar {

  @Output() openSettings = new EventEmitter<void>();

  constructor() {}

  onOpenSettings(){
    this.openSettings.emit();  
  }

}
