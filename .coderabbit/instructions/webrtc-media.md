# WebRTC & Media Lifecycle Rules (`Room.tsx`, `SFUMediaClient.ts`, `media/`)

## Architecture Context
- Dual-path media support: P2P WebRTC mesh inside `apps/web/src/routes/Room.tsx` (with `components/room/RemoteAudio.tsx`, `AdaptiveParticipantGrid.tsx`, `ParticipantTile.tsx`) and LiveKit SFU client in `apps/web/src/services/media/SFUMediaClient.ts` backed by `apps/api/src/media/`.
- Default guest join state keeps microphone muted (`micOn: false`).
- Dedicated audio playback (`RemoteAudio`) and video-only `MediaStream` separation avoid autoplay/decoder deadlocks across Chrome and Firefox.

## High-Priority Checks
1. **Per-peer isolation:** Verify every `RTCPeerConnection`, sender map (`cameraSenderMapRef`, screen sender), ICE candidate queue, and `ignoreOffer` flag is strictly keyed by remote peer ID — never global variables or array indices.
2. **Negotiation & SDP races:** Check polite/impolite offer collision handling, `signalingState` guards before `setRemoteDescription`, and draining queued ICE candidates only against the matching peer connection.
3. **Transceiver & track symmetry:** Ensure `sendrecv` direction, `replaceTrack` transitions, camera ON/OFF toggles, and screen-share start/stop do not overwrite or stop the wrong track or leave remote tiles stuck on `Connecting Video...` / black frames.
4. **Track & peer cleanup:** Verify `track.stop()`, `peer.close()`, and `remoteStreams.delete(identity)` run cleanly on leave, disconnect, permission denial, and unmount.
5. **Cross-browser behavior:** Flag Chrome-only assumptions (`generateKeyFrame`, non-standard SDP/ICE fields) lacking guarded feature detection for Firefox/Safari.
6. **LiveKit token safety (`apps/api/src/media/`):** Confirm tokens are short-lived, scoped strictly to the authenticated member's active room, and never expose API keys/secrets to clients.

## Anti-Patterns to Reject
- Never recommend adding arbitrary `setTimeout` delays as a fix for a WebRTC signaling or race-condition bug.
- Do not assume full-mesh P2P scales cleanly beyond small room sizes; flag changes that multiply peer connections unnecessarily.
