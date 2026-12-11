import { Feather } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';

import { TOUCH_TARGET_MIN } from '@/theme';
import { useAppTheme } from '@/theme/useAppTheme';

interface AppTextInputProps extends TextInputProps {
  label: string;
  icon?: React.ComponentProps<typeof Feather>['name'];
  error?: string;
  isPassword?: boolean;
}

export function AppTextInput({
  label,
  icon,
  error,
  isPassword = false,
  style,
  ...inputProps
}: AppTextInputProps) {
  const { colors, radii, spacing, typography } = useAppTheme();
  const [focused, setFocused] = useState(false);
  const [obscureText, setObscureText] = useState(isPassword);

  const borderColor = error
    ? colors.danger
    : focused
      ? colors.primary
      : colors.border;

  return (
    <View style={styles.container}>
      <Text style={[typography.label, { color: colors.textSecondary, marginBottom: spacing.xxs + 2 }]}>
        {label}
      </Text>
      <View
        style={[
          styles.inputWrapper,
          {
            backgroundColor: colors.surface,
            borderColor,
            borderRadius: radii.md,
            paddingLeft: spacing.sm,
            paddingRight: isPassword ? spacing.xxs : spacing.sm,
          },
        ]}
      >
        {icon ? (
          <Feather
            name={icon}
            size={18}
            color={error ? colors.danger : focused ? colors.primary : colors.textMuted}
            style={{ marginRight: spacing.xs }}
          />
        ) : null}
        <TextInput
          {...inputProps}
          secureTextEntry={isPassword ? obscureText : false}
          placeholderTextColor={colors.textMuted}
          onFocus={(e) => {
            setFocused(true);
            inputProps.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            inputProps.onBlur?.(e);
          }}
          style={[
            typography.body,
            styles.input,
            { color: colors.textPrimary },
            style,
          ]}
        />
        {isPassword ? (
          <Pressable
            onPress={() => setObscureText((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel={obscureText ? 'Show password' : 'Hide password'}
            style={styles.eyeButton}
          >
            <Feather
              name={obscureText ? 'eye' : 'eye-off'}
              size={18}
              color={colors.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text style={[typography.caption, { color: colors.danger, marginTop: spacing.xxs }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  inputWrapper: {
    minHeight: TOUCH_TARGET_MIN,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
  },
  eyeButton: {
    width: TOUCH_TARGET_MIN,
    height: TOUCH_TARGET_MIN,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
