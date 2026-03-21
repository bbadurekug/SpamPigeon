import { Component, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { SearchDialog } from '../../dialogs/search-dialog/search-dialog';

@Component({
  selector: 'app-search-bar',
  imports: [],
  templateUrl: './search-bar.html',
  styleUrl: './search-bar.scss'
})
export class SearchBar {
  private matDialog = inject(MatDialog);

  openSearchDialog() : void {
    this.matDialog.open(SearchDialog, {
      height: '50vh',
      width: '50vw'
    });
  }
}
