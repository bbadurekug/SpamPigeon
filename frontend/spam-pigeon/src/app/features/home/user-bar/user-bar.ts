import { Component, EventEmitter, inject, Output, signal } from '@angular/core';
import { UserService } from '../../../core/services/user';
import { Base64ImagePipe } from "../../../shared/pipes/base64-image-pipe";
import { IonIcon } from '@ionic/angular/standalone';
import { CallService } from '../../../core/services/call-service';
import { HomeOverview } from '../../../core/services/home-overview';

@Component({
  selector: 'app-user-bar',
  imports: [Base64ImagePipe, IonIcon],
  templateUrl: './user-bar.html',
  styleUrl: './user-bar.scss'
})
export class UserBar {

  @Output() openSettings = new EventEmitter<void>();

  private userService = inject(UserService);
  private homeOverview = inject(HomeOverview);
  protected callService = inject(CallService);

  protected currentUserResource = this.userService.currentUserResource;

  onOpenSettings(){
    this.openSettings.emit();
  }

  onOpenCurrentCall() {
    this.homeOverview.activeOverviewScreen.set('voice-chat');
  }

}
