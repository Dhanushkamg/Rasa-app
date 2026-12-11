import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';

import { TOUCH_TARGET_MIN } from '@/theme';
import { useAppTheme } from '@/theme/useAppTheme';

interface AnimatedFavouriteButtonProps {
  isFavourite: boolean;
  onPress: () => void;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

export function AnimatedFavouriteButton({
  isFavourite,
  onPress,
  style,
  accessibilityLabel,
}: AnimatedFavouriteButtonProps) {
  const { colors, radii } = useAppTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    scale.set(
      withSequence(
        withSpring(1.3, { damping: 8, stiffness: 320 }),
        withSpring(1, { damping: 10, stiffness: 260 })
      )
    );
    onPress();
  };

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={
        accessibilityLabel ?? (isFavourite ? 'Remove from favourites' : 'Add to favourites')
      }
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: isFavourite ? colors.primarySoft : colors.surfaceElevated,
          borderColor: isFavourite ? colors.primary : colors.border,
          borderRadius: radii.pill,
          opacity: pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      <Animated.View style={animatedStyle}>
        <Feather
          name="heart"
          size={20}
          color={isFavourite ? colors.primary : colors.textSecondary}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: TOUCH_TARGET_MIN,
    height: TOUCH_TARGET_MIN,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
