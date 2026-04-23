import { Component, EventEmitter, inject, Output } from '@angular/core';
import { UserService } from '../../../core/services/user';
import { IonIcon } from '@ionic/angular/standalone';

@Component({
  selector: 'app-user-bar',
  imports: [IonIcon],
  templateUrl: './user-bar.html',
  styleUrl: './user-bar.scss'
})
export class UserBar {

  @Output() openSettings = new EventEmitter<void>();

  private userService = inject(UserService);

  protected currentUserResource = this.userService.currentUserResource;

  onOpenSettings(){
    this.openSettings.emit();
  }

}
