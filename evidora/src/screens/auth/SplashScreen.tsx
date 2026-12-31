import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BrandLogo } from '../../components/BrandLogo';
import { colors, radius, spacing } from '../../theme/theme';

interface SplashScreenProps {
  onFinish: () => void;
  durationMs?: number;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onFinish,
  durationMs = 2800,
}) => {
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.72)).current;
  const pulseScale = useRef(new Animated.Value(0.88)).current;
  const pulseOpacity = useRef(new Animated.Value(0.38)).current;

  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleY = useRef(new Animated.Value(18)).current;

  const lineScale = useRef(new Animated.Value(0)).current;

  const tagOpacity = useRef(new Animated.Value(0)).current;
  const tagY = useRef(new Animated.Value(12)).current;

  const progress = useRef(new Animated.Value(0)).current;
  const footerOpacity = useRef(new Animated.Value(0)).current;
  const exitOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Gentle continuous ambient ring pulse
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(pulseScale, {
            toValue: 1.18,
            duration: 1300,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(pulseOpacity, {
            toValue: 0.06,
            duration: 1300,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(pulseScale, {
            toValue: 0.88,
            duration: 0,
            useNativeDriver: true,
          }),
          Animated.timing(pulseOpacity, {
            toValue: 0.38,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
      ])
    );
    pulseLoop.start();

    // Main choreographed intro sequence
    const intro = Animated.sequence([
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 520,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 6,
          tension: 58,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(titleOpacity, {
          toValue: 1,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(titleY, {
          toValue: 0,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(lineScale, {
        toValue: 1,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.timing(tagOpacity, {
          toValue: 1,
          duration: 450,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(tagY, {
          toValue: 0,
          duration: 450,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(footerOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
    ]);
    intro.start();

    // Smooth loading progress bar across splash duration
    Animated.timing(progress, {
      toValue: 1,
      duration: Math.max(1200, durationMs - 300),
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(() => {
      Animated.timing(exitOpacity, {
        toValue: 0,
        duration: 300,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) onFinish();
      });
    }, durationMs);

    return () => {
      clearTimeout(timer);
      pulseLoop.stop();
    };
  }, [
    durationMs,
    exitOpacity,
    footerOpacity,
    lineScale,
    logoOpacity,
    logoScale,
    onFinish,
    progress,
    pulseOpacity,
    pulseScale,
    tagOpacity,
    tagY,
    titleOpacity,
    titleY,
  ]);

  return (
    <Animated.View style={[styles.root, { opacity: exitOpacity }]}>
      <LinearGradient
        colors={['#0E2038', '#142B4A', '#1B3A63']}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={styles.gradient}
      >
        <SafeAreaView style={styles.safe}>
          {/* Decorative subtle top glow */}
          <View style={styles.topGlow} pointerEvents="none" />

          <View style={styles.center}>
            {/* Pulsing concentric halo + Shield/Document Logo */}
            <View style={styles.logoStage}>
              <Animated.View
                style={[
                  styles.pulseRing,
                  {
                    opacity: pulseOpacity,
                    transform: [{ scale: pulseScale }],
                  },
                ]}
              />
              <Animated.View
                style={[
                  styles.logoContainer,
                  {
                    opacity: logoOpacity,
                    transform: [{ scale: logoScale }],
                  },
                ]}
              >
                <BrandLogo size={104} light />
              </Animated.View>
            </View>

            {/* Brand Title */}
            <Animated.Text
              accessibilityRole="header"
              style={[
                styles.brandName,
                {
                  opacity: titleOpacity,
                  transform: [{ translateY: titleY }],
                },
              ]}
            >
              EVIDORA
            </Animated.Text>

            {/* Expanding accent bar */}
            <Animated.View
              style={[
                styles.divider,
                { transform: [{ scaleX: lineScale }] },
              ]}
            />

            {/* Official Tagline */}
            <Animated.Text
              style={[
                styles.tagline,
                {
                  opacity: tagOpacity,
                  transform: [{ translateY: tagY }],
                },
              ]}
            >
              Know Your Rights. Preserve Your Evidence.
            </Animated.Text>
          </View>

          {/* Bottom Progress & Security Pill */}
          <Animated.View style={[styles.footer, { opacity: footerOpacity }]}>
            <View style={styles.progressTrack}>
              <Animated.View
                style={[
                  styles.progressFill,
                  {
                    transform: [
                      {
                        translateX: progress.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-148, 0],
                        }),
                      },
                    ],
                  },
                ]}
              />
            </View>
            <View style={styles.trustPill}>
              <Ionicons name="shield-checkmark" size={13} color={colors.sky300} />
              <Text style={styles.trustText}>Legal Awareness & Evidence Vault</Text>
            </View>
          </Animated.View>
        </SafeAreaView>
      </LinearGradient>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#142B4A',
  },
  gradient: {
    flex: 1,
  },
  safe: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xxl,
    paddingBottom: spacing.xxxl,
  },
  topGlow: {
    position: 'absolute',
    top: -120,
    alignSelf: 'center',
    width: 340,
    height: 340,
    borderRadius: 170,
    backgroundColor: 'rgba(37, 99, 235, 0.22)',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoStage: {
    width: 168,
    height: 168,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  pulseRing: {
    position: 'absolute',
    width: 156,
    height: 156,
    borderRadius: 78,
    borderWidth: 2,
    borderColor: '#93C5FD',
    backgroundColor: 'rgba(37, 99, 235, 0.14)',
  },
  logoContainer: {
    width: 132,
    height: 132,
    borderRadius: 36,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1.2,
    borderColor: 'rgba(191, 219, 254, 0.32)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0E2038',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.32,
    shadowRadius: 22,
    elevation: 8,
  },
  brandName: {
    fontSize: 38,
    fontWeight: '900',
    color: colors.white,
    letterSpacing: 6,
    textAlign: 'center',
  },
  divider: {
    width: 68,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#60A5FA',
    marginVertical: spacing.md,
  },
  tagline: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.sky100,
    textAlign: 'center',
    letterSpacing: 0.3,
    lineHeight: 22,
    maxWidth: 300,
  },
  footer: {
    alignItems: 'center',
    gap: 14,
  },
  progressTrack: {
    width: 148,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    overflow: 'hidden',
  },
  progressFill: {
    width: '100%',
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: '#93C5FD',
  },
  trustPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(191, 219, 254, 0.2)',
  },
  trustText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: colors.sky200,
    letterSpacing: 0.2,
  },
});
