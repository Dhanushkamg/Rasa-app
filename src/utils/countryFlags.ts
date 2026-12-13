const AREA_TO_FLAG: Record<string, string> = {
  american: '🇺🇸',
  british: '🇬🇧',
  canadian: '🇨🇦',
  chinese: '🇨🇳',
  croatian: '🇭🇷',
  dutch: '🇳🇱',
  egyptian: '🇪🇬',
  filipino: '🇵🇭',
  french: '🇫🇷',
  greek: '🇬🇷',
  indian: '🇮🇳',
  irish: '🇮🇪',
  italian: '🇮🇹',
  jamaican: '🇯🇲',
  japanese: '🇯🇵',
  kenyan: '🇰🇪',
  malaysian: '🇲🇾',
  mexican: '🇲🇽',
  moroccan: '🇲🇦',
  norwegian: '🇳🇴',
  polish: '🇵🇱',
  portuguese: '🇵🇹',
  russian: '🇷🇺',
  spanish: '🇪🇸',
  'sri lankan': '🇱🇰',
  thai: '🇹🇭',
  tunisian: '🇹🇳',
  turkish: '🇹🇷',
  ukrainian: '🇺🇦',
  uruguayan: '🇺🇾',
  vietnamese: '🇻🇳',
};

export const RECIPE_AREAS = [
  'Italian',
  'Japanese',
  'Indian',
  'Mexican',
  'Sri Lankan',
  'Thai',
  'French',
  'Chinese',
  'British',
  'American',
  'Greek',
  'Spanish',
  'Turkish',
  'Moroccan',
] as const;

/**
 * Returns the Unicode country flag emoji for a TheMealDB cuisine area.
 */
export function getAreaFlag(area?: string | null): string {
  if (!area) {
    return '🌍';
  }
  const normalized = area.trim().toLowerCase();
  return AREA_TO_FLAG[normalized] ?? '🌍';
}
