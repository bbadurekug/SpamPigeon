import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { TopBar } from './top-bar/top-bar';
import { SideBar } from './side-bar/side-bar';
import { SearchBar } from './search-bar/search-bar';
import { MessageBar } from "./message-bar/message-bar";
import { UserBar } from './user-bar/user-bar';
import { SettingsModal } from './settings-modal/settings-modal';
import { MatDialog } from '@angular/material/dialog';
import { TopBarContent } from '../../core/services/top-bar-content';

@Component({
  selector: 'app-home',
  imports: [TopBar, SideBar, SearchBar, MessageBar, UserBar],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home {

  public dialog = inject(MatDialog);
  private topBarContent = inject(TopBarContent);
  private cdr = inject(ChangeDetectorRef);

  private originalTopBarMessage : string = '';

  openSettingsModal(): void {

    this.originalTopBarMessage = this.topBarContent.topBarMessage();
    this.topBarContent.topBarMessage.set('Change your preferences!');

    const dialogRef = this.dialog.open(SettingsModal, {
      width: '100%',
      height: '100%',
      maxWidth: '60vw',
      maxHeight: '80vh'
    });

    dialogRef.afterClosed().subscribe(() => {
      this.topBarContent.topBarMessage.set(this.originalTopBarMessage);
      this.cdr.detectChanges();
    });

  }
}
