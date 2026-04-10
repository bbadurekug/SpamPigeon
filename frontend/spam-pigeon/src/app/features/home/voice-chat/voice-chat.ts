import { Component, effect, ElementRef, inject, OnInit, signal, viewChild, ViewChild } from '@angular/core';
import { Base64ImagePipe } from "../../../shared/pipes/base64-image-pipe";
import { IonIcon } from "@ionic/angular/standalone";
import { CallService } from '../../../core/services/call-service';

@Component({
  selector: 'app-voice-chat',
  imports: [Base64ImagePipe, IonIcon],
  templateUrl: './voice-chat.html',
  styleUrl: './voice-chat.scss',
})
export class VoiceChat {
  private callService = inject(CallService);
  remoteVideo = viewChild<ElementRef<HTMLVideoElement>>('remoteVideo');
  localVideo = viewChild<ElementRef<HTMLVideoElement>>('localVideo');

  streamEffect = effect(() => {
    const remoteStream = this.callService.remoteStream();
    const remoteVideoRef = this.remoteVideo();

    if (!remoteStream || !remoteVideoRef) return;

    remoteVideoRef.nativeElement.srcObject = remoteStream;
  });

  localStreamEffect = effect(() => {
    const stream = this.callService.localStreamSignal();
    const videoRef = this.localVideo();

    if (!stream || !videoRef) return;

    videoRef.nativeElement.srcObject = stream;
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

