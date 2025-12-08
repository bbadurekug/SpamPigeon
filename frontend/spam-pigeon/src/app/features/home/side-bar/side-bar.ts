import { Component, inject, OnInit } from '@angular/core';
import { Nest, Nests } from '../../../core/services/nests';
import { Auth } from '../../../core/services/auth';
import { Observable } from 'rxjs';
import { AsyncPipe } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { AddNestDialog } from '../dialogs/add-nest-dialog/add-nest-dialog';

@Component({
  selector: 'app-side-bar',
  standalone: true,
  imports: [AsyncPipe],
  templateUrl: './side-bar.html',
  styleUrl: './side-bar.scss'
})
export class SideBar implements OnInit {

  userNests = [];
  private nestsService = inject(Nests);
  private authService = inject(Auth);
  private matDialog = inject(MatDialog);

  userNests$: Observable<Nest[]> = this.nestsService.userNests$;
  selectedNestId: number | null = null;

  ngOnInit(): void {
    const id = this.authService.getUserId();
    this.nestsService.getUserNests(id).subscribe();
  }

  openAddNestDialog(): void {
    this.matDialog.open(AddNestDialog);
  }

  selectNest(NestId: number): void {
    this.selectedNestId = NestId;
  }

}
