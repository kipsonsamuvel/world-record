import React, { useRef, useState } from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BrandLogo } from '../../components/BrandLogo';
import {
  EvidenceIllustration,
  ProtectIllustration,
  RightsIllustration,
} from '../../components/OnboardingIllustrations';
import { AppButton, Badge } from '../../components/ui';
import { colors, radius, shadows, spacing } from '../../theme/theme';
import { AuthStackParamList } from '../../types/models';

export const ONBOARDING_COMPLETED_KEY = '@evidora_onboarding_completed_v1';

type Props = NativeStackScreenProps<AuthStackParamList, 'Onboarding'>;

interface SlideItem {
  id: string;
  stepLabel: string;
  title: string;
  description: string;
  highlights: string[];
  renderIllustration: (size: number) => React.ReactNode;
}

const SLIDES: SlideItem[] = [
  {
    id: 'rights',
    stepLabel: 'Step 1 of 3',
    title: 'Understand Your Rights',
    description:
      'Learn your legal rights, banking protections, and cybercrime reporting steps through clear, beginner-friendly guides.',
    highlights: ['Golden Hour (1930) protocol', 'RBI liability rules'],
    renderIllustration: (size) => <RightsIllustration size={size} />,
  },
  {
    id: 'evidence',
    stepLabel: 'Step 2 of 3',
    title: 'Record and Preserve Evidence',
    description:
      'Capture screenshots, photos, and PDFs securely with automatic timestamps, SHA-256 hashes, and shareable dossier reports.',
    highlights: ['Tamper-evident hashing', 'PDF dossier export'],
    renderIllustration: (size) => <EvidenceIllustration size={size} />,
  },
  {
    id: 'protect',
    stepLabel: 'Step 3 of 3',
    title: 'Learn and Protect Yourself',
    description:
      'Spot phishing, UPI, and impersonation scams early with interactive labs, quick quizzes, and personal readiness tracking.',
    highlights: ['Red-flag practice labs', 'Progress quizzes'],
    renderIllustration: (size) => <ProtectIllustration size={size} />,
  },
];

export const OnboardingScreen: React.FC<Props> = ({ navigation }) => {
  const { width, height } = useWindowDimensions();
  const listRef = useRef<FlatList<SlideItem>>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const isLast = activeIndex === SLIDES.length - 1;
  const illustrationSize = Math.min(250, Math.max(190, Math.min(width * 0.64, height * 0.3)));

  const completeOnboarding = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_COMPLETED_KEY, 'true');
    } catch {
      // Non-blocking storage write
    }
    navigation.replace('Login');
  };

  const handleNext = () => {
    if (isLast) {
      completeOnboarding();
      return;
    }
    const nextIdx = activeIndex + 1;
    listRef.current?.scrollToIndex({ index: nextIdx, animated: true });
    setActiveIndex(nextIdx);
  };

  const handleMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = e.nativeEvent.contentOffset.x;
    const idx = Math.round(offsetX / Math.max(1, width));
    setActiveIndex(Math.max(0, Math.min(SLIDES.length - 1, idx)));
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <BrandLogo size={32} />
          <Text style={styles.brandText}>EVIDORA</Text>
        </View>
        {!isLast ? (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Skip onboarding"
            onPress={completeOnboarding}
            style={styles.skipBtn}
            hitSlop={10}
          >
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.skipPlaceholder} />
        )}
      </View>

      {/* Swipeable Slides */}
      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        bounces={false}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleMomentumEnd}
        getItemLayout={(_data, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <View style={[styles.illustrationCard, shadows.card]}>
              {item.renderIllustration(illustrationSize)}
            </View>

            <Badge label={item.stepLabel} tone="blue" style={styles.stepBadge} />
            <Text accessibilityRole="header" style={styles.title}>
              {item.title}
            </Text>
            <Text style={styles.description}>{item.description}</Text>

            <View style={styles.pillRow}>
              {item.highlights.map((h) => (
                <View key={h} style={styles.highlightPill}>
                  <View style={styles.highlightDot} />
                  <Text style={styles.highlightText}>{h}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      />

      {/* Bottom Controls: Indicators + Next / Get Started */}
      <View style={styles.bottom}>
        <View style={styles.dots} accessibilityLabel={`Slide ${activeIndex + 1} of ${SLIDES.length}`}>
          {SLIDES.map((s, idx) => {
            const active = idx === activeIndex;
            return (
              <TouchableOpacity
                key={s.id}
                onPress={() => {
                  listRef.current?.scrollToIndex({ index: idx, animated: true });
                  setActiveIndex(idx);
                }}
                hitSlop={8}
                style={[styles.dot, active ? styles.dotActive : styles.dotInactive]}
              />
            );
          })}
        </View>

        <View style={styles.btnRow}>
          {!isLast ? (
            <AppButton
              title="Next"
              onPress={handleNext}
              rightIcon="arrow-forward"
              size="lg"
              style={{ flex: 1 }}
            />
          ) : (
            <AppButton
              title="Get Started"
              onPress={completeOnboarding}
              rightIcon="arrow-forward-circle-outline"
              size="lg"
              style={{ flex: 1 }}
            />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandText: {
    fontSize: 16,
    fontWeight: '900',
    color: colors.navy,
    letterSpacing: 2,
  },
  skipBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.sky100,
  },
  skipText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.royal700,
  },
  skipPlaceholder: {
    width: 60,
    height: 32,
  },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xxl,
  },
  illustrationCard: {
    backgroundColor: colors.white,
    borderRadius: radius.xxl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBadge: {
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: 25,
    fontWeight: '800',
    color: colors.navy,
    textAlign: 'center',
    letterSpacing: -0.4,
    lineHeight: 32,
    marginBottom: spacing.sm,
  },
  description: {
    fontSize: 14.5,
    color: colors.slate600,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 320,
    marginBottom: spacing.lg,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  highlightPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.sky200,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  highlightDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.royal,
  },
  highlightText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.navy,
  },
  bottom: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: spacing.lg,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    width: 28,
    backgroundColor: colors.royal,
  },
  dotInactive: {
    width: 8,
    backgroundColor: colors.sky200,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 12,
  },
});
