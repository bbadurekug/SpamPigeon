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
<<<<<<< HEAD
      width: '100%',
      height: '100%',
      maxWidth: '60vw',
      maxHeight: '80vh'
=======
      width: '80vw',
      maxWidth: '80vw',
      height: '80vh',
      disableClose: false
>>>>>>> b53b90e6270d16d6e2c8fff286a8d63181af089c
    });
  }

}
