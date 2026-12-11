import { Feather } from '@expo/vector-icons';
import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { ALL_CATEGORY } from '@/features/recipes/recipesSlice';
import { MealCategory } from '@/features/recipes/types';
import { TOUCH_TARGET_MIN } from '@/theme';
import { useAppTheme } from '@/theme/useAppTheme';

interface CategoryPillsProps {
  categories: MealCategory[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

export function CategoryPills({
  categories,
  selectedCategory,
  onSelectCategory,
}: CategoryPillsProps) {
  const { colors, radii, spacing, typography } = useAppTheme();

  const pillItems = [ALL_CATEGORY, ...categories.map((cat) => cat.name)];

  return (
    <View style={styles.wrapper}>
      <FlatList
        horizontal
        data={pillItems}
        keyExtractor={(item) => item}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.sm,
          gap: spacing.xs,
        }}
        renderItem={({ item }) => {
          const isSelected = item === selectedCategory;
          return (
            <Pressable
              onPress={() => onSelectCategory(item)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              style={({ pressed }) => [
                styles.pill,
                {
                  backgroundColor: isSelected
                    ? colors.primary
                    : pressed
                      ? colors.primarySoft
                      : colors.surface,
                  borderColor: isSelected ? colors.primary : colors.border,
                  borderRadius: radii.pill,
                  paddingHorizontal: spacing.md,
                },
              ]}
            >
              {item === ALL_CATEGORY ? (
                <Feather
                  name="grid"
                  size={14}
                  color={isSelected ? colors.onPrimary : colors.textSecondary}
                  style={{ marginRight: 6 }}
                />
              ) : null}
              <Text
                style={[
                  typography.bodyBold,
                  {
                    fontSize: 13,
                    color: isSelected ? colors.onPrimary : colors.textPrimary,
                  },
                ]}
              >
                {item}
              </Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexGrow: 0,
  },
  pill: {
    minHeight: TOUCH_TARGET_MIN,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
