import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { TopBar } from './top-bar/top-bar';
import { SideBar } from './side-bar/side-bar';
import { UserBar } from './user-bar/user-bar';
import { SettingsModal } from './settings-modal/settings-modal';
import { MatDialog } from '@angular/material/dialog';
import { TopBarContent } from '../../core/services/top-bar-content';
import { HomeScreenOutlet } from "./home-screen-outlet/home-screen-outlet";
import { FriendshipNotificationService } from '../../core/services/notifications/friendship-notification-service';
import { PrivateChatNotificationService } from '../../core/services/notifications/private-chat-notification-service';
import { NestTextChatNotificationService } from '../../core/services/notifications/nest-text-chat-notification-service';
import { CallNotificationService } from '../../core/services/notifications/call-notification-service';

@Component({
  selector: 'app-home',
  imports: [TopBar, SideBar, UserBar, HomeScreenOutlet],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home {
  
  private privateChatNotifications = inject(PrivateChatNotificationService);
  private nestTextMessagesNotifications = inject(NestTextChatNotificationService);
  private friendshipNotifications = inject(FriendshipNotificationService);
  private callNotifications = inject(CallNotificationService);

  constructor(
    public dialog: MatDialog,
    private topBarContent : TopBarContent,
    private cdr : ChangeDetectorRef,
  ) {}

  openSettingsModal(): void {

    this.topBarContent.updateTopBarMessage('Zmień swoje ustawienia!');

    const dialogRef = this.dialog.open(SettingsModal, {
      width: '100%',
      height: '100%',
      maxWidth: '60vw',
      maxHeight: '80vh'
    });

    dialogRef.afterClosed().subscribe(() => {
      this.topBarContent.setDefaultTopBarMessage();
      this.cdr.detectChanges();
    });
  }
}
