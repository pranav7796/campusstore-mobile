import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import { categories } from '@/data/categories';
import { products, type Product } from '@/data/products';
import { colors } from '@/theme/colors';

export default function CategoryScreen() {
  const router = useRouter();
  // One dynamic screen for every category: the id comes from the URL, e.g. /category/snacks
  const { id } = useLocalSearchParams<{ id: string }>();

  // find -> exactly one category (or undefined); filter -> every product linked to it.
  const category = categories.find((item) => item.id === id);
  const categoryProducts = products.filter((product) => product.categoryId === id);

  const handleAdd = (product: Product) => {
    Alert.alert('Cart coming soon', `${product.name} (₹${product.price}) can't be added yet.`);
  };

  if (!category) {
    return (
      <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.notFound}>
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
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{category.name}</Text>
        <Text style={styles.body}>
          {categoryProducts.length} item{categoryProducts.length === 1 ? '' : 's'} available on campus
        </Text>

        <View style={styles.grid}>
          {categoryProducts.map((product) => (
            <View key={product.id} style={styles.gridItem}>
              <ProductCard product={product} onAdd={handleAdd} />
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 16, paddingBottom: 32 },
  title: { fontSize: 22, fontWeight: '800', color: colors.navy },
  body: { fontSize: 15, lineHeight: 22, color: colors.inkSoft, marginTop: 4 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
    marginTop: 16,
  },
  gridItem: { width: '48%' },
  notFound: {
    margin: 20,
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 8,
  },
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
