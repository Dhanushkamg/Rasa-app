import { getAreaFlag } from '@/utils/countryFlags';
import { parseInstructionSteps } from '@/utils/recipeInstructions';

describe('getAreaFlag', () => {
  it('returns matching flag emojis for known cuisines', () => {
    expect(getAreaFlag('Italian')).toBe('🇮🇹');
    expect(getAreaFlag('Japanese')).toBe('🇯🇵');
    expect(getAreaFlag('Sri Lankan')).toBe('🇱🇰');
  });

  it('returns globe fallback for unknown or missing areas', () => {
    expect(getAreaFlag('Unknown')).toBe('🌍');
    expect(getAreaFlag(null)).toBe('🌍');
  });
});

describe('parseInstructionSteps', () => {
  it('strips step prefixes and splits newline-separated instructions', () => {
    const raw = 'STEP 1: Heat oil in pan.\n2. Add onions and saute.\n\nServe hot.';
    expect(parseInstructionSteps(raw)).toEqual([
      'Heat oil in pan.',
      'Add onions and saute.',
      'Serve hot.',
    ]);
  });

  it('splits single-paragraph instructions into readable steps', () => {
    const raw =
      'Preheat the oven to 180C. Season the chicken with salt and pepper. Roast for 35 minutes until golden. Rest for 5 minutes before slicing.';
    const steps = parseInstructionSteps(raw);
    expect(steps.length).toBeGreaterThanOrEqual(2);
  });
});
