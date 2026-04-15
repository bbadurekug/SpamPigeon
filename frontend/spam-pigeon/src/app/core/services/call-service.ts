import { inject, Injectable, signal } from '@angular/core';
import { SignalrService } from './signalr-service';

@Injectable({
  providedIn: 'root',
})
export class CallService {
  private signalR = inject(SignalrService);
  private peerConnections: Map<string, RTCPeerConnection> = new Map();
  private pendingCandidates = new Map<string, RTCIceCandidateInit[]>();

  isInCall = signal(false);
  currentChannel = signal<string | null>(null);
  participants = signal<Set<string>>(new Set());
  remoteStreams =  signal<Map<string, MediaStream>>(new Map());
  localStream = signal<MediaStream | null>(null);

  cameraEnabled = signal(false);
  microphoneEnabled = signal(false);

  async joinChannel(channelName: string) {
    this.currentChannel.set(channelName);
    await this.signalR.send('JoinChannel', channelName);
  }

  async leaveChannel(channelName: string) {
    await this.signalR.send('LeaveChannel', channelName);

    this.endCall();
    this.currentChannel.set(null);
    this.participants.set(new Set());
  }

  async initLocalStream() {
    if (this.localStream()) return;

    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true
    });

    this.localStream.set(stream);
    const videoTrack = stream.getVideoTracks()[0];
    videoTrack.enabled = false;
  }

  async createPeerConnection(peerId: string): Promise<RTCPeerConnection> {
    const existing = this.peerConnections.get(peerId);
    if (existing) return existing;
    const pc = new RTCPeerConnection();
    await this.initLocalStream();

    const stream = this.localStream();

    if (stream) {
      stream.getTracks().forEach(track => pc.addTrack(track, stream));
    }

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

    const stream = this.localStream();
    if (!stream) return;

    const videoTrack = stream.getVideoTracks()[0];

    if (this.cameraEnabled()) {
      this.cameraEnabled.set(false);
      if (videoTrack) videoTrack.enabled = false;
    } else {
      this.cameraEnabled.set(true);
      if (videoTrack) videoTrack.enabled = true;
    }
  }

  async toogleMic() {

    const stream = this.localStream();
    if (!stream) return;

    const audioTrack = stream.getAudioTracks()[0];

    if (this.microphoneEnabled()) {
      this.microphoneEnabled.set(false);
      if (audioTrack) audioTrack.enabled = false;
    } else {
      this.microphoneEnabled.set(true);
      if (audioTrack) audioTrack.enabled = true;
    }
  }

  async startCall(peerId: string) {
    const pc = await this.createPeerConnection(peerId);

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    this.signalR.send('SendWebRtcOffer', peerId, offer.sdp);
  }

  async startGroupCall(peersIds: string[]) {
    if (this.isInCall()) return;
    this.participants.set(new Set(peersIds));
    this.isInCall.set(true);

    for (const peerId of peersIds) {
      await this.startCall(peerId);
    }
  }

  async acceptCall(peerId: string, sdp: string) {
    const pc = await this.createPeerConnection(peerId);

    this.participants.update((currentParticipants) => {
      const newParticipants = new Set(currentParticipants);
      newParticipants.add(peerId);
      return newParticipants;
    });

    this.isInCall.set(true);

    await pc.setRemoteDescription(new RTCSessionDescription({
      type: 'offer',
      sdp
    }));

    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    this.signalR.send('SendWebRtcAnswer', peerId, answer.sdp);
  }

  async onUserJoined(peerId: string) {
    this.participants.update(p => new Set(p).add(peerId));
  }

  async handleAnswer(peerId: string, sdp: string) {
    const pc = this.peerConnections.get(peerId);
    if (!pc) return;

    await pc.setRemoteDescription(new RTCSessionDescription({
      type: 'answer',
      sdp
    }));

    const pending = this.pendingCandidates.get(peerId) || [];
    for (const c of pending) {
      await pc.addIceCandidate(new RTCIceCandidate(c));
    }
    this.pendingCandidates.delete(peerId);
  }

  async handleIceCandidate(peerId: string, candidate: RTCIceCandidateInit) {
    const pc = this.peerConnections.get(peerId);
    if (!pc) return;

    if (!pc.remoteDescription) {
      const list = this.pendingCandidates.get(peerId) || [];
      list.push(candidate);
      this.pendingCandidates.set(peerId, list);
      return;
    }

    await pc.addIceCandidate(new RTCIceCandidate(candidate));
  }

  endCall() {
    const peerIds = this.participants();
    if (!peerIds) return;


    for (const peerId of peerIds) {
      this.signalR.send('EndCall', peerId);
      this.handleEndCall(peerId);
    }

  }

  handleEndCall(peerId: string) {
    this.peerConnections.forEach(pc => pc.close());
    this.peerConnections.clear();

    const stream = this.localStream();
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }

    this.localStream.set(null);
    this.remoteStreams.set(new Map());
    this.pendingCandidates.clear();
    this.currentChannel.set(null);
    this.participants.set(new Set());
    this.isInCall.set(false);
  }

  handleEndGroupCall(peerId: string) {
    const pc = this.peerConnections.get(peerId);

    if (pc) {
      pc.ontrack = null;
      pc.onicecandidate = null;
      pc.close();
    }

    const stream = this.remoteStreams().get(peerId);
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }

    this.peerConnections.delete(peerId);

    this.remoteStreams.update(prev => {
      const map = new Map(prev);
      map.delete(peerId);
      return map;
    });

    this.pendingCandidates.delete(peerId);

    this.participants.update(p => {
      const set = new Set(p);
      set.delete(peerId);
      return set;
    });

    if (this.peerConnections.size === 0) {
      this.handleEndCall(peerId);
    }
  }
}
