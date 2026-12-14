import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/theme/colors';

const tips = [
  { id: 'tip-1', title: 'Exam week kit', body: 'Pens, a clipboard pad and a full water bottle before every paper.' },
  { id: 'tip-2', title: 'Late-night study', body: 'Keep a snack and headphones on your desk so you stay in the zone.' },
  { id: 'tip-3', title: 'Hostel move-in', body: 'A stool and a tote bag make a tiny room much easier to live in.' },
];

export default function ExploreScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Explore CampusStore</Text>
        <Text style={styles.subtitle}>
          Browse-only campus essentials for students. No checkout, just ideas for your semester.
        </Text>

        {tips.map((tip) => (
          <View key={tip.id} style={styles.tipCard}>
            <Text style={styles.tipTitle}>{tip.title}</Text>
            <Text style={styles.tipBody}>{tip.body}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 20, gap: 14 },
  title: { fontSize: 26, fontWeight: '800', color: colors.navy },
  subtitle: { fontSize: 15, lineHeight: 22, color: colors.inkSoft, marginBottom: 6 },
  tipCard: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 16,
    borderLeftWidth: 5,
    borderLeftColor: colors.highlighter,
  },
  tipTitle: { fontSize: 17, fontWeight: '700', color: colors.ink, marginBottom: 4 },
  tipBody: { fontSize: 14, lineHeight: 20, color: colors.inkSoft },
});
