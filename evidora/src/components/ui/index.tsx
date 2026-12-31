import React, { useState } from 'react';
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
import { colors, gradients, layout, radius, shadows, spacing, typography } from '../../theme/theme';

/* ── AppButton ─────────────────────────────────────────────────────────── */
export interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'navy' | 'secondary' | 'outline' | 'danger' | 'ghost';
  icon?: keyof typeof Ionicons.glyphMap;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  size?: 'sm' | 'md' | 'lg';
  accessibilityLabel?: string;
}

export const AppButton: React.FC<AppButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  icon,
  rightIcon,
  loading = false,
  disabled = false,
  style,
  size = 'md',
  accessibilityLabel,
}) => {
  const isDisabled = disabled || loading;
  const minHeight = size === 'sm' ? 40 : size === 'lg' ? 54 : layout.minTouchTarget;
  const fontSize = size === 'sm' ? 13 : size === 'lg' ? 16 : 15;
  const iconSize = size === 'sm' ? 16 : 19;

  const fgColor =
    variant === 'outline' || variant === 'ghost'
      ? colors.royal
      : variant === 'secondary'
      ? colors.navy
      : colors.white;

  const content = (
    <View style={[styles.btnInner, { minHeight, paddingHorizontal: size === 'sm' ? 14 : spacing.lg }]}>
      {loading ? (
        <ActivityIndicator size="small" color={fgColor} />
      ) : (
        <>
          {icon ? (
            <Ionicons name={icon} size={iconSize} color={fgColor} style={{ marginRight: 8 }} />
          ) : null}
          <Text style={[styles.btnText, { fontSize, color: fgColor }]} numberOfLines={1}>
            {title}
          </Text>
          {rightIcon ? (
            <Ionicons name={rightIcon} size={iconSize - 1} color={fgColor} style={{ marginLeft: 7 }} />
          ) : null}
        </>
      )}
    </View>
  );

  if (variant === 'primary' || variant === 'navy') {
    return (
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? title}
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        activeOpacity={0.86}
        onPress={onPress}
        disabled={isDisabled}
        style={[isDisabled && { opacity: 0.58 }, style]}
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
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      activeOpacity={0.82}
      onPress={onPress}
      disabled={isDisabled}
      style={[
        styles.btnBase,
        variant === 'secondary' && { backgroundColor: colors.sky100, borderWidth: 1, borderColor: colors.sky200 },
        variant === 'outline' && {
          backgroundColor: colors.white,
          borderWidth: 1.5,
          borderColor: colors.royal,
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
export interface AppCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  elevated?: boolean;
  accentColor?: string;
  accessibilityLabel?: string;
}

export const AppCard: React.FC<AppCardProps> = ({
  children,
  style,
  onPress,
  elevated = false,
  accentColor,
  accessibilityLabel,
}) => {
  const cardStyle = [
    styles.card,
    elevated ? shadows.elevated : shadows.card,
    accentColor ? { borderLeftWidth: 4, borderLeftColor: accentColor } : null,
    style,
  ];
  if (onPress) {
    return (
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        activeOpacity={0.88}
        onPress={onPress}
        style={cardStyle}
      >
        {children}
      </TouchableOpacity>
    );
  }
  return <View style={cardStyle}>{children}</View>;
};

/* ── AppInput ──────────────────────────────────────────────────────────── */
export interface AppInputProps extends TextInputProps {
  label: string;
  error?: string;
  helperText?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  rightElement?: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  required?: boolean;
}

export const AppInput: React.FC<AppInputProps> = ({
  label,
  error,
  helperText,
  icon,
  rightElement,
  containerStyle,
  required,
  multiline,
  style,
  onFocus,
  onBlur,
  ...rest
}) => {
  const [focused, setFocused] = useState(false);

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
          focused && !error ? styles.inputFocused : null,
          error ? styles.inputError : null,
        ]}
      >
        {icon ? (
          <Ionicons
            name={icon}
            size={19}
            color={error ? colors.danger : focused ? colors.royal : colors.slate400}
            style={{ marginRight: 10, marginTop: multiline ? 2 : 0 }}
          />
        ) : null}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.slate400}
          multiline={multiline}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[styles.input, multiline && { minHeight: 88, textAlignVertical: 'top' }, style]}
          {...rest}
        />
        {rightElement}
      </View>
      {error ? (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle" size={13} color={colors.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
};

/* ── IconBadge ─────────────────────────────────────────────────────────── */
export const IconBadge: React.FC<{
  icon: keyof typeof Ionicons.glyphMap;
  color?: string;
  bg?: string;
  size?: number;
  iconSize?: number;
  rounded?: 'md' | 'lg' | 'full';
  style?: StyleProp<ViewStyle>;
}> = ({
  icon,
  color = colors.royal,
  bg = colors.sky100,
  size = 44,
  iconSize = 22,
  rounded = 'lg',
  style,
}) => (
  <View
    style={[
      {
        width: size,
        height: size,
        borderRadius: rounded === 'full' ? size / 2 : rounded === 'md' ? radius.sm : radius.md,
        backgroundColor: bg,
        alignItems: 'center',
        justifyContent: 'center',
      },
      style,
    ]}
  >
    <Ionicons name={icon} size={iconSize} color={color} />
  </View>
);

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
    navy: { bg: colors.navy, fg: colors.white },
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
    accessibilityRole="button"
    accessibilityState={{ selected: active }}
    activeOpacity={0.82}
    onPress={onPress}
    style={[styles.chip, active ? styles.chipActive : styles.chipInactive, style]}
  >
    <Text style={[styles.chipText, active ? { color: colors.white } : { color: colors.navy }]}>
      {label}
    </Text>
  </TouchableOpacity>
);

/* ── InfoCallout (Beginner-friendly tip / alert banner) ────────────────── */
export const InfoCallout: React.FC<{
  title: string;
  body: string;
  tone?: 'info' | 'tip' | 'warning' | 'danger';
  icon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
}> = ({ title, body, tone = 'info', icon, style }) => {
  const palette = {
    info: { bg: colors.ice50, border: colors.sky200, accent: colors.royal, fg: colors.navy, ic: 'information-circle' as const },
    tip: { bg: colors.sky100, border: colors.sky300, accent: colors.navy, fg: colors.navy, ic: 'bulb' as const },
    warning: { bg: colors.warningLight, border: '#FDE68A', accent: colors.warning, fg: colors.warningText, ic: 'alert-circle' as const },
    danger: { bg: '#FFF5F5', border: '#FECACA', accent: colors.danger, fg: colors.dangerText, ic: 'warning' as const },
  }[tone];

  return (
    <View
      style={[
        styles.callout,
        { backgroundColor: palette.bg, borderColor: palette.border, borderLeftColor: palette.accent },
        style,
      ]}
    >
      <Ionicons name={icon ?? palette.ic} size={20} color={palette.accent} style={{ marginTop: 1 }} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.calloutTitle, { color: palette.fg }]}>{title}</Text>
        <Text style={[styles.calloutBody, { color: palette.fg }]}>{body}</Text>
      </View>
    </View>
  );
};

/* ── ListTile (Clean accessible navigation/settings row) ───────────────── */
export const ListTile: React.FC<{
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  badgeText?: string;
  onPress: () => void;
  iconBg?: string;
  iconColor?: string;
  showDivider?: boolean;
}> = ({
  icon,
  title,
  subtitle,
  badgeText,
  onPress,
  iconBg = colors.sky100,
  iconColor = colors.royal,
  showDivider = true,
}) => (
  <TouchableOpacity
    accessibilityRole="button"
    accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
    activeOpacity={0.76}
    onPress={onPress}
    style={[styles.listTile, showDivider && styles.listTileBorder]}
  >
    <IconBadge icon={icon} bg={iconBg} color={iconColor} size={40} iconSize={20} rounded="md" />
    <View style={{ flex: 1 }}>
      <Text style={styles.listTitle}>{title}</Text>
      {subtitle ? (
        <Text style={styles.listSub} numberOfLines={1}>
          {subtitle}
        </Text>
      ) : null}
    </View>
    {badgeText ? <Badge label={badgeText} tone="blue" style={{ marginRight: 6 }} /> : null}
    <Ionicons name="chevron-forward" size={18} color={colors.slate400} />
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
    <Text accessibilityRole="header" style={styles.sectionTitle}>
      {title}
    </Text>
    {actionLabel && onAction ? (
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={`${actionLabel} ${title}`}
        onPress={onAction}
        hitSlop={10}
      >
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
    <IconBadge icon={icon} size={68} iconSize={32} rounded="full" bg={colors.sky100} color={colors.royal} />
    <Text style={styles.emptyTitle}>{title}</Text>
    <Text style={styles.emptySub}>{subtitle}</Text>
    {actionLabel && onAction ? (
      <AppButton title={actionLabel} onPress={onAction} size="md" style={{ marginTop: 16 }} />
    ) : null}
  </View>
);

/* ── ScreenHeader (Navy #142B4A Gradient Top Bar) ──────────────────────── */
export const ScreenHeader: React.FC<{
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
}> = ({ title, subtitle, onBack, right }) => (
  <LinearGradient colors={gradients.deepNavy} style={styles.headerGrad}>
    <View style={styles.headerRow}>
      {onBack ? (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          style={styles.backBtn}
          hitSlop={8}
        >
          <Ionicons name="arrow-back" size={22} color={colors.white} />
        </TouchableOpacity>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text accessibilityRole="header" style={styles.headerTitle} numberOfLines={1}>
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
  },
  btnText: {
    ...typography.button,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: layout.cardPadding,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  inputWrap: {
    marginBottom: spacing.md,
  },
  inputLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.navy,
    marginBottom: 6,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1.4,
    borderColor: colors.slate200,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    minHeight: layout.inputHeight,
  },
  inputFocused: {
    borderColor: colors.royal,
    backgroundColor: '#FAFCFF',
    shadowColor: colors.royal,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 2,
  },
  inputError: {
    borderColor: colors.danger,
    backgroundColor: '#FFFBFB',
  },
  input: {
    flex: 1,
    fontSize: 14.5,
    color: colors.slate900,
    paddingVertical: 11,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 5,
  },
  errorText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: '600',
  },
  helperText: {
    color: colors.slate500,
    fontSize: 12,
    marginTop: 5,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  chip: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: radius.pill,
    borderWidth: 1.2,
    marginRight: 8,
    minHeight: 36,
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: colors.royal,
    borderColor: colors.royal,
  },
  chipInactive: {
    backgroundColor: colors.white,
    borderColor: colors.slate200,
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  callout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 11,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderLeftWidth: 4,
  },
  calloutTitle: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 2,
  },
  calloutBody: {
    fontSize: 12.5,
    lineHeight: 18,
    opacity: 0.92,
  },
  listTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 58,
    paddingVertical: 11,
  },
  listTileBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.slate100,
  },
  listTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: colors.navy,
  },
  listSub: {
    fontSize: 12.5,
    color: colors.slate500,
    marginTop: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.navy,
  },
  sectionAction: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.royal,
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxxl,
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.navy,
    marginTop: spacing.md,
    marginBottom: 4,
    textAlign: 'center',
  },
  emptySub: {
    ...typography.caption,
    fontSize: 13.5,
    color: colors.slate500,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 300,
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
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.white,
    letterSpacing: -0.2,
  },
  headerSub: {
    fontSize: 12.5,
    color: colors.sky200,
    marginTop: 2,
  },
});
