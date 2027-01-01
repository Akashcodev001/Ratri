import { useRef, useEffect } from 'react';
import { ArrowRight, KeyRound, Loader2, Tv, Volume2, Zap, X } from 'lucide-react';
import { Input } from '../ui/input';

export type HeroRoomMode = 'watch' | 'talk' | 'chill';

interface HeroActionsProps {
  roomType: HeroRoomMode;
  onRoomTypeChange: (mode: HeroRoomMode) => void;
  roomName: string;
  onRoomNameChange: (value: string) => void;
  roomCode: string;
  onRoomCodeChange: (value: string) => void;
  showJoinForm: boolean;
  onToggleJoinForm: (open: boolean) => void;
  loading: boolean;
  joinError: string | null;
  onCreateRoom: () => void;
  onJoinRoom: (e: React.FormEvent) => void;
}

const MODE_OPTIONS: Array<{ id: HeroRoomMode; label: string; icon: typeof Tv }> = [
  { id: 'watch', label: 'Watch', icon: Tv },
  { id: 'talk', label: 'Voice', icon: Volume2 },
  { id: 'chill', label: 'Chill', icon: Zap },
];

export function HeroActions({
  roomType,
  onRoomTypeChange,
  roomName,
  onRoomNameChange,
  roomCode,
  onRoomCodeChange,
  showJoinForm,
  onToggleJoinForm,
  loading,
  joinError,
  onCreateRoom,
  onJoinRoom,
}: HeroActionsProps) {
  const codeInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (showJoinForm) {
      const id = window.setTimeout(() => codeInputRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
  }, [showJoinForm]);

  const primaryLabel =
    roomType === 'chill' ? 'Start chill match' : 'Create a room';

  return (
    <div className="space-y-4">
      {/* Compact mode selector */}
      <div
        role="tablist"
        aria-label="Room mode"
        className="inline-flex items-center p-1 rounded-xl bg-[hsl(var(--surface)/0.75)] border border-[hsl(var(--border))] backdrop-blur-sm"
      >
        {MODE_OPTIONS.map((option) => {
          const Icon = option.icon;
          const active = roomType === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onRoomTypeChange(option.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13px] font-medium whitespace-nowrap transition-[background-color,color,transform] duration-150 cursor-pointer active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent))] focus-visible:ring-offset-2 focus-visible:ring-offset-[hsl(var(--bg))] ${
                active
                  ? 'bg-[hsl(var(--surface-elevated))] text-[hsl(var(--text))] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                  : 'text-[hsl(var(--text-secondary))] hover:text-[hsl(var(--text))]'
              }`}
            >
              <Icon
                className={`w-3.5 h-3.5 shrink-0 ${
                  active ? 'text-[hsl(var(--accent-text))]' : 'text-[hsl(var(--text-muted))]'
                }`}
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>

      {/* Primary + secondary CTA row */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <button
          type="button"
          onClick={onCreateRoom}
          disabled={loading}
          className="h-12 px-6 rounded-xl bg-[hsl(var(--text))] text-[hsl(var(--bg))] hover:opacity-92 text-[15px] font-medium tracking-[-0.01em] inline-flex items-center justify-center gap-2 transition-[opacity,transform] duration-150 active:scale-[0.97] cursor-pointer shadow-[0_8px_24px_-8px_rgba(0,0,0,0.45)] disabled:opacity-65 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent))] focus-visible:ring-offset-2 focus-visible:ring-offset-[hsl(var(--bg))]"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Opening room…</span>
            </>
          ) : (
            <>
              <span>{primaryLabel}</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.9} aria-hidden="true" />
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => onToggleJoinForm(!showJoinForm)}
          aria-expanded={showJoinForm}
          className="h-12 px-5 rounded-xl border border-[hsl(var(--border-strong))] bg-[hsl(var(--surface)/0.55)] hover:bg-[hsl(var(--surface-elevated))] text-[hsl(var(--text))] text-[15px] font-medium inline-flex items-center justify-center gap-2 transition-[background-color,border-color,transform] duration-150 active:scale-[0.97] cursor-pointer backdrop-blur-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent))] focus-visible:ring-offset-2 focus-visible:ring-offset-[hsl(var(--bg))]"
        >
          {showJoinForm ? (
            <>
              <X className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Cancel</span>
            </>
          ) : (
            <>
              <KeyRound className="w-4 h-4 text-[hsl(var(--text-secondary))]" strokeWidth={1.75} aria-hidden="true" />
              <span>Join with code</span>
            </>
          )}
        </button>
      </div>

      {/* Expandable room name (quiet optional field) or room code join form */}
      {showJoinForm ? (
        <form
          onSubmit={onJoinRoom}
          className="flex flex-col sm:flex-row gap-2.5 max-w-md pt-0.5"
        >
          <div className="flex-1">
            <label htmlFor="hero-room-code" className="sr-only">
              Room code
            </label>
            <Input
              ref={codeInputRef}
              id="hero-room-code"
              name="roomCode"
              type="text"
              autoComplete="off"
              placeholder="Enter room code"
              value={roomCode}
              onChange={(e) => onRoomCodeChange(e.target.value.toUpperCase())}
              maxLength={8}
              disabled={loading}
              className="h-11 px-3.5 text-base sm:text-sm font-mono tabular-nums tracking-[0.12em] uppercase rounded-xl bg-[hsl(var(--surface)/0.9)] border-[hsl(var(--border-strong))] text-[hsl(var(--text))] placeholder:normal-case placeholder:tracking-normal placeholder:font-sans placeholder:text-[hsl(var(--text-muted))]"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !roomCode.trim()}
            className="h-11 px-5 rounded-xl bg-[hsl(var(--accent))] hover:bg-[hsl(var(--accent-hover))] text-white text-sm font-medium transition-[background-color,transform] duration-150 active:scale-[0.97] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--accent))] focus-visible:ring-offset-2 focus-visible:ring-offset-[hsl(var(--bg))]"
          >
            Join room
          </button>
        </form>
      ) : roomType !== 'chill' ? (
        <div className="max-w-sm">
          <label htmlFor="hero-room-name" className="sr-only">
            Optional room name
          </label>
          <Input
            id="hero-room-name"
            name="roomName"
            type="text"
            autoComplete="off"
            placeholder="Name your room (optional)"
            value={roomName}
            onChange={(e) => onRoomNameChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                onCreateRoom();
              }
            }}
            className="h-10 px-3.5 text-base sm:text-sm rounded-xl bg-transparent border-[hsl(var(--border))] focus-visible:border-[hsl(var(--border-strong))] text-[hsl(var(--text))] placeholder:text-[hsl(var(--text-muted))]"
          />
        </div>
      ) : null}

      {/* Inline error announcement (zero dead vertical space when empty) */}
      <div role="alert" aria-live="polite" className={joinError ? 'pt-0.5' : 'sr-only'}>
        {joinError && (
          <p className="text-[13px] font-medium text-rose-500 dark:text-rose-400">
            {joinError}
          </p>
        )}
      </div>

      {/* Quiet honesty note */}
      <p className="text-[13px] text-[hsl(var(--text-muted))]">
        No account required. Works directly in your browser.
      </p>
    </div>
  );
}
