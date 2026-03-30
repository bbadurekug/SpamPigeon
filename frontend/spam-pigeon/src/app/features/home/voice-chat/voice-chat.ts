import { Component, effect, ElementRef, inject, OnInit, viewChild, ViewChild } from '@angular/core';
import { Base64ImagePipe } from "../../../shared/pipes/base64-image-pipe";
import { IonIcon } from "@ionic/angular/standalone";
import { CallService } from '../../../core/services/call-service';

@Component({
  selector: 'app-voice-chat',
  imports: [Base64ImagePipe, IonIcon],
  templateUrl: './voice-chat.html',
  styleUrl: './voice-chat.scss',
})
export class VoiceChat implements OnInit{


  private callService = inject(CallService);
  remoteVideo = viewChild<ElementRef<HTMLVideoElement>>('remoteVideo');

  streamEffect = effect(() => {
    const stream = this.callService.remoteStream();
    const videoRef = this.remoteVideo();

    if (!stream || !videoRef) return;

    videoRef.nativeElement.srcObject = stream;
  });


  ngOnInit() {
    console.log("init");
    const channelName = 'chat-123';
    this.callService.joinChannel(channelName);
  }


  call() {
    const peerId = '2'; // docelowy user
    const channelName = 'chat-123'; // np. chatId

    this.callService.startCall(peerId, channelName);
  }
}

