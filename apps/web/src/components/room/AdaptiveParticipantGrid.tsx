import type { Participant } from '@ratri/types';
import { ParticipantTile } from '../ParticipantTile';

interface AdaptiveParticipantGridProps {
  participants: Participant[];
  currentSocketId: string;
  localStream: MediaStream | null;
  remoteStreamsMap: Map<string, MediaStream>;
  speakingSocketIds: Set<string>;
  onSelectParticipant: (participant: Participant) => void;
  onRetryVideo?: (socketId: string) => void;
}

/**
 * Balanced, zero-orphan adaptive participant grid for 1–10 participants.
 * Uses pure CSS Grid & Flexbox (no manual JS width calculations), stable
 * participant identity keys (`p.id || p.socketId`), and responds cleanly
 * when participants join, leave, toggle cameras, or resize across viewports.
 *
 * Layout symmetry by count:
 * - 1  : 1 large centered cinematic tile
 * - 2  : 2 balanced tiles (stacked on narrow portrait, side-by-side on sm+)
 * - 3  : 2 top + 1 balanced wide/centered bottom (zero empty quadrant!)
 * - 4  : 2 × 2
 * - 5  : 3 top + 2 centered bottom (6-col grid, desktop)
 * - 6  : 3 × 2
 * - 7  : 4 top + 3 centered bottom (12-col / auto-fit balanced)
 * - 8  : 4 × 2
 * - 9  : 3 × 3
 * - 10 : 4 + 3 + 3 / 5 × 2 on ultra-wide
 */
export function AdaptiveParticipantGrid({
  participants,
  currentSocketId,
  localStream,
  remoteStreamsMap,
  speakingSocketIds,
  onSelectParticipant,
  onRetryVideo,
}: AdaptiveParticipantGridProps) {
  const count = participants.length;

  const getItemSpanClass = (idx: number): string => {
    if (count === 3) {
      return idx === 2 ? 'sm:col-span-2 lg:col-span-2 max-w-2xl sm:max-w-none w-full mx-auto' : '';
    }
    if (count === 5) {
      return idx < 3 ? 'lg:col-span-2' : 'lg:col-span-3';
    }
    if (count === 7) {
      return idx < 4 ? 'lg:col-span-3' : 'lg:col-span-4';
    }
    return '';
  };

  const gridClass =
    count <= 1
      ? 'grid-cols-1 max-w-4xl'
      : count === 2
      ? 'grid-cols-1 sm:grid-cols-2 max-w-5xl'
      : count === 3
      ? 'grid-cols-1 sm:grid-cols-2 max-w-5xl'
      : count === 4
      ? 'grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 max-w-5xl'
      : count === 5
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 max-w-6xl'
      : count === 6
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl'
      : count === 7
      ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-12 max-w-7xl'
      : count === 8
      ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 max-w-7xl'
      : count === 9
      ? 'grid-cols-2 sm:grid-cols-3 max-w-6xl'
      : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 max-w-[1600px]';

  return (
    <div className="relative w-full h-full p-2.5 sm:p-3.5 flex items-center justify-center overflow-y-auto no-scrollbar">
      <div
        className={`relative z-10 w-full ${
          count <= 6 ? 'h-full min-h-0' : 'min-h-full pb-2'
        } grid gap-2.5 sm:gap-3 auto-rows-fr items-stretch content-center transition-[grid-template-columns,gap] duration-300 ease-out ${gridClass}`}
      >
        {participants.map((p, idx) => {
          const isLocal = p.socketId === currentSocketId;
          const stream = isLocal
            ? localStream
            : (p.id ? remoteStreamsMap.get(p.id) : undefined) ||
              remoteStreamsMap.get(p.socketId) ||
              null;
          const speaking = Boolean(
            p.micOn &&
              (speakingSocketIds.has(p.socketId) ||
                (p.id ? speakingSocketIds.has(p.id) : false))
          );

          return (
            <div
              key={p.id || p.socketId}
              role="button"
              tabIndex={0}
              onClick={() => onSelectParticipant(p)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectParticipant(p);
                }
              }}
              aria-label={`Inspect ${p.name}${isLocal ? ' (You)' : ''}`}
              className={`min-w-0 min-h-0 rounded-2xl text-left cursor-pointer transition-[transform,opacity] duration-200 hover:scale-[1.008] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--room-accent,#F5365D)] ${
                count > 6 ? 'min-h-[140px]' : ''
              } ${getItemSpanClass(idx)}`}
            >
              <ParticipantTile
                id={p.socketId}
                name={p.name}
                isHost={p.isHost}
                isLocal={isLocal}
                micOn={p.micOn}
                videoOn={p.videoOn}
                isSpeaking={speaking}
                stream={stream}
                onRetryVideo={onRetryVideo}
                className="w-full h-full"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
