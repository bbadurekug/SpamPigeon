import { Component, computed, inject, input } from '@angular/core';
import { Base64ImagePipe } from '../../../../shared/pipes/base64-image-pipe';
import { Nest, Nests } from '../../../../core/services/nests';
import { NestOverview } from '../../../../core/services/nest-overview';
import { NestsEventsService } from '../../../../core/services/events/nests-events-service';
import { TopBarContent } from '../../../../core/services/top-bar-content';
import { HomeScreen } from '../../../../core/services/home-screen';
import { PrivateChatMessageEvents } from '../../../../core/services/events/private-chat-message-events';

@Component({
  selector: 'app-initial-message-private-chat',
  imports: [ Base64ImagePipe ],
  templateUrl: './initial-message-private-chat.html',
  styleUrl: './initial-message-private-chat.scss'
})
export class InitialMessagePrivateChat {

  private nestService = inject(Nests);
  private nestOverview = inject(NestOverview);
  private homeScreen = inject(HomeScreen);
  private nestEventsService = inject(NestsEventsService);
  private privateChatMessageEventsService = inject(PrivateChatMessageEvents);
  private topBarContentService = inject(TopBarContent);

  //TODO? change to an interface so all data is sent as one variable?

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

  //TODO? dodac zmiene gniazdka w serwisie? Uzywane w dwoch odebnych komponentach

  switchToNest(nest : Nest) : void {
    this.privateChatMessageEventsService.changeSelectedChat(null);
    this.homeScreen.activeScreen.set("nest");
    this.nestEventsService.changeSelectedNest(nest.id);
    this.nestEventsService.changeSelectedChannel(this.nestService.firstChatId());
    this.nestOverview.activeOverviewScreen.set("text");
    this.topBarContentService.updateTopBarMessage(nest.name);
  }

}
