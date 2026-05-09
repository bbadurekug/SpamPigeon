import { inject, Injectable } from '@angular/core';
import { SignalrService } from '../signalr-service';
import { CallService } from '../call-service';
import { UserViewModelService } from '../user-view-model-service';
import { NotificationService } from '../notification-service';

export interface IncomingOfferEvent {
  fromUserId: string;
  callType: string;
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

export interface UserLeftEvent {
  userId: string;
}

export interface UserJoinedEvent {
  userId: string;
}

export interface CallEndedEvent {
  peerId: string;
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
      if (data.callType === "group") {
        await this.callService.acceptCall(data.fromUserId, data.sdp, data.callType);
      } else {
        this.handleCall(data);
      }
    });

    this.signalR.on<IncomingAnswerEvent>('WebRTC_Answer', async (data) => {
      await this.callService.handleAnswer(data.fromUserId, data.sdp);
    });

    this.signalR.on<IceCandidateEvent>('WebRTC_IceCandidate', async (data) => {
      await this.callService.handleIceCandidate(data.fromUserId, data.candidate);
    });

    this.signalR.on<{ userId: string, isCameraOn: boolean }[]>('VoiceChannelParticipants', async (participants) => {
      this.callService.remoteCameraStates.set(
        new Map(participants.map(p => [p.userId, p.isCameraOn]))
      );

      await this.callService.startGroupCall(participants.map(p => p.userId));
    });

    this.signalR.on<CallEndedEvent>('VoiceChannelCallEnded', async (data) => {
      this.callService.handlePeerLeft(data.peerId);
    });

    this.signalR.on<UserLeftEvent>('VoiceChannelUserLeft', async (data) => {
      this.callService.handlePeerLeft(data.userId);
    });

    this.signalR.on<UserJoinedEvent>('VoiceChannelUserJoined', async (data) => {
      this.callService.onUserJoined(data.userId);
    });

    this.signalR.on('CameraStateChanged', (data: { userId: string, isCameraOn: boolean }) => {
      this.callService.handleRemoteCameraState(data.userId, data.isCameraOn);
    });
  }

    private handleCall(data: IncomingOfferEvent) {
    this.userService.getUser(parseInt(data.fromUserId)).subscribe(user => {
      this.notification.show({
        title: 'Połączenie przychodzące',
        message: `${user.displayedName} dzwoni...`,
        logoPath: user.logoPath,
        actions: [
          {
            label: 'Odbierz',
            action: () => this.callService.acceptCall(
              data.fromUserId,
              data.sdp,
              'direct'
            )
          }
        ]
      });
    });
  }
}
