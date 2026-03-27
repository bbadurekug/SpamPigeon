import { Component, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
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

  @ViewChild('remoteVideo') remoteVideo!: ElementRef<HTMLVideoElement>;

  private callService = inject(CallService);

  ngOnInit() {
    const channelName = 'chat-123';
    this.callService.joinChannel(channelName);
  }
  
  ngAfterViewInit() {
    this.callService.onRemoteStream = (peerId, stream) => {
      this.remoteVideo.nativeElement.srcObject = stream;
    };
  }

  call() {
    const peerId = '7'; // docelowy user
    const channelName = 'chat-123'; // np. chatId

    this.callService.startCall(peerId, channelName);
  }
}

