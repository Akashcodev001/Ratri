import { useEffect } from 'react';
import { Check, Copy, Link2, X } from 'lucide-react';

interface RoomInviteDialogProps {
  isOpen: boolean;
  roomCode: string;
  copied: boolean;
  onCopy: () => void;
  onClose: () => void;
}

/**
 * Clean, focused Invite dialog showing the real room URL and one-click copy feedback.
 */
export function RoomInviteDialog({
  isOpen,
  roomCode,
  copied,
  onCopy,
  onClose,
}: RoomInviteDialogProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const inviteUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="invite-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-[#11151E] border border-white/[0.1] p-6 text-white shadow-[0_32px_90px_-24px_rgba(0,0,0,0.9)] space-y-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--room-accent-soft, rgba(245,54,93,0.16))',
                color: 'var(--room-accent, #F5365D)',
                border: '1px solid var(--room-stage-border, rgba(245,54,93,0.35))',
              }}
            >
              <Link2 className="w-5 h-5" />
            </div>
            <div>
              <h2 id="invite-dialog-title" className="font-display font-semibold text-[17px] text-white">
                Invite friends to {roomCode}
              </h2>
              <p className="text-[12px] text-[#969CAB]">
                Share this link — no account or download required.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close invite dialog"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#969CAB] hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          <label htmlFor="invite-url-field" className="text-[11px] font-medium uppercase tracking-wider text-[#969CAB]">
            Room link
          </label>
          <div className="flex items-center gap-2 p-1.5 rounded-xl bg-[#0A0D13] border border-white/[0.1]">
            <input
              id="invite-url-field"
              type="text"
              readOnly
              value={inviteUrl}
              onFocus={(e) => e.currentTarget.select()}
              className="flex-1 min-w-0 bg-transparent px-2.5 text-[13px] font-mono text-[#E5E9F2] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-md truncate"
            />
            <button
              type="button"
              onClick={onCopy}
              className="h-9 px-4 rounded-lg text-[13px] font-semibold text-white inline-flex items-center gap-1.5 transition-[opacity,transform] duration-150 active:scale-[0.97] cursor-pointer shrink-0"
              style={{
                backgroundColor: copied ? '#047857' : 'var(--room-accent, #D81B48)',
              }}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        <div className="pt-3 border-t border-white/[0.07] flex items-center justify-between text-[12px] text-[#969CAB]">
          <span>Room code</span>
          <span className="font-mono font-semibold text-white tracking-wider">{roomCode}</span>
        </div>
      </div>
    </div>
  );
}
