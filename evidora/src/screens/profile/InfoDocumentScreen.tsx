import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppCard, ScreenHeader } from '../../components/ui';
import { INFO_DOCUMENTS } from '../../constants/appInfo';
import { colors, spacing } from '../../theme/theme';
import { RootStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'InfoDocument'>;

export const InfoDocumentScreen: React.FC<Props> = ({ route, navigation }) => {
  const doc = INFO_DOCUMENTS[route.params.docKey];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title={doc.title}
        subtitle={doc.subtitle}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl }}>
        {doc.sections.map((sec) => (
          <AppCard key={sec.heading} accentColor={colors.royal} style={styles.card}>
            <Text style={styles.heading}>{sec.heading}</Text>
            <Text style={styles.body}>{sec.body}</Text>
          </AppCard>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.canvas },
  card: { marginBottom: spacing.md },
  heading: { fontSize: 15.5, fontWeight: '800', color: colors.navy, marginBottom: 6 },
  body: { fontSize: 13.5, color: colors.slate700, lineHeight: 21 },
});
