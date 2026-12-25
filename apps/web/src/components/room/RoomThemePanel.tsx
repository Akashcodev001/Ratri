import { useEffect } from 'react';
import { Check, X } from 'lucide-react';
import { ROOM_THEMES, type RoomTheme, type RoomThemeId } from './roomThemes';
import type { RoomCharacterPreference } from '../character/characterTypes';

interface RoomThemePanelProps {
  isOpen: boolean;
  activeThemeId: RoomThemeId;
  activeTheme: RoomTheme;
  onSelectTheme: (id: RoomThemeId) => void;
  activeCharacter: RoomCharacterPreference;
  onSelectCharacter: (pref: RoomCharacterPreference) => void;
  onClose: () => void;
}

/**
 * Right-side Room Theme Drawer matching the Ratri lounge visual system.
 * Updates live CSS custom properties immediately and persists choice in localStorage.
 */
export function RoomThemePanel({
  isOpen,
  activeThemeId,
  activeTheme,
  onSelectTheme,
  activeCharacter,
  onSelectCharacter,
  onClose,
}: RoomThemePanelProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <aside
      aria-label="Room theme settings"
      className="fixed xl:relative right-3 xl:right-0 top-[4.5rem] xl:top-0 bottom-3 xl:bottom-0 w-[calc(100vw-1.5rem)] max-w-[264px] xl:w-[248px] z-40 xl:z-20 shrink-0 rounded-2xl bg-[#10131C]/95 xl:bg-[#10131C]/90 backdrop-blur-xl border border-white/[0.09] shadow-[0_24px_70px_-20px_rgba(0,0,0,0.85)] flex flex-col justify-between p-4 gap-5 overflow-y-auto no-scrollbar animate-in fade-in slide-in-from-right-4 duration-200"
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-display font-semibold text-[15px] text-white leading-tight">
              Theme
            </h2>
            <p className="text-[12px] text-[#969CAB] mt-0.5">
              Change the room look &amp; feel
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close theme panel"
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#969CAB] hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div role="radiogroup" aria-label="Select room theme" className="space-y-2.5">
          {ROOM_THEMES.map((theme) => {
            const selected = theme.id === activeThemeId;
            return (
              <button
                key={theme.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onSelectTheme(theme.id)}
                className="w-full rounded-xl p-2.5 flex items-center gap-3 text-left transition-[background-color,border-color,box-shadow,transform] duration-150 active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                style={{
                  backgroundColor: selected ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.025)',
                  border: selected
                    ? `1.5px solid ${theme.accent}`
                    : '1px solid rgba(255,255,255,0.08)',
                  boxShadow: selected ? `0 0 24px -8px ${theme.stageBorder}` : 'none',
                }}
              >
                <span
                  aria-hidden="true"
                  className="w-9 h-9 rounded-full shrink-0 shadow-inner ring-1 ring-white/15"
                  style={{ background: theme.swatch }}
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-semibold text-white truncate">
                    {theme.name}
                  </span>
                  <span className="block text-[11px] text-[#969CAB] truncate">
                    {theme.tagline}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors"
                  style={
                    selected
                      ? { backgroundColor: '#FFFFFF', color: '#0B0D12' }
                      : { border: '1.5px solid rgba(255,255,255,0.22)' }
                  }
                >
                  {selected && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage Mascot Toggle */}
      <div className="space-y-2 pt-3 border-t border-white/[0.08]">
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-medium text-[#CBD2DF]">Stage Mascot</span>
          <span className="text-[10px] text-[#969CAB]">Behind player</span>
        </div>
        <div role="radiogroup" aria-label="Toggle stage mascot" className="grid grid-cols-2 gap-1.5">
          {([
            { id: 'on', label: 'Shown' },
            { id: 'off', label: 'Hidden' },
          ] as const).map((opt) => {
            const selected = activeCharacter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onSelectCharacter(opt.id)}
                className="h-8 px-2.5 rounded-lg text-[11.5px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                style={{
                  backgroundColor: selected ? activeTheme.accentSoft : 'rgba(255,255,255,0.035)',
                  border: selected
                    ? `1px solid ${activeTheme.accent}`
                    : '1px solid rgba(255,255,255,0.08)',
                  color: selected ? '#FFFFFF' : '#CBD2DF',
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Mini Preview */}
      <div className="space-y-2 pt-3 border-t border-white/[0.08]">
        <span className="text-[12px] font-medium text-[#CBD2DF]">Preview</span>
        <div
          aria-hidden="true"
          className="rounded-xl p-2 bg-[#090B10] border border-white/[0.08] space-y-1.5"
        >
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: activeTheme.accent }} />
            <span className="w-1.5 h-1.5 rounded-full bg-white/15" />
            <span className="w-1.5 h-1.5 rounded-full bg-white/15" />
          </div>
          <div className="grid grid-cols-12 gap-1.5 h-16">
            <div
              className="col-span-8 rounded-lg flex items-center justify-center border"
              style={{
                background: activeTheme.previewTint,
                borderColor: activeTheme.stageBorder,
              }}
            >
              <span
                className="w-5 h-5 rounded-full flex items-center justify-center text-white"
                style={{ backgroundColor: activeTheme.accent }}
              >
                <span className="ml-0.5 border-l-[6px] border-l-white border-y-[4px] border-y-transparent" />
              </span>
            </div>
            <div className="col-span-4 flex flex-col gap-1">
              <div className="flex-1 rounded bg-white/[0.06]" />
              <div className="flex-1 rounded bg-white/[0.06]" />
              <div className="flex-1 rounded bg-white/[0.06]" />
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
