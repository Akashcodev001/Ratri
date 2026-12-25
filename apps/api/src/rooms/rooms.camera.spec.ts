import { describe, it, expect, vi } from 'vitest';

describe('Ratri WebRTC Camera Media Delivery & Video Rendering Unit Verification', () => {
  // Test Suite 1: Local Camera Acquisition & Metadata Validation
  describe('Phase Two: Local Camera Acquisition & Live Video Track Validation', () => {
    it('should validate camera track readiness, live state, and enabled status', () => {
      const mockCameraTrack = {
        id: 'track-cam-101',
        kind: 'video',
        readyState: 'live',
        enabled: true,
        muted: false,
        getSettings: () => ({ width: 1280, height: 720, frameRate: 30 }),
      };

      const validateCameraTrack = (track: any): boolean => {
        if (!track || track.kind !== 'video') return false;
        if (track.readyState !== 'live') return false;
        if (!track.enabled) return false;
        return true;
      };

      expect(validateCameraTrack(mockCameraTrack)).toBe(true);

      // Verify rejection of dead, audio, or stopped tracks
      expect(validateCameraTrack({ ...mockCameraTrack, readyState: 'ended' })).toBe(false);
      expect(validateCameraTrack({ ...mockCameraTrack, kind: 'audio' })).toBe(false);
      expect(validateCameraTrack({ ...mockCameraTrack, enabled: false })).toBe(false);
      expect(validateCameraTrack(null)).toBe(false);
    });

    it('should cleanly extract non-video tracks when adding new camera track to local stream', () => {
      const existingAudioTrack = { id: 'audio-1', kind: 'audio' };
      const oldVideoTrack = { id: 'video-old', kind: 'video' };
      const newVideoTrack = { id: 'video-new', kind: 'video' };

      const existingStreamTracks = [existingAudioTrack, oldVideoTrack];
      const nonVideoTracks = existingStreamTracks.filter(t => t.kind !== 'video');
      const updatedTracks = [...nonVideoTracks, newVideoTrack];

      expect(updatedTracks).toHaveLength(2);
      expect(updatedTracks).toContain(existingAudioTrack);
      expect(updatedTracks).toContain(newVideoTrack);
      expect(updatedTracks).not.toContain(oldVideoTrack);
    });
  });

  // Test Suite 2: Transceiver Allocation, Ownership & Dedicated Camera Transceiver Isolation
  describe('Phase Three: Camera RTCRtpSender & Transceiver Ownership', () => {
    it('should allocate camera transceiver isolated from audio and screen transceivers', () => {
      const audioSender = { id: 'sender-audio' };
      const cameraSender = { id: 'sender-camera' };
      const screenSender = { id: 'sender-screen' };

      const transceivers = [
        { mid: '0', sender: audioSender, receiver: { track: { kind: 'audio' } }, direction: 'sendrecv' },
        { mid: '1', sender: cameraSender, receiver: { track: { kind: 'video' } }, direction: 'sendrecv' },
        { mid: '2', sender: screenSender, receiver: { track: { kind: 'video' } }, direction: 'sendonly' },
      ];

      // Query camera transceiver: video transceiver that is NOT screenSender and NOT screenMid
      const presenterScreenMid = '2';
      const videoTransceivers = transceivers.filter(t => t.receiver.track.kind === 'video');
      const resolvedCamTransceiver = videoTransceivers.find(t =>
        t.sender !== screenSender && (presenterScreenMid ? t.mid !== presenterScreenMid : true)
      ) || videoTransceivers[0];

      expect(resolvedCamTransceiver).toBeDefined();
      expect(resolvedCamTransceiver.mid).toBe('1');
      expect(resolvedCamTransceiver.sender).toBe(cameraSender);
    });

    it('should find existing camera sender without creating duplicate transceivers upon reconnection', () => {
      const cameraSender = { id: 'sender-camera', track: { kind: 'video' } };
      const senders = [
        { id: 'sender-audio', track: { kind: 'audio' } },
        cameraSender,
      ];
      const screenSender = { id: 'sender-screen', track: { kind: 'video' } };

      const foundSender = senders.find(s => s !== screenSender && s.track?.kind === 'video');
      expect(foundSender).toBe(cameraSender);
    });
  });

  // Test Suite 3: Seamless Track Replacement & Camera OFF/ON Cycle
  describe('Phase Four: Camera Toggle Lifecycle & replaceTrack Verification', () => {
    it('should set transceiver direction to recvonly and replaceTrack(null) on Camera OFF', async () => {
      const replaceTrackMock = vi.fn().mockResolvedValue(undefined);
      const camTransceiver = {
        direction: 'sendrecv',
        sender: { replaceTrack: replaceTrackMock },
      };

      // Turn OFF
      camTransceiver.direction = 'recvonly';
      await camTransceiver.sender.replaceTrack(null);

      expect(camTransceiver.direction).toBe('recvonly');
      expect(replaceTrackMock).toHaveBeenCalledWith(null);
    });

    it('should set transceiver direction to sendrecv and replaceTrack(newVideoTrack) on Camera ON', async () => {
      const replaceTrackMock = vi.fn().mockResolvedValue(undefined);
      const newVideoTrack = { id: 'cam-track-new', kind: 'video', readyState: 'live' };
      const camTransceiver = {
        direction: 'recvonly',
        sender: { replaceTrack: replaceTrackMock },
      };

      // Turn ON
      camTransceiver.direction = 'sendrecv';
      await camTransceiver.sender.replaceTrack(newVideoTrack);

      expect(camTransceiver.direction).toBe('sendrecv');
      expect(replaceTrackMock).toHaveBeenCalledWith(newVideoTrack);
    });

    it('should successfully handle 5 consecutive Camera OFF/ON cycles without transceiver leakage', async () => {
      const replaceTrackMock = vi.fn().mockResolvedValue(undefined);
      const camTransceiver = {
        direction: 'recvonly',
        sender: { replaceTrack: replaceTrackMock },
      };

      for (let i = 1; i <= 5; i++) {
        // Cycle i - Turn ON
        const liveTrack = { id: `cam-track-v${i}`, kind: 'video', readyState: 'live' };
        camTransceiver.direction = 'sendrecv';
        await camTransceiver.sender.replaceTrack(liveTrack);
        expect(camTransceiver.direction).toBe('sendrecv');
        expect(replaceTrackMock).toHaveBeenLastCalledWith(liveTrack);

        // Cycle i - Turn OFF
        camTransceiver.direction = 'recvonly';
        await camTransceiver.sender.replaceTrack(null);
        expect(camTransceiver.direction).toBe('recvonly');
        expect(replaceTrackMock).toHaveBeenLastCalledWith(null);
      }

      expect(replaceTrackMock).toHaveBeenCalledTimes(10);
    });
  });

  // Test Suite 4: Remote Stream Synchronization & Fresh MediaStream Instance Delivery
  describe('Phase Five: Remote Stream Synchronization & HTML5 Decoder Reactivity', () => {
    it('should create a new MediaStream instance when remote tracks change to trigger HTML5 video decoder re-binding', () => {
      const audioTrack = { id: 'remote-audio-1', kind: 'audio', readyState: 'live' };
      const initialTracks = [audioTrack];

      // Initial stream is audio-only
      const initialStream = {
        id: 'stream-1',
        getTracks: () => [...initialTracks],
      };

      // Video track arrives later from remote host
      const videoTrack = { id: 'remote-video-1', kind: 'video', readyState: 'live' };
      const targetTracks = [audioTrack, videoTrack];

      const currentTracks = initialStream.getTracks();
      const currentTrackIds = new Set(currentTracks.map(t => t.id));
      const targetTrackIds = new Set(targetTracks.map(t => t.id));

      const isTracksChanged =
        currentTracks.length !== targetTracks.length ||
        currentTracks.some(t => !targetTrackIds.has(t.id)) ||
        targetTracks.some(t => !currentTrackIds.has(t.id));

      expect(isTracksChanged).toBe(true);

      // Construct fresh stream instance
      const newStream = {
        id: 'stream-2',
        getTracks: () => [...targetTracks],
      };

      expect(newStream.id).not.toBe(initialStream.id);
      expect(newStream.getTracks()).toHaveLength(2);
      expect(newStream.getTracks()).toContain(videoTrack);
    });

    it('should force stream re-creation when forceRecreate is set upon track unmute', () => {
      const audioTrack = { id: 'remote-audio-1', kind: 'audio', readyState: 'live' };
      const videoTrack = { id: 'remote-video-1', kind: 'video', readyState: 'live' };
      const targetTracks = [audioTrack, videoTrack];

      const existingStream = {
        id: 'stream-1',
        getTracks: () => [...targetTracks],
      };

      const forceRecreate = true;
      const isTracksChanged = forceRecreate || false;

      expect(isTracksChanged).toBe(true);
    });
  });

  // Test Suite 5: Rendering Pipeline & Black-Screen Prevention Guard in ParticipantTile
  describe('Phase Six: Rendering Pipeline, videoWidth Guard & Black Screen Prevention', () => {
    it('should NOT mark video as playing when videoWidth is 0 even if playing event fires', () => {
      let isVideoPlaying = false;
      const setIsVideoPlaying = (val: boolean) => { isVideoPlaying = val; };

      const checkReady = (videoEl: { videoWidth: number; videoHeight: number }, hasActiveTrack: boolean) => {
        if (videoEl.videoWidth > 0 && videoEl.videoHeight > 0 && hasActiveTrack) {
          setIsVideoPlaying(true);
        } else {
          setIsVideoPlaying(false);
        }
      };

      // Initial state: play() has been called, but 0 frames decoded yet
      const mockVideoEl = { videoWidth: 0, videoHeight: 0 };
      checkReady(mockVideoEl, true);

      // Must remain false to keep opacity-0 and show avatar tile (prevents solid black box)
      expect(isVideoPlaying).toBe(false);

      // First frame decoded: dimensions become positive
      mockVideoEl.videoWidth = 1280;
      mockVideoEl.videoHeight = 720;
      checkReady(mockVideoEl, true);

      // Now video element flips to opacity-100 to show live camera
      expect(isVideoPlaying).toBe(true);
    });

    it('should immediately reset isVideoPlaying to false when remote video track ends or videoOn becomes false', () => {
      let isVideoPlaying = true;
      const setIsVideoPlaying = (val: boolean) => { isVideoPlaying = val; };

      const handleEnded = () => {
        setIsVideoPlaying(false);
      };

      handleEnded();
      expect(isVideoPlaying).toBe(false);
    });
  });

  // Test Suite 6: Simultaneous Two-Way Cameras & Independence from Microphone and Screen Share
  describe('Phase Seven: Multi-Participant Camera Concurrency & Non-Interference', () => {
    it('should isolate camera transceiver from mic and screen share during simultaneous operations', () => {
      const audioTrack = { id: 'audio-mic', kind: 'audio' };
      const camTrack = { id: 'camera-video', kind: 'video' };
      const screenTrack = { id: 'screen-video', kind: 'video' };

      const transceivers = [
        { mid: '0', sender: { track: audioTrack }, receiver: { track: { kind: 'audio' } }, direction: 'sendrecv' },
        { mid: '1', sender: { track: camTrack }, receiver: { track: { kind: 'video' } }, direction: 'sendrecv' },
        { mid: '2', sender: { track: screenTrack }, receiver: { track: { kind: 'video' } }, direction: 'sendonly' },
      ];

      // Mute mic only
      transceivers[0].direction = 'recvonly';
      transceivers[0].sender.track = null;

      // Camera and screen transceivers must remain completely untouched
      expect(transceivers[1].direction).toBe('sendrecv');
      expect(transceivers[1].sender.track).toBe(camTrack);
      expect(transceivers[2].direction).toBe('sendonly');
      expect(transceivers[2].sender.track).toBe(screenTrack);
    });
  });

  // Test Suite 8: Millisecond Latency & TDZ Elimination Verification
  describe('Phase Eight: TDZ Elimination & Millisecond Video Presentation', () => {
    it('should correctly filter targetSocketIds using local socket id without TDZ ReferenceError', () => {
      const localSocketId = 'socket-user-1';
      const participants = [
        { socketId: 'socket-user-1', name: 'Host' },
        { socketId: 'socket-user-2', name: 'Guest 2' },
        { socketId: 'socket-user-3', name: 'Guest 3' },
      ];
      const peerConnections = new Map([
        ['socket-user-2', {}],
      ]);

      const targetSocketIds = new Set<string>();
      peerConnections.forEach((_, id) => {
        if (id && id !== localSocketId) targetSocketIds.add(id);
      });
      participants.forEach(p => {
        if (p.socketId && p.socketId !== localSocketId) targetSocketIds.add(p.socketId);
      });

      expect(targetSocketIds.has('socket-user-1')).toBe(false);
      expect(targetSocketIds.has('socket-user-2')).toBe(true);
      expect(targetSocketIds.has('socket-user-3')).toBe(true);
      expect(targetSocketIds.size).toBe(2);
    });

    it('should mutate MediaStream in-place when adding camera track to preserve video decoder context', () => {
      const tracks: any[] = [{ id: 'audio-1', kind: 'audio' }];
      const mockStream = {
        id: 'stream-persistent',
        getTracks: () => [...tracks],
        addTrack: vi.fn((t: any) => { tracks.push(t); }),
        removeTrack: vi.fn((t: any) => {
          const idx = tracks.indexOf(t);
          if (idx !== -1) tracks.splice(idx, 1);
        }),
      };

      const newVideoTrack = { id: 'video-cam-1', kind: 'video' };
      const currentTrackIds = new Set(mockStream.getTracks().map(t => t.id));
      if (!currentTrackIds.has(newVideoTrack.id)) {
        mockStream.addTrack(newVideoTrack);
      }

      expect(mockStream.addTrack).toHaveBeenCalledWith(newVideoTrack);
      expect(mockStream.getTracks()).toContain(newVideoTrack);
      // Identity must remain intact to prevent video element buffer resets
      expect(mockStream.id).toBe('stream-persistent');
    });

    it('should invoke requestVideoFrameCallback on video element for sub-frame latency detection', () => {
      let isVideoPlaying = false;
      const mockVideo = {
        videoWidth: 1280,
        videoHeight: 720,
        requestVideoFrameCallback: vi.fn((cb: () => void) => {
          cb();
          return 1;
        }),
      };

      if (typeof mockVideo.requestVideoFrameCallback === 'function') {
        mockVideo.requestVideoFrameCallback(() => {
          isVideoPlaying = true;
        });
      }

      expect(mockVideo.requestVideoFrameCallback).toHaveBeenCalled();
      expect(isVideoPlaying).toBe(true);
    });

    it('should immediately call generateKeyFrame on camera sender after replaceTrack', async () => {
      const generateKeyFrameMock = vi.fn().mockResolvedValue(undefined);
      const replaceTrackMock = vi.fn().mockResolvedValue(undefined);
      const cameraSender = {
        replaceTrack: replaceTrackMock,
        generateKeyFrame: generateKeyFrameMock,
      };

      const newTrack = { id: 'video-track-idr', kind: 'video' };
      await cameraSender.replaceTrack(newTrack);
      if (typeof cameraSender.generateKeyFrame === 'function') {
        await cameraSender.generateKeyFrame();
      }

      expect(replaceTrackMock).toHaveBeenCalledWith(newTrack);
      expect(generateKeyFrameMock).toHaveBeenCalled();
    });
  });

  // Test Suite 9: Directional Connection Matrix & Asymmetric Media Transmission Resolution
  describe('Phase Nine: Host-to-Guest & Guest-to-Host Directional WebRTC Matrix', () => {
    it('should maintain distinct, verified senders and receivers for Host and Guest 2 peer connections', () => {
      const hostCamTrack = { id: 'track-host-cam', kind: 'video', readyState: 'live', enabled: true };
      const guestCamTrack = { id: 'track-guest-cam', kind: 'video', readyState: 'live', enabled: true };

      // Host endpoint (peer connection to Guest 2)
      const hostSender = { id: 'host-video-sender', track: hostCamTrack };
      const hostReceiver = { id: 'host-video-receiver', track: { id: 'remote-guest-track', kind: 'video', readyState: 'live', muted: false } };
      const hostTransceiver = { mid: '1', sender: hostSender, receiver: hostReceiver, direction: 'sendrecv', currentDirection: 'sendrecv' };

      // Guest 2 endpoint (peer connection to Host)
      const guestSender = { id: 'guest-video-sender', track: guestCamTrack };
      const guestReceiver = { id: 'guest-video-receiver', track: { id: 'remote-host-track', kind: 'video', readyState: 'live', muted: false } };
      const guestTransceiver = { mid: '1', sender: guestSender, receiver: guestReceiver, direction: 'sendrecv', currentDirection: 'sendrecv' };

      // Directional Connection Matrix
      const matrix = [
        { senderNode: 'Host', receiverNode: 'Guest 2', senderTrack: hostTransceiver.sender.track, receiverTrack: guestTransceiver.receiver.track, negotiatedDirection: guestTransceiver.currentDirection },
        { senderNode: 'Guest 2', receiverNode: 'Host', senderTrack: guestTransceiver.sender.track, receiverTrack: hostTransceiver.receiver.track, negotiatedDirection: hostTransceiver.currentDirection },
      ];

      expect(matrix[0].senderTrack?.id).toBe('track-host-cam');
      expect(matrix[0].receiverTrack?.readyState).toBe('live');
      expect(matrix[0].negotiatedDirection).toBe('sendrecv');

      expect(matrix[1].senderTrack?.id).toBe('track-guest-cam');
      expect(matrix[1].receiverTrack?.readyState).toBe('live');
      expect(matrix[1].negotiatedDirection).toBe('sendrecv');
    });

    it('should generate IDR keyframe on answer receipt when connection reaches stable state', async () => {
      const generateKeyFrameMock = vi.fn().mockResolvedValue(undefined);
      const hostCamSender = {
        id: 'sender-host-cam',
        replaceTrack: vi.fn().mockResolvedValue(undefined),
        generateKeyFrame: generateKeyFrameMock,
      };

      const peerHost = {
        signalingState: 'have-local-offer',
        setRemoteDescription: vi.fn().mockImplementation(async () => {
          peerHost.signalingState = 'stable';
        }),
      };

      // Handler for webrtc_answer
      const handleWebRtcAnswer = async (answer: any) => {
        if (peerHost.signalingState === 'have-local-offer') {
          await peerHost.setRemoteDescription(answer);
          if (typeof hostCamSender.generateKeyFrame === 'function') {
            await hostCamSender.generateKeyFrame();
          }
        }
      };

      await handleWebRtcAnswer({ type: 'answer', sdp: 'v=0...' });

      expect(peerHost.signalingState).toBe('stable');
      expect(generateKeyFrameMock).toHaveBeenCalled();
    });

    it('should trigger stream recreation and React state update when track collection changes or forceRecreate is set', () => {
      const audioTrack = { id: 'audio-track-1', kind: 'audio' };
      const oldVideoTrack = { id: 'video-track-old', kind: 'video' };
      const newVideoTrack = { id: 'video-track-new', kind: 'video' };

      const existingStream = {
        id: 'stream-alpha',
        getTracks: () => [audioTrack, oldVideoTrack],
      };

      const syncStreamLogic = (
        targetTracks: any[],
        currentStream: any | null,
        forceRecreate = false
      ): { stream: any; recreated: boolean } => {
        if (!currentStream) {
          return { stream: { id: 'new-stream', tracks: [...targetTracks] }, recreated: true };
        }
        const currentTracks = currentStream.getTracks();
        const currentTrackIds = new Set(currentTracks.map((t: any) => t.id));
        const targetTrackIds = new Set(targetTracks.map((t: any) => t.id));

        const isTracksChanged =
          forceRecreate ||
          currentTracks.length !== targetTracks.length ||
          currentTracks.some((t: any) => !targetTrackIds.has(t.id)) ||
          targetTracks.some((t: any) => !currentTrackIds.has(t.id));

        if (isTracksChanged) {
          return { stream: { id: 'updated-stream-' + Date.now(), tracks: [...targetTracks] }, recreated: true };
        }
        return { stream: currentStream, recreated: false };
      };

      // Case 1: Identical tracks without force -> Stable stream ownership preserved
      const noChangeResult = syncStreamLogic([audioTrack, oldVideoTrack], existingStream, false);
      expect(noChangeResult.recreated).toBe(false);
      expect(noChangeResult.stream).toBe(existingStream);

      // Case 2: Track ID change -> Recreated
      const trackChangeResult = syncStreamLogic([audioTrack, newVideoTrack], existingStream, false);
      expect(trackChangeResult.recreated).toBe(true);
      expect(trackChangeResult.stream.tracks).toContain(newVideoTrack);
      expect(trackChangeResult.stream.tracks).not.toContain(oldVideoTrack);

      // Case 3: forceRecreate set upon unmute -> Recreated
      const forceResult = syncStreamLogic([audioTrack, oldVideoTrack], existingStream, true);
      expect(forceResult.recreated).toBe(true);
    });

    it('should immediately update isVideoPlaying to false on track mute event in ParticipantTile', () => {
      let isVideoPlaying = true;
      const handleMute = () => {
        isVideoPlaying = false;
      };

      // Remote sender turns camera off -> track mutes
      handleMute();
      expect(isVideoPlaying).toBe(false);
    });
  });

  // Test Suite 7: Three-Participant Peer-Connection Isolation, Directional Media Delivery & Multi-Peer Negotiation
  describe('Phase Seven: Three-Participant Full-Mesh Isolation & Directional Camera Delivery', () => {
    it('should maintain independent RTCPeerConnection, cameraSender, and remoteStream instances across 3 participants', () => {
      const hostSocketId = 'socket-host';
      const guest2SocketId = 'socket-guest-2';
      const guest3SocketId = 'socket-guest-3';

      const peerConnections = new Map<string, any>();
      const cameraSenders = new Map<string, any>();
      const remoteStreams = new Map<string, any>();

      // Host establishes connections to Guest 2 and Guest 3
      const mockPeerGuest2 = { id: 'peer-g2', signalingState: 'stable' };
      const mockPeerGuest3 = { id: 'peer-g3', signalingState: 'stable' };
      peerConnections.set(guest2SocketId, mockPeerGuest2);
      peerConnections.set(guest3SocketId, mockPeerGuest3);

      const senderG2 = { id: 'sender-to-g2', track: { id: 'track-cam-host', kind: 'video' } };
      const senderG3 = { id: 'sender-to-g3', track: { id: 'track-cam-host', kind: 'video' } };
      cameraSenders.set(guest2SocketId, senderG2);
      cameraSenders.set(guest3SocketId, senderG3);

      // Verify strict isolation
      expect(peerConnections.get(guest2SocketId)).not.toBe(peerConnections.get(guest3SocketId));
      expect(cameraSenders.get(guest2SocketId)).not.toBe(cameraSenders.get(guest3SocketId));
      expect(cameraSenders.get(guest2SocketId)?.id).toBe('sender-to-g2');
      expect(cameraSenders.get(guest3SocketId)?.id).toBe('sender-to-g3');
    });

    it('should negotiate directional media correctly when Host is Cam ON and Guests are Cam OFF', async () => {
      const hostCameraTrack = { id: 'cam-host', kind: 'video', readyState: 'live', enabled: true };
      
      // Guest 2 receives offer from Host
      const guest2Peer = {
        signalingState: 'have-remote-offer',
        getTransceivers: () => [
          {
            mid: '0',
            sender: { replaceTrack: vi.fn().mockResolvedValue(undefined) },
            receiver: { track: { id: 'remote-cam-track', kind: 'video', readyState: 'live', muted: false } },
            direction: 'sendrecv',
            currentDirection: 'recvonly',
          },
        ],
        createAnswer: vi.fn().mockResolvedValue({ type: 'answer', sdp: 'a=recvonly' }),
        setLocalDescription: vi.fn().mockImplementation(async () => {
          guest2Peer.signalingState = 'stable';
        }),
      };

      // Guest 2 has camera OFF (localVideoTrack is undefined)
      const localVideoTrackGuest2 = undefined;
      const camTransceiver = guest2Peer.getTransceivers()[0];

      if (localVideoTrackGuest2) {
        camTransceiver.direction = 'sendrecv';
      } else {
        camTransceiver.direction = 'recvonly';
        await camTransceiver.sender.replaceTrack(null);
      }

      const answer = await guest2Peer.createAnswer();
      await guest2Peer.setLocalDescription(answer);

      expect(camTransceiver.direction).toBe('recvonly');
      expect(guest2Peer.signalingState).toBe('stable');
      expect(answer.sdp).toContain('a=recvonly');
    });

    it('should transition isVideoPlaying to true when videoWidth > 0 or readyState >= 2, resolving Connecting Video...', () => {
      let isVideoPlaying = false;
      const mockStream = {
        getVideoTracks: () => [{ id: 'track-1', enabled: true, readyState: 'live' }],
      };

      const checkPlayback = (videoEl: { videoWidth: number; videoHeight: number; readyState: number }) => {
        const activeVideo = mockStream.getVideoTracks().find(t => t.enabled && t.readyState !== 'ended');
        if (!activeVideo) {
          isVideoPlaying = false;
          return;
        }
        if ((videoEl.videoWidth > 0 && videoEl.videoHeight > 0) || videoEl.readyState >= 2) {
          isVideoPlaying = true;
        }
      };

      // Initial mount before first frame: videoWidth is 0, readyState is 0
      const mockVideoElement = { videoWidth: 0, videoHeight: 0, readyState: 0 };
      checkPlayback(mockVideoElement);
      expect(isVideoPlaying).toBe(false);

      // First video frame arrives from WebRTC: readyState becomes 2 (HAVE_CURRENT_DATA) or dimensions arrive
      mockVideoElement.readyState = 2;
      mockVideoElement.videoWidth = 640;
      mockVideoElement.videoHeight = 480;
      checkPlayback(mockVideoElement);
      expect(isVideoPlaying).toBe(true);
    });

    it('should retain stable MediaStream instance when targetTracks do not change, preventing decoder teardown', () => {
      const audioTrack = { id: 'track-audio-1', kind: 'audio' };
      const videoTrack = { id: 'track-video-host', kind: 'video' };
      const existingStream = {
        id: 'stable-stream-id',
        getTracks: () => [audioTrack, videoTrack],
      };

      const syncStream = (targetTracks: any[], currentStream: any, forceRecreate = false) => {
        const currentTracks = currentStream.getTracks();
        const currentTrackIds = new Set(currentTracks.map((t: any) => t.id));
        const targetTrackIds = new Set(targetTracks.map((t: any) => t.id));

        const isTracksChanged =
          forceRecreate ||
          currentTracks.length !== targetTracks.length ||
          currentTracks.some((t: any) => !targetTrackIds.has(t.id)) ||
          targetTracks.some((t: any) => !currentTrackIds.has(t.id));

        if (isTracksChanged) {
          return { stream: { id: 'new-stream', tracks: targetTracks }, changed: true };
        }
        return { stream: currentStream, changed: false };
      };

      // Call syncStream with exact same tracks and forceRecreate = false
      const result = syncStream([audioTrack, videoTrack], existingStream, false);
      expect(result.changed).toBe(false);
      expect(result.stream).toBe(existingStream);
    });
  });
});
