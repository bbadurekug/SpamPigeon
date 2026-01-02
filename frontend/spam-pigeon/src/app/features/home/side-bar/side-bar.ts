import { Component, inject, OnInit } from '@angular/core';
import { Nest, Nests } from '../../../core/services/nests';
import { Auth } from '../../../core/services/auth';
import { Observable } from 'rxjs';
import { AsyncPipe } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { AddNestDialog } from '../dialogs/add-nest-dialog/add-nest-dialog';
import { HomeScreen } from '../../../core/services/home-screen';
import { IonIcon } from "@ionic/angular/standalone";
import { HomeOverview } from '../../../core/services/home-overview';

@Component({
  selector: 'app-side-bar',
  standalone: true,
  imports: [AsyncPipe, IonIcon],
  templateUrl: './side-bar.html',
  styleUrl: './side-bar.scss'
})
export class SideBar implements OnInit {

  userNests = [];
  private nestsService = inject(Nests);
  private authService = inject(Auth);
  private matDialog = inject(MatDialog);
  private homeScreen = inject(HomeScreen);
  private homeOverview = inject(HomeOverview)

  userNests$: Observable<Nest[]> = this.nestsService.userNests$;
  selectedNestId: number | null = null;

  ngOnInit(): void {
    const id = this.authService.getUserId();
    this.nestsService.getUserNests(id).subscribe();
  }

  switchToOverviewScreen(): void {
    this.selectedNestId = null;
    this.homeScreen.activeScreen.set("overview");
    this.homeOverview.activeOverviewScreen.set("friends");
  }

  swtichToChannelScreen(): void {
    this.homeScreen.activeScreen.set("channel");
  }

  openAddNestDialog(): void {
    this.matDialog.open(AddNestDialog);
  }

  selectNest(NestId: number): void {
    this.selectedNestId = NestId;
  }

}
