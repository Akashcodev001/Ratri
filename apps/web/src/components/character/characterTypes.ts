export type RoomCharacterPreference = 'on' | 'off';

/**
 * Skin-tone palette sampled directly from the custom stylized 3D mascot
 * (`/models/custom/base.png`) so the gripping fingers blend seamlessly under
 * studio softbox lighting.
 */
export const MASCOT_SKIN = {
  light: '#F9D8C6',
  base: '#EEC0A7',
  mid: '#DDA085',
  shadow: '#C28067',
  deep: '#9F614D',
  blush: '#E89B8B',
  nail: '#F7DFD3',
} as const;

const ROOM_CHAR_STORAGE_KEY = 'ratri-room-character-enabled';

export function loadRoomCharacterPreference(): RoomCharacterPreference {
  try {
    const saved = window.localStorage.getItem(ROOM_CHAR_STORAGE_KEY);
    if (saved === 'on' || saved === 'off') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'on';
}

export function saveRoomCharacterPreference(pref: RoomCharacterPreference): void {
  try {
    window.localStorage.setItem(ROOM_CHAR_STORAGE_KEY, pref);
  } catch {
    // Ignore storage quota/access errors
  }
}
