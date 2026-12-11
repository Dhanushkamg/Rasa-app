import { Feather } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '@/theme/useAppTheme';
import { AppButton } from './AppButton';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
}: ErrorStateProps) {
  const { colors, radii, spacing, typography } = useAppTheme();

  return (
    <View style={[styles.container, { padding: spacing.xl }]}>
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: colors.dangerSoft, borderRadius: radii.pill },
        ]}
      >
        <Feather name="alert-circle" size={28} color={colors.danger} />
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
        {message}
      </Text>
      {onRetry ? (
        <AppButton
          title="Try Again"
          icon="refresh-cw"
          onPress={onRetry}
          style={{ marginTop: spacing.lg, minWidth: 160 }}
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
