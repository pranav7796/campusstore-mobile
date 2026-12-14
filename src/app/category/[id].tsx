import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { categories } from '@/data/categories';
import { colors } from '@/theme/colors';

export default function CategoryScreen() {
  const router = useRouter();
  // One dynamic screen for every category: the id comes from the URL, e.g. /category/snacks
  const { id } = useLocalSearchParams<{ id: string }>();
  const category = categories.find((item) => item.id === id);

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {category ? (
        <View style={styles.card}>
          <Text style={styles.eyebrow}>Category ID: {category.id}</Text>
          <Text style={styles.title}>{category.name}</Text>
          <Text style={styles.body}>Products for this category are coming next.</Text>
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.title}>Category not found</Text>
          <Text style={styles.body}>
            We could not find a category with ID &quot;{id ?? 'unknown'}&quot;. It may have been
            removed or the link is wrong.
          </Text>
          <Pressable
            style={styles.button}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
            accessibilityRole="button">
            <Text style={styles.buttonText}>Back to Home</Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper, padding: 20 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 8,
  },
  eyebrow: { fontSize: 12, color: colors.inkSoft, textTransform: 'uppercase' },
  title: { fontSize: 22, fontWeight: '800', color: colors.navy },
  body: { fontSize: 15, lineHeight: 22, color: colors.inkSoft },
  button: {
    alignSelf: 'flex-start',
    marginTop: 8,
    backgroundColor: colors.navy,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  buttonText: { color: '#FFFFFF', fontWeight: '700' },
});
