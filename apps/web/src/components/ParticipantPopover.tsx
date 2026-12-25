import type { Participant } from "@ratri/types";
import { Mic, MicOff, Video, VideoOff, Pin, Maximize2, X, Shield, Volume2 } from "lucide-react";
import { Button } from "./ui/button";

interface ParticipantPopoverProps {
  participant: Participant;
  isLocal: boolean;
  isPinned: boolean;
  onClose: () => void;
  onTogglePin: (socketId: string) => void;
  onExpand: (participant: Participant) => void;
  onMuteParticipant?: (socketId: string) => void;
}

export function ParticipantPopover({
  participant,
  isLocal,
  isPinned,
  onClose,
  onTogglePin,
  onExpand,
  onMuteParticipant,
}: ParticipantPopoverProps) {
  const getInitials = (name: string) => {
    return name ? name.trim().charAt(0).toUpperCase() : "?";
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#10131C] border border-white/[0.1] w-full max-w-sm rounded-2xl p-5 shadow-[0_32px_80px_-24px_rgba(0,0,0,0.9)] text-left relative space-y-4"
      >
        
        {/* Top Bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="text-[11px] font-medium tracking-wide text-[#969CAB] uppercase">
              {isLocal ? "Your Profile" : "Participant Details"}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close participant details"
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#969CAB] hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Profile Card Info */}
        <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-white/[0.035] border border-white/[0.08]">
          <div
            className="w-12 h-12 rounded-full text-white flex items-center justify-center text-lg font-display font-semibold shadow-md ring-1 ring-white/15 shrink-0"
            style={{
              background: "linear-gradient(135deg, var(--room-accent, #F5365D) 0%, #312E81 100%)",
            }}
          >
            {getInitials(participant.name)}
          </div>
          <div className="space-y-1 flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-sm text-white truncate">{participant.name}</h4>
              {participant.isHost && (
                <span
                  className="text-[10px] font-semibold text-white px-1.5 py-0.5 rounded-full flex items-center gap-1 shrink-0"
                  style={{ backgroundColor: "var(--room-accent, #F5365D)" }}
                >
                  <Shield className="w-2.5 h-2.5" /> Host
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 text-xs text-[#969CAB]">
              <span className="flex items-center gap-1">
                {participant.micOn ? <Mic className="w-3 h-3 text-emerald-400" /> : <MicOff className="w-3 h-3 text-rose-400" />}
                {participant.micOn ? "Mic On" : "Muted"}
              </span>
              <span className="flex items-center gap-1">
                {participant.videoOn ? <Video className="w-3 h-3 text-emerald-400" /> : <VideoOff className="w-3 h-3 text-[#7D8798]" />}
                {participant.videoOn ? "Cam On" : "Cam Off"}
              </span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              onTogglePin(participant.socketId);
              onClose();
            }}
            className="h-9 text-xs font-medium rounded-xl gap-1.5 cursor-pointer border-white/[0.1] bg-white/[0.04] text-white hover:bg-white/[0.09]"
            style={
              isPinned
                ? { backgroundColor: "var(--room-accent, #F5365D)", borderColor: "transparent" }
                : undefined
            }
          >
            <Pin className="w-3.5 h-3.5" />
            <span>{isPinned ? "Unpin User" : "Pin User"}</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              onExpand(participant);
              onClose();
            }}
            className="h-9 text-xs font-medium rounded-xl gap-1.5 cursor-pointer border-white/[0.1] bg-white/[0.04] text-white hover:bg-white/[0.09]"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Enlarge View</span>
          </Button>

          {!isLocal && onMuteParticipant && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                onMuteParticipant(participant.socketId);
                onClose();
              }}
              className="h-9 text-xs font-medium rounded-xl gap-1.5 cursor-pointer border-rose-500/20 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 col-span-2"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Request Mute</span>
            </Button>
          )}
        </div>

      </div>
    </div>
  );
}
