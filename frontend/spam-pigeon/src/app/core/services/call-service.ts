import { computed, inject, Injectable, signal } from '@angular/core';
import { SignalrService } from './signalr-service';

@Injectable({
  providedIn: 'root',
})
export class CallService {
  private signalR = inject(SignalrService);
  private peerConnections: Map<string, RTCPeerConnection> = new Map();
  private localStream: MediaStream | null = null;

  isInCall = signal(false);
  currentCall = signal<string | null>(null);
  remoteStreams =  signal<Map<string, MediaStream>>(new Map());
  localStreamSignal = signal<MediaStream | null>(null);

  cameraEnabled = signal(false);
  microphoneEnabled = signal(false);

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

  async createPeerConnection(peerId: string): Promise<RTCPeerConnection> {
    const pc = new RTCPeerConnection();

    const localStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true
    });

    this.localStream = localStream;
    this.localStreamSignal.set(localStream);

    const videoTrack = this.localStream.getVideoTracks()[0];
    videoTrack.enabled = false;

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
        this.signalR.send('SendIceCandidate',
          peerId,
          {
          to: peerId,
          candidate: event.candidate
        });
      }
    };

    this.peerConnections.set(peerId, pc);
    return pc;
  }

  async toggleCamera() {
    const videoTrack = this.localStream?.getVideoTracks()[0];

    if (this.cameraEnabled()) {
      this.cameraEnabled.set(false);
      if (videoTrack) videoTrack.enabled = false;
    } else {
      this.cameraEnabled.set(true);
      if (videoTrack) videoTrack.enabled = true;
    }
  }

  async toogleMic() {
    const audioTrack = this.localStream?.getAudioTracks()[0];

    if (this.microphoneEnabled()) {
      this.microphoneEnabled.set(false);
      if (audioTrack) audioTrack.enabled = false;
    } else {
      this.microphoneEnabled.set(true);
      if (audioTrack) audioTrack.enabled = true;
    }
  }


  async startCall(peerId: string) {
    this.currentCall.set(peerId);
    this.isInCall.set(true);

    const pc = await this.createPeerConnection(peerId);

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    this.signalR.send('SendWebRtcOffer', peerId, offer.sdp);
  }

  async acceptCall(peerId: string, sdp: string) {
    const pc = await this.createPeerConnection(peerId);

    this.currentCall.set(peerId);
    this.isInCall.set(true);

    await pc.setRemoteDescription(new RTCSessionDescription({
      type: 'offer',
      sdp
    }));

    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    this.signalR.send('SendWebRtcAnswer', peerId, answer.sdp);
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

    if (!pc.remoteDescription) {
      setTimeout(() => this.handleIceCandidate(peerId, candidate), 100);
      return;
    }

    await pc.addIceCandidate(new RTCIceCandidate(candidate));
  }

  endCall() {
    const peerId = this.currentCall();
    if (!peerId) return;

    this.signalR.send('EndCall', peerId);
  }

  handleEndCall() {
    this.peerConnections.forEach(pc => pc.close());
    this.peerConnections.clear();

    this.localStream?.getTracks().forEach(track => track.stop());
    this.localStream = null;

    this.remoteStreams.set(new Map());

    this.currentCall.set(null);
    this.isInCall.set(false);
  }
}
