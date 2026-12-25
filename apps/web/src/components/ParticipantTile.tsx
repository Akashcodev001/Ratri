import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Video, VideoOff, Shield, Volume2 } from "lucide-react";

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
}

export function ParticipantTile({
  name,
  isHost,
  isLocal,
  micOn,
  videoOn,
  isSpeaking,
  stream,
  className = "",
}: ParticipantTileProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  // Check if stream has an enabled video track that has not ended
  const hasVideoTrack = Boolean(
    videoOn &&
    stream &&
    stream.getVideoTracks().some(t => t.enabled && t.readyState !== "ended")
  );

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl) return;

    if (!hasVideoTrack || !stream) {
      setIsVideoPlaying(false);
      videoEl.srcObject = null;
      return;
    }

    // Force muted property to guarantee browser autoplay policy is satisfied
    videoEl.muted = true;

    if (videoEl.srcObject !== stream) {
      videoEl.srcObject = stream;
    }
    videoEl.play().catch(() => {});

    const checkReady = () => {
      const v = videoRef.current;
      if (!v) return;
      const activeVideo = stream?.getVideoTracks().find(t => t.enabled && t.readyState !== "ended");
      if (!activeVideo) {
        setIsVideoPlaying(false);
        return;
      }
      if ((v.videoWidth > 0 && v.videoHeight > 0) || v.readyState >= 2) {
        setIsVideoPlaying(true);
      } else if (v.paused && v.srcObject) {
        v.play().catch(() => {});
      }
    };

    checkReady();

    videoEl.addEventListener("playing", checkReady);
    videoEl.addEventListener("loadeddata", checkReady);
    videoEl.addEventListener("loadedmetadata", checkReady);
    videoEl.addEventListener("canplay", checkReady);
    videoEl.addEventListener("timeupdate", checkReady);
    videoEl.addEventListener("resize", checkReady);

    const handleUnmute = () => {
      const v = videoRef.current;
      if (v) {
        v.muted = true;
        if (v.srcObject !== stream) {
          v.srcObject = stream;
        }
        v.play().catch(() => {});
        checkReady();
        setTimeout(checkReady, 50);
        setTimeout(checkReady, 150);
        setTimeout(checkReady, 300);
      }
    };
    const handleMute = () => {
      setIsVideoPlaying(false);
    };
    const handleEnded = () => {
      setIsVideoPlaying(false);
    };

    const handleTrackAdded = () => {
      const v = videoRef.current;
      if (v) {
        v.muted = true;
        if (v.srcObject !== stream) {
          v.srcObject = stream;
        }
        v.play().catch(() => {});
        checkReady();
      }
    };

    const videoTracks = stream.getVideoTracks();
    videoTracks.forEach(t => {
      t.addEventListener("unmute", handleUnmute);
      t.addEventListener("mute", handleMute);
      t.addEventListener("ended", handleEnded);
    });

    stream.addEventListener("addtrack", handleTrackAdded);
    stream.addEventListener("removetrack", checkReady);

    // Watchdog interval to guard against Chromium frame-deferral under CSS transitions
    const watchdogInterval = setInterval(checkReady, 150);

    let rvfcId: number | null = null;
    let isSubscribed = true;

    if (typeof (videoEl as any).requestVideoFrameCallback === "function") {
      const onFrame = () => {
        if (!isSubscribed) return;
        setIsVideoPlaying(true);
        rvfcId = (videoEl as any).requestVideoFrameCallback(onFrame);
      };
      rvfcId = (videoEl as any).requestVideoFrameCallback(onFrame);
    }

    return () => {
      isSubscribed = false;
      clearInterval(watchdogInterval);
      if (rvfcId !== null && typeof (videoEl as any).cancelVideoFrameCallback === "function") {
        (videoEl as any).cancelVideoFrameCallback(rvfcId);
      }
      videoEl.removeEventListener("playing", checkReady);
      videoEl.removeEventListener("loadeddata", checkReady);
      videoEl.removeEventListener("loadedmetadata", checkReady);
      videoEl.removeEventListener("canplay", checkReady);
      videoEl.removeEventListener("timeupdate", checkReady);
      videoEl.removeEventListener("resize", checkReady);
      videoTracks.forEach(t => {
        t.removeEventListener("unmute", handleUnmute);
        t.removeEventListener("mute", handleMute);
        t.removeEventListener("ended", handleEnded);
      });
      stream.removeEventListener("addtrack", handleTrackAdded);
      stream.removeEventListener("removetrack", checkReady);
    };
  }, [stream, hasVideoTrack, videoOn]);

  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "P";

  return (
    <div
      className={`relative rounded-xl overflow-hidden bg-black border transition-all duration-200 flex flex-col items-center justify-center select-none shadow-lg ${
        isSpeaking
          ? "border-emerald-500 shadow-emerald-500/20 shadow-md ring-2 ring-emerald-500/30"
          : "border-[hsl(var(--border))]"
      } ${className}`}
    >
      {/* 1. Base Layer: Fallback Avatar Tile (ALWAYS present underneath — never blank white) */}
      <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gradient-to-b from-[hsl(var(--surface))] to-[hsl(var(--surface-sunken))] text-center space-y-3">
        <div className="relative">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-[hsl(var(--accent))] to-pink-600 text-white flex items-center justify-center font-bold text-xl sm:text-2xl shadow-md border-2 border-[hsl(var(--border))]">
            {initials}
          </div>
          {isSpeaking && (
            <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow animate-pulse">
              <Volume2 className="w-3.5 h-3.5" />
            </span>
          )}
        </div>
        <div className="space-y-0.5">
          <div className="font-semibold text-sm text-[hsl(var(--text))] flex items-center justify-center gap-1.5">
            <span>{name}</span>
            {isLocal && <span className="text-[10px] text-gray-400 font-normal">(You)</span>}
          </div>
          <div className="text-[11px] text-[hsl(var(--text-muted))] flex items-center justify-center gap-1">
            {videoOn ? (
              <Video className="w-3 h-3 text-emerald-400" />
            ) : (
              <VideoOff className="w-3 h-3 text-rose-400" />
            )}
            <span>{videoOn ? (isVideoPlaying ? "Camera On" : "Connecting Video...") : "Camera Off"}</span>
          </div>
        </div>
      </div>

      {/* 2. Top Video Layer: Seamlessly overlays avatar once video frames are actively playing */}
      {hasVideoTrack && stream && (
        <video
          ref={(el) => {
            videoRef.current = el;
            if (el && stream && hasVideoTrack) {
              el.muted = true;
              if (el.srcObject !== stream) {
                el.srcObject = stream;
              }
              el.play().catch(() => {});
            }
          }}
          autoPlay
          playsInline
          muted={true}
          onLoadedMetadata={(e) => {
            const v = e.currentTarget;
            v.muted = true;
            v.play().catch(() => {});
            if ((v.videoWidth > 0 && v.videoHeight > 0) || v.readyState >= 2) {
              setIsVideoPlaying(true);
            }
          }}
          onCanPlay={(e) => {
            const v = e.currentTarget;
            v.muted = true;
            v.play().catch(() => {});
            if ((v.videoWidth > 0 && v.videoHeight > 0) || v.readyState >= 2) {
              setIsVideoPlaying(true);
            }
          }}
          onPlaying={(e) => {
            const v = e.currentTarget;
            if ((v.videoWidth > 0 && v.videoHeight > 0) || v.readyState >= 2) {
              setIsVideoPlaying(true);
            }
          }}
          className={`absolute inset-0 w-full h-full object-cover bg-black z-[1] transition-opacity duration-300 ${
            isVideoPlaying ? "opacity-100" : "opacity-0 pointer-events-none"
          } ${isLocal ? "transform -scale-x-100" : ""}`}
        />
      )}

      {/* Top Left Badges: Host & Local */}
      <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 z-10">
        {isHost && (
          <span className="bg-[hsl(var(--accent))] text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
            <Shield className="w-3 h-3" />
            <span>HOST</span>
          </span>
        )}
      </div>

      {/* Bottom Overlay Label & Status Bar */}
      <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-black/75 backdrop-blur-md px-2.5 py-1 rounded-lg flex items-center justify-between z-10 border border-white/10">
        <span className="text-xs font-medium text-white truncate max-w-[120px]">
          {name} {isLocal ? "(You)" : ""}
        </span>
        <div className="flex items-center gap-1.5">
          {micOn ? (
            <span className={`p-1 rounded-full ${isSpeaking ? "bg-emerald-500 text-white animate-pulse" : "text-emerald-400 bg-emerald-500/10"}`}>
              <Mic className="w-3 h-3" />
            </span>
          ) : (
            <span className="p-1 rounded-full bg-rose-500/20 text-rose-400">
              <MicOff className="w-3 h-3" />
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
