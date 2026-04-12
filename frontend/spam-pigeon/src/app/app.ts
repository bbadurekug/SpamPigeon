import { Component, effect, ElementRef, inject, OnInit, signal, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { RouterOutlet } from '@angular/router';
import { addIcons } from 'ionicons';
import { closeOutline, arrowBackOutline, arrowForwardOutline, mailOutline, save, addCircle, add, checkmarkCircle, closeCircle, ellipsisVertical, settings, personAdd, call, videocam, send, happy, pencil, trash, returnUpBack, chevronForward, mic, headset, people, person } from 'ionicons/icons';
import { SignalrService } from './core/services/signalr-service';
import { Auth } from './core/services/auth';
import { CallService } from './core/services/call-service';

addIcons({
  'close-outline': closeOutline,
  'arrow-back-outline': arrowBackOutline,
  'arrow-forward-outline': arrowForwardOutline,
  'mail-outline': mailOutline,
  'save': save,
  'add-circle': addCircle,
  'call': call,
  'videocam': videocam,
  'send': send,
  'happy': happy,
  'pencil': pencil,
  'trash': trash,
  'return-up-back': returnUpBack,
  'chevron-forward': chevronForward,
  'close-circle': closeCircle,
  'mic': mic,
  'add': add,
  'headset': headset,
  'settings': settings,
  'checkmark-circle': checkmarkCircle,
  'ellipsis-vertical' : ellipsisVertical,
  'person-add': personAdd,
  'people': people,
  'person': person
});

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, FormsModule, MatDialogModule],
  template: `
    <main>
      <audio #globalAudio autoplay></audio>
      <router-outlet />
    </main>
  `,
  styles: [],
})
export class App implements OnInit{
  @ViewChild('globalAudio') audio!: ElementRef<HTMLAudioElement>;

  protected readonly title = signal('spam-pigeon');
  private auth = inject(Auth);
  private signalR = inject(SignalrService)
  private callService = inject(CallService);
  private audioContext = new AudioContext();
  private audioDest = this.audioContext.createMediaStreamDestination();
  
  constructor() {
    effect(() => {
      const streams = this.callService.remoteStreams();

      if (!this.audio?.nativeElement) return;

      for (const stream of streams.values()) {
        this.attachStream(stream);
      }

      this.audio.nativeElement.srcObject = this.audioDest.stream;
    });
  }

  ngOnInit(): void {
    if (this.auth.getUserId()) {
      this.startConnection();
    }
  }

  attachStream(stream: MediaStream) {
    const source = this.audioContext.createMediaStreamSource(stream);
    source.connect(this.audioDest);
  }

  startConnection() {
    this.signalR.startConnection()
      .catch(err => console.error('SignalR connection error', err))
  }
}
