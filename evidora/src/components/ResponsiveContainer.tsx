import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { colors } from '../theme/theme';

/**
 * Keeps mobile layouts crisp and phone-proportioned when previewed in desktop browsers,
 * while rendering full-bleed seamlessly on Android and iOS devices.
 */
export const ResponsiveContainer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  if (Platform.OS !== 'web') {
    return <>{children}</>;
  }
  return (
    <View style={styles.webBackdrop}>
      <View style={styles.webFrame}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  webBackdrop: {
    flex: 1,
    backgroundColor: '#0E2038',
    alignItems: 'center',
    justifyContent: 'center',
  },
  webFrame: {
    flex: 1,
    width: '100%',
    maxWidth: 460,
    backgroundColor: colors.canvas,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 32,
  },
});
