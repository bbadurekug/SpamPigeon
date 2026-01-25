import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { InvitationsService } from '../../../../core/services/invitations';
import { IonIcon } from "@ionic/angular/standalone";
import {MatTabsModule} from '@angular/material/tabs';
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { Base64ImagePipe } from "../../../../shared/pipes/base64-image-pipe";


@Component({
  selector: 'app-inbox-overlay',
  imports: [IonIcon, MatTabsModule, MatProgressSpinnerModule, Base64ImagePipe],
  templateUrl: './inbox-overlay.html',
  styleUrl: './inbox-overlay.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})

export class InboxOverlay implements OnInit {
  private invitationsService = inject(InvitationsService);
  protected invitationsResource = this.invitationsService.invitationsResource;
  protected invitationsOutgoingResource = this.invitationsService.invitationsOutgoingResource;

  ngOnInit(): void {
    this.invitationsResource.reload();
  }

  acceptInvitation(senderId : number) : void {
    this.invitationsService.approveInvitation(senderId).subscribe();
  }

  rejectInvitationFrom(senderId: number) : void {
    this.invitationsService.rejectInvitation(senderId).subscribe();
  }

  cancelInvitationTo(receiverId: number) : void {
    this.invitationsService.cancelInvitation(receiverId).subscribe();
  }
}
