import { Component, computed, effect, ElementRef, inject, OnInit, signal, viewChild, ViewChild } from '@angular/core';
import { Base64ImagePipe } from "../../../shared/pipes/base64-image-pipe";
import { IonIcon } from "@ionic/angular/standalone";
import { CallService } from '../../../core/services/call-service';
import { User, UserService } from '../../../core/services/user';

@Component({
  selector: 'app-voice-chat',
  imports: [Base64ImagePipe, IonIcon],
  templateUrl: './voice-chat.html',
  styleUrl: './voice-chat.scss',
})
export class VoiceChat {
  private callService = inject(CallService);
  private userService = inject(UserService);

  localVideo = viewChild<ElementRef<HTMLVideoElement>>('localVideo');
  participantProfiles = signal<Map<string, User>>(new Map());


  remoteStreams = this.callService.remoteStreams;
  cameraEnabled = this.callService.cameraEnabled;
  micEnabled = this.callService.microphoneEnabled;
  remoteCameraStates = this.callService.remoteCameraStates;
  currentUser = this.userService.currentUserResource;

  constructor() {
    effect(() => {
      this.callService.participants().forEach(peerId => {
        if (this.participantProfiles().has(peerId)) return;
        this.userService.getUserData(Number(peerId))
          .subscribe(user => this.participantProfiles.update(m => new Map(m).set(peerId, user)));
      });
    });
  }

  localStreamEffect = effect(() => {
    const stream = this.callService.localStream();
    const videoRef = this.localVideo();

    if (!stream || !videoRef) return;
    const videoOnly = new MediaStream(stream.getVideoTracks());
    videoRef.nativeElement.srcObject = videoOnly;
  });

  remoteParticipants = computed(() => {
    const streams = this.remoteStreams();
    const cameraStates = this.remoteCameraStates();
    const profiles = this.participantProfiles();

    return Array.from(this.callService.participants()).map(peerId => {
      const stream = streams.get(peerId);
      const videoTracks = stream?.getVideoTracks() ?? [];

      return {
        peerId,
        stream: videoTracks.length > 0 ? new MediaStream(videoTracks) : null,
        cameraOn: cameraStates.get(peerId) ?? false,
        profile: profiles.get(peerId) ?? null,
      };
    });
  });

  endCall() {
    this.callService.endCall();
  }

  toggleCamera() {
    this.callService.toggleCamera();
  }

  toogleMic() {
    this.callService.toogleMic();
  }
}

