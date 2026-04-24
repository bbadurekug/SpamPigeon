import { Component, effect, ElementRef, inject, OnInit, signal, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { RouterOutlet } from '@angular/router';
import { addIcons } from 'ionicons';
import { enviroment } from '../enviroments/enviroment';
import { closeOutline, arrowBackOutline, arrowForwardOutline, mailOutline, save, addCircle, add, checkmarkCircle, closeCircle, ellipsisVertical, settings, personAdd, call, videocam, send, happy, pencil, trash, returnUpBack, chevronForward, mic, headset, people, person, documentOutline } from 'ionicons/icons';
import { SignalrService } from './core/services/signalr-service';
import { Auth } from './core/services/auth';
import { CallService } from './core/services/call-service';
import { AudioService } from './core/services/audio-service';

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
  'person': person,
  'document-outline': documentOutline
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
  private audioService = inject(AudioService);

  ngOnInit(): void {
    if (this.auth.getUserId()) {
      this.startConnection();
    }

    window.addEventListener('click', () => this.unlockAudio(), { once: true });

  }

  ngAfterViewInit() {
    const audioEl = this.audio.nativeElement;
    audioEl.srcObject = this.audioService.getMixedStream();

    audioEl.play().catch(err => {
      console.warn('Audio play failed:', err);
    });
  }

  startConnection() {
    this.signalR.startConnection()
      .catch(err => console.error('SignalR connection error', err))
  }

  private audioUnlocked = false;

  async unlockAudio() {
    if (this.audioUnlocked || !this.audio) return;

    const audioEl = this.audio.nativeElement;

    try {
      await this.audioService.resumeContext?.();
      audioEl.srcObject = this.audioService.getMixedStream();
      await audioEl.play();
      console.log("Audio unlcoked")
      this.audioUnlocked = true;
    } catch (err) {
      console.warn(err);
    }
  }
}
