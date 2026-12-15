import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import { colors } from '@/theme/colors';
import { toCategory, type Category } from '@/types/category';
import { toProduct, type Product } from '@/types/product';
import { supabase, supabaseConfigError } from '../../../utils/supabase';

// A FlatList cell is either a real product or null. null is a layout-only spacer
// used when the count is odd, so the last card keeps the same width. It never
// becomes a product and is never counted.
type GridCell = Product | null;

type LoadResult = {
  forId: string; // the route id these results belong to
  category: Category | null; // null = no category with that id
  products: Product[];
  errorMessage: string | null;
};

export default function CategoryScreen() {
  const router = useRouter();
  // One dynamic screen for every category: the id comes from the URL, e.g. /category/6
  const { id } = useLocalSearchParams<{ id: string }>();

  // Everything one load produces, plus WHICH id it was loaded for.
  const [result, setResult] = useState<LoadResult | null>(null);

  // Runs on mount AND every time the route id changes ([id] dependency).
  useEffect(() => {
    let isActive = true; // false after cleanup -> ignore that (stale) response

    async function loadCategory() {
      const routeId = id ?? '';
      if (!supabase) {
        setResult({ forId: routeId, category: null, products: [], errorMessage: supabaseConfigError });
        return;
      }
      // Database ids are whole numbers. Anything else (e.g. /category/abc) can't exist,
      // so skip the request and show "not found".
      if (!/^\d+$/.test(routeId)) {
        setResult({ forId: routeId, category: null, products: [], errorMessage: null });
        return;
      }
      try {
        // The two queries don't depend on each other, so run them at the same time.
        const [categoryResult, productsResult] = await Promise.all([
          // maybeSingle: one row -> object, no row -> null (not an error).
          supabase.from('category').select('id, name, image').eq('id', id).maybeSingle(),
          // eq filters on the SERVER: only this category's products are sent back.
          supabase
            .from('products')
            .select('id, name, image, category_id, quantity, price')
            .eq('category_id', id)
            .order('id', { ascending: true }),
        ]);
        if (!isActive) return;

        if (categoryResult.error || productsResult.error) {
          const message = (categoryResult.error ?? productsResult.error)?.message;
          setResult({ forId: routeId, category: null, products: [], errorMessage: `Could not load this category: ${message}` });
        } else {
          setResult({
            forId: routeId,
            category: categoryResult.data ? toCategory(categoryResult.data) : null,
            products: (productsResult.data ?? []).map(toProduct),
            errorMessage: null,
          });
        }
      } catch {
        if (!isActive) return;
        setResult({
          forId: routeId,
          category: null,
          products: [],
          errorMessage: 'Could not load this category. Check your internet connection.',
        });
      }
    }

    loadCategory();
    return () => {
      isActive = false;
    };
  }, [id]);

  // If the saved result belongs to a different id (or nothing is loaded yet), we are loading.
  // This is how old products are never shown for a new id: they simply don't match.
  const isCurrent = result !== null && result.forId === (id ?? '');
  const isLoading = !isCurrent;
  const category = isCurrent ? result.category : null;
  const products = isCurrent ? result.products : [];
  const errorMessage = isCurrent ? result.errorMessage : null;

  // Optional chaining + nullish fallback: no category yet / unknown id -> generic title.
  const screenTitle = category?.name ?? 'Category';

  const handleAdd = (product: Product) => {
    Alert.alert('Cart coming soon', `${product.name} (₹${product.price}) can't be added yet.`);
  };

  // State 1: still loading.
  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
        <Stack.Screen options={{ title: screenTitle }} />
        <View style={styles.messageCard}>
          <ActivityIndicator color={colors.navy} />
          <Text style={styles.messageBody}>Loading products…</Text>
        </View>
      </SafeAreaView>
    );
  }

  // State 2: the request failed (network, server or missing config).
  if (errorMessage) {
    return (
      <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
        <Stack.Screen options={{ title: screenTitle }} />
        <View style={[styles.messageCard, styles.errorCard]}>
          <Text style={styles.messageTitle}>Something went wrong</Text>
          <Text style={styles.messageBody}>{errorMessage}</Text>
          <Pressable style={styles.button} onPress={() => router.back()} accessibilityRole="button">
            <Text style={styles.buttonText}>Go back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // State 3: the request worked but no category has this id (e.g. /category/999).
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

  // State 4: a real category. Odd number of products -> add one layout-only spacer.
  const gridCells: GridCell[] = products.length % 2 === 1 ? [...products, null] : products;

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title: screenTitle }} />
      <FlatList
        data={gridCells}
        keyExtractor={(item) => item?.id ?? 'layout-spacer'}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) =>
          item ? (
            <View style={styles.cell}>
              <ProductCard product={item} onAdd={handleAdd} />
            </View>
          ) : (
            // Empty cell: only fills the second column. Not a product, not counted.
            <View style={styles.cell} accessibilityElementsHidden importantForAccessibility="no" />
          )
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.headerTitle}>{category.name}</Text>
            {/* products.length, NOT gridCells.length: the spacer is never counted. */}
            <Text style={styles.headerCount}>
              {products.length} item{products.length === 1 ? '' : 's'} available on campus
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
  row: { gap: 14 },
  // flex: 1 -> both cells in a row share the width equally (the spacer keeps a lone card at half width).
  cell: { flex: 1 },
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
  errorCard: { borderColor: colors.danger },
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
