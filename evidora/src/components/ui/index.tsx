import React from 'react';
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients, radius, shadows, spacing, typography } from '../../theme/theme';

/* ── AppButton ─────────────────────────────────────────────────────────── */
interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'navy' | 'secondary' | 'outline' | 'danger' | 'ghost';
  icon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  size?: 'sm' | 'md' | 'lg';
}

export const AppButton: React.FC<AppButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  style,
  size = 'md',
}) => {
  const isDisabled = disabled || loading;
  const padV = size === 'sm' ? 9 : size === 'lg' ? 16 : 13;
  const fontSize = size === 'sm' ? 13 : size === 'lg' ? 16 : 15;

  const content = (
    <View style={[styles.btnInner, { paddingVertical: padV }]}>
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'outline' || variant === 'secondary' || variant === 'ghost' ? colors.royal600 : colors.white}
        />
      ) : (
        <>
          {icon ? (
            <Ionicons
              name={icon}
              size={size === 'sm' ? 16 : 18}
              color={
                variant === 'outline' || variant === 'ghost'
                  ? colors.royal600
                  : variant === 'secondary'
                  ? colors.navy900
                  : colors.white
              }
              style={{ marginRight: 7 }}
            />
          ) : null}
          <Text
            style={[
              styles.btnText,
              { fontSize },
              variant === 'outline' || variant === 'ghost'
                ? { color: colors.royal600 }
                : variant === 'secondary'
                ? { color: colors.navy900 }
                : { color: colors.white },
            ]}
          >
            {title}
          </Text>
        </>
      )}
    </View>
  );

  if (variant === 'primary' || variant === 'navy') {
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onPress}
        disabled={isDisabled}
        style={[isDisabled && { opacity: 0.6 }, style]}
      >
        <LinearGradient
          colors={variant === 'navy' ? gradients.deepNavy : gradients.royalCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.btnBase, shadows.soft]}
        >
          {content}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={isDisabled}
      style={[
        styles.btnBase,
        variant === 'secondary' && { backgroundColor: colors.sky100 },
        variant === 'outline' && {
          backgroundColor: colors.white,
          borderWidth: 1.5,
          borderColor: colors.royal600,
        },
        variant === 'danger' && { backgroundColor: colors.danger },
        variant === 'ghost' && { backgroundColor: 'transparent' },
        isDisabled && { opacity: 0.55 },
        style,
      ]}
    >
      {content}
    </TouchableOpacity>
  );
};

/* ── AppCard ───────────────────────────────────────────────────────────── */
interface AppCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  elevated?: boolean;
}

export const AppCard: React.FC<AppCardProps> = ({ children, style, onPress, elevated = false }) => {
  const cardStyle = [styles.card, elevated ? shadows.elevated : shadows.card, style];
  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.88} onPress={onPress} style={cardStyle}>
        {children}
      </TouchableOpacity>
    );
  }
  return <View style={cardStyle}>{children}</View>;
};

/* ── AppInput ──────────────────────────────────────────────────────────── */
interface AppInputProps extends TextInputProps {
  label: string;
  error?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  rightElement?: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  required?: boolean;
}

export const AppInput: React.FC<AppInputProps> = ({
  label,
  error,
  icon,
  rightElement,
  containerStyle,
  required,
  multiline,
  style,
  ...rest
}) => {
  return (
    <View style={[styles.inputWrap, containerStyle]}>
      <Text style={styles.inputLabel}>
        {label}
        {required ? <Text style={{ color: colors.danger }}> *</Text> : null}
      </Text>
      <View
        style={[
          styles.inputBox,
          multiline && { alignItems: 'flex-start', paddingVertical: 10 },
          error ? styles.inputError : null,
        ]}
      >
        {icon ? (
          <Ionicons
            name={icon}
            size={18}
            color={error ? colors.danger : colors.slate400}
            style={{ marginRight: 9, marginTop: multiline ? 2 : 0 }}
          />
        ) : null}
        <TextInput
          placeholderTextColor={colors.slate400}
          multiline={multiline}
          style={[styles.input, multiline && { minHeight: 84, textAlignVertical: 'top' }, style]}
          {...rest}
        />
        {rightElement}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

/* ── Badge ─────────────────────────────────────────────────────────────── */
export type BadgeTone = 'blue' | 'navy' | 'green' | 'amber' | 'red' | 'slate';

export const Badge: React.FC<{
  label: string;
  tone?: BadgeTone;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
}> = ({ label, tone = 'blue', icon, style }) => {
  const map: Record<BadgeTone, { bg: string; fg: string }> = {
    blue: { bg: colors.sky100, fg: colors.royal700 },
    navy: { bg: colors.navy900, fg: colors.white },
    green: { bg: colors.successLight, fg: colors.successText },
    amber: { bg: colors.warningLight, fg: colors.warningText },
    red: { bg: colors.dangerLight, fg: colors.dangerText },
    slate: { bg: colors.slate100, fg: colors.slate700 },
  };
  return (
    <View style={[styles.badge, { backgroundColor: map[tone].bg }, style]}>
      {icon ? <Ionicons name={icon} size={11} color={map[tone].fg} style={{ marginRight: 4 }} /> : null}
      <Text style={[styles.badgeText, { color: map[tone].fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
};

/* ── Chip ──────────────────────────────────────────────────────────────── */
export const Chip: React.FC<{
  label: string;
  active: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}> = ({ label, active, onPress, style }) => (
  <TouchableOpacity
    activeOpacity={0.8}
    onPress={onPress}
    style={[
      styles.chip,
      active ? styles.chipActive : styles.chipInactive,
      style,
    ]}
  >
    <Text style={[styles.chipText, active ? { color: colors.white } : { color: colors.slate700 }]}>
      {label}
    </Text>
  </TouchableOpacity>
);

/* ── SectionHeader ─────────────────────────────────────────────────────── */
export const SectionHeader: React.FC<{
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}> = ({ title, actionLabel, onAction, style }) => (
  <View style={[styles.sectionHeader, style]}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {actionLabel && onAction ? (
      <TouchableOpacity onPress={onAction} hitSlop={8}>
        <Text style={styles.sectionAction}>{actionLabel}</Text>
      </TouchableOpacity>
    ) : null}
  </View>
);

/* ── EmptyState ────────────────────────────────────────────────────────── */
export const EmptyState: React.FC<{
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ icon, title, subtitle, actionLabel, onAction }) => (
  <View style={styles.emptyWrap}>
    <View style={styles.emptyIcon}>
      <Ionicons name={icon} size={32} color={colors.royal600} />
    </View>
    <Text style={styles.emptyTitle}>{title}</Text>
    <Text style={styles.emptySub}>{subtitle}</Text>
    {actionLabel && onAction ? (
      <AppButton title={actionLabel} onPress={onAction} size="sm" style={{ marginTop: 14 }} />
    ) : null}
  </View>
);

/* ── ScreenHeader (Navy Gradient Top Bar) ──────────────────────────────── */
export const ScreenHeader: React.FC<{
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
}> = ({ title, subtitle, onBack, right }) => (
  <LinearGradient colors={gradients.deepNavy} style={styles.headerGrad}>
    <View style={styles.headerRow}>
      {onBack ? (
        <TouchableOpacity onPress={onBack} style={styles.backBtn} hitSlop={8}>
          <Ionicons name="arrow-back" size={22} color={colors.white} />
        </TouchableOpacity>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.headerSub} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right ? <View style={{ marginLeft: 10 }}>{right}</View> : null}
    </View>
  </LinearGradient>
);

const styles = StyleSheet.create({
  btnBase: {
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  btnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  btnText: {
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: '#E8EFFA',
  },
  inputWrap: {
    marginBottom: spacing.md,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.navy900,
    marginBottom: 6,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1.2,
    borderColor: colors.slate200,
    borderRadius: radius.md,
    paddingHorizontal: 13,
    minHeight: 48,
  },
  inputError: {
    borderColor: colors.danger,
    backgroundColor: '#FFFBFB',
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: colors.slate900,
    paddingVertical: 10,
  },
  errorText: {
    color: colors.danger,
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    marginRight: 8,
  },
  chipActive: {
    backgroundColor: colors.royal600,
    borderColor: colors.royal600,
  },
  chipInactive: {
    backgroundColor: colors.white,
    borderColor: colors.slate200,
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.navy950,
  },
  sectionAction: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.royal600,
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxxl,
    paddingHorizontal: spacing.xl,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.sky100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.navy950,
    marginBottom: 4,
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 13,
    color: colors.slate500,
    textAlign: 'center',
    lineHeight: 19,
  },
  headerGrad: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.white,
  },
  headerSub: {
    fontSize: 12.5,
    color: colors.sky200,
    marginTop: 2,
  },
});
