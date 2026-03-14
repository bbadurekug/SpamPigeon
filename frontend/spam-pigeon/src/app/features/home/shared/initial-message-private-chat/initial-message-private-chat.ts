import { InputModalityDetector } from '@angular/cdk/a11y';
import { Component, computed, inject, input } from '@angular/core';
import { Base64ImagePipe } from '../../../../shared/pipes/base64-image-pipe';
import { Nests } from '../../../../core/services/nests';

@Component({
  selector: 'app-initial-message-private-chat',
  imports: [ Base64ImagePipe ],
  templateUrl: './initial-message-private-chat.html',
  styleUrl: './initial-message-private-chat.scss'
})
export class InitialMessagePrivateChat {

  private nestService = inject(Nests);

  //TODO change to an interface so all data is sent as one variable?

  protected chatterId = input.required<number>();
  protected chatterImage = input.required<string>();
  protected chatterNickname = input.required<string>();
  protected chatterDisplayedName = input.required<string>();

  protected localUserNestsResource = this.nestService.nestsResource;

  commonNests = computed(() => {

    const nests = this.localUserNestsResource.value();

    if (!nests) return [];

    return nests.filter(nest =>
      nest.members.some(member => member.userId == this.chatterId())
    );
  });

  hasCommonNests() : boolean {
    return this.commonNests().length == 0 ? false : true;
  }

}
