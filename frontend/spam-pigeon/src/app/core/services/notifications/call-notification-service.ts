import { inject, Injectable } from '@angular/core';
import { SignalrService } from '../signalr-service';
import { CallService } from '../call-service';
import { UserService } from '../user';
import { UserViewModelService } from '../user-view-model-service';
import { NotificationService } from '../notification-service';

export interface IncomingOfferEvent {
  fromUserId: string;
  channelName: string;
  sdp: string;
}

export interface IncomingAnswerEvent {
  fromUserId: string;
  channelName: string;
  sdp: string;
}

export interface IceCandidateEvent {
  fromUserId: string;
  channelName: string;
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
      console.log("received offer");
      this.handleCall(data);
    });

    this.signalR.on<IncomingAnswerEvent>('WebRTC_Answer', async (data) => {
      await this.callService.handleAnswer(data.fromUserId, data.sdp);
    });

    this.signalR.on<IceCandidateEvent>('WebRTC_IceCandidate', async (data) => {
      await this.callService.handleIceCandidate(data.fromUserId, data.candidate);
    });

    this.signalR.on('CallEnded', () => {
      console.log('Call ended');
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
              data.channelName,
              data.sdp
            )
          }
        ]
      });
    });
  }
}
