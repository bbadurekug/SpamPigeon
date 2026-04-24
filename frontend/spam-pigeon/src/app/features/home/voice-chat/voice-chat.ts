import { Component, computed, effect, ElementRef, inject, OnInit, signal, viewChild, ViewChild } from '@angular/core';
import { Base64ImagePipe } from "../../../shared/pipes/base64-image-pipe";
import { IonIcon } from "@ionic/angular/standalone";
import { CallService } from '../../../core/services/call-service';
import { HomeOverview } from '../../../core/services/home-overview';
import { NestOverview } from '../../../core/services/nest-overview';

@Component({
  selector: 'app-voice-chat',
  imports: [Base64ImagePipe, IonIcon],
  templateUrl: './voice-chat.html',
  styleUrl: './voice-chat.scss',
})
export class VoiceChat {
  private callService = inject(CallService);

  localVideo = viewChild<ElementRef<HTMLVideoElement>>('localVideo');

  remoteStreams = this.callService.remoteStreams;
  cameraEnabled = this.callService.cameraEnabled;
  micEnabled = this.callService.microphoneEnabled;

  localStreamEffect = effect(() => {
    const stream = this.callService.localStream();
    const videoRef = this.localVideo();

    if (!stream || !videoRef) return;
    const videoOnly = new MediaStream(stream.getVideoTracks());
    videoRef.nativeElement.srcObject = videoOnly;
  });

  remoteVideoStreams = computed(() => {
    const streams = this.remoteStreams();
    const result = new Map<string, MediaStream>();

    for (const [peerId, stream] of streams.entries()) {
      const videoOnly = stream.getVideoTracks();

      if (videoOnly.length === 0) continue;

      result.set(peerId, new MediaStream(videoOnly));
    }

    return result;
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

