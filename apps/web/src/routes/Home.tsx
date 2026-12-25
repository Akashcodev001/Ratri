import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ChillMatchModal } from "../components/ChillMatchModal";
import { SeoHead } from "../components/seo/SeoHead";
import { HeroSection, type HeroRoomMode } from "../components/hero";
import {
  ExperienceIntro,
  WatchTogetherSection,
  ListenTogetherSection,
  CommunicationShowcase,
  RealtimeChatSection,
  GamesSection,
  HowAndWhySections,
} from "../components/landing";
import { useLenisScroll } from "../components/landing/useLenisScroll";
import { api } from "../services/api";
import { prefetchRoomChunk } from "../App";
import { SITE_URL, getCanonicalUrl } from "../config/site";

export function Home() {
  const navigate = useNavigate();
  const [roomCode, setRoomCode] = useState("");
  const [roomName, setRoomName] = useState("");
  const [roomType, setRoomType] = useState<HeroRoomMode>("watch");
  const [showJoinForm, setShowJoinForm] = useState(false);

  const homeJsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Ratri',
      url: getCanonicalUrl('/'),
      description: 'Real-time social watch party & spatial voice lounge platform.',
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_URL}/r/{search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Ratri',
      url: SITE_URL,
      description: 'Watch synchronized videos, listen to music, play trivia games, and talk in real-time with friends.',
      applicationCategory: 'SocialNetworkingApplication',
      operatingSystem: 'All',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What is Ratri and what does the name mean?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Ratri (derived from the Sanskrit and Hindi word for night or the midnight lounge) is a real-time social room platform designed for friends to watch synchronized videos, listen to music, talk over WebRTC voice and video, and share screens together online.',
          },
        },
        {
          '@type': 'Question',
          name: 'Do I or my friends need an account to use Ratri?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'No. Ratri is built with a guest-first philosophy. Anyone can create an instant room in one second, share the room link or 6-character code with friends, and start watching or talking immediately with zero signups or software downloads.',
          },
        },
        {
          '@type': 'Question',
          name: 'How does video synchronization work on Ratri?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Ratri uses WebSocket signaling through Socket.IO to mirror video playback state across all connected participants. When the room host plays, pauses, or seeks in a video, the exact playback timestamp is synchronized across all peers in sub-second time.',
          },
        },
        {
          '@type': 'Question',
          name: 'Can I share my screen with audio on Ratri?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Ratri provides native in-browser WebRTC screen sharing. You can share your full screen, an application window, or a browser tab directly inside the room without installing external extensions.',
          },
        },
        {
          '@type': 'Question',
          name: 'Is Ratri an OTT movie streaming app or subscription service?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'No. Ratri is not an OTT streaming service, piracy platform, or movie download site. It is an interactive real-time social platform for synchronized watch parties, voice chat, and shared screen lounges.',
          },
        },
      ],
    },
  ];
  const [loading, setLoading] = useState(false);
  const [showChillModal, setShowChillModal] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const isCreatingRef = useRef(false);
  const mainRef = useRef<HTMLDivElement>(null);

  // Synced Lenis smooth scroll + GSAP ScrollTrigger cinematic reveals (landing route only)
  useLenisScroll(mainRef);

  // Background non-blocking pre-warmup ping to eliminate cold-start latency
  useEffect(() => {
    api.warmup();
  }, []);

  const handleCreateRoom = async () => {
    if (isCreatingRef.current || loading) return;

    if (roomType === "chill") {
      setShowChillModal(true);
      return;
    }

    isCreatingRef.current = true;
    prefetchRoomChunk();
    try {
      setLoading(true);
      setJoinError(null);
      const name = roomName.trim() || `${roomType.toUpperCase()} Lounge`;
      const room = await api.createRoom(name, roomType);
      navigate(`/r/${room.roomCode}`, {
        state: { initialRoom: room, isCreator: true }
      });
    } catch (err: any) {
      console.error("Failed to create room", err);
      setJoinError(err?.message || "Failed to create room. Please try again.");
    } finally {
      setLoading(false);
      isCreatingRef.current = false;
    }
  };

  const handleStartChillMatch = (displayName: string, topic: string, matchedRoomCode?: string) => {
    setShowChillModal(false);
    prefetchRoomChunk();
    const chillCode = matchedRoomCode || `CHILL-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    navigate(`/r/${chillCode}?name=${encodeURIComponent(displayName)}&topic=${encodeURIComponent(topic)}`);
  };

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoinError(null);
    if (roomCode.trim()) {
      try {
        setLoading(true);
        const code = roomCode.trim().toUpperCase();
        const room = await api.getRoom(code);
        navigate(`/r/${room.roomCode}`);
      } catch (err) {
        setJoinError("Room expired or does not exist.");
      } finally {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    const onTriggerCreate = () => {
      handleCreateRoom();
    };
    const onOpenJoin = () => {
      setShowJoinForm(true);
      setJoinError(null);
    };
    window.addEventListener("hero-trigger-create", onTriggerCreate);
    window.addEventListener("hero-open-join", onOpenJoin);
    return () => {
      window.removeEventListener("hero-trigger-create", onTriggerCreate);
      window.removeEventListener("hero-open-join", onOpenJoin);
    };
  });

  const handleRoomTypeChange = (mode: HeroRoomMode) => {
    setRoomType(mode);
    setJoinError(null);
    if (mode !== "chill") {
      setShowJoinForm(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col justify-between text-left">
      <SeoHead
        title="Ratri — Watch, Listen & Hang Out Together Online"
        description="Ratri is a real-time social room platform where friends can watch videos together, talk over voice or video, share screens, listen together, and hang out online."
        canonicalPath="/"
        jsonLd={homeJsonLd}
      />

      {/* Full-bleed Redesigned Hero Section */}
      <HeroSection
        roomType={roomType}
        onRoomTypeChange={handleRoomTypeChange}
        roomName={roomName}
        onRoomNameChange={setRoomName}
        roomCode={roomCode}
        onRoomCodeChange={setRoomCode}
        showJoinForm={showJoinForm}
        onToggleJoinForm={(open) => {
          setShowJoinForm(open);
          setJoinError(null);
        }}
        loading={loading}
        joinError={joinError}
        onCreateRoom={handleCreateRoom}
        onJoinRoom={handleJoinRoom}
      />

      {/* Below-the-fold full-bleed alternating dark/white experience */}
      <div ref={mainRef} className="w-full">
        <ExperienceIntro />
        <WatchTogetherSection onCreateWatchRoom={() => {
          setRoomType("watch");
          handleCreateRoom();
        }} />
        <ListenTogetherSection />
        <CommunicationShowcase />
        <RealtimeChatSection />
        <GamesSection onCreateRoom={handleCreateRoom} />
        <HowAndWhySections />
      </div>

      {/* Chill Chat Random Match Modal */}
      <ChillMatchModal
        isOpen={showChillModal}
        onClose={() => setShowChillModal(false)}
        onStartMatch={handleStartChillMatch}
      />

    </div>
  );
}
