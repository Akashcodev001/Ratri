import { useState, useEffect, useRef } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { ParticipantTile } from "../components/ParticipantTile";
import { ParticipantPopover } from "../components/ParticipantPopover";
import { GameStage } from "../components/GameStage";
import { GameSelectionModal } from "../components/GameSelectionModal";
import { ChillMatchModal } from "../components/ChillMatchModal";
import { SeoHead } from "../components/seo/SeoHead";
import { SAMPLE_VIDEOS } from "../utils/sampleVideos";
import type { RoomMode, GameSession, RoomStatePayload, Participant, GameId } from "@ratri/types";
import { 
  LogOut, 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Monitor, 
  Send, 
  Users, 
  Play, 
  Pause,
  Check,
  Tv,
  StopCircle,
  MessageSquare,
  X,
  Link as LinkIcon,
  GripHorizontal,
  Gamepad2,
  Pin,
  Radio,
  Zap,
  AlertTriangle,
  Palette,
  Share2,
  Smile,
  UserPlus,
  ChevronDown,
  Tv as BrandTv,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { RoomThemePanel } from "../components/room/RoomThemePanel";
import { RoomInviteDialog } from "../components/room/RoomInviteDialog";
import { RoomAuroraBackground } from "../components/room/RoomAuroraBackground";
import { AdaptiveParticipantGrid } from "../components/room/AdaptiveParticipantGrid";
import { BehindPlayerCharacter3D } from "../components/character/BehindPlayerCharacter3D";
import { PlayerEdgeGrips } from "../components/character/PlayerEdgeGrips";
import {
  loadRoomCharacterPreference,
  saveRoomCharacterPreference,
  type RoomCharacterPreference,
} from "../components/character/characterTypes";
import { RemoteAudio } from "../components/room/RemoteAudio";
import { classifyMediaError, type FriendlyMediaError } from "../components/room/mediaErrors";
import {
  getRoomTheme,
  loadSavedRoomTheme,
  ROOM_THEME_STORAGE_KEY,
  type RoomThemeId,
} from "../components/room/roomThemes";
import watchSceneBackdrop from "../assets/ratri-watch-scene.webp";
import { io, Socket } from "socket.io-client";
import { api, type MediaSessionCredentials } from "../services/api";
import { SFUMediaClient } from "../services/media/SFUMediaClient";

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: any;
  }
}

interface ChatMessage {
  id: string;
  sender: string;
  senderId?: string;
  text: string;
  time: string;
  timestamp?: number;
  system?: boolean;
}

interface FloatingReaction {
  id: string;
  emoji: string;
  x: number;
}

interface DraggablePipProps {
  children: React.ReactNode;
  initialClass: string;
  label: string;
  style?: React.CSSProperties;
}

// Production-Grade Dynamic ICE Configuration (defaults to Google STUN, hydrated dynamically via Backend Media Session)
const DYNAMIC_ICE_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun2.l.google.com:19302" },
  ],
  iceCandidatePoolSize: 10,
};

const EMOJI_LIST = ["🔥", "🍿", "❤️", "👏", "😂", "🎉"];

const getSocketUrl = () => {
  if (import.meta.env.VITE_SOCKET_URL) {
    return import.meta.env.VITE_SOCKET_URL;
  }
  if (typeof window !== 'undefined' && window.location) {
    const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (isLocal) {
      return "http://localhost:3000";
    }
    return window.location.origin;
  }
  return "http://localhost:3000";
};

const getRoomMemberId = (code: string): string => {
  if (typeof window === 'undefined') return '';
  const storageKey = `ratri_member_${code.toUpperCase()}`;
  let mId = sessionStorage.getItem(storageKey);
  if (!mId) {
    mId = 'm_' + Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
    sessionStorage.setItem(storageKey, mId);
  }
  return mId;
};

const getRoomSavedName = (code: string): string | null => {
  if (typeof window === 'undefined') return null;
  return sessionStorage.getItem(`ratri_name_${code.toUpperCase()}`);
};

function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
}

function DraggablePip({ children, initialClass, label, style }: DraggablePipProps) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const dragRef = useRef<{ startX: number; startY: number; posX: number; posY: number }>({
    startX: 0,
    startY: 0,
    posX: 0,
    posY: 0,
  });

  const endDrag = (el?: HTMLDivElement | null) => {
    const pid = activePointerIdRef.current;
    if (el && pid !== null) {
      try {
        if (el.hasPointerCapture(pid)) el.releasePointerCapture(pid);
      } catch {
        // Ignore lost-capture release errors
      }
    }
    activePointerIdRef.current = null;
    setIsDragging(false);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.preventDefault();
    activePointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore unsupported capture
    }
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      posX: position.x,
      posY: position.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || activePointerIdRef.current !== e.pointerId || !containerRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;

    const parent = containerRef.current.parentElement;
    if (parent) {
      const parentRect = parent.getBoundingClientRect();
      const elemRect = containerRef.current.getBoundingClientRect();

      const maxDeltaRight = parentRect.right - elemRect.right;
      const maxDeltaLeft = parentRect.left - elemRect.left;
      const maxDeltaBottom = parentRect.bottom - elemRect.bottom;
      const maxDeltaTop = parentRect.top - elemRect.top;

      const clampedX = Math.min(Math.max(dx, maxDeltaLeft), maxDeltaRight) + dragRef.current.posX;
      const clampedY = Math.min(Math.max(dy, maxDeltaTop), maxDeltaBottom) + dragRef.current.posY;

      setPosition({ x: clampedX, y: clampedY });
    } else {
      setPosition({
        x: dragRef.current.posX + dx,
        y: dragRef.current.posY + dy,
      });
    }
  };

  useEffect(() => {
    const clear = () => endDrag(containerRef.current);
    window.addEventListener("blur", clear);
    return () => window.removeEventListener("blur", clear);
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ transform: `translate3d(${position.x}px, ${position.y}px, 0)`, touchAction: "none", ...style }}
      className={`absolute z-30 transition-transform ${initialClass} ${isDragging ? 'cursor-grabbing scale-105 shadow-2xl z-50' : 'cursor-grab'}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => endDrag(e.currentTarget)}
      onPointerCancel={(e) => endDrag(e.currentTarget)}
      onLostPointerCapture={() => endDrag()}
    >
      <div className="absolute top-1.5 left-2 right-2 bg-black/80 backdrop-blur-xs text-white text-[11px] font-semibold px-2 py-0.5 rounded flex items-center justify-between select-none z-10 pointer-events-none">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span>{label}</span>
        </div>
        <GripHorizontal className="w-3.5 h-3.5 text-gray-300" />
      </div>
      {children}
    </div>
  );
}

export function Room() {
  const { roomCode } = useParams();
  
  // Realtime & Mode States
  const [roomMode, setRoomMode] = useState<RoomMode>("VC");
  const [activeGameSession, setActiveGameSession] = useState<GameSession | undefined>(undefined);
  const [pinnedSocketId, setPinnedSocketId] = useState<string | null>(null);
  const [popoverParticipant, setPopoverParticipant] = useState<Participant | null>(null);
  const [expandedParticipant, setExpandedParticipant] = useState<Participant | null>(null);

  // Pure UI Presentation States (Lounge Theme, Drawers, Popovers)
  const [roomThemeId, setRoomThemeId] = useState<RoomThemeId>(() => loadSavedRoomTheme());
  const [roomCharacter, setRoomCharacter] = useState<RoomCharacterPreference>(() => loadRoomCharacterPreference());
  const [showThemePanel, setShowThemePanel] = useState(false);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [showReactionsPopover, setShowReactionsPopover] = useState(false);
  const [sidebarTab, setSidebarTab] = useState<"chat" | "reactions">("chat");
  const [showUrlBar, setShowUrlBar] = useState(false);
  const [cameraBusy, setCameraBusy] = useState(false);
  const [micBusy, setMicBusy] = useState(false);
  const [cameraError, setCameraError] = useState<FriendlyMediaError | null>(null);
  const [micError, setMicError] = useState<FriendlyMediaError | null>(null);
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>("");
  const roomTheme = getRoomTheme(roomThemeId);

  const refreshVideoDevices = async () => {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) return;
      const all = await navigator.mediaDevices.enumerateDevices();
      setVideoDevices(all.filter((d) => d.kind === "videoinput"));
    } catch {
      // Ignore permission-restricted enumerateDevices failures
    }
  };

  useEffect(() => {
    refreshVideoDevices();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(ROOM_THEME_STORAGE_KEY, roomThemeId);
    } catch {
      // Ignore storage write errors
    }
  }, [roomThemeId]);

  useEffect(() => {
    saveRoomCharacterPreference(roomCharacter);
  }, [roomCharacter]);

  const [copied, setCopied] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [videoOn, setVideoOn] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [remoteScreenActive, setRemoteScreenActive] = useState(false);
  const [, setRemoteVideoActive] = useState(false);
  const [remotePresenterName, setRemotePresenterName] = useState("Participant");
  const [showChat, setShowChat] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [remotePresenterSocketId, setRemotePresenterSocketId] = useState<string | null>(null);
  const [remoteScreenStream, setRemoteScreenStream] = useState<MediaStream | null>(null);
  const [screenConnectionStatus, setScreenConnectionStatus] = useState<"idle" | "connecting" | "connected" | "ended" | "unavailable">("idle");

  // Video Sync State
  const [videoUrlInput, setVideoUrlInput] = useState("");
  const [activeVideoUrl, setActiveVideoUrl] = useState<string>("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const codeKey = (roomCode || "").toUpperCase();
      if (typeof window !== "undefined" && codeKey) {
        const cached = sessionStorage.getItem(`ratri_chat_${codeKey}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed)) return parsed;
        }
      }
    } catch (e) {}
    return [];
  });

  const mergeMessages = (incoming: ChatMessage[]) => {
    if (!Array.isArray(incoming) || incoming.length === 0) return;
    setMessages(prev => {
      const existingIds = new Set(prev.map(m => m.id));
      const toAdd = incoming.filter(m => m && m.id && !existingIds.has(m.id));
      if (toAdd.length === 0) return prev;
      const combined = [...prev, ...toAdd].sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
      try {
        const codeKey = (roomCode || "").toUpperCase();
        if (codeKey) {
          sessionStorage.setItem(`ratri_chat_${codeKey}`, JSON.stringify(combined.slice(-100)));
        }
      } catch (e) {}
      return combined;
    });
  };
  const [inputMsg, setInputMsg] = useState("");
  const [reactions, setReactions] = useState<FloatingReaction[]>([]);
  const [remoteStreamsMap, setRemoteStreamsMap] = useState<Map<string, MediaStream>>(new Map());
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [speakingSocketIds, setSpeakingSocketIds] = useState<Set<string>>(new Set());
  const [showGameSelector, setShowGameSelector] = useState(false);
  const [showChillModal, setShowChillModal] = useState(false);
  const [roomExpired, setRoomExpired] = useState(false);

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const urlName = searchParams.get("name");
  const urlTopic = searchParams.get("topic");

  const isChillMode = roomCode?.toUpperCase().startsWith("CHILL") || roomMode === "CHILL";

  // Refs
  const socketRef = useRef<Socket | null>(null);
  const screenVideoRef = useRef<HTMLVideoElement | null>(null);
  const syncPlayerRef = useRef<HTMLVideoElement | null>(null);
  const ytContainerRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<any>(null);
  const isRemoteActionRef = useRef(false);
  const showChatRef = useRef(showChat);

  const chatContainerRef = useRef<HTMLDivElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const shouldAutoScrollRef = useRef(true);

  const chillChatContainerRef = useRef<HTMLDivElement | null>(null);
  const chillChatEndRef = useRef<HTMLDivElement | null>(null);
  const shouldChillAutoScrollRef = useRef(true);

  const mediaStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const remoteScreenVideoRef = useRef<HTMLVideoElement | null>(null);
  const presenterScreenTrackIdRef = useRef<string | null>(null);
  const presenterScreenStreamIdRef = useRef<string | null>(null);
  const presenterScreenMidRef = useRef<string | null>(null);
  const remotePresenterSocketIdRef = useRef<string | null>(null);
  const remoteScreenActiveRef = useRef(false);
  const isScreenSharingRef = useRef(false);
  const remoteScreenStreamRef = useRef<MediaStream | null>(null);
  const remoteStreamsMapRef = useRef<Map<string, MediaStream>>(new Map());
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const makingOfferMapRef = useRef<Map<string, boolean>>(new Map());
  const pendingOfferMapRef = useRef<Map<string, boolean>>(new Map());
  const ignoreOfferMapRef = useRef<Map<string, boolean>>(new Map());
  const iceCandidatesQueueRef = useRef<Map<string, RTCIceCandidateInit[]>>(new Map());
  const iceRestartCountsRef = useRef<Map<string, number>>(new Map());
  const cameraSenderMapRef = useRef<Map<string, RTCRtpSender>>(new Map());
  const screenSenderMapRef = useRef<Map<string, RTCRtpSender>>(new Map());
  const sfuClientRef = useRef<SFUMediaClient | null>(null);
  const mediaSessionRef = useRef<MediaSessionCredentials | null>(null);

  useEffect(() => {
    if (remoteScreenVideoRef.current && remoteScreenStream) {
      remoteScreenVideoRef.current.muted = true;
      if (remoteScreenVideoRef.current.srcObject !== remoteScreenStream) {
        remoteScreenVideoRef.current.srcObject = remoteScreenStream;
      }
      remoteScreenVideoRef.current.play().catch(() => {});
    }
  }, [remoteScreenStream]);

  useEffect(() => {
    if (screenVideoRef.current && screenStreamRef.current && isScreenSharing) {
      screenVideoRef.current.muted = true;
      screenVideoRef.current.srcObject = screenStreamRef.current;
      screenVideoRef.current.play().catch(() => {});
    }
  }, [isScreenSharing]);

  useEffect(() => {
    showChatRef.current = showChat;
    if (showChat) {
      setUnreadCount(0);
    }
  }, [showChat]);

  // WebRTC Diagnostics Inspection Helper
  const collectWebRtcDiagnostics = async (targetSocketId?: string) => {
    const targets = targetSocketId ? [targetSocketId] : Array.from(peerConnectionsRef.current.keys());
    const diagnosticReports: Record<string, any> = {};

    for (const id of targets) {
      const peer = peerConnectionsRef.current.get(id);
      if (!peer) continue;
      try {
        const stats = await peer.getStats();
        const report: { outboundVideo: any[]; inboundVideo: any[] } = {
          outboundVideo: [],
          inboundVideo: [],
        };
        stats.forEach((item: any) => {
          if (item.type === "outbound-rtp" && item.kind === "video") {
            report.outboundVideo.push({
              id: item.id,
              bytesSent: item.bytesSent,
              framesEncoded: item.framesEncoded,
              framesSent: item.framesSent,
              frameWidth: item.frameWidth,
              frameHeight: item.frameHeight,
              framesPerSecond: item.framesPerSecond,
              trackId: item.trackId,
            });
          } else if (item.type === "inbound-rtp" && item.kind === "video") {
            report.inboundVideo.push({
              id: item.id,
              bytesReceived: item.bytesReceived,
              framesReceived: item.framesReceived,
              framesDecoded: item.framesDecoded,
              frameWidth: item.frameWidth,
              frameHeight: item.frameHeight,
              framesPerSecond: item.framesPerSecond,
              packetsLost: item.packetsLost,
              jitter: item.jitter,
              trackId: item.trackId,
            });
          }
        });
        diagnosticReports[id] = report;
      } catch (e) {
        console.warn(`[WebRTC Stats] Failed to query stats for ${id}`, e);
      }
    }
    console.log("[WebRTC ScreenShare Diagnostics]", diagnosticReports);
    return diagnosticReports;
  };

  useEffect(() => {
    (window as any).__collectWebRtcDiagnostics = collectWebRtcDiagnostics;
  }, []);

  // Intelligent chat auto-scrolling
  useEffect(() => {
    if (shouldAutoScrollRef.current && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
    if (shouldChillAutoScrollRef.current && chillChatEndRef.current) {
      chillChatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleChatScroll = () => {
    if (!chatContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
    shouldAutoScrollRef.current = scrollHeight - scrollTop - clientHeight < 60;
  };

  const handleChillChatScroll = () => {
    if (!chillChatContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chillChatContainerRef.current;
    shouldChillAutoScrollRef.current = scrollHeight - scrollTop - clientHeight < 60;
  };

  // Active local speaker detection
  useEffect(() => {
    const localId = socketRef.current?.id;
    if (!mediaStreamRef.current || !micOn || !localId) {
      if (localId) {
        setSpeakingSocketIds(prev => {
          const next = new Set(prev);
          next.delete(localId);
          return next;
        });
      }
      return;
    }

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const audioCtx = new AudioContextClass();
      const source = audioCtx.createMediaStreamSource(mediaStreamRef.current);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      let intervalId: any;

      const checkVolume = () => {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const average = sum / dataArray.length;
        const currentSocketId = socketRef.current?.id;
        if (currentSocketId) {
          if (average > 15) {
            setSpeakingSocketIds(prev => new Set(prev).add(currentSocketId));
          } else {
            setSpeakingSocketIds(prev => {
              const next = new Set(prev);
              next.delete(currentSocketId);
              return next;
            });
          }
        }
      };

      intervalId = setInterval(checkVolume, 200);

      return () => {
        clearInterval(intervalId);
        audioCtx.close().catch(() => {});
      };
    } catch (e) {
      console.error("Audio analyser error", e);
    }
  }, [micOn]);

  // Prompt before unloading browser tab while in room
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(prev => (prev === msg ? null : prev));
    }, 3200);
  };

  // Load YouTube IFrame API Script
  useEffect(() => {
    if (!window.YT) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag?.parentNode?.insertBefore(tag, firstScriptTag);
    }
  }, []);

  // User interaction audio autoplay unlocker
  useEffect(() => {
    const unlockAudio = () => {
      document.querySelectorAll("audio").forEach(el => {
        if (el.paused) el.play().catch(() => {});
      });
    };
    window.addEventListener("click", unlockAudio);
    window.addEventListener("keydown", unlockAudio);
    window.addEventListener("touchstart", unlockAudio);
    return () => {
      window.removeEventListener("click", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
      window.removeEventListener("touchstart", unlockAudio);
    };
  }, []);

  // Initialize YouTube YT.Player Instance safely
  const activeYtId = extractYouTubeId(activeVideoUrl);
  useEffect(() => {
    if (!activeYtId) return;

    let isMounted = true;
    if (ytContainerRef.current) {
      ytContainerRef.current.innerHTML = '<div id="youtube-player-mount"></div>';
    }

    const createPlayer = () => {
      if (!isMounted) return;
      if (window.YT && window.YT.Player) {
        try {
          ytPlayerRef.current = new window.YT.Player('youtube-player-mount', {
            height: '100%',
            width: '100%',
            videoId: activeYtId,
            playerVars: {
              autoplay: isPlaying ? 1 : 0,
              controls: 1,
              enablejsapi: 1,
              modestbranding: 1,
              rel: 0,
            },
            events: {
              onReady: (event: any) => {
                if (isPlaying) {
                  try { event.target.playVideo(); } catch (e) {}
                }
              },
              onStateChange: (event: any) => {
                if (isRemoteActionRef.current) return;
                if (event.data === window.YT.PlayerState.PLAYING) {
                  setIsPlaying(true);
                  const curTime = event.target.getCurrentTime();
                  if (socketRef.current && roomCode) {
                    socketRef.current.emit("sync_player_action", { roomCode, action: 'play', currentTime: curTime });
                  }
                } else if (event.data === window.YT.PlayerState.PAUSED) {
                  setIsPlaying(false);
                  const curTime = event.target.getCurrentTime();
                  if (socketRef.current && roomCode) {
                    socketRef.current.emit("sync_player_action", { roomCode, action: 'pause', currentTime: curTime });
                  }
                }
              },
            },
          });
        } catch (err) {
          console.error("YouTube Player Error:", err);
        }
      }
    };

    if (window.YT && window.YT.Player) {
      createPlayer();
    } else {
      window.onYouTubeIframeAPIReady = () => {
        createPlayer();
      };
    }

    return () => {
      isMounted = false;
      if (ytPlayerRef.current && typeof ytPlayerRef.current.destroy === 'function') {
        try {
          ytPlayerRef.current.destroy();
        } catch (e) {}
        ytPlayerRef.current = null;
      }
      if (ytContainerRef.current) {
        ytContainerRef.current.innerHTML = '';
      }
    };
  }, [activeYtId]);

  // Initialize Socket.IO connection & Server-Authoritative State Sync
  useEffect(() => {
    if (!roomCode) return;
    const code = roomCode.toUpperCase();
    const socket = io(getSocketUrl(), {
      transports: ["polling", "websocket"],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      autoConnect: true,
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      if (import.meta.env.DEV) {
        console.log(`[Socket.IO] Connected: id=${socket.id}, transport=${(socket.io.engine as any)?.transport?.name}`);
      }
      emitJoinRoom();
    });

    socket.io.on("reconnect_attempt", (attempt) => {
      if (import.meta.env.DEV) {
        console.log(`[Socket.IO] Reconnect attempt #${attempt}`);
      }
    });

    socket.io.on("reconnect", (attempt) => {
      if (import.meta.env.DEV) {
        console.log(`[Socket.IO] Reconnected after ${attempt} attempt(s)`);
      }
    });

    socket.on("connect_error", (err) => {
      if (import.meta.env.DEV) {
        console.warn("[Socket.IO] Connection error:", err.message);
      }
    });

    socket.on("disconnect", (reason) => {
      if (import.meta.env.DEV) {
        console.log(`[Socket.IO] Disconnected: reason=${reason}`);
      }
    });

    const emitJoinRoom = () => {
      const memberId = getRoomMemberId(code);
      const savedName = getRoomSavedName(code) || urlName || undefined;

      // Hydrate backend media session (SFU LiveKit or production Coturn ICE)
      api.getMediaToken(code, memberId, savedName || 'Participant').then((cred) => {
        mediaSessionRef.current = cred;
        if (cred.iceServers && cred.iceServers.length > 0) {
          DYNAMIC_ICE_CONFIG.iceServers = cred.iceServers as any;
        }
        if (cred.mode === 'SFU' && cred.livekitUrl && cred.livekitToken) {
          const sfu = new SFUMediaClient({
            onRemoteStreamsUpdated: (map) => {
              setRemoteStreamsMap(map);
              remoteStreamsMapRef.current = map;
            },
            onActiveSpeakersChanged: (speakerIds) => {
              setSpeakingSocketIds(speakerIds);
            },
            onConnectionStatusChanged: (status) => {
              if (import.meta.env.DEV) console.log('[LiveKit SFU Status]', status);
            },
            onRemoteScreenShare: (track, presenterId) => {
              if (track) {
                const s = new MediaStream([track]);
                setRemoteScreenStream(s);
                remoteScreenStreamRef.current = s;
                setRemotePresenterSocketId(presenterId);
                remotePresenterSocketIdRef.current = presenterId;
                setRemoteScreenActive(true);
                remoteScreenActiveRef.current = true;
                setRoomMode('SCREEN_SHARE');
                setScreenConnectionStatus('connected');
              } else {
                setRemoteScreenStream(null);
                remoteScreenStreamRef.current = null;
                setRemotePresenterSocketId(null);
                remotePresenterSocketIdRef.current = null;
                setRemoteScreenActive(false);
                remoteScreenActiveRef.current = false;
                setScreenConnectionStatus('idle');
              }
            },
          });
          sfuClientRef.current = sfu;
          sfu.connect(cred.livekitUrl, cred.livekitToken).catch((e) => {
            console.warn('[LiveKit SFU Connect Fallback to P2P]', e);
          });
        }
      }).catch((e) => {
        console.warn('[Media Session Token Fetch Error]', e);
      });

      socket.emit("join_room", { roomCode: code, name: savedName, memberId }, (res: any) => {
        if (res?.success === false && res?.error === 'ROOM_EXPIRED_OR_NOT_FOUND') {
          setRoomExpired(true);
          return;
        }
        if (res?.participants && Array.isArray(res.participants)) {
          setParticipants(res.participants);
          const me = res.participants.find((p: Participant) => p.socketId === socket.id);
          if (me?.name) {
            sessionStorage.setItem(`ratri_name_${code.toUpperCase()}`, me.name);
          }
        }
        if (res?.messages && Array.isArray(res.messages)) {
          mergeMessages(res.messages);
        }
      });
    };

    socket.on("room_error", (errData: { code: string; message: string }) => {
      if (errData?.code === 'ROOM_EXPIRED_OR_NOT_FOUND') {
        setRoomExpired(true);
      }
    });

    socket.on("chat_history", ({ roomCode: historyRoomCode, messages: historyMessages }: { roomCode: string; messages: ChatMessage[] }) => {
      if (historyRoomCode?.toUpperCase() !== code.toUpperCase()) return;
      if (!Array.isArray(historyMessages)) return;
      mergeMessages(historyMessages);
    });

    // Hydrate chat messages via REST API endpoint as an instant zero-drop guarantee
    api.getMessages(code).then(data => {
      if (data?.messages && Array.isArray(data.messages)) {
        mergeMessages(data.messages);
      }
    }).catch(() => {});

    if (socket.connected) {
      emitJoinRoom();
    }

    // Server Authoritative Room Mode & State Change Handler
    socket.on("room_mode_changed", (data: RoomStatePayload) => {
      if (data.mode) {
        setRoomMode(data.mode);
      }
      if (data.videoUrl) {
        setActiveVideoUrl(data.videoUrl);
        setVideoUrlInput(data.videoUrl);
      }
      if (typeof data.isPlaying === 'boolean') {
        setIsPlaying(data.isPlaying);
      }
      if (typeof data.currentTime === 'number') {
        setCurrentTime(data.currentTime);
      }

      // Only set remoteScreenActive if data.mode === "SCREEN_SHARE" AND there is an active presenter AND that presenter is NOT ME!
      const isRemotePresenter = Boolean(
        data.mode === "SCREEN_SHARE" &&
        data.activePresenterSocketId &&
        data.activePresenterSocketId !== socket.id
      );

      if (isRemotePresenter) {
        setRemotePresenterSocketId(data.activePresenterSocketId!);
        remotePresenterSocketIdRef.current = data.activePresenterSocketId!;
        setRemoteScreenActive(true);
        remoteScreenActiveRef.current = true;
        setScreenConnectionStatus(prev => prev === "connected" ? "connected" : "connecting");
      } else {
        setRemoteScreenActive(false);
        remoteScreenActiveRef.current = false;
        setRemotePresenterSocketId(null);
        remotePresenterSocketIdRef.current = null;
        setRemoteScreenStream(null);
        remoteScreenStreamRef.current = null;
        presenterScreenTrackIdRef.current = null;
        presenterScreenStreamIdRef.current = null;
        presenterScreenMidRef.current = null;
        setScreenConnectionStatus("idle");

        if (data.mode !== "SCREEN_SHARE" && isScreenSharingRef.current) {
          stopScreenShare();
        }

        if (data.mode === "VC") {
          peerConnectionsRef.current.forEach((peer, targetId) => {
            syncRemotePeerStream(targetId, peer);
          });
        }
      }

      if (data.activePresenterName) {
        setRemotePresenterName(data.activePresenterName);
      }
      if (data.activeGame) {
        setActiveGameSession(data.activeGame);
      }
    });

    socket.on("media_stopped", () => {
      setActiveVideoUrl("");
      setVideoUrlInput("");
      setIsPlaying(false);
      if (isScreenSharingRef.current) {
        stopScreenShare();
      }
      setRemoteScreenActive(false);
      remoteScreenActiveRef.current = false;
      setRemotePresenterSocketId(null);
      remotePresenterSocketIdRef.current = null;
      setRemoteScreenStream(null);
      remoteScreenStreamRef.current = null;
      presenterScreenTrackIdRef.current = null;
      presenterScreenStreamIdRef.current = null;
      presenterScreenMidRef.current = null;
      setScreenConnectionStatus("idle");
      presenterScreenTrackIdRef.current = null;
      presenterScreenStreamIdRef.current = null;
      presenterScreenMidRef.current = null;
      setScreenConnectionStatus("idle");
      setActiveGameSession(undefined);
      setRoomMode("VC");
      showToast("⏹️ Media stopped — returned to VC mode");

      peerConnectionsRef.current.forEach((peer, targetId) => {
        syncRemotePeerStream(targetId, peer);
      });
    });

    socket.on("room_participants", async (updatedParticipants: Participant[]) => {
      setParticipants(updatedParticipants);
      const me = updatedParticipants.find(p => p.socketId === socket.id);
      if (me?.name) {
        sessionStorage.setItem(`ratri_name_${code.toUpperCase()}`, me.name);
      }
      if (me?.isHost) {
        sessionStorage.setItem(`ratri_is_host_${code.toUpperCase()}`, 'true');
      }
      const hasAnyRemoteVideo = updatedParticipants.some(p => p.socketId !== socket.id && p.videoOn);
      setRemoteVideoActive(hasAnyRemoteVideo);

      for (const p of updatedParticipants) {
        if (p.socketId !== socket.id) {
          const isNewPeer = !peerConnectionsRef.current.has(p.socketId);
          const peer = createPeerConnection(p.socketId);
          syncRemotePeerStream(p.socketId, peer);
          // ONLY trigger initial negotiation if the peer connection was newly created!
          // DO NOT renegotiate existing peers upon media state changes - that causes offer collisions!
          if (isNewPeer && socket.id && socket.id < p.socketId) {
            safeCreateOffer(p.socketId);
          }
        }
      }
    });

    socket.on("user_joined", async (user: Participant) => {
      showToast(`👋 ${user.name} joined the room`);
      setParticipants(prev => {
        if (prev.some(p => p.socketId === user.socketId)) return prev;
        return [...prev, user];
      });
      setMessages(prev => [
        ...prev,
        {
          id: Date.now().toString(),
          sender: "System",
          text: `${user.name} joined the room`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          system: true,
        },
      ]);

      if (socket.id && user.socketId !== socket.id) {
        const isNewPeer = !peerConnectionsRef.current.has(user.socketId);
        const peer = createPeerConnection(user.socketId);
        syncRemotePeerStream(user.socketId, peer);
        // If we are currently sharing screen, offer it immediately to the new peer!
        if (isScreenSharingRef.current) {
          safeCreateOffer(user.socketId, undefined, true);
        } else if (isNewPeer && socket.id < user.socketId) {
          safeCreateOffer(user.socketId);
        }
      }
    });

    socket.on("user_left", (user: { id?: string; socketId?: string; name?: string }) => {
      const targetId = user?.socketId || user?.id;
      if (user?.name) {
        showToast(`🚪 ${user.name} left the room`);
        setMessages(prev => [
          ...prev,
          {
            id: Date.now().toString(),
            sender: "System",
            text: `${user.name} left the room`,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            system: true,
          },
        ]);
      }
      if (targetId) {
        makingOfferMapRef.current.delete(targetId);
        pendingOfferMapRef.current.delete(targetId);
        ignoreOfferMapRef.current.delete(targetId);
        iceCandidatesQueueRef.current.delete(targetId);
        iceRestartCountsRef.current.delete(targetId);
        cameraSenderMapRef.current.delete(targetId);
        screenSenderMapRef.current.delete(targetId);
        remoteStreamsMapRef.current.delete(targetId);
        setRemoteStreamsMap(prev => {
          const next = new Map(prev);
          next.delete(targetId);
          return next;
        });
        setSpeakingSocketIds(prev => {
          if (!prev.has(targetId)) return prev;
          const next = new Set(prev);
          next.delete(targetId);
          return next;
        });
        if (peerConnectionsRef.current.has(targetId)) {
          peerConnectionsRef.current.get(targetId)?.close();
          peerConnectionsRef.current.delete(targetId);
        }
      }
    });

    socket.on("new_message", (msg: ChatMessage) => {
      setMessages(prev => {
        if (prev.some(m => m.id === msg.id)) return prev;
        const next = [...prev, msg];
        try {
          const codeKey = code.toUpperCase();
          sessionStorage.setItem(`ratri_chat_${codeKey}`, JSON.stringify(next.slice(-100)));
        } catch (e) {}
        return next;
      });
      if (!showChatRef.current) {
        setUnreadCount(prev => prev + 1);
        if (msg.senderId !== socket.id && !msg.system) {
          const textPreview = msg.text.length > 25 ? `${msg.text.slice(0, 25)}...` : msg.text;
          showToast(`💬 ${msg.sender}: ${textPreview}`);
        }
      }
    });

    socket.on("new_reaction", ({ emoji }: { emoji: string }) => {
      const id = Date.now().toString() + Math.random();
      const x = Math.floor(Math.random() * 60) + 20;
      setReactions(prev => [...prev, { id, emoji, x }]);
      setTimeout(() => {
        setReactions(prev => prev.filter(r => r.id !== id));
      }, 2500);
    });

    socket.on("sync_video", ({ videoUrl }: { videoUrl: string }) => {
      if (videoUrl) {
        if (isScreenSharing) {
          stopScreenShare();
        }
        setRemoteScreenActive(false);
        remoteScreenActiveRef.current = false;
        setRemotePresenterSocketId(null);
        remotePresenterSocketIdRef.current = null;
        setRemoteScreenStream(null);
        remoteScreenStreamRef.current = null;
        setActiveVideoUrl(videoUrl);
        setVideoUrlInput(videoUrl);
        setRoomMode("WATCH");
        showToast("🎬 Video stream updated & synced");
      }
    });

    socket.on("player_action", ({ action, currentTime: time }: { action: 'play' | 'pause' | 'seek'; currentTime?: number }) => {
      isRemoteActionRef.current = true;
      const ytPlayer = ytPlayerRef.current;

      if (ytPlayer && typeof ytPlayer.playVideo === 'function') {
        if (action === 'play') {
          if (typeof time === 'number') {
            try { ytPlayer.seekTo(time, true); } catch (e) {}
          }
          try { ytPlayer.playVideo(); } catch (e) {}
          setIsPlaying(true);
        } else if (action === 'pause') {
          if (typeof time === 'number') {
            try { ytPlayer.seekTo(time, true); } catch (e) {}
          }
          try { ytPlayer.pauseVideo(); } catch (e) {}
          setIsPlaying(false);
        } else if (action === 'seek' && typeof time === 'number') {
          try { ytPlayer.seekTo(time, true); } catch (e) {}
          setCurrentTime(time);
        }
      } else {
        const player = syncPlayerRef.current;
        if (player) {
          if (action === 'play') {
            if (typeof time === 'number' && Math.abs(player.currentTime - time) > 1.5) {
              player.currentTime = time;
            }
            player.play().catch(e => console.error("Play sync error", e));
            setIsPlaying(true);
          } else if (action === 'pause') {
            if (typeof time === 'number') {
              player.currentTime = time;
            }
            player.pause();
            setIsPlaying(false);
          } else if (action === 'seek' && typeof time === 'number') {
            player.currentTime = time;
            setCurrentTime(time);
          }
        }
      }

      setTimeout(() => {
        isRemoteActionRef.current = false;
      }, 400);
    });

    const drainIceCandidates = async (targetSocketId: string, peer: RTCPeerConnection) => {
      const queue = iceCandidatesQueueRef.current.get(targetSocketId);
      if (!queue || queue.length === 0) return;
      iceCandidatesQueueRef.current.delete(targetSocketId);
      for (const cand of queue) {
        if (!cand || !cand.candidate) continue;
        try {
          await peer.addIceCandidate({
            candidate: cand.candidate,
            sdpMid: cand.sdpMid ?? null,
            sdpMLineIndex: cand.sdpMLineIndex ?? null,
          });
        } catch (e) {
          console.warn("Handled queued ICE candidate addition error", e);
        }
      }
    };

    socket.on("webrtc_offer", async ({ senderSocketId, offer, isScreenShare, screenTrackId, screenStreamId, screenMid }: { senderSocketId: string; offer: any; isScreenShare?: boolean; screenTrackId?: string; screenStreamId?: string; screenMid?: string }) => {
      try {
        if (screenMid) presenterScreenMidRef.current = screenMid;
        if (screenTrackId) presenterScreenTrackIdRef.current = screenTrackId;
        if (screenStreamId) presenterScreenStreamIdRef.current = screenStreamId;
        if (isScreenShare) {
          setRemotePresenterSocketId(senderSocketId);
          remotePresenterSocketIdRef.current = senderSocketId;
          setRemoteScreenActive(true);
          remoteScreenActiveRef.current = true;
          setRoomMode("SCREEN_SHARE");
          setScreenConnectionStatus(prev => prev === "connected" ? "connected" : "connecting");
        } else if (senderSocketId === remotePresenterSocketIdRef.current) {
          // If presenter renegotiates without screen share, return to VC
          setRemoteScreenActive(false);
          remoteScreenActiveRef.current = false;
          setRemotePresenterSocketId(null);
          remotePresenterSocketIdRef.current = null;
          setRemoteScreenStream(null);
          remoteScreenStreamRef.current = null;
          presenterScreenTrackIdRef.current = null;
          presenterScreenStreamIdRef.current = null;
          presenterScreenMidRef.current = null;
          setScreenConnectionStatus("ended");
          setRoomMode("VC");
        }

        const peer = createPeerConnection(senderSocketId);
        const isMakingOffer = makingOfferMapRef.current.get(senderSocketId) || false;
        const isPolite = socket.id ? socket.id > senderSocketId : false;
        const offerCollision = isMakingOffer || peer.signalingState !== "stable";

        ignoreOfferMapRef.current.set(senderSocketId, !isPolite && offerCollision);

        if (ignoreOfferMapRef.current.get(senderSocketId)) {
          return;
        }

        if (offerCollision && peer.signalingState !== "stable") {
          await peer.setLocalDescription({ type: "rollback" });
        }

        await peer.setRemoteDescription({ type: offer.type, sdp: offer.sdp });
        await drainIceCandidates(senderSocketId, peer);

        const localStream = mediaStreamRef.current;
        const localVideoTrack = localStream?.getVideoTracks().find(t => t.readyState !== "ended");
        const localAudioTrack = localStream?.getAudioTracks().find(t => t.readyState !== "ended");
        const videoTransceivers = peer.getTransceivers().filter(t => t.receiver.track.kind === "video");
        const audioTransceivers = peer.getTransceivers().filter(t => t.receiver.track.kind === "audio");
        const screenSender = screenSenderMapRef.current.get(senderSocketId);
        const camTransceiver = videoTransceivers.find(t => t.sender !== screenSender) || videoTransceivers[0];
        const audioTransceiver = audioTransceivers[0];

        // Keep sendrecv direction on both video & audio transceivers even when no local track
        // is attached yet (replaceTrack(null)) so Firefox/Gecko never locks a=inactive.
        if (camTransceiver) {
          if (camTransceiver.sender) {
            cameraSenderMapRef.current.set(senderSocketId, camTransceiver.sender);
          }
          try {
            camTransceiver.direction = "sendrecv";
          } catch {
            // Ignore read-only direction transitions
          }
          if (camTransceiver.sender) {
            await camTransceiver.sender.replaceTrack(localVideoTrack || null).catch(() => {});
            if (localVideoTrack && localStream && typeof (camTransceiver.sender as any).setStreams === "function") {
              try {
                (camTransceiver.sender as any).setStreams(localStream);
              } catch {
                // Ignore if unsupported
              }
            }
          }
        }

        if (audioTransceiver) {
          try {
            audioTransceiver.direction = "sendrecv";
          } catch {
            // Ignore read-only direction transitions
          }
          if (audioTransceiver.sender) {
            await audioTransceiver.sender.replaceTrack(localAudioTrack || null).catch(() => {});
            if (localAudioTrack && localStream && typeof (audioTransceiver.sender as any).setStreams === "function") {
              try {
                (audioTransceiver.sender as any).setStreams(localStream);
              } catch {
                // Ignore if unsupported
              }
            }
          }
        }

        if (peer.signalingState === "have-remote-offer") {
          const answer = await peer.createAnswer();
          if (peer.signalingState === "have-remote-offer") {
            await peer.setLocalDescription(answer);
            socket.emit("webrtc_answer", {
              targetSocketId: senderSocketId,
              answer: { type: answer.type, sdp: answer.sdp },
            });

            // Generate an immediate IDR keyframe if sending video to offerer
            const camSender = cameraSenderMapRef.current.get(senderSocketId);
            if (camSender && typeof (camSender as any).generateKeyFrame === "function") {
              try {
                await (camSender as any).generateKeyFrame();
              } catch (_) {}
            }
          }
        }

        syncRemotePeerStream(senderSocketId, peer);
      } catch (err) {
        console.warn("Handled WebRTC offer state transition", err);
      }
    });

    socket.on("webrtc_answer", async ({ senderSocketId, answer }: { senderSocketId: string; answer: any }) => {
      try {
        const peer = peerConnectionsRef.current.get(senderSocketId);
        if (peer && peer.signalingState === "have-local-offer") {
          await peer.setRemoteDescription({ type: answer.type, sdp: answer.sdp });
          await drainIceCandidates(senderSocketId, peer);
          syncRemotePeerStream(senderSocketId, peer);

          // Connection negotiated & remote receiver active: trigger immediate IDR keyframe
          const camSender = cameraSenderMapRef.current.get(senderSocketId);
          if (camSender && typeof (camSender as any).generateKeyFrame === "function") {
            try {
              await (camSender as any).generateKeyFrame();
            } catch (_) {}
          }
        }
      } catch (err) {
        console.warn("Handled WebRTC answer state transition", err);
      }
    });

    socket.on("webrtc_ice_candidate", async ({ senderSocketId, candidate }: { senderSocketId: string; candidate: any }) => {
      if (!candidate || !candidate.candidate) return;
      try {
        const peer = peerConnectionsRef.current.get(senderSocketId);
        if (!peer || !peer.remoteDescription || !peer.remoteDescription.type) {
          const queue = iceCandidatesQueueRef.current.get(senderSocketId) || [];
          queue.push(candidate);
          iceCandidatesQueueRef.current.set(senderSocketId, queue);
          return;
        }

        await peer.addIceCandidate({
          candidate: candidate.candidate,
          sdpMid: candidate.sdpMid ?? null,
          sdpMLineIndex: candidate.sdpMLineIndex ?? null,
        });
      } catch (err) {
        const ignoreOffer = ignoreOfferMapRef.current.get(senderSocketId);
        if (!ignoreOffer) {
          console.warn("Handled ICE candidate addition transition", err);
        }
      }
    });

    socket.on("remote_screen_status", ({ senderSocketId, isSharing, streamId, trackId, screenMid }: { senderSocketId: string; isSharing: boolean; streamId?: string; trackId?: string; screenMid?: string }) => {
      // Ignore if this is from myself — the host is presenting locally, not remotely
      if (senderSocketId === socket.id) {
        return;
      }

      setRemoteScreenActive(isSharing);
      remoteScreenActiveRef.current = isSharing;
      if (isSharing) {
        setRemotePresenterSocketId(senderSocketId);
        remotePresenterSocketIdRef.current = senderSocketId;
        if (screenMid) presenterScreenMidRef.current = screenMid;
        if (trackId) presenterScreenTrackIdRef.current = trackId;
        if (streamId) presenterScreenStreamIdRef.current = streamId;
        setScreenConnectionStatus(prev => prev === "connected" ? "connected" : "connecting");
        setRoomMode("SCREEN_SHARE");

        const peer = peerConnectionsRef.current.get(senderSocketId);
        if (peer) {
          syncRemotePeerStream(senderSocketId, peer);
        }
      } else {
        setRemotePresenterSocketId(null);
        remotePresenterSocketIdRef.current = null;
        setRemoteScreenStream(null);
        remoteScreenStreamRef.current = null;
        presenterScreenTrackIdRef.current = null;
        presenterScreenStreamIdRef.current = null;
        presenterScreenMidRef.current = null;
        setScreenConnectionStatus("ended");
        setRoomMode("VC");

        // Immediately re-sync camera stream for this peer so their camera resumes in VC mode
        const peer = peerConnectionsRef.current.get(senderSocketId);
        if (peer) {
          syncRemotePeerStream(senderSocketId, peer);
        }
      }
      const presenter = participants.find(p => p.socketId === senderSocketId);
      if (presenter) {
        setRemotePresenterName(presenter.name);
      }
      showToast(isSharing ? `🖥️ ${presenter?.name || 'Participant'} started screen share` : `⏹️ Screen share ended`);
    });

    return () => {
      socket.disconnect();
      stopMediaStream();
      stopScreenShare();
      closeAllPeers();
      setMessages([]);
      setUnreadCount(0);
    };
  }, [roomCode]);

  const bindRemoteScreenTrack = (track: MediaStreamTrack) => {
    if (!track || track.readyState === "ended") return;

    let currentStream = remoteScreenStreamRef.current;
    // Only instantiate a new MediaStream if we don't have one or if the track ID actually changed!
    // Never recreate MediaStream on repeated calls with the same track, as that resets HTML5 video decoders!
    if (!currentStream || !currentStream.getVideoTracks().some(t => t.id === track.id)) {
      currentStream = new MediaStream([track]);
      remoteScreenStreamRef.current = currentStream;
      setRemoteScreenStream(currentStream);
    }

    setRemoteScreenActive(true);
    remoteScreenActiveRef.current = true;
    setRoomMode("SCREEN_SHARE");
    setScreenConnectionStatus("connected");

    if (remoteScreenVideoRef.current) {
      const v = remoteScreenVideoRef.current;
      v.muted = true;
      if (v.srcObject !== currentStream) {
        v.srcObject = currentStream;
      }
      v.play().catch(() => {});
    }

    const handleEnded = () => {
      setScreenConnectionStatus("ended");
      if (remoteScreenStreamRef.current?.getVideoTracks().some(t => t.id === track.id)) {
        setRemoteScreenStream(null);
        remoteScreenStreamRef.current = null;
        setRemoteScreenActive(false);
        remoteScreenActiveRef.current = false;
        setRemotePresenterSocketId(null);
        remotePresenterSocketIdRef.current = null;
        presenterScreenTrackIdRef.current = null;
        presenterScreenStreamIdRef.current = null;
        presenterScreenMidRef.current = null;
        setRoomMode("VC");
      }
    };

    const handleUnmute = () => {
      setScreenConnectionStatus("connected");
      if (remoteScreenVideoRef.current) {
        remoteScreenVideoRef.current.muted = true;
        if (remoteScreenStreamRef.current && remoteScreenVideoRef.current.srcObject !== remoteScreenStreamRef.current) {
          remoteScreenVideoRef.current.srcObject = remoteScreenStreamRef.current;
        }
        remoteScreenVideoRef.current.play().catch(() => {});
      }
    };

    track.removeEventListener("ended", handleEnded);
    track.removeEventListener("unmute", handleUnmute);
    track.addEventListener("ended", handleEnded);
    track.addEventListener("unmute", handleUnmute);
  };

  const syncRemotePeerStream = (targetSocketId: string, peer: RTCPeerConnection, forceRecreate = false) => {
    try {
      const transceivers = peer.getTransceivers();
      const videoTransceivers = transceivers.filter(t => t.receiver.track.kind === "video");
      const audioTransceivers = transceivers.filter(t => t.receiver.track.kind === "audio");

      // 1. Sync Screen Share Stream if presenter is sharing
      if (remoteScreenActiveRef.current && targetSocketId === remotePresenterSocketIdRef.current) {
        let screenTransceiver = presenterScreenMidRef.current
          ? transceivers.find(t => t.mid === presenterScreenMidRef.current && t.receiver.track.kind === "video")
          : null;

        if (!screenTransceiver && videoTransceivers.length > 1) {
          screenTransceiver = videoTransceivers[videoTransceivers.length - 1];
        }

        const candidateTrack = screenTransceiver?.receiver.track;
        if (candidateTrack && candidateTrack.readyState !== "ended") {
          bindRemoteScreenTrack(candidateTrack);
        }
      }

      // 2. Sync Camera/Mic Stream for Participant Tiles
      const screenSender = screenSenderMapRef.current.get(targetSocketId);
      const candidateCameraTransceivers = videoTransceivers.filter(t =>
        t.sender !== screenSender &&
        (presenterScreenMidRef.current ? t.mid !== presenterScreenMidRef.current : true)
      );

      const cameraTransceiver = candidateCameraTransceivers.find(t =>
        !t.receiver.track.muted && t.receiver.track.readyState !== "ended"
      ) || candidateCameraTransceivers.find(t =>
        t.currentDirection === "recvonly" || t.currentDirection === "sendrecv"
      ) || candidateCameraTransceivers[0] || videoTransceivers[0];

      const cameraTrack = cameraTransceiver?.receiver.track;

      const audioTracks = audioTransceivers
        .map(t => t.receiver.track)
        .filter((t): t is MediaStreamTrack => Boolean(t) && t.readyState !== "ended");

      const targetTracks: MediaStreamTrack[] = [...audioTracks];
      if (cameraTrack && cameraTrack.readyState !== "ended") {
        targetTracks.push(cameraTrack);
      }

      let stream = remoteStreamsMapRef.current.get(targetSocketId);
      if (!stream) {
        stream = new MediaStream(targetTracks);
        remoteStreamsMapRef.current.set(targetSocketId, stream);
        setRemoteStreamsMap(prev => {
          const next = new Map(prev);
          next.set(targetSocketId, stream!);
          return next;
        });
      } else {
        const currentTracks = stream.getTracks();
        const currentTrackIds = new Set(currentTracks.map(t => t.id));
        const targetTrackIds = new Set(targetTracks.map(t => t.id));

        const isTracksChanged =
          forceRecreate ||
          currentTracks.length !== targetTracks.length ||
          currentTracks.some(t => !targetTrackIds.has(t.id)) ||
          targetTracks.some(t => !currentTrackIds.has(t.id));

        if (isTracksChanged) {
          const updatedStream = new MediaStream(targetTracks);
          remoteStreamsMapRef.current.set(targetSocketId, updatedStream);
          setRemoteStreamsMap(prev => {
            const next = new Map(prev);
            next.set(targetSocketId, updatedStream);
            return next;
          });
        }
      }
    } catch (e) {
      console.warn("Failed to sync remote peer stream", e);
    }
  };

  const safeCreateOffer = async (
    targetSocketId: string,
    options?: RTCOfferOptions,
    isScreenShare?: boolean,
    explicitScreenMid?: string
  ) => {
    const peer = createPeerConnection(targetSocketId);
    if (makingOfferMapRef.current.get(targetSocketId)) {
      // Never silently drop a camera/mic renegotiation during a multi-peer burst
      pendingOfferMapRef.current.set(targetSocketId, true);
      return;
    }
    try {
      makingOfferMapRef.current.set(targetSocketId, true);
      pendingOfferMapRef.current.delete(targetSocketId);
      if (peer.signalingState !== "stable") {
        await new Promise<void>((resolve) => {
          const handler = () => {
            if (peer.signalingState === "stable" || peer.signalingState === "closed") {
              peer.removeEventListener("signalingstatechange", handler);
              resolve();
            }
          };
          peer.addEventListener("signalingstatechange", handler);
          setTimeout(() => {
            peer.removeEventListener("signalingstatechange", handler);
            resolve();
          }, 1500);
        });
      }
      if (peer.signalingState !== "stable") {
        pendingOfferMapRef.current.set(targetSocketId, true);
        return;
      }
      const offer = await peer.createOffer(options);
      if (peer.signalingState !== "stable") {
        pendingOfferMapRef.current.set(targetSocketId, true);
        return;
      }
      await peer.setLocalDescription(offer);
      const sharing = typeof isScreenShare === 'boolean' ? isScreenShare : isScreenSharingRef.current;

      const screenSender = screenSenderMapRef.current.get(targetSocketId);
      const screenTransceiver = screenSender
        ? peer.getTransceivers().find(t => t.sender === screenSender)
        : undefined;
      const mid = explicitScreenMid || screenTransceiver?.mid || undefined;

      socketRef.current?.emit("webrtc_offer", {
        targetSocketId,
        offer: { type: offer.type, sdp: offer.sdp },
        isScreenShare: sharing,
        screenTrackId: sharing ? screenStreamRef.current?.getVideoTracks()[0]?.id : undefined,
        screenStreamId: sharing ? screenStreamRef.current?.id : undefined,
        screenMid: mid,
      });
    } catch (err) {
      console.warn("Handled offer creation state transition", err);
    } finally {
      makingOfferMapRef.current.set(targetSocketId, false);
      if (pendingOfferMapRef.current.get(targetSocketId) && peer.signalingState === "stable") {
        pendingOfferMapRef.current.delete(targetSocketId);
        void safeCreateOffer(targetSocketId);
      }
    }
  };

  const handleRetryPeerVideo = (targetSocketId: string) => {
    if (!targetSocketId) return;
    if (sfuClientRef.current?.isRoomConnected()) {
      showToast("Refreshing video stream…");
      setRemoteStreamsMap(prev => new Map(prev));
      return;
    }
    const peer = peerConnectionsRef.current.get(targetSocketId);
    if (peer) {
      syncRemotePeerStream(targetSocketId, peer, true);
      showToast("Reconnecting participant video…");
      void safeCreateOffer(targetSocketId, { iceRestart: true });
    } else {
      const nextPeer = createPeerConnection(targetSocketId);
      syncRemotePeerStream(targetSocketId, nextPeer, true);
      void safeCreateOffer(targetSocketId);
    }
  };

  const createPeerConnection = (targetSocketId: string): RTCPeerConnection => {
    if (peerConnectionsRef.current.has(targetSocketId)) {
      return peerConnectionsRef.current.get(targetSocketId)!;
    }

    const peer = new RTCPeerConnection(DYNAMIC_ICE_CONFIG);
    peerConnectionsRef.current.set(targetSocketId, peer);

    peer.onsignalingstatechange = () => {
      if (peer.signalingState === "stable") {
        ignoreOfferMapRef.current.set(targetSocketId, false);
        if (pendingOfferMapRef.current.get(targetSocketId) && !makingOfferMapRef.current.get(targetSocketId)) {
          pendingOfferMapRef.current.delete(targetSocketId);
          void safeCreateOffer(targetSocketId);
        }
      }
    };

    let disconnectTimer: any = null;

    peer.oniceconnectionstatechange = () => {
      if (peer.iceConnectionState === "connected" || peer.iceConnectionState === "completed") {
        if (disconnectTimer) {
          clearTimeout(disconnectTimer);
          disconnectTimer = null;
        }
        iceRestartCountsRef.current.delete(targetSocketId);
        // Immediately sync remote tracks once ICE connects so real-time video starts without delay
        syncRemotePeerStream(targetSocketId, peer);
      } else if (peer.iceConnectionState === "disconnected") {
        // Bounded 4-second grace period before triggering restart to avoid transient Wi-Fi drops
        if (!disconnectTimer) {
          disconnectTimer = setTimeout(() => {
            disconnectTimer = null;
            if (peer.iceConnectionState === "disconnected" || peer.iceConnectionState === "failed") {
              const restartCount = iceRestartCountsRef.current.get(targetSocketId) || 0;
              if (restartCount < 3) {
                iceRestartCountsRef.current.set(targetSocketId, restartCount + 1);
                console.warn(`[ICE Recovery] Initiating ICE restart to ${targetSocketId} (attempt ${restartCount + 1}/3)...`);
                safeCreateOffer(targetSocketId, { iceRestart: true });
              }
            }
          }, 4000);
        }
      } else if (peer.iceConnectionState === "failed") {
        if (disconnectTimer) {
          clearTimeout(disconnectTimer);
          disconnectTimer = null;
        }
        const restartCount = iceRestartCountsRef.current.get(targetSocketId) || 0;
        if (restartCount < 3) {
          iceRestartCountsRef.current.set(targetSocketId, restartCount + 1);
          console.warn(`[ICE Failure] ICE connection to ${targetSocketId} failed. Triggering ICE restart (attempt ${restartCount + 1}/3)...`);
          safeCreateOffer(targetSocketId, { iceRestart: true });
        } else {
          console.warn(`Direct connection to ${targetSocketId} unrecoverable after 3 ICE restarts.`);
        }
      }
    };

    // Initialize audio and video tracks/transceivers
    const localStream = mediaStreamRef.current;
    const localAudioTrack = localStream?.getAudioTracks()[0];
    const localVideoTrack = localStream?.getVideoTracks()[0];

    try {
      if (localAudioTrack && localStream) {
        peer.addTrack(localAudioTrack, localStream);
      } else {
        peer.addTransceiver("audio", { direction: "sendrecv" });
      }

      if (localVideoTrack && localStream) {
        const sender = peer.addTrack(localVideoTrack, localStream);
        cameraSenderMapRef.current.set(targetSocketId, sender);
      } else {
        const transceiver = peer.addTransceiver("video", { direction: "sendrecv" });
        if (transceiver.sender) {
          cameraSenderMapRef.current.set(targetSocketId, transceiver.sender);
        }
      }

      // If local user is currently sharing screen, attach the screen transceiver immediately
      if (isScreenSharingRef.current && screenStreamRef.current) {
        const screenVideoTrack = screenStreamRef.current.getVideoTracks()[0];
        if (screenVideoTrack && screenVideoTrack.readyState === "live") {
          const screenTransceiver = peer.addTransceiver(screenVideoTrack, {
            direction: "sendonly",
            streams: [screenStreamRef.current],
          });
          if (screenTransceiver.sender) {
            screenSenderMapRef.current.set(targetSocketId, screenTransceiver.sender);
          }
        }
      }
    } catch (e) {
      console.warn("Transceiver/Track initialization fallback", e);
    }

    peer.onconnectionstatechange = () => {
      if (peer.connectionState === "connected") {
        syncRemotePeerStream(targetSocketId, peer);
      }
    };

    peer.onicecandidate = (event) => {
      if (event.candidate && event.candidate.candidate && socketRef.current) {
        socketRef.current.emit("webrtc_ice_candidate", {
          targetSocketId,
          candidate: {
            candidate: event.candidate.candidate,
            sdpMid: event.candidate.sdpMid ?? null,
            sdpMLineIndex: event.candidate.sdpMLineIndex ?? null,
          },
        });
      }
    };

    peer.ontrack = (event) => {
      const incomingTrack = event.track;
      const streamId = event.streams?.[0]?.id;
      const transceivers = peer.getTransceivers();
      const videoTransceivers = transceivers.filter(t => t.receiver.track.kind === "video");
      const eventTransceiver = event.transceiver || transceivers.find(t => t.receiver.track === incomingTrack);

      const isScreenTrack = Boolean(
        incomingTrack.kind === "video" && (
          (presenterScreenMidRef.current && eventTransceiver?.mid === presenterScreenMidRef.current) ||
          (presenterScreenTrackIdRef.current && incomingTrack.id === presenterScreenTrackIdRef.current) ||
          (presenterScreenStreamIdRef.current && streamId === presenterScreenStreamIdRef.current) ||
          incomingTrack.contentHint === "detail" ||
          (remoteScreenActiveRef.current && targetSocketId === remotePresenterSocketIdRef.current && (
            (videoTransceivers.length > 1 && incomingTrack !== videoTransceivers[0]?.receiver.track) ||
            (eventTransceiver && eventTransceiver !== videoTransceivers[0])
          ))
        )
      );

      if (isScreenTrack) {
        bindRemoteScreenTrack(incomingTrack);
        return;
      }

      // Otherwise this is the peer's camera/mic stream
      syncRemotePeerStream(targetSocketId, peer);

      incomingTrack.addEventListener("unmute", () => {
        syncRemotePeerStream(targetSocketId, peer);
      });

      incomingTrack.addEventListener("ended", () => {
        syncRemotePeerStream(targetSocketId, peer);
      });

      if (incomingTrack.kind === "video") {
        setRemoteVideoActive(true);
      }
    };

    return peer;
  };

  const closeAllPeers = () => {
    sfuClientRef.current?.disconnect();
    peerConnectionsRef.current.forEach(peer => peer.close());
    peerConnectionsRef.current.clear();
    makingOfferMapRef.current.clear();
    pendingOfferMapRef.current.clear();
    ignoreOfferMapRef.current.clear();
    iceCandidatesQueueRef.current.clear();
    cameraSenderMapRef.current.clear();
    screenSenderMapRef.current.clear();
    remoteStreamsMapRef.current.clear();
    setRemoteStreamsMap(new Map());
  };

  // Helper to Stop Active Shared Media & Return to VC Mode
  const handleStopActiveMedia = () => {
    if (socketRef.current && roomCode) {
      socketRef.current.emit("stop_media", { roomCode });
      socketRef.current.emit("broadcast_screen_status", { roomCode, isSharing: false });
    }
    setActiveVideoUrl("");
    setVideoUrlInput("");
    setIsPlaying(false);
    if (isScreenSharing || isScreenSharingRef.current) {
      stopScreenShare();
    }
    setRemoteScreenActive(false);
    remoteScreenActiveRef.current = false;
    setRemotePresenterSocketId(null);
    remotePresenterSocketIdRef.current = null;
    setRemoteScreenStream(null);
    remoteScreenStreamRef.current = null;
    presenterScreenTrackIdRef.current = null;
    presenterScreenStreamIdRef.current = null;
    presenterScreenMidRef.current = null;
    setScreenConnectionStatus("idle");
    setActiveGameSession(undefined);
    setRoomMode("VC");
    showToast("⏹️ Media stopped — returned to VC mode");

    peerConnectionsRef.current.forEach((peer, targetId) => {
      syncRemotePeerStream(targetId, peer);
    });
  };

  // Video Load & Synchronization
  const handleLoadVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (videoUrlInput.trim()) {
      const url = videoUrlInput.trim();
      if (isScreenSharing) {
        stopScreenShare();
      }
      setRemoteScreenActive(false);
      remoteScreenActiveRef.current = false;
      setRemotePresenterSocketId(null);
      remotePresenterSocketIdRef.current = null;
      setRemoteScreenStream(null);
      remoteScreenStreamRef.current = null;
      presenterScreenTrackIdRef.current = null;
      presenterScreenStreamIdRef.current = null;
      presenterScreenMidRef.current = null;
      setScreenConnectionStatus("idle");
      setActiveVideoUrl(url);
      setRoomMode("WATCH");
      const ytId = extractYouTubeId(url);
      showToast("🎬 Video URL updated & synced to room");
      if (socketRef.current && roomCode) {
        socketRef.current.emit("sync_video", { roomCode, videoUrl: url, videoId: ytId || "" });
      }
    }
  };

  const handleTogglePlayPause = () => {
    const ytPlayer = ytPlayerRef.current;
    if (ytPlayer && typeof ytPlayer.playVideo === 'function') {
      if (isPlaying) {
        ytPlayer.pauseVideo();
        setIsPlaying(false);
        showToast("⏸️ Video Paused");
        if (socketRef.current && roomCode) {
          socketRef.current.emit("sync_player_action", { roomCode, action: 'pause' });
        }
      } else {
        ytPlayer.playVideo();
        setIsPlaying(true);
        showToast("▶️ Video Playing");
        if (socketRef.current && roomCode) {
          socketRef.current.emit("sync_player_action", { roomCode, action: 'play' });
        }
      }
      return;
    }

    const player = syncPlayerRef.current;
    if (!player) return;

    if (isPlaying) {
      player.pause();
      setIsPlaying(false);
      showToast("⏸️ Video Paused");
      if (socketRef.current && roomCode) {
        socketRef.current.emit("sync_player_action", { roomCode, action: 'pause', currentTime: player.currentTime });
      }
    } else {
      player.play().catch(e => console.error("Play error", e));
      setIsPlaying(true);
      showToast("▶️ Video Playing");
      if (socketRef.current && roomCode) {
        socketRef.current.emit("sync_player_action", { roomCode, action: 'play', currentTime: player.currentTime });
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetTime = parseFloat(e.target.value);
    const ytPlayer = ytPlayerRef.current;

    if (ytPlayer && typeof ytPlayer.seekTo === 'function') {
      ytPlayer.seekTo(targetTime, true);
      setCurrentTime(targetTime);
      if (socketRef.current && roomCode) {
        socketRef.current.emit("sync_player_action", { roomCode, action: 'seek', currentTime: targetTime });
      }
      return;
    }

    const player = syncPlayerRef.current;
    if (player) {
      player.currentTime = targetTime;
      setCurrentTime(targetTime);
      if (socketRef.current && roomCode) {
        socketRef.current.emit("sync_player_action", { roomCode, action: 'seek', currentTime: targetTime });
      }
    }
  };

  // Camera & Mic Toggles (honest state: only flip ON & notify room AFTER real track succeeds)
  const toggleCamera = async (explicitDeviceId?: string, forceEnable?: boolean) => {
    if (cameraBusy) return;
    const nextVideo = typeof forceEnable === "boolean" ? forceEnable : !videoOn;
    const deviceIdToUse = explicitDeviceId ?? selectedCameraId;
    setCameraBusy(true);
    setCameraError(null);

    try {
      // 1. LiveKit SFU Mode
      if (sfuClientRef.current?.isRoomConnected()) {
        const track = await sfuClientRef.current.setCameraEnabled(nextVideo);
        if (nextVideo && (!track || track.readyState !== "live")) {
          throw Object.assign(new Error("Camera track unavailable"), { name: "NotReadableError" });
        }
        const currentAudio = mediaStreamRef.current?.getAudioTracks().filter((t) => t.readyState !== "ended") || [];
        const updatedStream =
          nextVideo && track
            ? new MediaStream([...currentAudio, track])
            : currentAudio.length > 0
            ? new MediaStream(currentAudio)
            : null;
        mediaStreamRef.current = updatedStream;
        setLocalStream(updatedStream);
        setVideoOn(nextVideo);
        if (nextVideo) {
          refreshVideoDevices();
          if (track) {
            track.onended = () => {
              setVideoOn(false);
              setCameraError({
                status: "error",
                message: "Your camera disconnected unexpectedly.",
                canRetry: true,
              });
              socketRef.current?.emit("update_media_state", {
                roomCode,
                micOn,
                videoOn: false,
                isScreenSharing: isScreenSharingRef.current,
              });
            };
          }
        }
        if (socketRef.current && roomCode) {
          socketRef.current.emit("update_media_state", {
            roomCode,
            micOn,
            videoOn: nextVideo,
            isScreenSharing: isScreenSharingRef.current,
          });
        }
        showToast(nextVideo ? "Camera turned on" : "Camera turned off");
        return;
      }

      // 2. P2P Full-Mesh Mode
      const myId = socketRef.current?.id;

      if (!nextVideo) {
        if (mediaStreamRef.current) {
          const videoTracks = mediaStreamRef.current.getVideoTracks();
          videoTracks.forEach((track) => {
            track.onended = null;
            track.stop();
            mediaStreamRef.current?.removeTrack(track);
          });
        }

        const remainingTracks = mediaStreamRef.current
          ? mediaStreamRef.current.getTracks().filter((t) => t.readyState !== "ended")
          : [];
        const updatedStream = remainingTracks.length > 0 ? new MediaStream(remainingTracks) : null;
        mediaStreamRef.current = updatedStream;
        setLocalStream(updatedStream);
        setVideoOn(false);

        if (socketRef.current && roomCode) {
          socketRef.current.emit("update_media_state", {
            roomCode,
            micOn,
            videoOn: false,
            isScreenSharing: isScreenSharingRef.current,
          });
        }

        const targetSocketIds = new Set<string>();
        peerConnectionsRef.current.forEach((_, id) => {
          if (id && id !== myId) targetSocketIds.add(id);
        });
        participants.forEach((p) => {
          if (p.socketId && p.socketId !== myId) targetSocketIds.add(p.socketId);
        });

        for (const targetId of targetSocketIds) {
          const peer = createPeerConnection(targetId);
          let cameraSender = cameraSenderMapRef.current.get(targetId);
          if (!cameraSender) {
            const screenSender = screenSenderMapRef.current.get(targetId);
            cameraSender =
              peer.getSenders().find((s) => s !== screenSender && s.track?.kind === "video") ||
              peer.getTransceivers().find((t) => t.receiver.track.kind === "video" && t.sender !== screenSender)?.sender;
            if (cameraSender) cameraSenderMapRef.current.set(targetId, cameraSender);
          }
          if (cameraSender) {
            const camTransceiver = peer.getTransceivers().find((t) => t.sender === cameraSender);
            // Keep sendrecv direction on camera OFF (replaceTrack(null)) so Firefox/Gecko
            // never locks the m-section to a=inactive across repeated camera toggles.
            if (camTransceiver) {
              try {
                camTransceiver.direction = "sendrecv";
              } catch {
                // Ignore read-only direction transitions
              }
            }
            await cameraSender.replaceTrack(null).catch(() => {});
          }
          await safeCreateOffer(targetId, undefined, isScreenSharingRef.current);
        }
        showToast("Camera turned off");
      } else {
        // Acquire real live video track FIRST before changing UI state or signaling room
        const videoConstraint: MediaTrackConstraints | boolean = deviceIdToUse
          ? { deviceId: { exact: deviceIdToUse }, width: { ideal: 1280 }, height: { ideal: 720 } }
          : { width: { ideal: 1280 }, height: { ideal: 720 } };

        const vStream = await navigator.mediaDevices.getUserMedia({ video: videoConstraint, audio: false });
        const newVideoTrack = vStream.getVideoTracks()[0];
        if (!newVideoTrack || newVideoTrack.readyState !== "live") {
          vStream.getTracks().forEach((t) => t.stop());
          throw Object.assign(new Error("Acquired camera track is not live"), { name: "NotReadableError" });
        }

        // Stop any previous stale video tracks cleanly while preserving audio tracks
        const currentAudio = mediaStreamRef.current
          ? mediaStreamRef.current.getTracks().filter((t) => t.kind !== "video" && t.readyState !== "ended")
          : [];
        mediaStreamRef.current?.getVideoTracks().forEach((t) => {
          t.onended = null;
          t.stop();
        });

        newVideoTrack.onended = () => {
          setVideoOn(false);
          setCameraError({
            status: "error",
            message: "Your camera disconnected unexpectedly.",
            canRetry: true,
          });
          if (socketRef.current && roomCode) {
            socketRef.current.emit("update_media_state", {
              roomCode,
              micOn,
              videoOn: false,
              isScreenSharing: isScreenSharingRef.current,
            });
          }
        };

        const updatedStream = new MediaStream([...currentAudio, newVideoTrack]);
        mediaStreamRef.current = updatedStream;
        setLocalStream(updatedStream);
        setVideoOn(true);
        refreshVideoDevices();

        if (socketRef.current && roomCode) {
          socketRef.current.emit("update_media_state", {
            roomCode,
            micOn,
            videoOn: true,
            isScreenSharing: isScreenSharingRef.current,
          });
        }

        const targetSocketIds = new Set<string>();
        peerConnectionsRef.current.forEach((_, id) => {
          if (id && id !== myId) targetSocketIds.add(id);
        });
        participants.forEach((p) => {
          if (p.socketId && p.socketId !== myId) targetSocketIds.add(p.socketId);
        });

        for (const targetId of targetSocketIds) {
          const peer = createPeerConnection(targetId);
          let cameraSender = cameraSenderMapRef.current.get(targetId);
          if (!cameraSender) {
            const screenSender = screenSenderMapRef.current.get(targetId);
            cameraSender =
              peer.getSenders().find((s) => s !== screenSender && s.track?.kind === "video") ||
              peer.getTransceivers().find((t) => t.receiver.track.kind === "video" && t.sender !== screenSender)?.sender;
            if (cameraSender) cameraSenderMapRef.current.set(targetId, cameraSender);
          }

          if (cameraSender) {
            const camTransceiver = peer.getTransceivers().find((t) => t.sender === cameraSender);
            if (camTransceiver) camTransceiver.direction = "sendrecv";
            await cameraSender.replaceTrack(newVideoTrack).catch(() => {});
            // Associate stream with sender cleanly in Firefox/Chrome/Edge
            if (typeof (cameraSender as any).setStreams === "function") {
              try {
                (cameraSender as any).setStreams(updatedStream);
              } catch {
                // Ignore if unsupported by browser
              }
            }
            if (typeof (cameraSender as any).generateKeyFrame === "function") {
              try {
                await (cameraSender as any).generateKeyFrame();
              } catch {
                // Unsupported or pre-negotiated runtime — ignore cleanly
              }
            }
          } else {
            const sender = peer.addTrack(newVideoTrack, updatedStream);
            cameraSenderMapRef.current.set(targetId, sender);
          }
          await safeCreateOffer(targetId, undefined, isScreenSharingRef.current);
        }
        showToast("Camera turned on");
      }
    } catch (err) {
      const friendly = classifyMediaError(err, "camera");
      setVideoOn(false);
      setCameraError(friendly);
      refreshVideoDevices();
      if (socketRef.current && roomCode) {
        socketRef.current.emit("update_media_state", {
          roomCode,
          micOn,
          videoOn: false,
          isScreenSharing: isScreenSharingRef.current,
        });
      }
      showToast(friendly.message);
    } finally {
      setCameraBusy(false);
    }
  };

  const toggleMic = async () => {
    if (micBusy) return;
    const nextMic = !micOn;
    setMicBusy(true);
    setMicError(null);

    try {
      // 1. LiveKit SFU Mode
      if (sfuClientRef.current?.isRoomConnected()) {
        const track = await sfuClientRef.current.setMicrophoneEnabled(nextMic);
        if (nextMic && (!track || track.readyState !== "live")) {
          throw Object.assign(new Error("Microphone track unavailable"), { name: "NotReadableError" });
        }
        setMicOn(nextMic);
        if (!nextMic && socketRef.current?.id) {
          setSpeakingSocketIds((prev) => {
            const next = new Set(prev);
            next.delete(socketRef.current!.id!);
            return next;
          });
        }
        if (socketRef.current && roomCode) {
          socketRef.current.emit("update_media_state", {
            roomCode,
            micOn: nextMic,
            videoOn,
            isScreenSharing: isScreenSharingRef.current,
          });
        }
        showToast(nextMic ? "Microphone unmuted" : "Microphone muted");
        return;
      }

      // 2. P2P Mode: keep camera completely independent
      if (!nextMic) {
        mediaStreamRef.current?.getAudioTracks().forEach((t) => {
          t.enabled = false;
        });
        setMicOn(false);
        if (socketRef.current?.id) {
          setSpeakingSocketIds((prev) => {
            const next = new Set(prev);
            next.delete(socketRef.current!.id!);
            return next;
          });
        }
        if (socketRef.current && roomCode) {
          socketRef.current.emit("update_media_state", {
            roomCode,
            micOn: false,
            videoOn,
            isScreenSharing: isScreenSharingRef.current,
          });
        }
        showToast("Microphone muted");
        return;
      }

      let audioTrack = mediaStreamRef.current?.getAudioTracks().find((t) => t.readyState === "live");
      if (!audioTrack) {
        const aStream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
          video: false,
        });
        audioTrack = aStream.getAudioTracks()[0];
        if (!audioTrack || audioTrack.readyState !== "live") {
          aStream.getTracks().forEach((t) => t.stop());
          throw Object.assign(new Error("Microphone track is not live"), { name: "NotReadableError" });
        }
        const existingVideo = mediaStreamRef.current
          ? mediaStreamRef.current.getTracks().filter((t) => t.kind !== "audio" && t.readyState !== "ended")
          : [];
        const updatedStream = new MediaStream([...existingVideo, audioTrack]);
        mediaStreamRef.current = updatedStream;
        setLocalStream(updatedStream);
      }
      audioTrack.enabled = true;

      for (const [targetSocketId, peer] of peerConnectionsRef.current.entries()) {
        const transceivers = peer.getTransceivers();
        const audioTransceiver = transceivers.find(
          (t) => t.sender && (t.sender.track?.kind === "audio" || t.receiver?.track?.kind === "audio")
        );
        if (audioTransceiver) {
          try {
            audioTransceiver.direction = "sendrecv";
          } catch {
            // Ignore read-only direction transitions
          }
          await audioTransceiver.sender.replaceTrack(audioTrack).catch(() => {});
        } else if (mediaStreamRef.current) {
          peer.addTrack(audioTrack, mediaStreamRef.current);
        }
        await safeCreateOffer(targetSocketId);
      }

      setMicOn(true);
      showToast("Microphone unmuted");

      if (socketRef.current && roomCode) {
        socketRef.current.emit("update_media_state", {
          roomCode,
          micOn: true,
          videoOn,
          isScreenSharing: isScreenSharingRef.current,
        });
      }
    } catch (err) {
      const friendly = classifyMediaError(err, "microphone");
      setMicOn(false);
      setMicError(friendly);
      if (socketRef.current && roomCode) {
        socketRef.current.emit("update_media_state", {
          roomCode,
          micOn: false,
          videoOn,
          isScreenSharing: isScreenSharingRef.current,
        });
      }
      showToast(friendly.message);
    } finally {
      setMicBusy(false);
    }
  };

  // Screen Sharing
  const toggleScreenShare = async () => {
    if (isScreenSharing) {
      stopScreenShare();
      showToast("⏹️ Screen sharing stopped");
    } else {
      if (sfuClientRef.current?.isRoomConnected()) {
        try {
          const track = await sfuClientRef.current.setScreenShareEnabled(true);
          if (track) {
            const stream = new MediaStream([track]);
            screenStreamRef.current = stream;
            isScreenSharingRef.current = true;
            setIsScreenSharing(true);
            setRoomMode("SCREEN_SHARE");
            showToast("🖥️ Screen sharing started");

            if (screenVideoRef.current) {
              screenVideoRef.current.muted = true;
              screenVideoRef.current.srcObject = stream;
              screenVideoRef.current.play().catch(() => {});
            }

            if (socketRef.current && roomCode) {
              socketRef.current.emit("broadcast_screen_status", {
                roomCode,
                isSharing: true,
                streamId: stream.id,
                trackId: track.id,
              });
              socketRef.current.emit("update_media_state", { roomCode, micOn, videoOn, isScreenSharing: true });
            }

            track.onended = () => {
              stopScreenShare();
            };
          }
        } catch (err) {
          console.error("Screen share canceled or error", err);
        }
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: { width: 1920, height: 1080, frameRate: 30 },
          audio: true,
        });
        const videoTrack = stream.getVideoTracks()[0];
        if (!videoTrack || videoTrack.readyState !== "live") {
          throw new Error("Display video track acquisition failed or track not live");
        }
        videoTrack.contentHint = "detail";

        // Safe diagnostics logging (track ID, kind, readyState, enabled, settings)
        const settings = videoTrack.getSettings ? videoTrack.getSettings() : {};
        console.log("[WebRTC ScreenShare Acquisition]", {
          trackId: videoTrack.id,
          kind: videoTrack.kind,
          readyState: videoTrack.readyState,
          enabled: videoTrack.enabled,
          muted: videoTrack.muted,
          width: settings.width,
          height: settings.height,
          frameRate: settings.frameRate,
          timestamp: Date.now(),
        });

        screenStreamRef.current = stream;
        isScreenSharingRef.current = true;
        setIsScreenSharing(true);
        setRoomMode("SCREEN_SHARE");
        showToast("🖥️ Screen sharing started");

        if (screenVideoRef.current) {
          screenVideoRef.current.muted = true;
          screenVideoRef.current.srcObject = stream;
          screenVideoRef.current.play().catch(() => {});
        }

        const targetSocketIds = new Set<string>();
        peerConnectionsRef.current.forEach((_, id) => targetSocketIds.add(id));
        participants.forEach(p => {
          if (p.socketId && p.socketId !== socketRef.current?.id) {
            targetSocketIds.add(p.socketId);
          }
        });

        let primaryScreenMid: string | undefined = undefined;

        for (const targetId of targetSocketIds) {
          const peer = createPeerConnection(targetId);
          const cameraSender = cameraSenderMapRef.current.get(targetId);
          let screenSender = screenSenderMapRef.current.get(targetId);
          const transceivers = peer.getTransceivers();

          // Dedicated screen transceiver: must never collide with cameraSender
          let screenTransceiver = transceivers.find(t =>
            t.receiver.track.kind === "video" &&
            t.sender !== cameraSender &&
            (t.sender === screenSender || !cameraSenderMapRef.current.has(targetId) || t !== transceivers.find(tr => tr.sender === cameraSender))
          );

          if (!screenTransceiver) {
            screenTransceiver = peer.addTransceiver(videoTrack, {
              direction: "sendonly",
              streams: [stream],
            });
          } else {
            screenTransceiver.direction = "sendonly";
            await screenTransceiver.sender.replaceTrack(videoTrack).catch(() => {});
          }

          if (screenTransceiver?.sender) {
            screenSenderMapRef.current.set(targetId, screenTransceiver.sender);
          }

          await safeCreateOffer(targetId, undefined, true);
          if (screenTransceiver?.mid) {
            primaryScreenMid = screenTransceiver.mid;
          }
        }

        // Broadcast screen status with metadata AFTER senders are attached and offer is in flight
        if (socketRef.current && roomCode) {
          socketRef.current.emit("broadcast_screen_status", {
            roomCode,
            isSharing: true,
            streamId: stream.id,
            trackId: videoTrack.id,
            screenMid: primaryScreenMid,
          });
          socketRef.current.emit("update_media_state", { roomCode, micOn, videoOn, isScreenSharing: true });
        }

        videoTrack.onended = () => {
          stopScreenShare();
        };
      } catch (err) {
        console.error("Screen share canceled or error", err);
      }
    }
  };

  const stopScreenShare = () => {
    if (sfuClientRef.current?.isRoomConnected()) {
      sfuClientRef.current.setScreenShareEnabled(false).catch(() => {});
    }
    isScreenSharingRef.current = false;
    setIsScreenSharing(false);
    setRemoteScreenActive(false);
    remoteScreenActiveRef.current = false;
    setRemotePresenterSocketId(null);
    remotePresenterSocketIdRef.current = null;
    setRemoteScreenStream(null);
    remoteScreenStreamRef.current = null;
    presenterScreenTrackIdRef.current = null;
    presenterScreenStreamIdRef.current = null;
    presenterScreenMidRef.current = null;
    setScreenConnectionStatus("idle");
    setRoomMode("VC");

    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach(track => track.stop());
      screenStreamRef.current = null;
    }

    screenSenderMapRef.current.forEach((sender, targetId) => {
      const peer = peerConnectionsRef.current.get(targetId);
      if (peer && sender) {
        const transceivers = peer.getTransceivers();
        const screenTransceiver = transceivers.find(t => t.sender === sender);
        if (screenTransceiver) {
          screenTransceiver.direction = "inactive";
        }
        sender.replaceTrack(null).catch(() => {});
      }
      safeCreateOffer(targetId, undefined, false);
    });
    screenSenderMapRef.current.clear();

    if (screenVideoRef.current) {
      screenVideoRef.current.srcObject = null;
    }
    if (socketRef.current && roomCode) {
      socketRef.current.emit("broadcast_screen_status", { roomCode, isSharing: false });
      socketRef.current.emit("stop_media", { roomCode });
      socketRef.current.emit("update_media_state", { roomCode, micOn, videoOn, isScreenSharing: false });
    }

    peerConnectionsRef.current.forEach((peer, targetId) => {
      syncRemotePeerStream(targetId, peer);
    });
  };

  const stopMediaStream = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    showToast("📋 Room link copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (inputMsg.trim() && socketRef.current && roomCode) {
      socketRef.current.emit("send_message", {
        roomCode,
        text: inputMsg.trim(),
      });
      setInputMsg("");
    }
  };

  const handleSendReaction = (emoji: string) => {
    if (socketRef.current && roomCode) {
      socketRef.current.emit("send_reaction", { roomCode, emoji });
    }
  };

  // Game Engine Actions
  const handleCreateGame = (gameId?: GameId | React.MouseEvent) => {
    if (socketRef.current && roomCode) {
      const selectedGame = typeof gameId === 'string' ? gameId : undefined;
      socketRef.current.emit("game_create", { roomCode, gameId: selectedGame });
      showToast("🎮 Initializing Room Game Session...");
    }
  };

  const handleJoinGame = () => {
    if (socketRef.current && roomCode) {
      socketRef.current.emit("game_join", { roomCode });
    }
  };

  const handleStartGame = () => {
    if (socketRef.current && roomCode) {
      socketRef.current.emit("game_start", { roomCode });
    }
  };

  const handleSubmitAnswer = (questionIndex: number, optionIndex: number) => {
    if (socketRef.current && roomCode) {
      socketRef.current.emit("game_submit_answer", { roomCode, questionIndex, optionIndex });
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const currentSocketId = socketRef.current?.id || '';
  const isCurrentHost = participants.some(p => p.socketId === currentSocketId && p.isHost);

  if (roomExpired) {
    return (
      <div className="h-[calc(100dvh-3.5rem)] min-h-[calc(100vh-3.5rem)] flex flex-col items-center justify-center p-6 bg-[hsl(var(--bg))] text-center">
        <SeoHead
          title="Room Expired — Ratri"
          description="This room session has ended."
          canonicalPath="/r/expired"
          noindex={true}
        />
        <div className="max-w-md w-full p-8 rounded-2xl bg-[hsl(var(--surface))] border border-[hsl(var(--border))] shadow-2xl space-y-5">
          <div className="w-16 h-16 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center text-3xl mx-auto border border-rose-500/20">
            ⏳
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-black text-[hsl(var(--text))]">Room expired or does not exist.</h1>
            <p className="text-sm text-[hsl(var(--text-secondary))] leading-relaxed">
              This room session has expired after being empty for 5 minutes or was not found.
            </p>
          </div>
          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              onClick={() => navigate('/')}
              className="w-full sm:w-auto h-11 px-6 rounded-xl bg-[hsl(var(--accent))] text-white hover:bg-[hsl(var(--accent-hover))] font-bold cursor-pointer"
            >
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const roomCssVars = {
    "--room-accent": roomTheme.accent,
    "--room-accent-hover": roomTheme.accentHover,
    "--room-accent-soft": roomTheme.accentSoft,
    "--room-stage-border": roomTheme.stageBorder,
  } as React.CSSProperties;

  const isWatchingVideo = roomMode === "WATCH" || Boolean(activeYtId) || Boolean(activeVideoUrl);
  const matchedSample = SAMPLE_VIDEOS.find((v) => v.url === activeVideoUrl);
  const nowWatchingTitle = matchedSample?.title || (activeYtId ? "YouTube Watch Stream" : activeVideoUrl ? "Custom Video Stream" : "");

  return (
    <div
      style={roomCssVars}
      className="h-[100dvh] min-h-[100vh] flex flex-col bg-transparent text-[#F7F7FA] overflow-hidden relative selection:bg-white/20"
    >
      <SeoHead
        title={`Ratri Room ${roomCode}`}
        description="Private Ratri social watch session."
        canonicalPath={`/r/${roomCode}`}
        noindex={true}
      />

      {/* ReactBits SoftAurora WebGL flowing silk-wave outer background (theme-tinted) */}
      <RoomAuroraBackground theme={roomTheme} />

      {/* Dedicated audio-only remote elements (prevents Firefox/Safari audio-clock stalling video) */}
      {Array.from(remoteStreamsMap.entries()).map(([sid, stream]) => (
        <RemoteAudio key={sid} stream={stream} />
      ))}

      {/* Floating Notification Toast */}
      {toastMessage && (
        <div className="absolute top-[4.25rem] left-1/2 -translate-x-1/2 z-50 pointer-events-none animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="bg-[#151924]/95 text-white border border-white/[0.12] px-4 py-1.5 rounded-full shadow-[0_12px_36px_-10px_rgba(0,0,0,0.8)] flex items-center gap-2 text-xs font-medium backdrop-blur-xl">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: roomTheme.accent }}
            />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* Single Unified Premium Room Header (no duplicate global Header!) */}
      <header className="relative z-20 shrink-0 px-3 sm:px-5 pt-3 pb-2 flex items-center justify-between gap-2.5">
        {/* Left: Ratri Brand Identity */}
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("prompt-leave-room"))}
          aria-label="Ratri — leave room to home"
          className="flex items-center gap-2.5 shrink-0 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-xl"
        >
          <span
            className="w-8 h-8 rounded-xl text-white flex items-center justify-center shadow-md transition-transform duration-150 group-hover:scale-105"
            style={{ backgroundColor: roomTheme.accent }}
          >
            <BrandTv className="w-4 h-4 fill-current text-white" aria-hidden="true" />
          </span>
          <span className="hidden sm:inline font-display font-semibold text-[18px] tracking-[-0.02em] text-white">
            Ratri
          </span>
        </button>

        {/* Center Floating Pill Bar: Room ID + Activity Navigation */}
        <div className="flex items-center gap-1.5 min-w-0 p-1 rounded-full bg-[#10131C]/88 border border-white/[0.09] backdrop-blur-xl shadow-lg">
          <div className="flex items-center gap-2 px-2.5 py-1 shrink-0">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" aria-hidden="true" />
            <span className="text-[12px] font-mono font-semibold tracking-wider text-white/90 whitespace-nowrap">
              {roomCode}
            </span>
          </div>

          <span className="hidden lg:block w-px h-4 bg-white/[0.1] shrink-0" aria-hidden="true" />

          {isChillMode ? (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-200 text-[12px] font-medium whitespace-nowrap shrink-0">
              <Zap className="w-3.5 h-3.5 text-amber-300 fill-current" />
              <span>Chill Lounge</span>
            </div>
          ) : (
            <nav aria-label="Room modes" className="hidden lg:flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setShowUrlBar((v) => !v)}
                className={`px-3 py-1.5 rounded-full text-[12px] font-medium flex items-center gap-1.5 whitespace-nowrap transition-[background-color,color,border-color] duration-150 cursor-pointer ${
                  isWatchingVideo || showUrlBar
                    ? "text-white shadow-sm"
                    : "text-[#969CAB] hover:text-white hover:bg-white/[0.06]"
                }`}
                style={
                  isWatchingVideo || showUrlBar
                    ? {
                        backgroundColor: roomTheme.accentSoft,
                        border: `1px solid ${roomTheme.stageBorder}`,
                      }
                    : { border: "1px solid transparent" }
                }
              >
                <Tv className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">Watch Together</span>
                <span className="lg:hidden">Watch</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (roomMode !== "VC") handleStopActiveMedia();
                  setShowUrlBar(false);
                }}
                className={`px-3 py-1.5 rounded-full text-[12px] font-medium flex items-center gap-1.5 whitespace-nowrap transition-[background-color,color,border-color] duration-150 cursor-pointer ${
                  roomMode === "VC" && !showUrlBar
                    ? "text-white bg-white/[0.09] border border-white/[0.14]"
                    : "text-[#969CAB] hover:text-white hover:bg-white/[0.06] border border-transparent"
                }`}
              >
                <Radio className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">Voice &amp; Video</span>
                <span className="xl:hidden">Voice</span>
              </button>

              <button
                type="button"
                onClick={() => setShowGameSelector(true)}
                className={`px-3 py-1.5 rounded-full text-[12px] font-medium flex items-center gap-1.5 whitespace-nowrap transition-[background-color,color,border-color] duration-150 cursor-pointer ${
                  roomMode === "GAME"
                    ? "text-white shadow-sm"
                    : "text-[#969CAB] hover:text-white hover:bg-white/[0.06] border border-transparent"
                }`}
                style={
                  roomMode === "GAME"
                    ? {
                        backgroundColor: roomTheme.accentSoft,
                        border: `1px solid ${roomTheme.stageBorder}`,
                      }
                    : undefined
                }
              >
                <Gamepad2 className="w-3.5 h-3.5" />
                <span>Games</span>
              </button>
            </nav>
          )}
        </div>

        {/* Right Actions: Stop Active Mode, Count, Share, Theme, Chat, Leave */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {roomMode !== "VC" && (
            <button
              type="button"
              onClick={handleStopActiveMedia}
              className="hidden lg:inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-200 text-[12px] font-medium transition-colors cursor-pointer"
            >
              <StopCircle className="w-3.5 h-3.5" />
              <span>Exit {roomMode === "SCREEN_SHARE" ? "Share" : roomMode === "GAME" ? "Game" : "Watch"}</span>
            </button>
          )}

          <div
            title={`${participants.length} in room`}
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-[#10131C]/90 border border-white/[0.08] text-[12px] font-medium text-white tabular-nums"
          >
            <Users className="w-3.5 h-3.5 text-[#969CAB]" />
            <span>{participants.length}</span>
          </div>

          <button
            type="button"
            onClick={() => setShowInviteDialog(true)}
            aria-label="Share invite link"
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-[#10131C]/90 hover:bg-[#171B27] border border-white/[0.09] text-[12px] font-medium text-white transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5 text-[#CBD2DF]" />}
            <span className="hidden md:inline">{copied ? "Copied" : "Share"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowThemePanel((v) => !v)}
            aria-label="Toggle room theme panel"
            aria-pressed={showThemePanel}
            className="w-9 h-9 rounded-full flex items-center justify-center transition-[background-color,border-color,color] duration-150 cursor-pointer"
            style={{
              backgroundColor: showThemePanel ? roomTheme.accentSoft : "rgba(16,19,28,0.9)",
              border: showThemePanel ? `1px solid ${roomTheme.accent}` : "1px solid rgba(255,255,255,0.09)",
              color: showThemePanel ? "#FFFFFF" : "#CBD2DF",
            }}
          >
            <Palette className="w-4 h-4" />
          </button>

          {!isChillMode && (
            <button
              type="button"
              onClick={() => {
                const nextState = !showChat;
                setShowChat(nextState);
                if (nextState) setUnreadCount(0);
              }}
              aria-label={showChat ? "Hide chat & participants" : "Show chat & participants"}
              className="relative h-9 w-9 sm:w-auto sm:px-3 rounded-full flex items-center justify-center gap-1.5 bg-[#10131C]/90 hover:bg-[#171B27] border border-white/[0.09] text-[12px] font-medium text-white transition-colors cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Chat</span>
              {!showChat && unreadCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 text-white font-bold text-[10px] min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center ring-2 ring-[#080A0F]"
                  style={{ backgroundColor: roomTheme.accent }}
                >
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("prompt-leave-room"))}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-white text-[12px] font-semibold shadow-lg transition-[opacity,transform] duration-150 hover:opacity-92 active:scale-[0.97] cursor-pointer"
            style={{ backgroundColor: roomTheme.accent }}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Leave</span>
          </button>
        </div>
      </header>

      {/* Main Content Area: Stage + Collapsible Right Lounge Sidebar + Optional Theme Drawer */}
      <div className="relative z-10 flex-1 min-h-0 flex gap-3 px-3 sm:px-5 pb-3 pt-1.5 overflow-hidden">

        {/* Left / Primary Column: Stage + Floating Bottom Control Dock */}
        <main className="flex-1 min-w-0 min-h-0 flex flex-col justify-between gap-2.5 overflow-hidden">

          {/* Collapsible / Contextual Video URL Bar + Quick HD Presets */}
          {!isChillMode && showUrlBar && (
            <div className="shrink-0 rounded-2xl bg-[#10131C]/92 border border-white/[0.09] backdrop-blur-xl p-2.5 space-y-2 animate-in fade-in slide-in-from-top-2 duration-150">
              <form onSubmit={(e) => { handleLoadVideo(e); setShowUrlBar(false); }} className="flex gap-2">
                <div className="relative flex-1 min-w-0">
                  <LinkIcon className="w-3.5 h-3.5 text-[#969CAB] absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    type="text"
                    placeholder="Paste YouTube, MP4, or stream link to watch together…"
                    value={videoUrlInput}
                    onChange={(e) => setVideoUrlInput(e.target.value)}
                    className="h-9 text-xs pl-8 rounded-xl bg-[#090C12] border-white/[0.1] text-white placeholder:text-[#7D8798] focus-visible:border-white/35"
                  />
                </div>
                <Button
                  type="submit"
                  size="sm"
                  className="h-9 px-4 text-xs font-semibold rounded-xl text-white cursor-pointer shrink-0"
                  style={{ backgroundColor: roomTheme.accent }}
                >
                  Load Video
                </Button>
                <button
                  type="button"
                  onClick={() => setShowUrlBar(false)}
                  aria-label="Hide video link bar"
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-[#969CAB] hover:text-white hover:bg-white/[0.08] cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                <span className="text-[11px] font-medium text-[#969CAB] whitespace-nowrap pr-1">
                  Quick picks:
                </span>
                {SAMPLE_VIDEOS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => {
                      if (isScreenSharing) {
                        stopScreenShare();
                      }
                      setRemoteScreenActive(false);
                      remoteScreenActiveRef.current = false;
                      setRemotePresenterSocketId(null);
                      remotePresenterSocketIdRef.current = null;
                      setRemoteScreenStream(null);
                      remoteScreenStreamRef.current = null;
                      setActiveVideoUrl(sample.url);
                      setVideoUrlInput(sample.url);
                      setRoomMode("WATCH");
                      setShowUrlBar(false);
                      showToast(`Loaded stream: ${sample.title}`);
                      if (socketRef.current && roomCode) {
                        socketRef.current.emit("sync_video", { roomCode, videoUrl: sample.url, videoId: "" });
                      }
                    }}
                    className="px-2.5 py-1 rounded-full bg-white/[0.05] hover:bg-white/[0.11] border border-white/[0.09] text-[#E5E9F2] text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer"
                  >
                    {sample.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Behind-the-Player 3D Mascot Holding the Medium-Sized Interactive Ratri Viewport */}
          <div
            className={`relative flex-1 min-h-0 flex flex-col items-center justify-center overflow-visible transition-[padding] duration-300 ${
              roomCharacter === "on"
                ? "pt-10 sm:pt-20 lg:pt-[118px] pb-6 sm:pb-12 px-2 sm:px-6"
                : ""
            }`}
          >
            {roomCharacter === "on" && (
              <div className="hidden sm:block pointer-events-none absolute inset-x-0 top-[-6px] bottom-[-18px] z-0">
                <BehindPlayerCharacter3D
                  variant="room"
                  accentColor={roomTheme.accent}
                  className="w-full h-full"
                />
              </div>
            )}

            {/* Medium-sized tablet wrapper keeps mascot head, shoulders & both hands framed naturally */}
            <div
              className={`relative z-10 min-h-0 flex flex-col overflow-visible transition-[width,max-width,height,max-height] duration-300 ${
                roomCharacter === "on"
                  ? "w-full sm:w-[82%] sm:max-w-[740px] xl:max-w-[800px] h-full sm:h-auto sm:aspect-[16/9.6] sm:max-h-[58vh]"
                  : "w-full flex-1"
              }`}
            >
              {/* Main Display Viewport (Refined Accent Border Frame + Subtle Ambient Layer) */}
              <div
                className="flex-1 min-h-0 flex flex-col items-center justify-center rounded-[22px] relative overflow-hidden bg-[#0B0E15] transition-[border-color,box-shadow] duration-300"
                style={{
                  border: `1.5px solid ${roomTheme.stageBorder}`,
                  boxShadow: `0 28px 72px -28px rgba(0,0,0,0.88), 0 8px 24px -18px ${roomTheme.accentSoft}`,
                }}
              >
            {/* Subtle GPU-only ambient glow framing the participant grid (static under reduced motion) */}
            <div
              aria-hidden="true"
              className="room-ambient-layer pointer-events-none absolute -inset-12 z-0"
              style={{
                background: `radial-gradient(ellipse 46% 42% at 22% 24%, ${roomTheme.accentSoft} 0%, transparent 72%), radial-gradient(ellipse 48% 44% at 80% 78%, ${roomTheme.glowSecondary} 0%, transparent 74%)`,
              }}
            />
            {/* Floating Emoji Reactions Layer */}
            <div className="absolute inset-0 pointer-events-none z-40 overflow-hidden">
              {reactions.map(r => (
                <span
                  key={r.id}
                  className="absolute bottom-8 text-4xl animate-float-up pointer-events-none drop-shadow-lg"
                  style={{ left: `${r.x}%` }}
                >
                  {r.emoji}
                </span>
              ))}
            </div>

            {/* STAGE MODE 0: CHILL CHAT LOUNGE */}
            {isChillMode ? (
              <div className="w-full h-full flex flex-col justify-between p-4 sm:p-6 bg-[#0E121B] text-[#F7F7FA] relative overflow-hidden">
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 mb-3 shrink-0 gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-300 shrink-0">
                      <Zap className="w-5 h-5 fill-current" />
                    </div>
                    <div className="text-left min-w-0">
                      <h2 className="font-display text-base sm:text-lg font-semibold text-white flex items-center gap-2 truncate">
                        <span>Chill Chat Lounge</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 font-mono border border-amber-400/25 uppercase">
                          {urlTopic || "Random"}
                        </span>
                      </h2>
                      <p className="text-xs text-[#969CAB] truncate">Real-time anonymous pairing</p>
                    </div>
                  </div>

                  <Button
                    onClick={() => setShowChillModal(true)}
                    className="h-9 px-4 text-xs font-semibold rounded-full bg-amber-400 text-[#0B0D12] hover:bg-amber-300 cursor-pointer gap-1.5 shrink-0"
                  >
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    <span>Next Partner</span>
                  </Button>
                </div>

                <div
                  ref={chillChatContainerRef}
                  onScroll={handleChillChatScroll}
                  className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y space-y-3 p-4 bg-[#090C12] rounded-xl border border-white/[0.07] mb-3 text-left no-scrollbar"
                >
                  {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center text-[#969CAB] space-y-2 py-8">
                      <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-400/25 text-amber-300 flex items-center justify-center">
                        <MessageSquare className="w-5 h-5" />
                      </div>
                      <h3 className="font-display font-semibold text-white text-base">Connected to Chill Chat</h3>
                      <p className="text-xs text-[#969CAB] max-w-sm">
                        Say hello below to start chatting with your partner in real time.
                      </p>
                      <div className="flex flex-wrap justify-center gap-1.5 pt-2">
                        {participants.map(p => (
                          <span key={p.socketId} className="px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/[0.08] text-[11px] font-medium text-amber-200">
                            {p.name} {p.socketId === currentSocketId ? "(You)" : ""}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <>
                      {messages.map((m) => {
                        const isMe = m.senderId === currentSocketId;
                        return (
                          <div key={m.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                            <div className="flex items-center gap-2 mb-1 text-[11px] text-[#7D8798]">
                              <span className="font-medium text-[#CBD2DF]">{m.sender}</span>
                              <span className="font-mono tabular-nums">{m.time}</span>
                            </div>
                            <div
                              className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                                isMe
                                  ? "text-white rounded-br-md"
                                  : "bg-[#151A25] text-[#F4F5F8] border border-white/[0.08] rounded-bl-md"
                              }`}
                              style={isMe ? { backgroundColor: roomTheme.accent } : undefined}
                            >
                              {m.text}
                            </div>
                          </div>
                        );
                      })}
                      <div ref={chillChatEndRef} />
                    </>
                  )}
                </div>

                <form onSubmit={handleSendMessage} className="flex items-center gap-2 shrink-0">
                  <div className="relative flex-1">
                    <Input
                      type="text"
                      placeholder="Send a message…"
                      value={inputMsg}
                      onChange={(e) => setInputMsg(e.target.value)}
                      className="h-11 text-sm pl-4 pr-24 rounded-full bg-[#121622] border-white/[0.1] text-white placeholder:text-[#7D8798]"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                      {EMOJI_LIST.slice(0, 3).map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => handleSendReaction(emoji)}
                          className="hover:scale-125 transition-transform text-sm cursor-pointer"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                  <Button
                    type="submit"
                    disabled={!inputMsg.trim()}
                    className="h-11 px-5 rounded-full text-white font-semibold text-xs cursor-pointer gap-1.5 shrink-0 disabled:opacity-45"
                    style={{ backgroundColor: roomTheme.accent }}
                  >
                    <span>Send</span>
                    <Send className="w-3.5 h-3.5" />
                  </Button>
                </form>
              </div>
            ) : roomMode === "GAME" ? (
              <div className="w-full h-full overflow-y-auto no-scrollbar">
                <GameStage
                  gameSession={activeGameSession}
                  isHost={isCurrentHost}
                  currentSocketId={currentSocketId}
                  onJoinGame={handleJoinGame}
                  onStartGame={handleStartGame}
                  onSubmitAnswer={handleSubmitAnswer}
                  onExitGame={handleStopActiveMedia}
                  onCreateGame={handleCreateGame}
                />
              </div>
            ) : isWatchingVideo ? (
              activeYtId ? (
                /* STAGE MODE 4A: YOUTUBE SYNCHRONIZED PLAYER */
                <div className="relative w-full h-full flex flex-col items-center justify-center bg-black group">
                  <div ref={ytContainerRef} className="w-full h-full" />
                  <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/65 backdrop-blur-md border border-white/[0.14] text-[12px] font-medium text-white z-20">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: roomTheme.accent }} />
                    <span>Synchronized Playback</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleStopActiveMedia}
                    className="absolute top-3.5 right-3.5 bg-black/70 hover:bg-rose-600 text-white text-xs font-medium px-3 py-1.5 rounded-full border border-white/[0.14] flex items-center gap-1.5 z-20 cursor-pointer transition-colors"
                  >
                    <X className="w-3.5 h-3.5" /> Stop Video
                  </button>
                  <div className="absolute bottom-3.5 left-3.5 bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-medium text-white flex items-center gap-2 z-10 border border-white/[0.12]">
                    <button
                      type="button"
                      onClick={handleTogglePlayPause}
                      className="w-7 h-7 rounded-full text-white flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
                      style={{ backgroundColor: roomTheme.accent }}
                    >
                      {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current ml-0.5" />}
                    </button>
                    <span>{isPlaying ? "Playing in sync" : "Paused"}</span>
                  </div>
                </div>
              ) : (
                /* STAGE MODE 4B: HTML5 SYNCHRONIZED PLAYER */
                <div className="relative w-full h-full flex flex-col items-center justify-center bg-black group">
                  <video
                    ref={syncPlayerRef}
                    src={activeVideoUrl}
                    onTimeUpdate={() => {
                      if (syncPlayerRef.current) {
                        setCurrentTime(syncPlayerRef.current.currentTime);
                      }
                    }}
                    onLoadedMetadata={() => {
                      if (syncPlayerRef.current) {
                        setDuration(syncPlayerRef.current.duration);
                      }
                    }}
                    onPlay={() => {
                      if (!isRemoteActionRef.current) {
                        setIsPlaying(true);
                        if (socketRef.current && roomCode) {
                          socketRef.current.emit("sync_player_action", { roomCode, action: "play", currentTime: syncPlayerRef.current?.currentTime });
                        }
                      }
                    }}
                    onPause={() => {
                      if (!isRemoteActionRef.current) {
                        setIsPlaying(false);
                        if (socketRef.current && roomCode) {
                          socketRef.current.emit("sync_player_action", { roomCode, action: "pause", currentTime: syncPlayerRef.current?.currentTime });
                        }
                      }
                    }}
                    className="w-full h-full object-contain"
                  />

                  <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/65 backdrop-blur-md border border-white/[0.14] text-[12px] font-medium text-white z-20">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: roomTheme.accent }} />
                    <span>Synchronized Playback</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleStopActiveMedia}
                    className="absolute top-3.5 right-3.5 bg-black/70 hover:bg-rose-600 text-white text-xs font-medium px-3 py-1.5 rounded-full border border-white/[0.14] flex items-center gap-1.5 z-20 cursor-pointer transition-colors"
                  >
                    <X className="w-3.5 h-3.5" /> Stop Video
                  </button>

                  <div className="absolute bottom-0 inset-x-0 px-4 py-3.5 bg-gradient-to-t from-black/90 via-black/45 to-transparent flex items-center gap-3 text-white">
                    <button
                      type="button"
                      onClick={handleTogglePlayPause}
                      aria-label={isPlaying ? "Pause video" : "Play video"}
                      className="w-9 h-9 rounded-full bg-white text-[#0B0D12] flex items-center justify-center hover:scale-105 transition-transform cursor-pointer shrink-0"
                    >
                      {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                    </button>

                    <span className="text-xs font-mono tabular-nums text-neutral-200 shrink-0">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </span>

                    <input
                      type="range"
                      min={0}
                      max={duration || 100}
                      step={0.1}
                      value={currentTime}
                      onChange={handleSeek}
                      aria-label="Playback position"
                      className="flex-1 h-1.5 bg-white/25 rounded-full appearance-none cursor-pointer"
                      style={{ accentColor: roomTheme.accent }}
                    />
                  </div>
                </div>
              )
            ) : (roomMode === "SCREEN_SHARE" && isScreenSharing) ? (
              /* STAGE MODE 2: LOCAL SCREEN SHARE STAGE */
              <div className="relative w-full h-full flex items-center justify-center bg-black">
                <video
                  ref={(el) => {
                    screenVideoRef.current = el;
                    if (el && screenStreamRef.current && el.srcObject !== screenStreamRef.current) {
                      el.muted = true;
                      el.srcObject = screenStreamRef.current;
                      el.play().catch(() => {});
                    }
                  }}
                  autoPlay
                  playsInline
                  muted={true}
                  className="w-full h-full object-contain"
                />
                <div className="absolute top-3.5 left-3.5 bg-black/70 backdrop-blur-md border border-white/[0.14] text-white text-xs font-medium px-3 py-1.5 rounded-full flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                  <span>Sharing Screen Live</span>
                </div>
                <button
                  type="button"
                  onClick={handleStopActiveMedia}
                  className="absolute top-3.5 right-3.5 bg-rose-600/90 hover:bg-rose-600 text-white text-xs font-medium px-3 py-1.5 rounded-full flex items-center gap-1.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" /> Stop Sharing
                </button>
              </div>
            ) : (roomMode === "SCREEN_SHARE" && remoteScreenActive && remotePresenterSocketId && remotePresenterSocketId !== currentSocketId) ? (
              /* STAGE MODE 3: REMOTE SCREEN SHARE STAGE */
              <div className="relative w-full h-full flex items-center justify-center bg-black overflow-hidden">
                <video
                  ref={(el) => {
                    remoteScreenVideoRef.current = el;
                    if (el) {
                      el.muted = true;
                      const s = remoteScreenStream || remoteScreenStreamRef.current || null;
                      if (s && el.srcObject !== s) {
                        el.srcObject = s;
                        el.play().catch(() => {});
                      }
                    }
                  }}
                  autoPlay
                  playsInline
                  muted={true}
                  onLoadedMetadata={(e) => {
                    const v = e.currentTarget;
                    v.muted = true;
                    v.play().catch(() => {});
                  }}
                  onCanPlay={(e) => {
                    const v = e.currentTarget;
                    v.muted = true;
                    v.play().catch(() => {});
                  }}
                  onPlaying={() => {
                    setScreenConnectionStatus("connected");
                  }}
                  className={`w-full h-full object-contain transition-opacity duration-300 ${
                    screenConnectionStatus === "connected" ? "opacity-100" : "opacity-0"
                  }`}
                />

                {screenConnectionStatus === "connecting" && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#0B0E15]/85 text-[#CBD2DF] z-10">
                    <div
                      className="w-9 h-9 border-2 border-t-transparent rounded-full animate-spin"
                      style={{ borderColor: roomTheme.accent, borderTopColor: "transparent" }}
                    />
                    <span className="text-sm font-medium">Connecting to shared screen…</span>
                  </div>
                )}

                {screenConnectionStatus === "ended" && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0B0E15]/92 text-[#969CAB] z-10">
                    <Monitor className="w-10 h-10 opacity-50" />
                    <span className="text-sm font-medium">Screen sharing has ended.</span>
                  </div>
                )}

                {screenConnectionStatus === "unavailable" && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0B0E15]/92 text-amber-300 z-10">
                    <AlertTriangle className="w-10 h-10 opacity-80" />
                    <span className="text-sm font-medium">Unable to receive the shared screen. Waiting for reconnection…</span>
                  </div>
                )}

                <div className="absolute top-3.5 left-3.5 bg-black/70 backdrop-blur-md border border-white/[0.14] text-white text-xs font-medium px-3 py-1.5 rounded-full flex items-center gap-2 z-20">
                  <Tv className="w-3.5 h-3.5" style={{ color: roomTheme.accent }} />
                  <span>
                    {screenConnectionStatus === "connecting"
                      ? `Connecting to ${remotePresenterName}’s Screen…`
                      : `Viewing ${remotePresenterName}’s Screen`}
                  </span>
                </div>
              </div>
            ) : (
              /* STAGE MODE 5: ADAPTIVE PARTICIPANT STAGE / REFINED EMPTY LOUNGE */
              (() => {
                if (pinnedSocketId) {
                  const pinnedUser = participants.find(p => p.socketId === pinnedSocketId);
                  const isLocal = pinnedSocketId === currentSocketId;
                  const stream = isLocal
                    ? (localStream || mediaStreamRef.current)
                    : (pinnedUser?.id ? remoteStreamsMap.get(pinnedUser.id) : undefined) || remoteStreamsMap.get(pinnedSocketId) || null;
                  return (
                    <div className="w-full h-full p-3 flex flex-col items-center justify-center relative">
                      <div className="w-full h-full max-w-5xl rounded-2xl overflow-hidden shadow-2xl bg-black relative">
                        <ParticipantTile
                          id={pinnedSocketId}
                          name={pinnedUser?.name || "Pinned Participant"}
                          isHost={Boolean(pinnedUser?.isHost)}
                          isLocal={isLocal}
                          micOn={Boolean(pinnedUser?.micOn)}
                          videoOn={Boolean(pinnedUser?.videoOn)}
                          isSpeaking={Boolean(pinnedUser?.micOn && (speakingSocketIds.has(pinnedSocketId) || (pinnedUser?.id && speakingSocketIds.has(pinnedUser.id))))}
                          stream={stream}
                          className="w-full h-full"
                        />
                        <button
                          type="button"
                          onClick={() => setPinnedSocketId(null)}
                          className="absolute top-3 right-3 bg-black/75 hover:bg-black text-white text-xs font-medium px-3 py-1.5 rounded-full border border-white/[0.12] flex items-center gap-1.5 z-20 cursor-pointer"
                        >
                          <Pin className="w-3.5 h-3.5" style={{ color: roomTheme.accent }} /> Unpin
                        </button>
                      </div>
                    </div>
                  );
                }

                // Single-participant empty room gets a lush atmospheric lounge prompt + quick video launcher
                if (participants.length <= 1 && !videoOn) {
                  return (
                    <div className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden p-6 text-center">
                      <img
                        src={watchSceneBackdrop}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover object-center opacity-35 scale-[1.02] pointer-events-none select-none"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background: `radial-gradient(ellipse 75% 65% at 50% 45%, ${roomTheme.accentSoft} 0%, rgba(10,12,18,0.82) 68%, rgba(9,11,16,0.95) 100%)`,
                        }}
                      />
                      <div className="relative z-10 max-w-lg space-y-5">
                        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/50 border border-white/[0.12] backdrop-blur-md text-[12px] text-[#E5E9F2]">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          <span>Room ready · Waiting for friends</span>
                        </span>
                        <h1 className="font-display font-semibold tracking-[-0.03em] text-2xl sm:text-4xl text-white text-balance">
                          Start watching together or turn on your camera.
                        </h1>
                        <form
                          onSubmit={handleLoadVideo}
                          className="flex flex-col sm:flex-row gap-2 p-1.5 rounded-2xl bg-[#0D1018]/90 border border-white/[0.12] backdrop-blur-xl shadow-2xl"
                        >
                          <div className="relative flex-1 min-w-0">
                            <LinkIcon className="w-3.5 h-3.5 text-[#969CAB] absolute left-3 top-1/2 -translate-y-1/2" />
                            <Input
                              type="text"
                              placeholder="Paste YouTube or MP4 URL…"
                              value={videoUrlInput}
                              onChange={(e) => setVideoUrlInput(e.target.value)}
                              className="h-10 text-xs sm:text-sm pl-8 bg-transparent border-0 text-white placeholder:text-[#7D8798] focus-visible:ring-0"
                            />
                          </div>
                          <Button
                            type="submit"
                            className="h-10 px-5 rounded-xl text-white text-xs sm:text-sm font-semibold cursor-pointer shrink-0"
                            style={{ backgroundColor: roomTheme.accent }}
                          >
                            Watch Together
                          </Button>
                        </form>
                        <div className="flex flex-wrap items-center justify-center gap-1.5">
                          {SAMPLE_VIDEOS.map((sample) => (
                            <button
                              key={sample.id}
                              type="button"
                              onClick={() => {
                                setActiveVideoUrl(sample.url);
                                setVideoUrlInput(sample.url);
                                setRoomMode("WATCH");
                                showToast(`Loaded stream: ${sample.title}`);
                                if (socketRef.current && roomCode) {
                                  socketRef.current.emit("sync_video", { roomCode, videoUrl: sample.url, videoId: "" });
                                }
                              }}
                              className="px-3 py-1 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-[#E5E9F2] text-[12px] font-medium backdrop-blur-md transition-colors cursor-pointer"
                            >
                              {sample.title}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                }

                // Multi-participant balanced adaptive grid (1–10, zero orphan holes)
                return (
                  <AdaptiveParticipantGrid
                    participants={participants}
                    currentSocketId={currentSocketId}
                    localStream={localStream || mediaStreamRef.current}
                    remoteStreamsMap={remoteStreamsMap}
                    speakingSocketIds={speakingSocketIds}
                    onSelectParticipant={setPopoverParticipant}
                    onRetryVideo={handleRetryPeerVideo}
                  />
                );
              })()
            )}

            {/* DRAGGABLE PIP Thumbnail */}
            {videoOn && (isScreenSharing || remoteScreenActive || Boolean(activeVideoUrl) || roomMode !== "VC") && (
              <DraggablePip
                initialClass="bottom-16 right-4 w-48 h-32 rounded-2xl border overflow-hidden shadow-2xl bg-black"
                style={{ borderColor: roomTheme.accent }}
                label={isCurrentHost ? "You (Host)" : `${sessionStorage.getItem(`ratri_name_${(roomCode || "").toUpperCase()}`) || "You"} (You)`}
              >
                <video
                  ref={(el) => {
                    const stream = localStream || mediaStreamRef.current;
                    if (el && stream && el.srcObject !== stream) {
                      el.srcObject = stream;
                      el.play().catch(err => console.error("Local PIP error", err));
                    }
                  }}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover transform -scale-x-100 pointer-events-none"
                />
              </DraggablePip>
            )}
              </div>

              {roomCharacter === "on" && (
                <div className="hidden sm:block">
                  <PlayerEdgeGrips
                    accentColor={roomTheme.accent}
                    size="room"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Inline Camera / Microphone Recovery Bar (busy, denied, disconnected, retry, switch device) */}
          {(cameraError || micError) && (
            <div
              role="alert"
              className="shrink-0 flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-2xl bg-[#151822]/95 border border-amber-400/30 backdrop-blur-xl text-[12px] text-[#F7F7FA]"
            >
              <div className="flex items-center gap-2 min-w-0">
                <AlertCircle className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                <span className="truncate">{cameraError?.message || micError?.message}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {cameraError && videoDevices.length > 1 && (
                  <select
                    aria-label="Select another camera"
                    value={selectedCameraId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setSelectedCameraId(nextId);
                      toggleCamera(nextId, true);
                    }}
                    className="h-7 px-2 rounded-lg bg-[#0B0E15] border border-white/[0.15] text-[11px] text-white cursor-pointer"
                  >
                    <option value="">Default camera</option>
                    {videoDevices.map((d, idx) => (
                      <option key={d.deviceId || idx} value={d.deviceId}>
                        {d.label || `Camera ${idx + 1}`}
                      </option>
                    ))}
                  </select>
                )}
                {cameraError && (
                  <button
                    type="button"
                    onClick={() => toggleCamera(undefined, true)}
                    className="h-7 px-2.5 rounded-lg text-[11px] font-medium text-white inline-flex items-center gap-1 cursor-pointer"
                    style={{ backgroundColor: roomTheme.accent }}
                  >
                    <RefreshCw className="w-3 h-3" />
                    Retry
                  </button>
                )}
                {!cameraError && micError && (
                  <button
                    type="button"
                    onClick={() => toggleMic()}
                    className="h-7 px-2.5 rounded-lg text-[11px] font-medium text-white inline-flex items-center gap-1 cursor-pointer"
                    style={{ backgroundColor: roomTheme.accent }}
                  >
                    <RefreshCw className="w-3 h-3" />
                    Retry
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Dismiss media alert"
                  onClick={() => {
                    setCameraError(null);
                    setMicError(null);
                  }}
                  className="w-6 h-6 rounded-md flex items-center justify-center text-[#969CAB] hover:text-white hover:bg-white/[0.08] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Bottom Bar: Now Watching Pill + Centered Floating Control Dock */}
          <div className="shrink-0 flex items-center justify-between gap-3 pt-0.5">
            {/* Left: Compact Now Watching indicator when video active */}
            <div className="hidden lg:flex w-60 min-w-0 shrink-0">
              {isWatchingVideo ? (
                <button
                  type="button"
                  onClick={() => setShowUrlBar((v) => !v)}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-[#10131C]/90 hover:bg-[#161A26] border border-white/[0.09] backdrop-blur-xl text-left transition-colors cursor-pointer"
                >
                  <img
                    src={watchSceneBackdrop}
                    alt=""
                    aria-hidden="true"
                    className="w-9 h-9 rounded-lg object-cover shrink-0 ring-1 ring-white/10"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="block text-[10px] text-[#969CAB]">Now Watching</span>
                    <span className="block text-[12px] font-semibold text-white truncate">
                      {nowWatchingTitle}
                    </span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-[#969CAB] shrink-0" />
                </button>
              ) : (
                <div className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-[#10131C]/70 border border-white/[0.06] text-[12px] text-[#969CAB]">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>Ready to hang out</span>
                </div>
              )}
            </div>

            {/* Center: Tactile Floating Circular Control Dock */}
            <div className="relative mx-auto flex items-center gap-2 px-3 py-2 rounded-full bg-[#10131C]/92 border border-white/[0.1] backdrop-blur-xl shadow-[0_18px_50px_-14px_rgba(0,0,0,0.85)]">
              {isChillMode ? (
                <>
                  <button
                    type="button"
                    onClick={() => setShowChillModal(true)}
                    className="h-10 px-4 rounded-full bg-amber-400 text-[#0B0D12] hover:bg-amber-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5 fill-current" />
                    <span>Next Partner</span>
                  </button>
                  <div className="flex items-center gap-1 pl-1">
                    {EMOJI_LIST.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => handleSendReaction(emoji)}
                        className="w-9 h-9 rounded-full hover:bg-white/[0.08] flex items-center justify-center text-base transition-transform hover:scale-110 active:scale-95 cursor-pointer"
                        title={`Send ${emoji}`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={toggleMic}
                    disabled={micBusy}
                    aria-label={micBusy ? "Updating microphone…" : micOn ? "Mute microphone" : "Unmute microphone"}
                    title={micBusy ? "Updating microphone…" : micOn ? "Mute" : "Unmute"}
                    className="w-11 h-11 rounded-full flex items-center justify-center text-white transition-[background-color,transform] duration-150 hover:scale-105 active:scale-95 cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                    style={{
                      backgroundColor: micOn ? "rgba(255,255,255,0.12)" : roomTheme.accent,
                      border: micOn ? "1px solid rgba(255,255,255,0.16)" : "1px solid transparent",
                    }}
                  >
                    {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleCamera()}
                    disabled={cameraBusy}
                    aria-label={cameraBusy ? "Starting camera…" : videoOn ? "Turn camera off" : "Turn camera on"}
                    title={cameraBusy ? "Starting camera…" : videoOn ? "Camera Off" : "Camera On"}
                    className={`w-11 h-11 rounded-full flex items-center justify-center border transition-[background-color,transform] duration-150 hover:scale-105 active:scale-95 cursor-pointer disabled:opacity-60 disabled:cursor-wait ${
                      videoOn
                        ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-300"
                        : cameraError
                        ? "bg-amber-500/15 border-amber-400/40 text-amber-300"
                        : "bg-white/[0.06] hover:bg-white/[0.12] border-white/[0.1] text-[#E5E9F2]"
                    }`}
                  >
                    {videoOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={toggleScreenShare}
                    aria-label={isScreenSharing ? "Stop sharing screen" : "Share screen"}
                    title={isScreenSharing ? "Stop Sharing" : "Share Screen"}
                    className={`w-11 h-11 rounded-full flex items-center justify-center border transition-[background-color,transform] duration-150 hover:scale-105 active:scale-95 cursor-pointer ${
                      isScreenSharing
                        ? "bg-rose-500/25 border-rose-400/45 text-rose-200"
                        : "bg-white/[0.06] hover:bg-white/[0.12] border-white/[0.1] text-[#E5E9F2]"
                    }`}
                  >
                    {isScreenSharing ? <StopCircle className="w-4 h-4" /> : <Monitor className="w-4 h-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowGameSelector(true)}
                    aria-label="Open games"
                    title="Games"
                    className="w-11 h-11 rounded-full flex items-center justify-center border bg-white/[0.06] hover:bg-white/[0.12] border-white/[0.1] text-[#E5E9F2] transition-[background-color,transform] duration-150 hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <Gamepad2 className="w-4 h-4" />
                  </button>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowReactionsPopover((v) => !v)}
                      aria-label="Open reactions picker"
                      title="Reactions"
                      className={`w-11 h-11 rounded-full flex items-center justify-center border transition-[background-color,transform] duration-150 hover:scale-105 active:scale-95 cursor-pointer ${
                        showReactionsPopover
                          ? "bg-white/[0.16] border-white/30 text-white"
                          : "bg-white/[0.06] hover:bg-white/[0.12] border-white/[0.1] text-[#E5E9F2]"
                      }`}
                    >
                      <Smile className="w-4 h-4" />
                    </button>

                    {showReactionsPopover && (
                      <div
                        role="menu"
                        aria-label="Send reaction"
                        className="absolute bottom-14 left-1/2 -translate-x-1/2 flex items-center gap-1 p-1.5 rounded-full bg-[#121622]/95 border border-white/[0.14] backdrop-blur-xl shadow-2xl z-40 animate-in fade-in zoom-in-95 duration-150"
                      >
                        {EMOJI_LIST.map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => {
                              handleSendReaction(emoji);
                              setShowReactionsPopover(false);
                            }}
                            className="w-9 h-9 rounded-full hover:bg-white/[0.1] flex items-center justify-center text-lg transition-transform hover:scale-115 active:scale-95 cursor-pointer"
                            title={`Send ${emoji}`}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Right spacer balances the Now Watching pill on desktop */}
            <div className="hidden lg:block w-60 shrink-0" aria-hidden="true" />
          </div>
        </main>

        {/* Right Lounge Sidebar: Participants Card + Tabbed Chat/Reactions Card */}
        {showChat && !isChillMode && (
          <aside className="fixed lg:relative right-3 lg:right-0 top-[4.5rem] lg:top-0 bottom-3 lg:bottom-0 w-[calc(100vw-1.5rem)] max-w-[340px] lg:w-[320px] xl:w-[336px] shrink-0 z-30 lg:z-10 flex flex-col gap-3 overflow-hidden">

            {/* Participants Card */}
            <div className="rounded-2xl bg-[#10131C]/92 border border-white/[0.08] backdrop-blur-xl p-3 space-y-2.5 shrink-0 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.8)]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[13px] font-semibold text-white">
                  <Users className="w-4 h-4" style={{ color: roomTheme.accent }} />
                  <span>Participants ({participants.length})</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowInviteDialog(true)}
                    className="h-7 px-2.5 rounded-full bg-white/[0.07] hover:bg-white/[0.13] border border-white/[0.1] text-[11px] font-medium text-white inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <UserPlus className="w-3 h-3" />
                    <span>Invite</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowChat(false)}
                    aria-label="Close sidebar"
                    className="lg:hidden w-7 h-7 rounded-full flex items-center justify-center text-[#969CAB] hover:text-white hover:bg-white/[0.08] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 max-h-[196px] overflow-y-auto no-scrollbar">
                {participants.map((p) => {
                  const isLocal = p.socketId === currentSocketId;
                  const stream = isLocal
                    ? (localStream || mediaStreamRef.current)
                    : remoteStreamsMap.get(p.id) || remoteStreamsMap.get(p.socketId) || null;
                  return (
                    <div
                      key={p.id || p.socketId}
                      onClick={() => setPopoverParticipant(p)}
                      className="cursor-pointer aspect-[16/10] rounded-xl overflow-hidden"
                    >
                      <ParticipantTile
                        id={p.socketId}
                        name={p.name}
                        isHost={p.isHost}
                        isLocal={isLocal}
                        micOn={p.micOn}
                        videoOn={p.videoOn}
                        isSpeaking={Boolean(p.micOn && (speakingSocketIds.has(p.socketId) || (p.id && speakingSocketIds.has(p.id))))}
                        stream={stream}
                        compact={true}
                        className="w-full h-full rounded-xl"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Chat / Reactions Tabbed Panel */}
            <div className="flex-1 min-h-0 rounded-2xl bg-[#10131C]/92 border border-white/[0.08] backdrop-blur-xl flex flex-col overflow-hidden shadow-[0_18px_50px_-24px_rgba(0,0,0,0.8)]">
              <div className="p-2 border-b border-white/[0.07] shrink-0">
                <div className="grid grid-cols-2 gap-1 p-0.5 rounded-full bg-white/[0.04]">
                  <button
                    type="button"
                    onClick={() => setSidebarTab("chat")}
                    className={`h-8 rounded-full text-[12px] font-medium flex items-center justify-center gap-1.5 transition-[background-color,color] duration-150 cursor-pointer ${
                      sidebarTab === "chat" ? "text-white" : "text-[#969CAB] hover:text-white"
                    }`}
                    style={sidebarTab === "chat" ? { backgroundColor: roomTheme.accent } : undefined}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Chat</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSidebarTab("reactions")}
                    className={`h-8 rounded-full text-[12px] font-medium flex items-center justify-center gap-1.5 transition-[background-color,color] duration-150 cursor-pointer ${
                      sidebarTab === "reactions" ? "text-white" : "text-[#969CAB] hover:text-white"
                    }`}
                    style={sidebarTab === "reactions" ? { backgroundColor: roomTheme.accent } : undefined}
                  >
                    <Smile className="w-3.5 h-3.5" />
                    <span>Reactions</span>
                  </button>
                </div>
              </div>

              {sidebarTab === "chat" ? (
                <>
                  <div
                    ref={chatContainerRef}
                    onScroll={handleChatScroll}
                    className="flex-1 min-h-0 p-3 overflow-y-auto overscroll-contain touch-pan-y space-y-2.5 no-scrollbar"
                  >
                    {messages.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center px-4 text-[#969CAB] gap-2">
                        <MessageSquare className="w-6 h-6 opacity-45" />
                        <p className="text-[13px] font-medium text-white/80">No messages yet</p>
                        <p className="text-[12px]">Say hello or drop a note while you watch.</p>
                      </div>
                    ) : (
                      messages.map((msg) => (
                        <div key={msg.id} className={msg.system ? "text-center my-2" : "flex items-start gap-2.5"}>
                          {msg.system ? (
                            <span className="inline-block text-[11px] text-[#969CAB] bg-white/[0.04] py-1 px-3 rounded-full border border-white/[0.06]">
                              {msg.text}
                            </span>
                          ) : (
                            <>
                              <div
                                className="w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-[11px] font-semibold text-white mt-0.5 ring-1 ring-white/10"
                                style={{
                                  background: `linear-gradient(135deg, ${roomTheme.accent} 0%, #312E81 100%)`,
                                }}
                              >
                                {(msg.sender || "P").charAt(0).toUpperCase()}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-baseline gap-2">
                                  <span className="text-[12px] font-semibold text-white truncate">{msg.sender}</span>
                                  <span className="text-[10px] font-mono tabular-nums text-[#7D8798] shrink-0">{msg.time}</span>
                                </div>
                                <p className="text-[13px] text-[#E5E9F2] leading-[1.45] break-words mt-0.5">
                                  {msg.text}
                                </p>
                              </div>
                            </>
                          )}
                        </div>
                      ))
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  <form onSubmit={handleSendMessage} className="p-2.5 border-t border-white/[0.07] flex items-center gap-2 shrink-0">
                    <Input
                      type="text"
                      placeholder="Send a message…"
                      value={inputMsg}
                      onChange={(e) => setInputMsg(e.target.value)}
                      className="h-10 text-[13px] rounded-xl bg-white/[0.05] border-white/[0.09] text-white placeholder:text-[#7D8798] focus-visible:border-white/30"
                    />
                    <button
                      type="submit"
                      disabled={!inputMsg.trim()}
                      aria-label="Send message"
                      className="w-10 h-10 rounded-xl text-white flex items-center justify-center shrink-0 transition-[opacity,transform] duration-150 active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      style={{ backgroundColor: roomTheme.accent }}
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex-1 p-4 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <p className="text-[12px] text-[#969CAB]">
                      Tap an emoji to send a live reaction across the stage.
                    </p>
                    <div className="grid grid-cols-3 gap-2.5">
                      {EMOJI_LIST.map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => handleSendReaction(emoji)}
                          className="h-14 rounded-2xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.08] text-2xl flex items-center justify-center transition-[background-color,transform] duration-150 hover:scale-105 active:scale-95 cursor-pointer"
                          title={`Send ${emoji}`}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                  <p className="text-[11px] text-[#7D8798]">
                    Reactions appear for everyone in the room.
                  </p>
                </div>
              )}
            </div>
          </aside>
        )}

        {/* Right-side Room Theme Drawer */}
        <RoomThemePanel
          isOpen={showThemePanel}
          activeThemeId={roomThemeId}
          activeTheme={roomTheme}
          onSelectTheme={setRoomThemeId}
          activeCharacter={roomCharacter}
          onSelectCharacter={setRoomCharacter}
          onClose={() => setShowThemePanel(false)}
        />
      </div>

      {/* Invite Link Dialog */}
      <RoomInviteDialog
        isOpen={showInviteDialog}
        roomCode={roomCode || ""}
        copied={copied}
        onCopy={handleCopyLink}
        onClose={() => setShowInviteDialog(false)}
      />

      {/* PARTICIPANT ACTION POPOVER MODAL */}
      {popoverParticipant && (
        <ParticipantPopover
          participant={popoverParticipant}
          isLocal={popoverParticipant.socketId === currentSocketId}
          isPinned={pinnedSocketId === popoverParticipant.socketId}
          onClose={() => setPopoverParticipant(null)}
          onTogglePin={(socketId) => {
            setPinnedSocketId(prev => (prev === socketId ? null : socketId));
            showToast(pinnedSocketId === socketId ? "Unpinned user view" : `Pinned ${popoverParticipant.name}'s stream`);
          }}
          onExpand={(participant) => {
            setExpandedParticipant(participant);
          }}
          onMuteParticipant={(targetSid) => {
            showToast(`Requested mute for participant (${targetSid.substring(0, 5)})`);
          }}
        />
      )}

      {/* ENLARGED PARTICIPANT VIEW MODAL */}
      {expandedParticipant && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setExpandedParticipant(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#10131C] border border-white/[0.12] w-full max-w-4xl h-[75vh] rounded-2xl p-4 flex flex-col justify-between relative shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h3 className="font-display font-semibold text-sm text-white">
                {expandedParticipant.name}
              </h3>
              <button
                type="button"
                onClick={() => setExpandedParticipant(null)}
                aria-label="Close expanded view"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#969CAB] hover:text-white hover:bg-white/[0.08] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 my-3 rounded-xl bg-black overflow-hidden relative flex items-center justify-center">
              <ParticipantTile
                id={expandedParticipant.socketId}
                name={expandedParticipant.name}
                isHost={expandedParticipant.isHost}
                isLocal={expandedParticipant.socketId === currentSocketId}
                micOn={expandedParticipant.micOn}
                videoOn={expandedParticipant.videoOn}
                isSpeaking={Boolean(expandedParticipant.micOn && (speakingSocketIds.has(expandedParticipant.socketId) || (expandedParticipant.id && speakingSocketIds.has(expandedParticipant.id))))}
                stream={
                  expandedParticipant.socketId === currentSocketId
                    ? (localStream || mediaStreamRef.current)
                    : (expandedParticipant.id ? remoteStreamsMap.get(expandedParticipant.id) : undefined) || remoteStreamsMap.get(expandedParticipant.socketId) || null
                }
                className="w-full h-full"
              />
            </div>
          </div>
        </div>
      )}

      {/* Game Selection Picker Modal */}
      <GameSelectionModal
        isOpen={showGameSelector}
        onClose={() => setShowGameSelector(false)}
        onSelectGame={(gameId) => handleCreateGame(gameId)}
      />

      {/* Random Chill Match Modal */}
      <ChillMatchModal
        isOpen={showChillModal}
        onClose={() => setShowChillModal(false)}
        onStartMatch={(name, topic, code) => {
          setShowChillModal(false);
          const targetCode = code || `CHILL-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
          navigate(`/r/${targetCode}?name=${encodeURIComponent(name)}&topic=${encodeURIComponent(topic)}`);
        }}
      />

    </div>
  );
}
