import { Feather } from '@expo/vector-icons';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { TOUCH_TARGET_MIN } from '@/theme';
import { useAppTheme } from '@/theme/useAppTheme';

interface LoadingMoreFooterProps {
  isLoadingMore: boolean;
  hasMore: boolean;
  itemCount: number;
  error?: string | null;
  onRetry?: () => void;
}

export function LoadingMoreFooter({
  isLoadingMore,
  hasMore,
  itemCount,
  error,
  onRetry,
}: LoadingMoreFooterProps) {
  const { colors, radii, spacing, typography } = useAppTheme();

  if (itemCount === 0) {
    return null;
  }

  if (isLoadingMore) {
    return (
      <View style={[styles.container, { paddingVertical: spacing.lg }]}>
        <ActivityIndicator size="small" color={colors.primary} />
        <Text
          style={[
            typography.caption,
            { color: colors.textSecondary, marginLeft: spacing.xs },
          ]}
        >
          Loading more recipes...
        </Text>
      </View>
    );
  }

  if (error && hasMore) {
    return (
      <View style={[styles.errorContainer, { paddingVertical: spacing.md }]}>
        <Text style={[typography.caption, { color: colors.danger }]}>
          {error}
        </Text>
        {onRetry ? (
          <Pressable
            onPress={onRetry}
            accessibilityRole="button"
            accessibilityLabel="Retry loading more recipes"
            style={[
              styles.retryBtn,
              {
                backgroundColor: colors.primarySoft,
                borderRadius: radii.pill,
                paddingHorizontal: spacing.md,
                marginTop: spacing.xs,
              },
            ]}
          >
            <Feather name="refresh-cw" size={14} color={colors.primary} />
            <Text
              style={[
                typography.label,
                { color: colors.primary, marginLeft: 6 },
              ]}
            >
              Tap to retry
            </Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  if (!hasMore) {
    return (
      <View style={[styles.container, { paddingVertical: spacing.lg }]}>
        <Feather name="check-circle" size={14} color={colors.textMuted} />
        <Text style={[typography.caption, { color: colors.textMuted, marginLeft: 6 }]}>
          You have explored all {itemCount} recipes in this category.
        </Text>
      </View>
    );
  }

  return <View style={{ height: spacing.lg }} />;
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryBtn: {
    minHeight: TOUCH_TARGET_MIN,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
