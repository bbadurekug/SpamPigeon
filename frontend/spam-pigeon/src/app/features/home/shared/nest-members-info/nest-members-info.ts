import { Component, inject, input } from '@angular/core';
import { PrivateChatService } from '../../../../core/services/private-chat-service';
import { Auth } from '../../../../core/services/auth';
import { NestUserViewModel } from '../../../../core/services/nests';
import { FileUrlPipe } from "../../../../shared/pipes/file-url-pipe";

@Component({
  selector: 'app-nest-members-info',
  imports: [FileUrlPipe],
  templateUrl: './nest-members-info.html',
  styleUrl: './nest-members-info.scss',
})
export class NestMembersInfo {

  private privateChatService = inject(PrivateChatService);
  private authService = inject(Auth);

  public membersListStatus = input.required<boolean>();
  public members = input.required<NestUserViewModel[] | undefined>();

  protected navigateToPrivateChat(userId: number) : void {
    const localUserId = this.authService.getUserId();
    if (localUserId === userId) return;

    this.privateChatService.openOrCreateChatWith(userId);
  }

}
