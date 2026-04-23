import { effect, ElementRef, inject, Injectable, ViewChild } from '@angular/core';
import { CallService } from './call-service';

@Injectable({
  providedIn: 'root',
})
export class AudioService {

  private callService = inject(CallService);
  private audioContext = new AudioContext();
  private audioDest = this.audioContext.createMediaStreamDestination();
  private attachedStreams = new Set<MediaStream>();


  constructor() {
    effect(() => {
      const streams = this.callService.remoteStreams();
      console.log(this.audioContext.state);
      for (const stream of streams.values()) {
        this.attachStream(stream);
      }
    });
  }

  attachStream(stream: MediaStream) {
    if (this.attachedStreams.has(stream)) return;
    this.attachedStreams.add(stream);

    const source = this.audioContext.createMediaStreamSource(stream);
    source.connect(this.audioDest);
  }

  getMixedStream() {
    return this.audioDest.stream;
  }
}
