import { Component } from '@angular/core';
import { TopBar } from './top-bar/top-bar';
import { SideBar } from './side-bar/side-bar';
import { SearchBar } from './search-bar/search-bar';
import { MessageBar } from "./message-bar/message-bar";
import { UserBar } from './user-bar/user-bar';
import { SettingsModal } from './settings-modal/settings-modal';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-home',
  imports: [TopBar, SideBar, SearchBar, MessageBar, UserBar],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home {
  
  constructor(public dialog: MatDialog) {}

  openSettingsModal(): void {
    this.dialog.open(SettingsModal, {
      width: '80vw',
      height: '80vh',
      disableClose: false,
      panelClass: 'settings-modal',
      position: {
        left: '20vw',
        top: '10vh'
      }
    });
  }

}
