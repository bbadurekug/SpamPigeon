import { Component, inject, input } from '@angular/core';
import { NestUserViewModel } from '../../../../core/services/nests';
import { Base64ImagePipe } from '../../../../shared/pipes/base64-image-pipe';
import { PrivateChatService } from '../../../../core/services/private-chat-service';

@Component({
  selector: 'app-nest-members-info',
  imports: [ Base64ImagePipe ],
  templateUrl: './nest-members-info.html',
  styleUrl: './nest-members-info.scss',
})
export class NestMembersInfo {

  private privateChatService = inject(PrivateChatService);

  public membersListStatus = input.required<boolean>();
  public members = input.required<NestUserViewModel[] | undefined>();

  protected navigateToPrivateChat(userId: number) {
    this.privateChatService.openOrCreateChatWith(userId);
  }

}
