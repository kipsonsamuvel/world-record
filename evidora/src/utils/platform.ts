import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

export const isAndroid = Platform.OS === 'android';
export const isIOS = Platform.OS === 'ios';
export const isWeb = Platform.OS === 'web';

/**
 * Triggers subtle native haptic feedback safely (no-op on web or unsupported devices).
 */
export async function triggerHaptic(
  kind: 'light' | 'medium' | 'success' | 'warning' | 'error' = 'light'
): Promise<void> {
  if (isWeb) return;
  try {
    if (kind === 'success') {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else if (kind === 'warning') {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } else if (kind === 'error') {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } else if (kind === 'medium') {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  } catch {
    // Gracefully ignore if device haptic engine is unavailable
  }
}

export const APP_LIMITS = {
  maxAttachmentBytes: 20 * 1024 * 1024, // 20 MB
  maxAttachmentLabel: '20 MB',
  minDescriptionLength: 15,
  maxGallerySelection: 5,
} as const;

export const OFFICIAL_HELPLINES = {
  cyberCrimeIndia: '1930',
  cyberCrimePortal: 'https://cybercrime.gov.in',
  consumerHelplineIndia: '1915',
  consumerPortal: 'https://consumerhelpline.gov.in',
  rbiOmbudsmanPortal: 'https://cms.rbi.org.in',
} as const;
