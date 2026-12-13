import { Feather } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { Image } from 'expo-image';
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
    <SafeAreaView
      edges={['bottom']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.heroBanner, { backgroundColor: colors.primary }]}>
            <View style={[styles.decorCircleOne, { backgroundColor: 'rgba(255,255,255,0.1)' }]} />
            <View style={[styles.decorCircleTwo, { backgroundColor: 'rgba(255,255,255,0.08)' }]} />

            <SafeAreaView edges={['top']} style={styles.heroInner}>
              <View style={styles.logoFrame}>
                <Image
                  source={require('@/assets/images/icon.png')}
                  style={[styles.logoBadge, { borderRadius: radii.xl }]}
                  contentFit="cover"
                />
              </View>
              <Text style={[typography.display, styles.heroTitle]}>Rasa</Text>
              <Text style={[typography.body, styles.heroSubtitle]}>
                Explore world cuisines, save favourites & share your own recipes
              </Text>
              <View style={[styles.featurePillsRow, { marginTop: spacing.md, gap: spacing.xs }]}>
                <View style={styles.heroChip}>
                  <Feather name="globe" size={12} color="#FFFFFF" />
                  <Text style={styles.heroChipText}>30+ Cuisines</Text>
                </View>
                <View style={styles.heroChip}>
                  <Feather name="heart" size={12} color="#FFFFFF" />
                  <Text style={styles.heroChipText}>Saved Recipes</Text>
                </View>
                <View style={styles.heroChip}>
                  <Feather name="shield" size={12} color="#FFFFFF" />
                  <Text style={styles.heroChipText}>Secure Auth</Text>
                </View>
              </View>
            </SafeAreaView>
          </View>

          <View style={[styles.formContainer, { paddingHorizontal: spacing.lg }]}>
            <View
              style={[
                styles.card,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: radii.xl,
                  padding: spacing.lg,
                  shadowColor: colors.shadow,
                },
              ]}
            >
              <Text style={[typography.h2, { color: colors.textPrimary }]}>
                Welcome back, Chef
              </Text>
              <Text
                style={[
                  typography.caption,
                  { color: colors.textSecondary, marginTop: spacing.xxs, marginBottom: spacing.md },
                ]}
              >
                Sign in to access your kitchen, saved dishes, and community notes
              </Text>

              {error ? (
                <View
                  style={[
                    styles.errorBanner,
                    {
                      backgroundColor: colors.dangerSoft,
                      borderRadius: radii.md,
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
                    borderColor: colors.border,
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
                    { color: colors.textSecondary, marginLeft: spacing.xs, fontWeight: '600' },
                  ]}
                >
                  Quick Fill Demo Account (emilys)
                </Text>
              </Pressable>
            </View>

            <View style={[styles.footerRow, { marginTop: spacing.lg, marginBottom: spacing.xl }]}>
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
  },
  heroBanner: {
    paddingTop: 20,
    paddingBottom: 56,
    paddingHorizontal: 24,
    overflow: 'hidden',
    position: 'relative',
  },
  decorCircleOne: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    top: -60,
    right: -50,
  },
  decorCircleTwo: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    bottom: -40,
    left: -40,
  },
  heroInner: {
    alignItems: 'center',
  },
  logoFrame: {
    padding: 4,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  logoBadge: {
    width: 72,
    height: 72,
  },
  heroTitle: {
    color: '#FFFFFF',
    marginTop: 12,
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    marginTop: 4,
    maxWidth: 320,
  },
  featurePillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  heroChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  heroChipText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 5,
  },
  formContainer: {
    marginTop: -28,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  card: {
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
      },
      android: {
        elevation: 6,
      },
      default: {},
    }),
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
    borderWidth: 1,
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
