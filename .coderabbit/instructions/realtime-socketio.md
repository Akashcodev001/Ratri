# Real-Time Review Rules — Socket.IO (`rooms.gateway.ts`, `admin.gateway.ts`)

## Verified Gateway Events (`apps/api/src/rooms/rooms.gateway.ts`)
`join_room`, `leave_room`, `change_room_mode`, `stop_media`, `send_message`, `get_chat_history`, `update_media_state`, `request_media_token`, `webrtc_offer`, `webrtc_answer`, `webrtc_ice_candidate`, `broadcast_screen_status`, `send_reaction`, `sync_video`, `sync_player_action`, `game_create`, `game_join`, `game_start`, `game_submit_answer`, `join_chill_queue`, `leave_chill_queue`.

## High-Priority Checks
1. **Authentication & authority:** Verify handshake JWT auth in `handleConnection` and never trust client-supplied `socketId`, `memberId`, `role`, or `roomCode` over authenticated server session state.
2. **Room boundary isolation:** Every room-scoped event (especially `webrtc_offer`, `webrtc_answer`, `webrtc_ice_candidate`, `sync_video`, `sync_player_action`, `broadcast_screen_status`, `send_message`) must verify sender and target belong to the same active room.
3. **Payload validation & rate limits:** Confirm payload bounds/types are validated and `checkSignalingRateLimit` protects high-frequency signaling events.
4. **Broadcast scoping:** Use exact target socket or room emission; flag accidental global `server.emit` for room-private state.
5. **Listener hygiene (client & server):** Check `Room.tsx` and `adminSocket.ts` for duplicate `socket.on` registration across reconnects/re-renders and missing `socket.off` cleanup on unmount.
6. **Disconnect & stale state:** Ensure `handleDisconnect` cleans up only the departing participant's room/chill-queue/rate-limit entries and triggers safe host reassignment.
7. **Contract drift:** Confirm event names and payload shapes stay aligned between `rooms.gateway.ts`, `Room.tsx`, and `@ratri/types`.
