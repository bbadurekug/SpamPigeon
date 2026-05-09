import { effect, ElementRef, inject, Injectable, ViewChild } from '@angular/core';
import { CallService } from './call-service';

@Injectable({
  providedIn: 'root',
})
export class AudioService {
  private callService = inject(CallService);

  private audioContext: AudioContext | null = null;
  private attachedSources = new Map<MediaStream, MediaStreamAudioSourceNode>();
  private unlocked = false;

  constructor() {
    document.addEventListener('click', () => this.unlock(), { once: true });
    document.addEventListener('keydown', () => this.unlock(), { once: true });

    effect(() => {
      const streams = this.callService.remoteStreams();
      this.ensureAudioContext();

      for (const [stream, source] of this.attachedSources.entries()) {
        if (![...streams.values()].includes(stream)) {
          source.disconnect();
          this.attachedSources.delete(stream);
        }
      }

      for (const stream of streams.values()) {
        this.attachStream(stream);
      }
    });
  }

  private unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    this.ensureAudioContext();
    if (this.audioContext?.state === 'suspended') {
      this.audioContext.resume();
    }
  }

  private ensureAudioContext() {
    if (this.audioContext) return;
    this.audioContext = new AudioContext();
  }

  private attachStream(stream: MediaStream) {
    if (this.attachedSources.has(stream)) return;
    if (!this.audioContext) return;

    const audioEl = new Audio();
    audioEl.srcObject = stream;
    audioEl.muted = false;
    audioEl.play().catch(() => {});

    const source = this.audioContext.createMediaStreamSource(stream);
    source.connect(this.audioContext.destination);
    this.attachedSources.set(stream, source);
  }
}
