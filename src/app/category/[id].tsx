import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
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

  // Optional chaining + nullish fallback: unknown ids get the generic 'Category' title.
  const screenTitle = category?.name ?? 'Category';

  const handleAdd = (product: Product) => {
    Alert.alert('Cart coming soon', `${product.name} (₹${product.price}) can't be added yet.`);
  };

  // Case 1: the id in the URL doesn't match any category (e.g. /category/999).
  if (!category) {
    return (
      <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
        <Stack.Screen options={{ title: screenTitle }} />
        <View style={styles.messageCard}>
          <Text style={styles.messageIcon}>?</Text>
          <Text style={styles.messageTitle}>Category not found</Text>
          <Text style={styles.messageBody}>
            There is no category with ID &quot;{id ?? 'unknown'}&quot;. The link may be wrong or
            the category was removed.
          </Text>
          <Pressable
            style={styles.button}
            onPress={() => router.push('/')}
            accessibilityRole="button">
            <Text style={styles.buttonText}>Back to Home</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // Case 2: a real category. FlatList renders its products (or the empty state).
  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title: screenTitle }} />
      <FlatList
        data={categoryProducts}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={styles.cell}>
            <ProductCard product={item} onAdd={handleAdd} />
          </View>
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.headerTitle}>{category.name}</Text>
            <Text style={styles.headerCount}>
              {categoryProducts.length} item{categoryProducts.length === 1 ? '' : 's'} available on
              campus
            </Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.messageTitle}>Nothing on the shelf yet</Text>
            <Text style={styles.messageBody}>
              {category.name} is a real category, but no products have been stocked for it yet.
              Check back after the next campus restock.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  listContent: { padding: 16, paddingBottom: 32, rowGap: 14 },
  row: { justifyContent: 'space-between' },
  cell: { width: '48%' },
  header: { marginBottom: 2 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: colors.navy },
  headerCount: { fontSize: 15, color: colors.inkSoft, marginTop: 4 },
  emptyCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.inkSoft,
    gap: 8,
  },
  messageCard: {
    margin: 20,
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    gap: 8,
  },
  messageIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FBE9E7',
    color: colors.danger,
    fontSize: 30,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 56,
    overflow: 'hidden',
  },
  messageTitle: { fontSize: 20, fontWeight: '800', color: colors.navy, textAlign: 'center' },
  messageBody: { fontSize: 15, lineHeight: 22, color: colors.inkSoft, textAlign: 'center' },
  button: {
    marginTop: 8,
    backgroundColor: colors.navy,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  buttonText: { color: '#FFFFFF', fontWeight: '700' },
});
