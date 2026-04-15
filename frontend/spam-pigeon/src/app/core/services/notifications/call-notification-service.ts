import { inject, Injectable } from '@angular/core';
import { SignalrService } from '../signalr-service';
import { CallService } from '../call-service';
import { UserViewModelService } from '../user-view-model-service';
import { NotificationService } from '../notification-service';

export interface IncomingOfferEvent {
  fromUserId: string;
  sdp: string;
}

export interface IncomingAnswerEvent {
  fromUserId: string;
  sdp: string;
}

export interface IceCandidateEvent {
  fromUserId: string;
  candidate: RTCIceCandidateInit;
}

@Injectable({
  providedIn: 'root',
})

export class CallNotificationService {
  private signalR = inject(SignalrService);
  private callService = inject(CallService);
  private userService = inject(UserViewModelService);
  private notification = inject(NotificationService);

  constructor() {

    this.signalR.on<IncomingOfferEvent>('WebRTC_Offer', async (data) => {
      this.handleCall(data);
    });

    this.signalR.on<IncomingAnswerEvent>('WebRTC_Answer', async (data) => {
      await this.callService.handleAnswer(data.fromUserId, data.sdp);
    });

    this.signalR.on<IceCandidateEvent>('WebRTC_IceCandidate', async (data) => {
      await this.callService.handleIceCandidate(data.fromUserId, data.candidate);
    });

    this.signalR.on<string[]>('ChannelParticipants', async (participants) => {
      await this.callService.startGroupCall(participants);
    });


    this.signalR.on<string>('CallEnded', async (peerId) => {
      console.log("Ender:", peerId);
      this.callService.handleEndGroupCall(peerId);
    });
  }

    private handleCall(data: IncomingOfferEvent) {
    this.userService.getUser(parseInt(data.fromUserId)).subscribe(user => {
      this.notification.show({
        title: 'Połączenie przychodzące',
        message: `${user.displayedName} dzwoni...`,
        imageData: user.imageData,
        actions: [
          {
            label: 'Odbierz',
            action: () => this.callService.acceptCall(
              data.fromUserId,
              data.sdp
            )
          }
        ]
      });
    });
  }
}
