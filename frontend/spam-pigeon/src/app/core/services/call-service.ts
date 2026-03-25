import { inject, Injectable } from '@angular/core';
import { SignalrService } from './signalr-service';

@Injectable({
  providedIn: 'root',
})
export class CallService {
  private signalR = inject(SignalrService);
  private peerConnections: Map<string, RTCPeerConnection> = new Map();
  onRemoteStream?: (peerId: string, stream: MediaStream) => void;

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
      this.onRemoteStream?.(peerId, event.streams[0]);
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
  }
}
