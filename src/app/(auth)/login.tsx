import { Feather } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'expo-router';
import React, { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LoginFormValues, loginSchema } from '@/features/auth/authSchemas';
import { clearAuthError, loginUser } from '@/features/auth/authSlice';
import { AppButton } from '@/shared/components/AppButton';
import { AppTextInput } from '@/shared/components/AppTextInput';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { TOUCH_TARGET_MIN } from '@/theme';
import { useAppTheme } from '@/theme/useAppTheme';

export default function LoginScreen() {
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);
  const { colors, radii, spacing, typography } = useAppTheme();

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const onSubmit = (values: LoginFormValues) => {
    dispatch(loginUser(values));
  };

  const fillDemoCredentials = () => {
    setValue('username', 'emilys', { shouldValidate: true });
    setValue('password', 'emilyspass', { shouldValidate: true });
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[styles.scrollContent, { padding: spacing.xl }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brandHeader}>
            <View
              style={[
                styles.logoBadge,
                { backgroundColor: colors.primarySoft, borderRadius: radii.xl },
              ]}
            >
              <Feather name="book-open" size={30} color={colors.primary} />
            </View>
            <Text style={[typography.display, { color: colors.textPrimary, marginTop: spacing.md }]}>
              Rasa
            </Text>
            <Text
              style={[
                typography.body,
                styles.subtitle,
                { color: colors.textSecondary, marginTop: spacing.xxs },
              ]}
            >
              Discover curated recipes from kitchens around the world.
            </Text>
          </View>

          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radii.lg,
                padding: spacing.lg,
                marginTop: spacing.xl,
              },
            ]}
          >
            <Text style={[typography.h2, { color: colors.textPrimary }]}>Welcome back</Text>
            <Text
              style={[
                typography.caption,
                { color: colors.textSecondary, marginTop: spacing.xxs, marginBottom: spacing.md },
              ]}
            >
              Sign in with your DummyJSON account to continue
            </Text>

            {error ? (
              <View
                style={[
                  styles.errorBanner,
                  {
                    backgroundColor: colors.dangerSoft,
                    borderRadius: radii.sm,
                    padding: spacing.sm,
                    marginBottom: spacing.md,
                  },
                ]}
              >
                <Feather name="alert-circle" size={16} color={colors.danger} />
                <Text
                  style={[
                    typography.caption,
                    { color: colors.danger, marginLeft: spacing.xs, flex: 1 },
                  ]}
                >
                  {error}
                </Text>
              </View>
            ) : null}

            <View style={{ gap: spacing.md }}>
              <Controller
                control={control}
                name="username"
                render={({ field: { onChange, onBlur, value } }) => (
                  <AppTextInput
                    label="Username"
                    icon="user"
                    placeholder="e.g. emilys"
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="next"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={(text) => {
                      if (error) dispatch(clearAuthError());
                      onChange(text);
                    }}
                    error={errors.username?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <AppTextInput
                    label="Password"
                    icon="lock"
                    placeholder="Enter your password"
                    isPassword
                    autoCapitalize="none"
                    returnKeyType="done"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={(text) => {
                      if (error) dispatch(clearAuthError());
                      onChange(text);
                    }}
                    onSubmitEditing={() => handleSubmit(onSubmit)()}
                    error={errors.password?.message}
                  />
                )}
              />
            </View>

            <AppButton
              title="Sign In"
              icon="log-in"
              loading={isLoading}
              onPress={handleSubmit(onSubmit)}
              style={{ marginTop: spacing.lg }}
            />

            <Pressable
              onPress={fillDemoCredentials}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.demoPill,
                {
                  backgroundColor: pressed ? colors.primarySoft : colors.surfaceMuted,
                  borderRadius: radii.md,
                  marginTop: spacing.md,
                  paddingHorizontal: spacing.sm,
                },
              ]}
            >
              <Feather name="zap" size={15} color={colors.primary} />
              <Text
                style={[
                  typography.caption,
                  { color: colors.textSecondary, marginLeft: spacing.xs },
                ]}
              >
                Tap to fill demo user (emilys / emilyspass)
              </Text>
            </Pressable>
          </View>

          <View style={[styles.footerRow, { marginTop: spacing.xl }]}>
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              New to Rasa?{' '}
            </Text>
            <Link href="/(auth)/register" asChild>
              <Pressable accessibilityRole="link" style={styles.footerLink}>
                <Text style={[typography.bodyBold, { color: colors.primary }]}>
                  Create an account
                </Text>
              </Pressable>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  brandHeader: {
    alignItems: 'center',
  },
  logoBadge: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitle: {
    textAlign: 'center',
  },
  card: {
    borderWidth: 1,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  demoPill: {
    minHeight: TOUCH_TARGET_MIN,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerLink: {
    minHeight: TOUCH_TARGET_MIN,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
});
