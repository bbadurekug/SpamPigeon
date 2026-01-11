import { Component } from '@angular/core';
import { NestSideBar } from "../nest-side-bar/nest-side-bar";

@Component({
  selector: 'app-nest-outlet',
  imports: [NestSideBar],
  templateUrl: './nest-outlet.html',
  styleUrl: './nest-outlet.scss'
})
export class NestOutlet {

}
