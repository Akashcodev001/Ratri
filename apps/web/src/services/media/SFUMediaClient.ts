import {
  Room,
  RoomEvent,
  Track,
  VideoPresets,
  RemoteParticipant,
  RemoteTrackPublication,
  RemoteTrack,
  ConnectionState,
} from 'livekit-client';

export type SFUConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting';

export interface SFUMediaCallbacks {
  onRemoteStreamsUpdated: (streams: Map<string, MediaStream>) => void;
  onActiveSpeakersChanged: (speakerIds: Set<string>) => void;
  onConnectionStatusChanged: (status: SFUConnectionStatus) => void;
  onRemoteScreenShare: (track: MediaStreamTrack | null, presenterId: string | null) => void;
}

export class SFUMediaClient {
  private room: Room | null = null;
  private callbacks: SFUMediaCallbacks;
  private remoteStreams: Map<string, MediaStream> = new Map();
  private isConnected = false;

  constructor(callbacks: SFUMediaCallbacks) {
    this.callbacks = callbacks;
  }

  public async connect(livekitUrl: string, token: string): Promise<void> {
    if (this.room) {
      await this.disconnect();
    }

    this.callbacks.onConnectionStatusChanged('connecting');

    const room = new Room({
      adaptiveStream: true,
      dynacast: true,
      videoCaptureDefaults: {
        resolution: VideoPresets.h720.resolution,
      },
      publishDefaults: {
        simulcast: true,
        videoCodec: 'vp8',
        videoEncoding: VideoPresets.h720.encoding,
      },
    });

    this.room = room;

    room.on(RoomEvent.ConnectionStateChanged, (state: ConnectionState) => {
      switch (state) {
        case ConnectionState.Connected:
          this.callbacks.onConnectionStatusChanged('connected');
          break;
        case ConnectionState.Reconnecting:
          this.callbacks.onConnectionStatusChanged('reconnecting');
          break;
        case ConnectionState.Disconnected:
          this.callbacks.onConnectionStatusChanged('disconnected');
          break;
        default:
          break;
      }
    });

    room.on(RoomEvent.TrackSubscribed, (track: RemoteTrack, publication: RemoteTrackPublication, participant: RemoteParticipant) => {
      const identity = participant.identity;
      if (publication.source === Track.Source.ScreenShare) {
        if (track.mediaStreamTrack) {
          this.callbacks.onRemoteScreenShare(track.mediaStreamTrack, identity);
        }
        return;
      }

      let stream = this.remoteStreams.get(identity);
      if (!stream) {
        stream = new MediaStream();
        this.remoteStreams.set(identity, stream);
      }

      if (track.mediaStreamTrack && !stream.getTracks().some(t => t.id === track.mediaStreamTrack.id)) {
        stream.addTrack(track.mediaStreamTrack);
      }

      this.callbacks.onRemoteStreamsUpdated(new Map(this.remoteStreams));
    });

    room.on(RoomEvent.TrackUnsubscribed, (track: RemoteTrack, publication: RemoteTrackPublication, participant: RemoteParticipant) => {
      const identity = participant.identity;
      if (publication.source === Track.Source.ScreenShare) {
        this.callbacks.onRemoteScreenShare(null, null);
        return;
      }

      const stream = this.remoteStreams.get(identity);
      if (stream && track.mediaStreamTrack) {
        stream.removeTrack(track.mediaStreamTrack);
        if (stream.getTracks().length === 0) {
          this.remoteStreams.delete(identity);
        }
      }

      this.callbacks.onRemoteStreamsUpdated(new Map(this.remoteStreams));
    });

    room.on(RoomEvent.ActiveSpeakersChanged, (speakers) => {
      const ids = new Set(speakers.map(s => s.identity));
      this.callbacks.onActiveSpeakersChanged(ids);
    });

    room.on(RoomEvent.ParticipantDisconnected, (participant: RemoteParticipant) => {
      const identity = participant.identity;
      this.remoteStreams.delete(identity);
      this.callbacks.onRemoteStreamsUpdated(new Map(this.remoteStreams));
    });

    try {
      await room.connect(livekitUrl, token);
      this.isConnected = true;
      this.syncExistingParticipants();
      this.callbacks.onConnectionStatusChanged('connected');
    } catch (err) {
      this.callbacks.onConnectionStatusChanged('disconnected');
      throw err;
    }
  }

  private syncExistingParticipants(): void {
    if (!this.room) return;
    this.room.remoteParticipants.forEach((participant) => {
      const identity = participant.identity;
      participant.trackPublications.forEach((pub) => {
        if (pub.isSubscribed && pub.track && pub.track.mediaStreamTrack) {
          if (pub.source === Track.Source.ScreenShare) {
            this.callbacks.onRemoteScreenShare(pub.track.mediaStreamTrack, identity);
          } else {
            let stream = this.remoteStreams.get(identity);
            if (!stream) {
              stream = new MediaStream();
              this.remoteStreams.set(identity, stream);
            }
            if (!stream.getTracks().some(t => t.id === pub.track!.mediaStreamTrack.id)) {
              stream.addTrack(pub.track.mediaStreamTrack);
            }
          }
        }
      });
    });
    this.callbacks.onRemoteStreamsUpdated(new Map(this.remoteStreams));
  }

  public async setCameraEnabled(enabled: boolean): Promise<MediaStreamTrack | null> {
    if (!this.room) return null;
    await this.room.localParticipant.setCameraEnabled(enabled, {
      resolution: VideoPresets.h720.resolution,
    });
    const videoTrack = this.room.localParticipant.getTrackPublication(Track.Source.Camera)?.videoTrack;
    return videoTrack?.mediaStreamTrack || null;
  }

  public async setMicrophoneEnabled(enabled: boolean): Promise<MediaStreamTrack | null> {
    if (!this.room) return null;
    await this.room.localParticipant.setMicrophoneEnabled(enabled, {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    });
    const audioTrack = this.room.localParticipant.getTrackPublication(Track.Source.Microphone)?.audioTrack;
    return audioTrack?.mediaStreamTrack || null;
  }

  public async setScreenShareEnabled(enabled: boolean): Promise<MediaStreamTrack | null> {
    if (!this.room) return null;
    await this.room.localParticipant.setScreenShareEnabled(enabled);
    const screenTrack = this.room.localParticipant.getTrackPublication(Track.Source.ScreenShare)?.videoTrack;
    return screenTrack?.mediaStreamTrack || null;
  }

  public async disconnect(): Promise<void> {
    if (this.room) {
      await this.room.disconnect();
      this.room = null;
    }
    this.remoteStreams.clear();
    this.isConnected = false;
    this.callbacks.onRemoteStreamsUpdated(new Map());
    this.callbacks.onConnectionStatusChanged('disconnected');
    this.callbacks.onRemoteScreenShare(null, null);
  }

  public getActiveRoom(): Room | null {
    return this.room;
  }

  public isRoomConnected(): boolean {
    return this.isConnected;
  }
}
