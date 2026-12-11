import { Feather } from '@expo/vector-icons';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';

import { TOUCH_TARGET_MIN } from '@/theme';
import { useAppTheme } from '@/theme/useAppTheme';

interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  icon?: React.ComponentProps<typeof Feather>['name'];
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

export function AppButton({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  style,
  accessibilityLabel,
}: AppButtonProps) {
  const { colors, radii, spacing, typography } = useAppTheme();
  const isDisabled = disabled || loading;

  const getBackgroundColor = (pressed: boolean) => {
    if (variant === 'primary') {
      return pressed ? colors.primaryPressed : colors.primary;
    }
    if (variant === 'secondary') {
      return pressed ? colors.border : colors.surfaceMuted;
    }
    if (variant === 'outline' || variant === 'ghost') {
      return pressed ? colors.primarySoft : 'transparent';
    }
    return colors.primary;
  };

  const getTextColor = () => {
    if (variant === 'primary') return colors.onPrimary;
    if (variant === 'outline' || variant === 'ghost') return colors.primary;
    return colors.textPrimary;
  };

  const textColor = getTextColor();

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: getBackgroundColor(pressed),
          borderRadius: radii.md,
          paddingHorizontal: spacing.lg,
          borderColor: variant === 'outline' ? colors.primary : 'transparent',
          borderWidth: variant === 'outline' ? 1.5 : 0,
          opacity: isDisabled ? 0.55 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <>
          {icon ? (
            <Feather name={icon} size={18} color={textColor} style={styles.icon} />
          ) : null}
          <Text style={[typography.button, { color: textColor }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: TOUCH_TARGET_MIN,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: 8,
  },
});
