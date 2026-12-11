import { useAppSelector } from '@/store/hooks';
import { AppTheme, getTheme } from './index';

export function useAppTheme(): AppTheme {
  const mode = useAppSelector((state) => state.theme.mode);
  return getTheme(mode);
}
