import { useEffect, useState } from 'react';
import {
  Gamepad2,
  Headphones,
  Maximize2,
  MessageSquare,
  Mic,
  MicOff,
  MonitorUp,
  MoreHorizontal,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Send,
  Share2,
  Smile,
  Users,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { HeroRoomMode } from './HeroActions';
import watchSceneImg from '../../assets/ratri-watch-scene.webp';
import voiceSceneImg from '../../assets/ratri-voice-scene.webp';

interface HeroRatriPlayerProps {
  mode: HeroRoomMode;
  onModeChange?: (mode: HeroRoomMode) => void;
  onTriggerCreate?: () => void;
}

const TOTAL_SECONDS = 138; // 02:18

function formatTime(sec: number): string {
  const s = Math.max(0, Math.min(TOTAL_SECONDS, Math.floor(sec)));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

const PREVIEW_PARTICIPANTS = [
  { id: 'host', name: 'Host (You)', initials: 'H', bg: '#B91C47', mic: false, host: true },
  { id: 'riya', name: 'Riya', initials: 'R', bg: '#BE185D', mic: true, speaking: true },
  { id: 'aman', name: 'Aman', initials: 'A', bg: '#1D4ED8', mic: false },
  { id: 'neha', name: 'Neha', initials: 'N', bg: '#047857', mic: false },
];

const INITIAL_MESSAGES = [
  { id: 'm1', sender: 'Riya', time: '10:24', text: 'Great scene!' },
  { id: 'm2', sender: 'Aman', time: '10:25', text: 'Ready for next?' },
];

const MODE_META: Record<HeroRoomMode, { accent: string; badge: string; label: string; img: string }> = {
  watch: { accent: '#D81B48', badge: 'Synchronized Playback', label: 'Watch Together', img: watchSceneImg },
  talk: { accent: '#047857', badge: 'Live Voice & Video', label: 'Voice Lounge', img: voiceSceneImg },
  chill: { accent: '#6D28D9', badge: 'Shared Games & Lounge', label: 'Games', img: watchSceneImg },
};

/**
 * Real interactive HTML/React Ratri Room Player placed physically IN FRONT of
 * the 3D character (Layer 1, `z-10`) inside a refined dark-titanium tablet bezel.
 */
export function HeroRatriPlayer({ mode, onModeChange, onTriggerCreate }: HeroRatriPlayerProps) {
  const [playing, setPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(42);
  const [muted, setMuted] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [camOn, setCamOn] = useState(true);
  const [activeTab, setActiveTab] = useState<'chat' | 'reactions'>('chat');
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [burstEmoji, setBurstEmoji] = useState<string | null>(null);

  const meta = MODE_META[mode];

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setElapsed((prev) => (prev >= TOTAL_SECONDS ? 0 : prev + 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [playing]);

  const progressPct = (elapsed / TOTAL_SECONDS) * 100;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    setMessages((prev) => [
      ...prev.slice(-2),
      { id: String(Date.now()), sender: 'You', time: 'Now', text: trimmed },
    ]);
    setDraft('');
  };

  const triggerEmoji = (emoji: string) => {
    setBurstEmoji(emoji);
    window.setTimeout(() => setBurstEmoji(null), 1100);
  };

  return (
    <div
      className="relative w-full rounded-[22px] sm:rounded-[26px] p-[5px] sm:p-[7px] bg-[#0B0D14] select-none"
      style={{
        border: `1.5px solid color-mix(in srgb, ${meta.accent} 55%, rgba(255,255,255,0.16))`,
        boxShadow: '0 28px 70px -24px rgba(0,0,0,0.92), inset 0 1px 0 rgba(255,255,255,0.2)',
      }}
    >
      {/* Inner Glass Screen */}
      <div className="rounded-[17px] sm:rounded-[20px] bg-[#0A0D14] border border-white/[0.06] overflow-hidden flex flex-col">
        {/* Top Tablet Room Bar */}
        <div className="flex items-center justify-between gap-2 px-2.5 sm:px-3.5 py-2 border-b border-white/[0.06] bg-[#0D1018]/95">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-6 h-6 rounded-lg flex items-center justify-center text-white font-display font-bold text-xs shrink-0 shadow-sm"
              style={{ backgroundColor: meta.accent }}
            >
              R
            </span>
            <span className="font-display font-semibold text-white text-[12px] sm:text-[13px] tracking-tight">
              Ratri
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/[0.05] text-[11px] text-[#CBD2DF] font-mono shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>Preview</span>
            </span>
          </div>

          <nav aria-label="Player mode preview" className="hidden sm:flex items-center gap-0.5 p-0.5 rounded-full bg-white/[0.04] border border-white/[0.07]">
            {(
              [
                { id: 'watch', label: 'Watch', Icon: Play },
                { id: 'talk', label: 'Listen', Icon: Headphones },
                { id: 'chill', label: 'Games', Icon: Gamepad2 },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onModeChange?.(id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  style={
                    active
                      ? { backgroundColor: `${meta.accent}33`, color: '#FFFFFF', boxShadow: `inset 0 0 0 1px ${meta.accent}` }
                      : { color: '#969CAB' }
                  }
                >
                  <Icon className="w-2.5 h-2.5" />
                  <span className="hidden md:inline">{label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="hidden md:inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white/[0.05] text-[11px] text-[#E5E9F2]">
              <Users className="w-3 h-3" />4
            </span>
            <button
              type="button"
              onClick={onTriggerCreate}
              aria-label="Open a live room"
              className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-[11px] text-white cursor-pointer transition-colors"
            >
              <Share2 className="w-2.5 h-2.5" />
              <span className="hidden md:inline">Share</span>
            </button>
            <button
              type="button"
              onClick={onTriggerCreate}
              className="px-2.5 py-1 rounded-full text-[11px] font-semibold text-white cursor-pointer transition-transform active:scale-95"
              style={{ backgroundColor: meta.accent }}
            >
              Start
            </button>
          </div>
        </div>

        {/* Body Grid: Video Stage + Compact Right Lounge */}
        <div className="grid grid-cols-12 gap-2 sm:gap-2.5 p-2 sm:p-2.5">
          {/* Left: Synchronized Media Viewport */}
          <div className="col-span-12 sm:col-span-8 flex flex-col gap-2 min-w-0">
            <div
              className="relative aspect-[16/9.6] rounded-xl overflow-hidden bg-[#0E111A]"
              style={{
                border: `1.5px solid color-mix(in srgb, ${meta.accent} 58%, transparent)`,
                boxShadow: '0 12px 28px -12px rgba(0,0,0,0.65)',
              }}
            >
              <img
                src={meta.img}
                alt="Synchronized watch party preview"
                className={`w-full h-full object-cover transition-transform duration-700 ${playing ? 'scale-[1.015]' : 'scale-100'}`}
                draggable={false}
              />

              {/* Subtle playback scrim */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
                style={{ background: 'linear-gradient(180deg, transparent 0%, rgba(9,11,16,0.92) 100%)' }}
              />

              {/* Top-left sync status badge */}
              <div className="absolute top-2 left-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[12px] font-medium text-white">
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: meta.accent }} />
                <span>{meta.badge}</span>
              </div>

              {/* Floating Emoji Burst */}
              {burstEmoji && (
                <div className="pointer-events-none absolute right-6 bottom-14 text-3xl animate-float-up">
                  {burstEmoji}
                </div>
              )}

              {/* Bottom Playback Controls */}
              <div className="absolute inset-x-2 bottom-2 flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? 'Pause preview' : 'Play preview'}
                  className="w-7 h-7 rounded-full bg-white text-[#0B0D12] flex items-center justify-center shrink-0 hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                >
                  {playing ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current ml-0.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setElapsed((s) => Math.max(0, s - 10))}
                  aria-label="Back 10 seconds"
                  className="hidden sm:flex w-6 h-6 rounded-full bg-black/45 hover:bg-black/70 text-white/90 items-center justify-center cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setElapsed((s) => Math.min(TOTAL_SECONDS, s + 10))}
                  aria-label="Forward 10 seconds"
                  className="hidden sm:flex w-6 h-6 rounded-full bg-black/45 hover:bg-black/70 text-white/90 items-center justify-center cursor-pointer"
                >
                  <RotateCw className="w-3 h-3" />
                </button>

                <div className="flex-1 flex flex-col gap-0.5 min-w-0">
                  <input
                    type="range"
                    min={0}
                    max={TOTAL_SECONDS}
                    value={elapsed}
                    onChange={(e) => setElapsed(Number(e.target.value))}
                    aria-label="Playback position"
                    className="w-full h-1 rounded-full appearance-none cursor-pointer"
                    style={{
                      background: `linear-gradient(90deg, ${meta.accent} ${progressPct}%, rgba(255,255,255,0.22) ${progressPct}%)`,
                      accentColor: meta.accent,
                    }}
                  />
                  <div className="text-[11px] text-white/90 font-mono tabular-nums">
                    {formatTime(elapsed)} / {formatTime(TOTAL_SECONDS)}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? 'Unmute preview' : 'Mute preview'}
                  className="w-6 h-6 rounded-full bg-black/45 hover:bg-black/70 text-white/90 flex items-center justify-center cursor-pointer"
                >
                  {muted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                </button>
                <span className="hidden sm:flex w-6 h-6 rounded-full bg-black/45 text-white/75 items-center justify-center">
                  <Maximize2 className="w-3 h-3" />
                </span>
              </div>
            </div>

            {/* Bottom Control Dock */}
            <div className="flex items-center justify-between gap-2">
              <div className="hidden sm:flex items-center gap-2 px-2 py-1 rounded-xl bg-white/[0.04] min-w-0">
                <img src={meta.img} alt="" loading="lazy" className="w-7 h-5 rounded object-cover shrink-0" />
                <div className="min-w-0 leading-tight">
                  <div className="text-[11px] font-medium text-white truncate">Late-night lounge</div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 mx-auto sm:mx-0 px-2 py-1 rounded-full bg-[#121622]/90 border border-white/[0.09]">
                <button
                  type="button"
                  onClick={() => setMicOn((v) => !v)}
                  aria-label={micOn ? 'Mute microphone' : 'Unmute microphone'}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-white cursor-pointer transition-transform active:scale-95"
                  style={{ backgroundColor: micOn ? 'rgba(16,185,129,0.22)' : meta.accent }}
                >
                  {micOn ? <Mic className="w-3.5 h-3.5 text-emerald-300" /> : <MicOff className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setCamOn((v) => !v)}
                  aria-label={camOn ? 'Turn camera off' : 'Turn camera on'}
                  className="w-7 h-7 rounded-full flex items-center justify-center bg-white/[0.07] hover:bg-white/[0.14] text-white cursor-pointer"
                >
                  {camOn ? <Video className="w-3.5 h-3.5" /> : <VideoOff className="w-3.5 h-3.5 text-rose-300" />}
                </button>
                <button
                  type="button"
                  aria-label="Share screen preview"
                  onClick={onTriggerCreate}
                  className="w-7 h-7 rounded-full flex items-center justify-center bg-white/[0.07] hover:bg-white/[0.14] text-white cursor-pointer"
                >
                  <MonitorUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Games preview"
                  onClick={() => onModeChange?.('chill')}
                  className="w-7 h-7 rounded-full flex items-center justify-center bg-white/[0.07] hover:bg-white/[0.14] text-white cursor-pointer"
                >
                  <Gamepad2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Send reaction"
                  onClick={() => triggerEmoji('🔥')}
                  className="w-7 h-7 rounded-full flex items-center justify-center bg-white/[0.07] hover:bg-white/[0.14] text-white cursor-pointer"
                >
                  <Smile className="w-3.5 h-3.5" />
                </button>
                <span className="hidden sm:flex w-7 h-7 rounded-full items-center justify-center bg-white/[0.05] text-[#969CAB]">
                  <MoreHorizontal className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </div>

          {/* Right: Participants Mini-Grid + Live Chat */}
          <div className="hidden sm:flex col-span-4 flex-col gap-2 min-w-0">
            <div className="rounded-xl bg-[#10131D] p-2 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-semibold text-white">
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3 h-3" style={{ color: meta.accent }} />
                  Room (4)
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {PREVIEW_PARTICIPANTS.map((p) => (
                  <div
                    key={p.id}
                    className="relative rounded-lg aspect-[4/2.8] bg-[#161B28] flex flex-col items-center justify-center border"
                    style={{
                      borderColor: p.speaking ? meta.accent : 'rgba(255,255,255,0.07)',
                    }}
                  >
                    <div
                      className="w-6 h-6 rounded-full text-white text-[11px] font-semibold flex items-center justify-center"
                      style={{ backgroundColor: p.bg }}
                    >
                      {p.initials}
                    </div>
                    <span className="sr-only">{p.name}</span>
                    <span className="absolute bottom-0.5 right-1">
                      {p.mic ? (
                        <Mic className="w-2.5 h-2.5 text-emerald-400" />
                      ) : (
                        <MicOff className="w-2.5 h-2.5 text-rose-400" />
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex-1 rounded-xl bg-[#10131D] p-2 flex flex-col gap-1.5 min-h-0">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('chat')}
                  className="flex-1 py-1 rounded-full text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
                  style={
                    activeTab === 'chat'
                      ? { backgroundColor: meta.accent, color: '#FFFFFF' }
                      : { color: '#CBD2DF' }
                  }
                >
                  <MessageSquare className="w-2.5 h-2.5" />
                  Chat
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('reactions')}
                  className="flex-1 py-1 rounded-full text-[11px] font-semibold cursor-pointer"
                  style={
                    activeTab === 'reactions'
                      ? { backgroundColor: meta.accent, color: '#FFFFFF' }
                      : { color: '#CBD2DF' }
                  }
                >
                  React
                </button>
              </div>

              {activeTab === 'chat' ? (
                <>
                  <div className="flex-1 space-y-1 overflow-hidden">
                    {messages.map((m) => (
                      <div key={m.id} className="text-[11px] leading-snug">
                        <span className="font-semibold text-white">{m.sender}</span>{' '}
                        <span className="text-[#CBD2DF] truncate">{m.text}</span>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleSend} className="flex items-center gap-1">
                    <input
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder="Say hi…"
                      aria-label="Preview chat message"
                      className="flex-1 min-w-0 h-7 px-2 rounded-lg bg-[#090C12] border border-white/[0.1] text-[11px] text-white placeholder:text-[#969CAB] focus:outline-none focus:border-white/30"
                    />
                    <button
                      type="submit"
                      aria-label="Send preview message"
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0 cursor-pointer"
                      style={{ backgroundColor: meta.accent }}
                    >
                      <Send className="w-3 h-3" />
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex-1 flex flex-wrap items-center justify-center gap-1.5 py-2">
                  {['🔥', '❤️', '😂', '👏', '✨', '🍿'].map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => triggerEmoji(em)}
                      className="w-7 h-7 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] text-sm cursor-pointer transition-transform hover:scale-110"
                    >
                      {em}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
