import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BrandLogo } from '../../components/BrandLogo';
import { AppButton, AppInput, Badge } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { loginSchema } from '../../lib/validation';
import { colors, gradients, radius, shadows, spacing } from '../../theme/theme';
import { AuthStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const { signIn, signInDemo, enterGuestMode, backendMode } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);

  const clearFieldError = (field: string) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (formError) setFormError('');
  };

  const handleLogin = async () => {
    setFormError('');
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      parsed.error.issues.forEach((i) => {
        const key = String(i.path[0] ?? 'form');
        if (!next[key]) next[key] = i.message;
      });
      setErrors(next);
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      await signIn(parsed.data.email, parsed.data.password);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGuestMode = async () => {
    setGuestLoading(true);
    try {
      await enterGuestMode();
    } finally {
      setGuestLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <LinearGradient colors={gradients.deepNavy} style={styles.top}>
            <View style={styles.topRow}>
              {navigation.canGoBack() ? (
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel="Go back"
                  onPress={() => navigation.goBack()}
                  style={styles.back}
                >
                  <Ionicons name="arrow-back" size={22} color={colors.white} />
                </TouchableOpacity>
              ) : (
                <View style={styles.backSpacer} />
              )}
              <Badge
                label={backendMode === 'supabase' ? 'Supabase Auth' : 'Local Auth'}
                tone={backendMode === 'supabase' ? 'green' : 'blue'}
                icon={backendMode === 'supabase' ? 'cloud-done' : 'shield-checkmark'}
              />
            </View>

            <View style={styles.brandRow}>
              <BrandLogo size={48} light />
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>Welcome Back</Text>
                <Text style={styles.subtitle}>Sign in to access your private EVIDORA vault</Text>
              </View>
            </View>
          </LinearGradient>

          <View style={[styles.card, shadows.card]}>
            {formError ? (
              <View style={styles.alert} accessibilityRole="alert">
                <Ionicons name="alert-circle" size={18} color={colors.danger} />
                <Text style={styles.alertText}>{formError}</Text>
              </View>
            ) : null}

            <AppInput
              label="Email Address"
              required
              icon="mail-outline"
              value={email}
              onChangeText={(v) => {
                setEmail(v);
                clearFieldError('email');
              }}
              placeholder="you@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              error={errors.email}
            />

            <AppInput
              label="Password"
              required
              icon="lock-closed-outline"
              value={password}
              onChangeText={(v) => {
                setPassword(v);
                clearFieldError('password');
              }}
              placeholder="Enter your password"
              secureTextEntry={!showPass}
              autoComplete="password"
              error={errors.password}
              rightElement={
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel={showPass ? 'Hide password' : 'Show password'}
                  onPress={() => setShowPass((v) => !v)}
                  hitSlop={10}
                >
                  <Ionicons
                    name={showPass ? 'eye-off-outline' : 'eye-outline'}
                    size={21}
                    color={colors.slate500}
                  />
                </TouchableOpacity>
              }
            />

            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => navigation.navigate('ForgotPassword')}
              style={styles.forgotWrap}
            >
              <Text style={styles.linkText}>Forgot password?</Text>
            </TouchableOpacity>

            <AppButton
              title="Sign In"
              onPress={handleLogin}
              loading={loading}
              icon="log-in-outline"
              size="lg"
            />

            {/* Divider */}
            <View style={styles.orRow}>
              <View style={styles.orLine} />
              <Text style={styles.orText}>OR</Text>
              <View style={styles.orLine} />
            </View>

            {/* Guest Learning Mode */}
            <AppButton
              title="Continue as Guest (Learning Mode)"
              onPress={handleGuestMode}
              loading={guestLoading}
              variant="secondary"
              icon="school-outline"
            />
            <Text style={styles.guestNote}>
              Explore fraud guides, legal rights & quizzes right away. Private evidence records remain locked until you sign in.
            </Text>

            {backendMode === 'local' ? (
              <AppButton
                title="Try Demo Account (Full Vault)"
                onPress={signInDemo}
                variant="outline"
                icon="sparkles-outline"
                size="sm"
                style={{ marginTop: spacing.sm }}
              />
            ) : null}

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>New to EVIDORA? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                <Text style={styles.linkText}>Create Account</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  scroll: { flexGrow: 1, paddingBottom: spacing.xxl },
  top: {
    paddingTop: 48,
    paddingBottom: 42,
    paddingHorizontal: spacing.xl,
    borderBottomLeftRadius: radius.xxl,
    borderBottomRightRadius: radius.xxl,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backSpacer: {
    width: 40,
    height: 40,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.white,
  },
  subtitle: {
    fontSize: 13,
    color: colors.sky200,
    marginTop: 2,
  },
  card: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginTop: -24,
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  alert: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.dangerLight,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    gap: 8,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  alertText: {
    flex: 1,
    fontSize: 12.5,
    color: colors.dangerText,
    fontWeight: '600',
    lineHeight: 18,
  },
  forgotWrap: {
    alignSelf: 'flex-end',
    marginBottom: spacing.lg,
    marginTop: -4,
  },
  linkText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.royal,
  },
  orRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: spacing.lg,
  },
  orLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.slate200,
  },
  orText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.slate400,
    letterSpacing: 0.6,
  },
  guestNote: {
    fontSize: 11.5,
    color: colors.slate500,
    textAlign: 'center',
    lineHeight: 16,
    marginTop: 8,
    marginBottom: 6,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.xl,
  },
  footerText: {
    fontSize: 13.5,
    color: colors.slate600,
  },
});
