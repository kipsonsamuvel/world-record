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
import { AppButton, AppInput } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { registerSchema } from '../../lib/validation';
import { colors, gradients, radius, spacing } from '../../theme/theme';
import { AuthStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const { signUp } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    setFormError('');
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
        next[key] = i.message;
      });
      setErrors(next);
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      await signUp({
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        phone: parsed.data.phone,
        password: parsed.data.password,
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Registration failed.');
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
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <LinearGradient colors={gradients.deepNavy} style={styles.top}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
              <Ionicons name="arrow-back" size={22} color={colors.white} />
            </TouchableOpacity>
            <Text style={styles.title}>Create Your Account</Text>
            <Text style={styles.subtitle}>
              Start documenting evidence & learning your legal rights
            </Text>
          </LinearGradient>

          <View style={styles.card}>
            {formError ? (
              <View style={styles.alert}>
                <Ionicons name="alert-circle" size={18} color={colors.danger} />
                <Text style={styles.alertText}>{formError}</Text>
              </View>
            ) : null}

            <AppInput
              label="Full Name"
              required
              icon="person-outline"
              value={fullName}
              onChangeText={setFullName}
              placeholder="e.g., Priya Nair"
              error={errors.fullName}
            />
            <AppInput
              label="Email Address"
              required
              icon="mail-outline"
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              error={errors.email}
            />
            <AppInput
              label="Phone Number (Optional)"
              icon="call-outline"
              value={phone}
              onChangeText={setPhone}
              placeholder="+91 98765 43210"
              keyboardType="phone-pad"
              error={errors.phone}
            />
            <AppInput
              label="Password"
              required
              icon="lock-closed-outline"
              value={password}
              onChangeText={setPassword}
              placeholder="Min 8 chars, uppercase & number"
              secureTextEntry={!showPass}
              error={errors.password}
              rightElement={
                <TouchableOpacity onPress={() => setShowPass((v) => !v)} hitSlop={8}>
                  <Ionicons
                    name={showPass ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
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
              onChangeText={setConfirmPassword}
              placeholder="Re-enter password"
              secureTextEntry={!showPass}
              error={errors.confirmPassword}
            />

            <Text style={styles.privacyNote}>
              Your evidence records are scoped privately to your account with SHA-256 integrity
              fingerprints.
            </Text>

            <AppButton title="Create Account" onPress={handleRegister} loading={loading} size="lg" />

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
    paddingTop: 52,
    paddingBottom: 38,
    paddingHorizontal: spacing.xl,
    borderBottomLeftRadius: radius.xxl,
    borderBottomRightRadius: radius.xxl,
  },
  back: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: { fontSize: 24, fontWeight: '800', color: colors.white },
  subtitle: { fontSize: 13, color: colors.sky200, marginTop: 3 },
  card: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginTop: -22,
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: '#E8EFFA',
    shadowColor: '#0F2342',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  alert: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.dangerLight,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    gap: 8,
  },
  alertText: { flex: 1, fontSize: 12.5, color: colors.dangerText, fontWeight: '600' },
  privacyNote: {
    fontSize: 12,
    color: colors.slate500,
    marginBottom: spacing.lg,
    lineHeight: 17,
  },
  footerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xl },
  footerText: { fontSize: 13.5, color: colors.slate600 },
  linkText: { fontSize: 13.5, fontWeight: '700', color: colors.royal600 },
});
