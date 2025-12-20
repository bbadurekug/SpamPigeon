import { ChangeDetectorRef, Component } from '@angular/core';
import { TopBar } from './top-bar/top-bar';
import { SideBar } from './side-bar/side-bar';
import { SearchBar } from './search-bar/search-bar';
import { MessageBar } from "./message-bar/message-bar";
import { UserBar } from './user-bar/user-bar';
import { SettingsModal } from './settings-modal/settings-modal';
import { MatDialog } from '@angular/material/dialog';
import { TopBarContent } from '../../core/services/top-bar-content';
import { Subscription } from 'rxjs';
import { FriendsView } from "./views/friends-view/friends-view";

@Component({
  selector: 'app-home',
  imports: [TopBar, SideBar, SearchBar, MessageBar, UserBar, FriendsView],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home {

  private originalTopBarMessage : string = '';

  private messageSubscription = new Subscription();

  constructor(
    public dialog: MatDialog,
    private topBarContent : TopBarContent,
    private cdr : ChangeDetectorRef,
  ) {}

  openSettingsModal(): void {

    this.messageSubscription = this.topBarContent.currentTopBarMessage$.subscribe((msg) => {
      this.originalTopBarMessage = msg;
    });
    this.messageSubscription.unsubscribe();
    this.topBarContent.updateTopBarMessage('Change your preferences!');

    const dialogRef = this.dialog.open(SettingsModal, {
      width: '100%',
      height: '100%',
      maxWidth: '60vw',
      maxHeight: '80vh'
    });

    dialogRef.afterClosed().subscribe(() => {
      this.topBarContent.updateTopBarMessage(this.originalTopBarMessage);
      this.cdr.detectChanges();
    });

  }
}
