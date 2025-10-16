import { Component } from '@angular/core';
import { TopBar } from './top-bar/top-bar';
import { SideBar } from './side-bar/side-bar';
import { SearchBar } from './search-bar/search-bar';

@Component({
  selector: 'app-home',
  imports: [TopBar, SideBar, SearchBar],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home {

}
