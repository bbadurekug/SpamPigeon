import { computed, inject, Injectable, signal } from '@angular/core';
import { SignalrService } from './signalr-service';

@Injectable({
  providedIn: 'root',
})
export class CallService {
  private signalR = inject(SignalrService);
  private peerConnections: Map<string, RTCPeerConnection> = new Map();

  isInCall = false;
  currentCall = signal<{peerId: string; channelName: string} | null>(null);
  remoteStreams =  signal<Map<string, MediaStream>>(new Map());

  remoteStream = computed(() => {
    const streams = this.remoteStreams();
    return Array.from(streams.values())[0] ?? null;
  });

  async joinChannel(channelName: string) {
    await this.signalR.send('JoinChannel', channelName);
  }

  async leaveChannel(channelName: string) {
    await this.signalR.send('LeaveChannel', channelName);
  }

  async createPeerConnection(peerId: string, channelName: string): Promise<RTCPeerConnection> {
    const pc = new RTCPeerConnection();

    const localStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true
    });

    localStream.getTracks().forEach(track => pc.addTrack(track, localStream));

    pc.ontrack = (event) => {
      const stream = event.streams[0];

      this.remoteStreams.update(prev => {
        const newMap = new Map(prev);
        newMap.set(peerId, stream);
        return newMap;
      });
    };

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        this.signalR.send('SendIceCandidate', channelName, {
          to: peerId,
          candidate: event.candidate
        });
      }
    };

    this.peerConnections.set(peerId, pc);
    return pc;
  }

  async startCall(peerId: string, channelName: string) {
    this.currentCall.set({ peerId, channelName });
    this.isInCall = true;

    const pc = await this.createPeerConnection(peerId, channelName);

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    this.signalR.send('SendWebRtcOffer', channelName, offer.sdp);
  }

  async acceptCall(peerId: string, channelName: string, sdp: string) {
    const pc = await this.createPeerConnection(peerId, channelName);

    await pc.setRemoteDescription(new RTCSessionDescription({
      type: 'offer',
      sdp
    }));

    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    this.signalR.send('SendWebRtcAnswer', channelName, answer.sdp);
  }

  async handleAnswer(peerId: string, sdp: string) {
    const pc = this.peerConnections.get(peerId);
    if (!pc) return;

    await pc.setRemoteDescription(new RTCSessionDescription({
      type: 'answer',
      sdp
    }));
  }

  async handleIceCandidate(peerId: string, candidate: RTCIceCandidateInit) {
    const pc = this.peerConnections.get(peerId);
    if (!pc) return;

    await pc.addIceCandidate(new RTCIceCandidate(candidate));
  }

  endCall(channelName: string) {
    this.signalR.send('EndCall', channelName);
    this.peerConnections.forEach(pc => pc.close());
    this.peerConnections.clear();

    this.remoteStreams.set(new Map());
    this.currentCall.set(null);
    this.isInCall = false;
  }
}
