import type { GameId } from "@ratri/types";
import { AVAILABLE_GAMES } from "./GameStage";
import { Gamepad2, X, Sparkles } from "lucide-react";
import { Button } from "./ui/button";

interface GameSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectGame: (gameId: GameId) => void;
}

export function GameSelectionModal({
  isOpen,
  onClose,
  onSelectGame,
}: GameSelectionModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-[#10131C] border border-white/[0.1] rounded-2xl p-6 text-white shadow-[0_32px_90px_-24px_rgba(0,0,0,0.9)] space-y-5 relative overflow-hidden"
      >
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                backgroundColor: "var(--room-accent-soft, rgba(245,54,93,0.16))",
                border: "1px solid var(--room-stage-border, rgba(245,54,93,0.4))",
                color: "var(--room-accent, #F5365D)",
              }}
            >
              <Gamepad2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold tracking-tight text-white">Room Games</h2>
              <p className="text-xs text-[#969CAB]">Launch a multiplayer round for everyone in the room.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close games modal"
            className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/[0.04] hover:bg-white/[0.1] text-[#969CAB] hover:text-white cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 5 Game Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[72vh] overflow-y-auto no-scrollbar p-0.5">
          {AVAILABLE_GAMES.map((game) => {
            const IconComponent = game.icon;
            return (
              <div
                key={game.id}
                className="p-4 rounded-xl border border-white/[0.08] bg-[#151925] hover:border-white/[0.18] flex flex-col justify-between gap-4 transition-[border-color,transform] duration-150 hover:-translate-y-0.5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="w-9 h-9 rounded-lg bg-white/[0.07] border border-white/[0.1] flex items-center justify-center text-white">
                      <IconComponent className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/[0.1] text-[#CBD2DF]">
                      {game.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display font-semibold text-[15px] text-white">{game.name}</h3>
                    <p className="text-[12px] text-[#969CAB] leading-relaxed mt-1">
                      {game.description}
                    </p>
                  </div>
                </div>

                <Button
                  onClick={() => {
                    onSelectGame(game.id);
                    onClose();
                  }}
                  className="w-full h-9 text-xs font-semibold rounded-lg text-white cursor-pointer gap-1.5"
                  style={{ backgroundColor: "var(--room-accent, #F5365D)" }}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Play {game.name}</span>
                </Button>
              </div>
            );
          })}
        </div>

        <div className="pt-3 border-t border-white/[0.07] text-center">
          <span className="text-[11px] text-[#969CAB]">
            The host can switch game modes anytime while waiting in the lobby.
          </span>
        </div>

      </div>
    </div>
  );
}
