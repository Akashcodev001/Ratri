export type RoomThemeId = 'pink' | 'blue' | 'purple' | 'green';

export interface RoomTheme {
  id: RoomThemeId;
  name: string;
  tagline: string;
  accent: string;
  accentHover: string;
  accentSoft: string;
  accentRgb: string;
  glowSecondary: string;
  auroraColor1: string;
  auroraColor2: string;
  swatch: string;
  stageBorder: string;
  previewTint: string;
}

export const ROOM_THEMES: RoomTheme[] = [
  {
    id: 'pink',
    name: 'Ratri Pink',
    tagline: 'Signature vibrant look',
    accent: '#D81B48',
    accentHover: '#E62D5A',
    accentSoft: 'rgba(245, 54, 93, 0.16)',
    accentRgb: '245, 54, 93',
    glowSecondary: 'rgba(182, 46, 128, 0.22)',
    auroraColor1: '#F5365D',
    auroraColor2: '#9D174D',
    swatch: 'linear-gradient(135deg, #FF5B7F 0%, #D92662 60%, #6D1B4B 100%)',
    stageBorder: 'rgba(245, 54, 93, 0.45)',
    previewTint: 'linear-gradient(135deg, rgba(245,54,93,0.42), rgba(108,31,82,0.3))',
  },
  {
    id: 'blue',
    name: 'Aurora Blue',
    tagline: 'Cool & immersive',
    accent: '#1D4ED8',
    accentHover: '#2563EB',
    accentSoft: 'rgba(59, 130, 246, 0.16)',
    accentRgb: '59, 130, 246',
    glowSecondary: 'rgba(14, 165, 233, 0.2)',
    auroraColor1: '#3B82F6',
    auroraColor2: '#06B6D4',
    swatch: 'linear-gradient(135deg, #60A5FA 0%, #2563EB 55%, #0C4A6E 100%)',
    stageBorder: 'rgba(59, 130, 246, 0.45)',
    previewTint: 'linear-gradient(135deg, rgba(59,130,246,0.42), rgba(14,165,233,0.28))',
  },
  {
    id: 'purple',
    name: 'Neon Purple',
    tagline: 'Modern & futuristic',
    accent: '#6D28D9',
    accentHover: '#7C3AED',
    accentSoft: 'rgba(139, 92, 246, 0.18)',
    accentRgb: '139, 92, 246',
    glowSecondary: 'rgba(192, 38, 211, 0.2)',
    auroraColor1: '#8B5CF6',
    auroraColor2: '#D946EF',
    swatch: 'linear-gradient(135deg, #C084FC 0%, #7C3AED 55%, #3B0764 100%)',
    stageBorder: 'rgba(139, 92, 246, 0.45)',
    previewTint: 'linear-gradient(135deg, rgba(139,92,246,0.44), rgba(192,38,211,0.26))',
  },
  {
    id: 'green',
    name: 'Cyber Green',
    tagline: 'Tech & minimal',
    accent: '#047857',
    accentHover: '#059669',
    accentSoft: 'rgba(16, 185, 129, 0.16)',
    accentRgb: '16, 185, 129',
    glowSecondary: 'rgba(6, 182, 212, 0.18)',
    auroraColor1: '#10B981',
    auroraColor2: '#06B6D4',
    swatch: 'linear-gradient(135deg, #34D399 0%, #059669 55%, #064E3B 100%)',
    stageBorder: 'rgba(16, 185, 129, 0.45)',
    previewTint: 'linear-gradient(135deg, rgba(16,185,129,0.42), rgba(6,182,212,0.24))',
  },
];

export const ROOM_THEME_STORAGE_KEY = 'ratri-room-theme';

export function getRoomTheme(id: RoomThemeId): RoomTheme {
  return ROOM_THEMES.find((t) => t.id === id) || ROOM_THEMES[0];
}

export function loadSavedRoomTheme(): RoomThemeId {
  try {
    const saved = localStorage.getItem(ROOM_THEME_STORAGE_KEY) as RoomThemeId | null;
    if (saved && ROOM_THEMES.some((t) => t.id === saved)) return saved;
  } catch {
    // Ignore storage read errors
  }
  return 'pink';
}
