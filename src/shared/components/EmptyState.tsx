import { Feather } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '@/theme/useAppTheme';
import { AppButton } from './AppButton';

interface EmptyStateProps {
  icon?: React.ComponentProps<typeof Feather>['name'];
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon = 'inbox',
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const { colors, radii, spacing, typography } = useAppTheme();

  return (
    <View style={[styles.container, { padding: spacing.xl }]}>
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: colors.primarySoft, borderRadius: radii.pill },
        ]}
      >
        <Feather name={icon} size={28} color={colors.primary} />
      </View>
      <Text
        style={[
          typography.h3,
          styles.centeredText,
          { color: colors.textPrimary, marginTop: spacing.md },
        ]}
      >
        {title}
      </Text>
      <Text
        style={[
          typography.body,
          styles.centeredText,
          { color: colors.textSecondary, marginTop: spacing.xs },
        ]}
      >
        {description}
      </Text>
      {actionLabel && onAction ? (
        <AppButton
          title={actionLabel}
          onPress={onAction}
          style={{ marginTop: spacing.lg, minWidth: 180 }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centeredText: {
    textAlign: 'center',
  },
});
