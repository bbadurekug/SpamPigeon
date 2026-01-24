import { Component, EventEmitter, inject, Output } from '@angular/core';
import { Base64ImagePipe } from "../../../shared/pipes/base64-image-pipe";
import { IonIcon } from '@ionic/angular/standalone';

@Component({
  selector: 'app-user-bar',
  imports: [Base64ImagePipe, IonIcon],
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
