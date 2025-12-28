import { Component, inject, OnInit } from '@angular/core';
import { Nests } from '../../../core/services/nests';
import { MatDialog } from '@angular/material/dialog';
import { AddNestDialog } from '../dialogs/add-nest-dialog/add-nest-dialog';
import { HomeScreen } from '../../../core/services/home-screen';
import { IonIcon } from "@ionic/angular/standalone";

@Component({
  selector: 'app-side-bar',
  standalone: true,
  imports: [IonIcon],
  templateUrl: './side-bar.html',
  styleUrl: './side-bar.scss'
})
export class SideBar implements OnInit {

  userNests = [];
  private nestsService = inject(Nests);
  private matDialog = inject(MatDialog);
  private homeScreen = inject(HomeScreen);

  protected nestsResource = this.nestsService.nestsResource;

  selectedNestId: number | null = null;

  ngOnInit(): void {
    this.nestsResource.reload();
  }

  switchToOverviewScreen(): void {
    this.selectedNestId = null;
    this.homeScreen.activeScreen.set("overview");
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
