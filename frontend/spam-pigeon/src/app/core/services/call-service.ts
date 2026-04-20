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

  async joinChannel(channelId: string) {
    this.currentChannel.set(channelId);
    await this.signalR.send('JoinVoiceChannel', channelId);
  }

  async leaveChannel(channelId: string) {
    await this.signalR.send('LeaveVoiceChannel', channelId);

    this.cleanupAll();
    this.currentChannel.set(null);
  }

  private async ensureLocalStream() {
    const existing = this.localStream();
    if (existing) return existing;

    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true
    });

    this.localStream.set(stream);
    const videoTrack = stream.getVideoTracks()[0];
    const audioTrack = stream.getAudioTracks()[0];

    if (videoTrack) videoTrack.enabled = false;
    if (audioTrack) audioTrack.enabled = true;

    this.cameraEnabled.set(false);
    this.microphoneEnabled.set(true);

    return stream;
  }

  async createPeerConnection(peerId: string): Promise<RTCPeerConnection> {
    const existing = this.peerConnections.get(peerId);
    if (existing) return existing;
    const pc = new RTCPeerConnection();

    const stream = await this.ensureLocalStream();
    stream.getTracks().forEach(track => pc.addTrack(track, stream));


    pc.ontrack = (event) => {
      const remoteStream = event.streams[0];
      this.remoteStreams.update(prev => {
        const newMap = new Map(prev);
        newMap.set(peerId, remoteStream);
        return newMap;
      });
    };

    pc.onicecandidate = async (event) => {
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

  async startCall(peerId: string, callType: string) {
    if (callType === 'direct' && this.isInCall()) return;

    if (callType === 'direct') {
      this.isInCall.set(true);
    }

    const pc = await this.createPeerConnection(peerId);
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    this.signalR.send('SendWebRtcOffer', peerId, callType, offer.sdp);
  }

  async startGroupCall(peersIds: string[]) {
    if (this.isInCall()) return;

    this.participants.set(new Set(peersIds));
    this.isInCall.set(true);

    for (const peerId of peersIds) {
      await this.startCall(peerId, "group");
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

  async hangUpAll() {
    const peerIds = [...this.peerConnections.keys()];

    for (const peerId of peerIds) {
      try {
        await this.signalR.send('EndVoiceChannelCall', peerId);
      } catch {}
    }

    await this.cleanupAll();
  }

  async handlePeerLeft(peerId: string) {
    this.cleanupPeer(peerId);

    if (this.peerConnections.size === 0) {
      await this.cleanupAll();
    }
  }

  private cleanupPeer(peerId: string) {
    const pc = this.peerConnections.get(peerId);
    if (pc) {
      pc.ontrack = null;
      pc.onicecandidate = null;
      pc.onconnectionstatechange = null;
      pc.close();
    }

    this.peerConnections.delete(peerId);
    this.pendingCandidates.delete(peerId);

    this.remoteStreams.update(prev => {
      const map = new Map(prev);
      map.delete(peerId);
      return map;
    });

    this.participants.update(prev => {
      const set = new Set(prev);
      set.delete(peerId);
      return set;
    });
  }

  private async cleanupAll() {
    for (const peerId of [...this.peerConnections.keys()]) {
      this.cleanupPeer(peerId);
    }

    const stream = this.localStream();
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }

    this.localStream.set(null);
    this.remoteStreams.set(new Map());
    this.pendingCandidates.clear();
    this.participants.set(new Set());
    this.isInCall.set(false);
    this.cameraEnabled.set(false);
    this.microphoneEnabled.set(false);
    this.currentChannel.set(null);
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


}
