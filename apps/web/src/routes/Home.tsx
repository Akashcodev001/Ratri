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
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Ratri',
      url: getCanonicalUrl('/'),
      logo: `${SITE_URL}/favicon.svg`,
      description:
        'Independent open-source real-time social room platform for synchronized video watching, voice/video chat, screen sharing, and party games. Not affiliated with the ratri.app OTT streaming service.',
      sameAs: ['https://github.com/Akashcodev001/Ratri', 'https://github.com/Akashcodev001'],
      founder: { '@type': 'Person', name: 'Akash', url: 'https://github.com/Akashcodev001' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: 'Ratri',
      alternateName: 'Ratri Social Rooms',
      inLanguage: 'en',
      url: getCanonicalUrl('/'),
      description:
        'Free, open-source real-time social platform for synchronized watch parties, WebRTC voice and video chat, screen sharing, shared listening, and browser party games.',
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      '@id': `${SITE_URL}/#application`,
      name: 'Ratri',
      url: getCanonicalUrl('/'),
      description:
        'Browser-based real-time social room platform where friends watch synchronized videos, talk over voice and video, share screens, listen together, and play multiplayer games without signups or downloads. Not an OTT streaming service.',
      image: `${SITE_URL}/hero_showcase.jpg`,
      applicationCategory: 'SocialNetworkingApplication',
      operatingSystem: 'Web Browser (Windows, macOS, Linux, Android, iOS)',
      isAccessibleForFree: true,
      license: 'https://github.com/Akashcodev001/Ratri/blob/main/LICENSE',
      publisher: { '@id': `${SITE_URL}/#organization` },
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareSourceCode',
      '@id': `${SITE_URL}/#sourcecode`,
      name: 'Ratri',
      url: 'https://github.com/Akashcodev001/Ratri',
      codeRepository: 'https://github.com/Akashcodev001/Ratri',
      license: 'https://github.com/Akashcodev001/Ratri/blob/main/LICENSE',
      author: { '@id': `${SITE_URL}/#organization` },
      programmingLanguage: ['TypeScript', 'React', 'NestJS', 'JavaScript'],
      runtimePlatform: 'Node.js, Web Browser',
      description:
        'Open-source real-time social platform built with React 19, Vite, NestJS 12, Mongoose 9, Socket.IO, LiveKit, and WebRTC.',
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
        title="Ratri — Watch Together Online | Social Video Chat & Watch Parties"
        description="Ratri is a free, open-source social platform where friends watch videos together, video chat, share screens, listen together, and play games in browser rooms."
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
