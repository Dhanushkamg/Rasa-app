import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/shared/components/EmptyState';
import { useAppTheme } from '@/theme/useAppTheme';

export default function FavouritesScreen() {
  const { colors } = useAppTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <EmptyState
        icon="heart"
        title="No Saved Favourites Yet"
        description="Recipes you bookmark will appear here and persist across restarts."
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
