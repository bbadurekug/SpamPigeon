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
  //TODO define string | undefined logic for when undefined or use different strategy

  public chatterId = input.required<number | undefined>();
  public chatterImage = input.required<string | undefined>();
  public chatterNickname = input.required<string | undefined>();
  public chatterDisplayedName = input.required<string | undefined>();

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
