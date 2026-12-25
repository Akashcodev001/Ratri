import { useEffect, useRef, useState } from "react";
import { Crown, Mic, MicOff, RefreshCw, Video, VideoOff } from "lucide-react";

interface ParticipantTileProps {
  id: string;
  name: string;
  isHost: boolean;
  isLocal: boolean;
  micOn: boolean;
  videoOn: boolean;
  isSpeaking?: boolean;
  stream: MediaStream | null;
  className?: string;
  showControls?: boolean;
  compact?: boolean;
  onRetryVideo?: (socketId: string) => void;
}

export function ParticipantTile({
  id,
  name,
  isHost,
  isLocal,
  micOn,
  videoOn,
  isSpeaking,
  stream,
  className = "",
  compact = false,
  onRetryVideo,
}: ParticipantTileProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [waitPhase, setWaitPhase] = useState<"connecting" | "interrupted" | "unavailable">("connecting");
  const [trackVersion, setTrackVersion] = useState(0);

  // Strict honesty: never show active speaking when microphone is muted or off
  const reallySpeaking = Boolean(isSpeaking && micOn);

  // Check if stream currently has any live (non-ended) enabled video track
  const liveVideoTrack =
    stream?.getVideoTracks().find((t) => t.readyState !== "ended" && t.enabled) || null;
  const hasVideoElement = Boolean(videoOn && stream);

  // Re-evaluate whenever tracks are added/removed inside the same MediaStream reference
  useEffect(() => {
    if (!stream) return;
    const bump = () => setTrackVersion((v) => v + 1);
    stream.addEventListener("addtrack", bump);
    stream.addEventListener("removetrack", bump);
    return () => {
      stream.removeEventListener("addtrack", bump);
      stream.removeEventListener("removetrack", bump);
    };
  }, [stream]);

  // Finite connection watchdog (resets automatically whenever stream, videoOn, or frames change)
  useEffect(() => {
    if (!videoOn || isVideoPlaying) {
      setWaitPhase("connecting");
      return;
    }
    setWaitPhase("connecting");
    const t1 = window.setTimeout(() => setWaitPhase("interrupted"), 9000);
    const t2 = window.setTimeout(() => setWaitPhase("unavailable"), 20000);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [videoOn, isVideoPlaying, stream, trackVersion]);

  // Keep a dedicated video-only MediaStream so audio buffering/autoplay NEVER stalls
  // real-time video decoding in Firefox, Safari, Chrome, or Edge.
  const videoOnlyStreamRef = useRef<MediaStream | null>(null);
  const boundVideoTrackIdRef = useRef<string | null>(null);

  // Stable <video> binding — zero inline ref callback thrash (fixes Firefox AbortError)
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    if (!videoOn || !stream) {
      setIsVideoPlaying(false);
      videoOnlyStreamRef.current = null;
      boundVideoTrackIdRef.current = null;
      if (videoEl.srcObject) {
        videoEl.srcObject = null;
      }
      return;
    }

    const activeTrack = stream
      .getVideoTracks()
      .find((t) => t.enabled && t.readyState !== "ended");

    if (!activeTrack) {
      setIsVideoPlaying(false);
      return;
    }

    // Build/reuse a dedicated video-only MediaStream keyed strictly by track ID
    if (boundVideoTrackIdRef.current !== activeTrack.id || !videoOnlyStreamRef.current) {
      videoOnlyStreamRef.current = new MediaStream([activeTrack]);
      boundVideoTrackIdRef.current = activeTrack.id;
    }

    const vStream = videoOnlyStreamRef.current;

    // Guarantee muted property for browser autoplay compliance
    videoEl.muted = true;

    // Assign srcObject strictly when the dedicated video stream actually changes
    if (videoEl.srcObject !== vStream) {
      videoEl.srcObject = vStream;
    }

    const tryPlay = () => {
      const v = videoRef.current;
      if (!v || !v.srcObject) return;
      v.muted = true;
      if (v.paused) {
        v.play().catch(() => {});
      }
    };

    const checkReady = () => {
      const v = videoRef.current;
      if (!v) return;
      if (activeTrack.readyState === "ended" || !activeTrack.enabled) {
        setIsVideoPlaying(false);
        return;
      }
      if (v.videoWidth > 0 && v.videoHeight > 0) {
        setIsVideoPlaying(true);
      } else if (v.readyState >= 2 && !activeTrack.muted) {
        setIsVideoPlaying(true);
      } else {
        tryPlay();
      }
    };

    tryPlay();
    checkReady();

    videoEl.addEventListener("playing", checkReady);
    videoEl.addEventListener("loadeddata", checkReady);
    videoEl.addEventListener("loadedmetadata", checkReady);
    videoEl.addEventListener("canplay", checkReady);
    videoEl.addEventListener("timeupdate", checkReady);
    videoEl.addEventListener("resize", checkReady);

    const handleUnmute = () => {
      const v = videoRef.current;
      if (!v) return;
      if (v.srcObject !== vStream) {
        v.srcObject = vStream;
      }
      tryPlay();
      checkReady();
      window.setTimeout(checkReady, 50);
      window.setTimeout(checkReady, 180);
    };

    // Do NOT hide already-decoded video frames on transient BWE/keyframe mute flickers
    const handleMute = () => {
      const v = videoRef.current;
      if (!v || (v.videoWidth === 0 && v.readyState < 2)) {
        setIsVideoPlaying(false);
      }
    };

    const handleEnded = () => {
      setIsVideoPlaying(false);
    };

    activeTrack.addEventListener("unmute", handleUnmute);
    activeTrack.addEventListener("mute", handleMute);
    activeTrack.addEventListener("ended", handleEnded);

    const watchdogInterval = window.setInterval(checkReady, 200);

    let rvfcId: number | null = null;
    let isSubscribed = true;

    if (typeof (videoEl as any).requestVideoFrameCallback === "function") {
      const onFrame = () => {
        if (!isSubscribed) return;
        const v = videoRef.current;
        if (v && v.videoWidth > 0 && v.videoHeight > 0) {
          setIsVideoPlaying(true);
        }
        rvfcId = (videoEl as any).requestVideoFrameCallback(onFrame);
      };
      rvfcId = (videoEl as any).requestVideoFrameCallback(onFrame);
    }

    return () => {
      isSubscribed = false;
      window.clearInterval(watchdogInterval);
      if (
        rvfcId !== null &&
        typeof (videoEl as any).cancelVideoFrameCallback === "function"
      ) {
        (videoEl as any).cancelVideoFrameCallback(rvfcId);
      }
      videoEl.removeEventListener("playing", checkReady);
      videoEl.removeEventListener("loadeddata", checkReady);
      videoEl.removeEventListener("loadedmetadata", checkReady);
      videoEl.removeEventListener("canplay", checkReady);
      videoEl.removeEventListener("timeupdate", checkReady);
      videoEl.removeEventListener("resize", checkReady);
      activeTrack.removeEventListener("unmute", handleUnmute);
      activeTrack.removeEventListener("mute", handleMute);
      activeTrack.removeEventListener("ended", handleEnded);
    };
  }, [stream, videoOn, trackVersion, liveVideoTrack?.id]);

  const initials =
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "P";

  const showRetry = Boolean(
    !isLocal &&
      videoOn &&
      !isVideoPlaying &&
      waitPhase === "unavailable" &&
      onRetryVideo &&
      !compact
  );

  const statusLabel = !videoOn
    ? "Camera off"
    : isVideoPlaying
    ? "Camera on"
    : waitPhase === "interrupted"
    ? "Reconnecting video…"
    : waitPhase === "unavailable"
    ? "Video unavailable"
    : "Connecting video…";

  return (
    <div
      className={`group relative rounded-2xl overflow-hidden bg-[#0E1118] border transition-[border-color,box-shadow,transform] duration-200 flex flex-col items-center justify-center select-none ${
        reallySpeaking
          ? "border-[var(--room-accent,#F5365D)] shadow-[0_0_24px_-6px_var(--room-stage-border,rgba(245,54,93,0.45))] ring-1 ring-[var(--room-stage-border,rgba(245,54,93,0.4))]"
          : "border-white/[0.08] hover:border-white/[0.18]"
      } ${className}`}
    >
      {/* 1. Base Layer: Fallback Avatar Tile */}
      <div
        className={`w-full h-full flex flex-col items-center justify-center bg-[#121620] text-center ${
          compact ? "p-2 gap-1.5" : "p-4 gap-2.5"
        }`}
        style={{
          backgroundImage:
            "radial-gradient(ellipse 80% 70% at 50% 30%, var(--room-accent-soft, rgba(245,54,93,0.12)) 0%, transparent 72%)",
        }}
      >
        <div className="relative">
          <div
            className={`${
              compact
                ? "w-10 h-10 text-sm"
                : "w-14 h-14 sm:w-18 sm:h-18 text-lg sm:text-xl"
            } rounded-full text-white flex items-center justify-center font-display font-semibold shadow-lg ring-1 ring-white/15`}
            style={{
              background:
                "linear-gradient(135deg, var(--room-accent, #F5365D) 0%, #312E81 100%)",
            }}
          >
            {initials}
          </div>
          {reallySpeaking && (
            <span
              aria-hidden="true"
              className="absolute -inset-1 rounded-full border border-[var(--room-accent,#F5365D)] opacity-70 animate-ping"
            />
          )}
        </div>
        {!compact && (
          <div className="space-y-1">
            <div className="font-medium text-sm text-white flex items-center justify-center gap-1.5">
              <span className="truncate max-w-[140px]">{name}</span>
              {isLocal && (
                <span className="text-[11px] text-[#969CAB] font-normal">(You)</span>
              )}
            </div>
            <div className="text-[11px] text-[#969CAB] flex items-center justify-center gap-1">
              {videoOn ? (
                <Video
                  className={`w-3 h-3 ${
                    isVideoPlaying
                      ? "text-emerald-400"
                      : waitPhase === "unavailable"
                      ? "text-rose-400"
                      : waitPhase === "interrupted"
                      ? "text-amber-400"
                      : "text-[#CBD2DF]"
                  }`}
                />
              ) : (
                <VideoOff className="w-3 h-3 text-[#7D8798]" />
              )}
              <span>{statusLabel}</span>
            </div>
            {showRetry && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setWaitPhase("connecting");
                  onRetryVideo?.(id);
                }}
                className="mt-1 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.12] text-[11px] font-medium text-white cursor-pointer transition-colors"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Retry video</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* 2. Video Layer: stays mounted while videoOn && stream so track arrivals & unmutes play immediately */}
      {hasVideoElement && (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={true}
          onLoadedMetadata={(e) => {
            const v = e.currentTarget;
            v.muted = true;
            if (v.paused) v.play().catch(() => {});
            if (v.videoWidth > 0 && v.videoHeight > 0) setIsVideoPlaying(true);
          }}
          onCanPlay={(e) => {
            const v = e.currentTarget;
            v.muted = true;
            if (v.paused) v.play().catch(() => {});
            if (v.videoWidth > 0 && v.videoHeight > 0) setIsVideoPlaying(true);
          }}
          onPlaying={(e) => {
            const v = e.currentTarget;
            if (v.videoWidth > 0 && v.videoHeight > 0) setIsVideoPlaying(true);
          }}
          className={`absolute inset-0 w-full h-full object-cover bg-black z-[1] transition-opacity duration-300 ${
            isVideoPlaying ? "opacity-100" : "opacity-0 pointer-events-none"
          } ${isLocal ? "transform -scale-x-100" : ""}`}
        />
      )}

      {/* Subtle bottom scrim for legibility over live video */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 z-[2]"
        style={{
          background:
            "linear-gradient(180deg, transparent 0%, rgba(9,11,16,0.86) 100%)",
        }}
      />

      {/* Top Left Badge: Host Crown */}
      {isHost && (
        <div className="absolute top-2 left-2 z-10">
          <span
            title="Room host"
            className="h-6 px-1.5 rounded-full text-white text-[10px] font-semibold flex items-center gap-1 shadow-md ring-1 ring-white/15"
            style={{ backgroundColor: "var(--room-accent, #F5365D)" }}
          >
            <Crown className="w-3 h-3 fill-current" aria-hidden="true" />
            {!compact && <span>Host</span>}
          </span>
        </div>
      )}

      {/* Bottom Overlay Label & Audio Status */}
      <div className="absolute bottom-2 left-2.5 right-2 flex items-center justify-between gap-2 z-10">
        <span
          className={`${
            compact ? "text-[11px]" : "text-[12px]"
          } font-medium text-white truncate drop-shadow`}
        >
          {name}
          {isLocal ? " (You)" : ""}
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          {micOn ? (
            reallySpeaking ? (
              <span
                className="inline-flex items-end gap-[2px] h-3.5 px-1"
                aria-label="Speaking"
              >
                <span className="w-[2px] h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="w-[2px] h-3.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="w-[2px] h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              </span>
            ) : (
              <span className="w-5 h-5 rounded-full bg-black/55 backdrop-blur-sm text-emerald-400 flex items-center justify-center ring-1 ring-white/10">
                <Mic className="w-3 h-3" aria-hidden="true" />
              </span>
            )
          ) : (
            <span className="w-5 h-5 rounded-full bg-black/60 backdrop-blur-sm text-rose-400 flex items-center justify-center ring-1 ring-rose-500/25">
              <MicOff className="w-3 h-3" aria-hidden="true" />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
