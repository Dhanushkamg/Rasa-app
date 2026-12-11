import { AppColors, darkColors, lightColors } from './colors';
import { radii, spacing, TOUCH_TARGET_MIN } from './spacing';
import { typography } from './typography';

export interface AppTheme {
  mode: 'light' | 'dark';
  colors: AppColors;
  spacing: typeof spacing;
  radii: typeof radii;
  typography: typeof typography;
  touchTargetMin: number;
}

export function getTheme(mode: 'light' | 'dark'): AppTheme {
  return {
    mode,
    colors: mode === 'dark' ? darkColors : lightColors,
    spacing,
    radii,
    typography,
    touchTargetMin: TOUCH_TARGET_MIN,
  };
}

export { darkColors, lightColors, radii, spacing, TOUCH_TARGET_MIN, typography };
export type { AppColors };
