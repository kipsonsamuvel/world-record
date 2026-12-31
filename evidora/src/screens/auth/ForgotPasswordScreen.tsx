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
import { forgotPasswordSchema } from '../../lib/validation';
import { colors, gradients, radius, shadows, spacing } from '../../theme/theme';
import { AuthStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

export const ForgotPasswordScreen: React.FC<Props> = ({ navigation }) => {
  const { resetPassword, backendMode } = useAuth();
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');
    setMessage('');
    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message ?? 'Enter a valid email address.');
      return;
    }
    setFieldError('');
    setLoading(true);
    try {
      const res = await resetPassword(parsed.data.email);
      setMessage(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reset link. Please try again.');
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
        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: spacing.xxl }} keyboardShouldPersistTaps="handled">
          <LinearGradient colors={gradients.deepNavy} style={styles.top}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={() => navigation.goBack()}
              style={styles.back}
            >
              <Ionicons name="arrow-back" size={22} color={colors.white} />
            </TouchableOpacity>
            <Text style={styles.title}>Reset Password</Text>
            <Text style={styles.subtitle}>
              Enter your registered email and we’ll send recovery instructions
            </Text>
          </LinearGradient>

          <View style={[styles.card, shadows.card]}>
            <View style={styles.iconCircle}>
              <Ionicons name="key-outline" size={28} color={colors.royal} />
            </View>

            {message ? (
              <View style={[styles.banner, styles.successBanner]} accessibilityRole="alert">
                <Ionicons name="checkmark-circle" size={19} color={colors.success} />
                <Text style={[styles.bannerText, { color: colors.successText }]}>{message}</Text>
              </View>
            ) : null}
            {error ? (
              <View style={[styles.banner, styles.errorBanner]} accessibilityRole="alert">
                <Ionicons name="alert-circle" size={19} color={colors.danger} />
                <Text style={[styles.bannerText, { color: colors.dangerText }]}>{error}</Text>
              </View>
            ) : null}

            <AppInput
              label="Registered Email Address"
              required
              icon="mail-outline"
              value={email}
              onChangeText={(v) => {
                setEmail(v);
                if (fieldError) setFieldError('');
                if (error) setError('');
              }}
              placeholder="you@example.com"
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              error={fieldError}
              helperText={
                backendMode === 'supabase'
                  ? 'A secure password reset link will be emailed via Supabase Auth.'
                  : 'Running in Local Mode — live reset emails require Supabase credentials in .env.'
              }
            />

            <AppButton
              title="Send Reset Instructions"
              icon="send-outline"
              onPress={handleSubmit}
              loading={loading}
              size="lg"
              style={{ marginTop: spacing.xs }}
            />
            <AppButton
              title="Back to Sign In"
              onPress={() => navigation.goBack()}
              variant="ghost"
              style={{ marginTop: spacing.sm }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  top: {
    paddingTop: 48,
    paddingBottom: 42,
    paddingHorizontal: spacing.xl,
    borderBottomLeftRadius: radius.xxl,
    borderBottomRightRadius: radius.xxl,
  },
  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: { fontSize: 24, fontWeight: '800', color: colors.white },
  subtitle: { fontSize: 13, color: colors.sky200, marginTop: 3, lineHeight: 19 },
  card: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginTop: -24,
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  iconCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.sky100,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: spacing.lg,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    gap: 8,
    borderWidth: 1,
  },
  successBanner: { backgroundColor: colors.successLight, borderColor: '#A7F3D0' },
  errorBanner: { backgroundColor: colors.dangerLight, borderColor: '#FECACA' },
  bannerText: { flex: 1, fontSize: 12.5, fontWeight: '600', lineHeight: 18 },
});
