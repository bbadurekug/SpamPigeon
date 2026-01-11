import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-user-bar',
  imports: [],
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
