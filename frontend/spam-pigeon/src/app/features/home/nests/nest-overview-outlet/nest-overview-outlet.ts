import { Component, inject, signal } from '@angular/core';
import { NestTextChat } from "../nest-text-chat/nest-text-chat";
import { NestOverview } from '../../../../core/services/nest-overview';

@Component({
  selector: 'app-nest-overview-outlet',
  imports: [NestTextChat],
  templateUrl: './nest-overview-outlet.html',
  styleUrl: './nest-overview-outlet.scss'
})
export class NestOverviewOutlet {

  nestOverview = inject(NestOverview);

  activeOverviewScreen = this.nestOverview.activeOverviewScreen;

}
