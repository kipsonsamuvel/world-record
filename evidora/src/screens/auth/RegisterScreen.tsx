import React, { useMemo, useState } from 'react';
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
import { AppButton, AppInput, Badge } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { registerSchema } from '../../lib/validation';
import { colors, gradients, radius, shadows, spacing } from '../../theme/theme';
import { AuthStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const { signUp, enterGuestMode, backendMode } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const rules = useMemo(
    () => [
      { label: 'At least 8 characters', ok: password.length >= 8 },
      { label: 'One uppercase letter (A–Z)', ok: /[A-Z]/.test(password) },
      { label: 'One number (0–9)', ok: /[0-9]/.test(password) },
      {
        label: 'Passwords match',
        ok: confirmPassword.length > 0 && password === confirmPassword,
      },
    ],
    [password, confirmPassword]
  );

  const clearFieldError = (field: string) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    if (formError) setFormError('');
  };

  const handleRegister = async () => {
    setFormError('');
    setSuccessMsg('');
    const parsed = registerSchema.safeParse({
      fullName,
      email,
      phone,
      password,
      confirmPassword,
    });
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
      const result = await signUp({
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        phone: parsed.data.phone,
        password: parsed.data.password,
      });
      if (result.needsEmailConfirmation) {
        setSuccessMsg(
          result.message ??
            'Account created! Please check your email inbox to confirm your account before signing in.'
        );
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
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
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Go back"
                onPress={() =>
                  navigation.canGoBack() ? navigation.goBack() : navigation.replace('Login')
                }
                style={styles.back}
              >
                <Ionicons name="arrow-back" size={22} color={colors.white} />
              </TouchableOpacity>
              <Badge
                label={backendMode === 'supabase' ? 'Supabase Auth' : 'Local Auth'}
                tone={backendMode === 'supabase' ? 'green' : 'blue'}
                icon={backendMode === 'supabase' ? 'cloud-done' : 'shield-checkmark'}
              />
            </View>
            <Text style={styles.title}>Create Your Account</Text>
            <Text style={styles.subtitle}>
              Protect your evidence records & track your legal readiness
            </Text>
          </LinearGradient>

          <View style={[styles.card, shadows.card]}>
            {successMsg ? (
              <View style={styles.successBox} accessibilityRole="alert">
                <Ionicons name="mail-open-outline" size={20} color={colors.success} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.successTitle}>Verification Email Sent</Text>
                  <Text style={styles.successText}>{successMsg}</Text>
                  <TouchableOpacity
                    onPress={() => navigation.replace('Login')}
                    style={{ marginTop: 8 }}
                  >
                    <Text style={styles.linkText}>Go to Sign In →</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : null}

            {formError ? (
              <View style={styles.alert} accessibilityRole="alert">
                <Ionicons name="alert-circle" size={18} color={colors.danger} />
                <Text style={styles.alertText}>{formError}</Text>
              </View>
            ) : null}

            <AppInput
              label="Full Name"
              required
              icon="person-outline"
              value={fullName}
              onChangeText={(v) => {
                setFullName(v);
                clearFieldError('fullName');
              }}
              placeholder="e.g., Priya Nair"
              autoComplete="name"
              error={errors.fullName}
            />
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
              label="Phone Number (Optional)"
              icon="call-outline"
              value={phone}
              onChangeText={(v) => {
                setPhone(v);
                clearFieldError('phone');
              }}
              placeholder="+91 98765 43210"
              keyboardType="phone-pad"
              error={errors.phone}
            />
            <AppInput
              label="Password"
              required
              icon="lock-closed-outline"
              value={password}
              onChangeText={(v) => {
                setPassword(v);
                clearFieldError('password');
                clearFieldError('confirmPassword');
              }}
              placeholder="Min 8 chars, uppercase & number"
              secureTextEntry={!showPass}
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
            <AppInput
              label="Confirm Password"
              required
              icon="checkmark-circle-outline"
              value={confirmPassword}
              onChangeText={(v) => {
                setConfirmPassword(v);
                clearFieldError('confirmPassword');
              }}
              placeholder="Re-enter your password"
              secureTextEntry={!showConfirmPass}
              error={errors.confirmPassword}
              rightElement={
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel={showConfirmPass ? 'Hide confirm password' : 'Show confirm password'}
                  onPress={() => setShowConfirmPass((v) => !v)}
                  hitSlop={10}
                >
                  <Ionicons
                    name={showConfirmPass ? 'eye-off-outline' : 'eye-outline'}
                    size={21}
                    color={colors.slate500}
                  />
                </TouchableOpacity>
              }
            />

            {/* Live password checklist */}
            {password.length > 0 || confirmPassword.length > 0 ? (
              <View style={styles.rulesBox}>
                {rules.map((r) => (
                  <View key={r.label} style={styles.ruleRow}>
                    <Ionicons
                      name={r.ok ? 'checkmark-circle' : 'ellipse-outline'}
                      size={14}
                      color={r.ok ? colors.success : colors.slate400}
                    />
                    <Text
                      style={[
                        styles.ruleText,
                        r.ok && { color: colors.successText, fontWeight: '600' },
                      ]}
                    >
                      {r.label}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}

            <Text style={styles.privacyNote}>
              Your private evidence records and uploads are strictly isolated to your account using
              Row Level Security and SHA-256 hashes.
            </Text>

            <AppButton
              title="Create Account"
              onPress={handleRegister}
              loading={loading}
              icon="person-add-outline"
              size="lg"
            />

            <AppButton
              title="Explore as Guest (Learning Only)"
              onPress={enterGuestMode}
              variant="secondary"
              icon="school-outline"
              size="md"
              style={{ marginTop: spacing.md }}
            />

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => navigation.replace('Login')}>
                <Text style={styles.linkText}>Sign In</Text>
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
    marginBottom: spacing.md,
  },
  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 24, fontWeight: '800', color: colors.white },
  subtitle: { fontSize: 13, color: colors.sky200, marginTop: 3 },
  card: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginTop: -24,
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  successBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.successLight,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    gap: 10,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  successTitle: { fontSize: 13.5, fontWeight: '800', color: colors.successText },
  successText: { fontSize: 12.5, color: colors.successText, lineHeight: 18, marginTop: 2 },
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
  alertText: { flex: 1, fontSize: 12.5, color: colors.dangerText, fontWeight: '600', lineHeight: 18 },
  rulesBox: {
    backgroundColor: colors.ice50,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.sky200,
    marginBottom: spacing.md,
    gap: 5,
  },
  ruleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  ruleText: { fontSize: 12, color: colors.slate600 },
  privacyNote: {
    fontSize: 12,
    color: colors.slate500,
    marginBottom: spacing.lg,
    lineHeight: 17,
  },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xl },
  footerText: { fontSize: 13.5, color: colors.slate600 },
  linkText: { fontSize: 13.5, fontWeight: '700', color: colors.royal },
});
