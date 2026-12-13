import { Feather } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RegisterFormValues, registerSchema } from '@/features/auth/authSchemas';
import {
  clearAuthError,
  registerUser,
  resetRegistrationState,
} from '@/features/auth/authSlice';
import { AppButton } from '@/shared/components/AppButton';
import { AppTextInput } from '@/shared/components/AppTextInput';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { TOUCH_TARGET_MIN } from '@/theme';
import { useAppTheme } from '@/theme/useAppTheme';

export default function RegisterScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { isLoading, error, registrationSuccess } = useAppSelector((state) => state.auth);
  const { colors, radii, spacing, typography } = useAppTheme();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    if (registrationSuccess) {
      Alert.alert(
        'Account Created',
        'Your account has been registered. Please sign in to continue.',
        [
          {
            text: 'Go to Login',
            onPress: () => {
              dispatch(resetRegistrationState());
              router.replace('/(auth)/login');
            },
          },
        ]
      );
    }
  }, [registrationSuccess, dispatch, router]);

  useEffect(() => {
    return () => {
      dispatch(resetRegistrationState());
    };
  }, [dispatch]);

  const onSubmit = (values: RegisterFormValues) => {
    dispatch(
      registerUser({
        firstName: values.firstName,
        lastName: values.lastName,
        username: values.username,
        email: values.email,
        password: values.password,
      })
    );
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
          <View style={styles.headerRow}>
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="Go back to login"
              style={[
                styles.backButton,
                { backgroundColor: colors.surfaceMuted, borderRadius: radii.pill },
              ]}
            >
              <Feather name="arrow-left" size={20} color={colors.textPrimary} />
            </Pressable>
            <View style={{ marginLeft: spacing.sm, flex: 1 }}>
              <Text style={[typography.h1, { color: colors.textPrimary }]}>Create Account</Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                Join Rasa to save and explore recipes
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radii.lg,
                padding: spacing.lg,
                marginTop: spacing.lg,
              },
            ]}
          >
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
              <View style={styles.nameRow}>
                <View style={styles.flex}>
                  <Controller
                    control={control}
                    name="firstName"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <AppTextInput
                        label="First Name"
                        placeholder="Maya"
                        value={value}
                        onBlur={onBlur}
                        onChangeText={(text) => {
                          if (error) dispatch(clearAuthError());
                          onChange(text);
                        }}
                        error={errors.firstName?.message}
                      />
                    )}
                  />
                </View>
                <View style={{ width: spacing.sm }} />
                <View style={styles.flex}>
                  <Controller
                    control={control}
                    name="lastName"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <AppTextInput
                        label="Last Name"
                        placeholder="Perera"
                        value={value}
                        onBlur={onBlur}
                        onChangeText={(text) => {
                          if (error) dispatch(clearAuthError());
                          onChange(text);
                        }}
                        error={errors.lastName?.message}
                      />
                    )}
                  />
                </View>
              </View>

              <Controller
                control={control}
                name="username"
                render={({ field: { onChange, onBlur, value } }) => (
                  <AppTextInput
                    label="Username"
                    icon="user"
                    placeholder="maya_cooks"
                    autoCapitalize="none"
                    autoCorrect={false}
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
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <AppTextInput
                    label="Email"
                    icon="mail"
                    placeholder="maya@example.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={value}
                    onBlur={onBlur}
                    onChangeText={(text) => {
                      if (error) dispatch(clearAuthError());
                      onChange(text);
                    }}
                    error={errors.email?.message}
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
                    placeholder="At least 6 characters"
                    isPassword
                    autoCapitalize="none"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.password?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="confirmPassword"
                render={({ field: { onChange, onBlur, value } }) => (
                  <AppTextInput
                    label="Confirm Password"
                    icon="check-circle"
                    placeholder="Re-enter password"
                    isPassword
                    autoCapitalize="none"
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    onSubmitEditing={() => handleSubmit(onSubmit)()}
                    error={errors.confirmPassword?.message}
                  />
                )}
              />
            </View>

            <AppButton
              title="Create Account"
              icon="user-plus"
              loading={isLoading}
              onPress={handleSubmit(onSubmit)}
              style={{ marginTop: spacing.lg }}
            />
          </View>

          <View style={[styles.footerRow, { marginTop: spacing.lg }]}>
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              Already have an account?{' '}
            </Text>
            <Link href="/(auth)/login" asChild>
              <Pressable accessibilityRole="link" style={styles.footerLink}>
                <Text style={[typography.bodyBold, { color: colors.primary }]}>Sign In</Text>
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: TOUCH_TARGET_MIN,
    height: TOUCH_TARGET_MIN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    borderWidth: 1,
  },
  nameRow: {
    flexDirection: 'row',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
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
