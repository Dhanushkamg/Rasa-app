import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useAppTheme } from '@/theme/useAppTheme';

export function RecipeSkeletonList() {
  const { colors, radii, spacing } = useAppTheme();

  return (
    <View style={{ paddingHorizontal: spacing.lg, gap: spacing.md, paddingTop: spacing.xs }}>
      {[1, 2, 3].map((key) => (
        <View
          key={key}
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radii.lg,
            },
          ]}
        >
          <View style={[styles.imageSkeleton, { backgroundColor: colors.skeleton }]} />
          <View style={{ padding: spacing.md, gap: spacing.xs }}>
            <View
              style={[
                styles.titleSkeleton,
                { backgroundColor: colors.skeleton, borderRadius: radii.sm },
              ]}
            />
            <View
              style={[
                styles.metaSkeleton,
                { backgroundColor: colors.skeleton, borderRadius: radii.sm },
              ]}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  imageSkeleton: {
    width: '100%',
    height: 184,
  },
  titleSkeleton: {
    height: 20,
    width: '72%',
  },
  metaSkeleton: {
    height: 14,
    width: '45%',
  },
});
