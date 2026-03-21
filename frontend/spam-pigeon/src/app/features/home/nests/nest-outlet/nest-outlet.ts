import { Component } from '@angular/core';
import { NestSideBar } from "../nest-side-bar/nest-side-bar";
import { NestOverviewOutlet } from "../nest-overview-outlet/nest-overview-outlet";

@Component({
  selector: 'app-nest-outlet',
  imports: [NestSideBar, NestOverviewOutlet],
  templateUrl: './nest-outlet.html',
  styleUrl: './nest-outlet.scss'
})
export class NestOutlet {

}
