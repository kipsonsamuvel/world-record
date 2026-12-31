import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BrandLogo } from '../../components/BrandLogo';
import { AppButton } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { colors, gradients, radius, spacing } from '../../theme/theme';
import { AuthStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<AuthStackParamList, 'Welcome'>;

const HIGHLIGHTS = [
  { icon: 'shield-checkmark-outline' as const, title: 'Know Your Legal Rights', sub: 'Plain-English guides, Golden Hour & banking rules' },
  { icon: 'finger-print-outline' as const, title: 'Preserve Fraud Evidence', sub: 'Capture photos, docs & SHA-256 tamper-proof hashes' },
  { icon: 'document-text-outline' as const, title: 'Export PDF Dossiers', sub: 'Generate structured reports ready for 1930 / banks' },
];

export const WelcomeScreen: React.FC<Props> = ({ navigation }) => {
  const { signInDemo, enterGuestMode, backendMode } = useAuth();
  const [demoLoading, setDemoLoading] = React.useState(false);

  const handleDemo = async () => {
    setDemoLoading(true);
    try {
      await signInDemo();
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <LinearGradient colors={gradients.navyHero} style={styles.gradient}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.modePill}>
            <Ionicons
              name={backendMode === 'supabase' ? 'cloud-done-outline' : 'lock-closed-outline'}
              size={13}
              color={colors.sky200}
            />
            <Text style={styles.modeText}>
              {backendMode === 'supabase' ? 'Supabase Cloud Connected' : 'Local Encrypted Vault Ready'}
            </Text>
          </View>

          <View style={styles.heroCenter}>
            <View style={styles.logoHalo}>
              <BrandLogo size={76} light />
            </View>
            <Text style={styles.brandName}>EVIDORA</Text>
            <Text style={styles.tagline}>
              Know Your Rights. Preserve Your Evidence.
            </Text>
            <Text style={styles.subTagline}>
              Identify scams early, preserve tamper-proof digital proof, master your legal rights, and report fraud with confidence.
            </Text>
          </View>

          <View style={styles.featureList}>
            {HIGHLIGHTS.map((item) => (
              <View key={item.title} style={styles.featureRow}>
                <View style={styles.featureIcon}>
                  <Ionicons name={item.icon} size={20} color={colors.sky200} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.featureTitle}>{item.title}</Text>
                  <Text style={styles.featureSub}>{item.sub}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.actions}>
            <AppButton
              title="Create Free Account"
              onPress={() => navigation.navigate('Register')}
              icon="person-add-outline"
              size="lg"
              variant="secondary"
            />
            <AppButton
              title="Sign In"
              onPress={() => navigation.navigate('Login')}
              icon="log-in-outline"
              size="lg"
              variant="outline"
              style={styles.whiteOutline}
            />
            <AppButton
              title="Continue as Guest (Learning)"
              onPress={enterGuestMode}
              variant="ghost"
              size="sm"
              style={{ marginTop: 4 }}
              icon="school-outline"
            />
            {backendMode === 'local' ? (
              <AppButton
                title="Try Instant Demo Workspace"
                onPress={handleDemo}
                loading={demoLoading}
                variant="ghost"
                size="sm"
                icon="sparkles-outline"
              />
            ) : null}
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  safe: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    justifyContent: 'space-between',
  },
  modePill: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    gap: 6,
  },
  modeText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: colors.sky100,
  },
  heroCenter: {
    alignItems: 'center',
    marginVertical: spacing.xxl,
  },
  logoHalo: {
    width: 116,
    height: 116,
    borderRadius: 34,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(191,219,254,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  brandName: {
    fontSize: 34,
    fontWeight: '900',
    color: colors.white,
    letterSpacing: 4,
  },
  tagline: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.sky200,
    textAlign: 'center',
    marginTop: 8,
  },
  subTagline: {
    fontSize: 13.5,
    color: '#CBD5E1',
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 10,
    maxWidth: 320,
  },
  featureList: {
    backgroundColor: 'rgba(10,22,40,0.42)',
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(147,197,253,0.18)',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  featureIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(37,99,235,0.32)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.white,
  },
  featureSub: {
    fontSize: 12,
    color: '#CBD5E1',
    marginTop: 1,
  },
  actions: {
    gap: spacing.sm,
  },
  whiteOutline: {
    borderColor: 'rgba(255,255,255,0.55)',
  },
});
