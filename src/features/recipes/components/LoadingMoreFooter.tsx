import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '@/theme/useAppTheme';

interface LoadingMoreFooterProps {
  isLoadingMore: boolean;
  hasMore: boolean;
  itemCount: number;
}

export function LoadingMoreFooter({
  isLoadingMore,
  hasMore,
  itemCount,
}: LoadingMoreFooterProps) {
  const { colors, spacing, typography } = useAppTheme();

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

  if (!hasMore) {
    return (
      <View style={[styles.container, { paddingVertical: spacing.lg }]}>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          You have seen all {itemCount} recipes in this category.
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
});
