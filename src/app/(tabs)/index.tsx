import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CategoryCard from '@/components/CategoryCard';
import { colors } from '@/theme/colors';
import { toCategory, type Category } from '@/types/category';
import { supabase, supabaseConfigError } from '../../../utils/supabase';

export default function HomeScreen() {
  // Controlled input: the TextInput always shows whatever is stored in searchQuery.
  const [searchQuery, setSearchQuery] = useState('');
  const trimmedQuery = searchQuery.trim();

  const router = useRouter();

  // Live categories from Supabase, plus the two flags that decide what the grid area shows.
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Runs once when Home mounts (empty dependency array).
  useEffect(() => {
    // Set to false in the cleanup. If Home unmounts before the request finishes,
    // we must not update state any more (that response is "stale").
    let isActive = true;

    async function loadCategories() {
      if (!supabase) {
        setErrorMessage(supabaseConfigError);
        setIsLoading(false);
        return;
      }
      try {
        // Ask only for the columns the card needs.
        const { data, error } = await supabase
          .from('category')
          .select('id, name, image')
          .order('id', { ascending: true });
        if (!isActive) return;
        if (error) {
          setErrorMessage(`Could not load categories: ${error.message}`);
        } else {
          setCategories((data ?? []).map(toCategory)); // numeric ids -> string ids
        }
      } catch {
        if (!isActive) return;
        setErrorMessage('Could not load categories. Check your internet connection.');
      }
      if (isActive) setIsLoading(false);
    }

    loadCategories();
    return () => {
      isActive = false;
    };
  }, []);

  // Navigation happens only when a card is pressed, so push lives inside the callback.
  const handleCategoryPress = (category: Category) => {
    router.push({ pathname: '/category/[id]', params: { id: category.id } });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header: brand on the left, campus badge on the right (flexDirection: 'row') */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <View style={styles.brandBlock}>
              <Text style={styles.appName}>CampusStore</Text>
              <Text style={styles.tagline}>Ready for your next class</Text>
            </View>
            <View style={styles.campusBadge}>
              <Text style={styles.campusBadgeLabel}>Campus</Text>
              <Text style={styles.campusBadgeValue}>North Block</Text>
            </View>
          </View>
          <Text style={styles.location}>Browsing for: Hostel C, North Campus</Text>
        </View>

        {/* Search area: controlled by searchQuery */}
        <View style={styles.searchBox}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search notebooks, snacks, bottles..."
            placeholderTextColor={colors.inkSoft}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
            accessibilityLabel="Search CampusStore"
          />
          {searchQuery.length > 0 && (
            <Pressable
              onPress={() => setSearchQuery('')}
              style={styles.clearButton}
              accessibilityRole="button"
              accessibilityLabel="Clear search">
              <Text style={styles.clearButtonText}>Clear</Text>
            </Pressable>
          )}
        </View>

        {trimmedQuery !== '' && (
          <Text style={styles.searchPreview}>
            Searching for: <Text style={styles.searchPreviewQuery}>{trimmedQuery}</Text>
          </Text>
        )}

        {/* Category section intro */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionText}>
            Stationery for lectures, snacks for late-night labs, bottles for long days and
            essentials for your hostel room — all in one place on campus.
          </Text>

          {/* Exactly one of these four shows: loading, error, empty, or the grid. */}
          {isLoading ? (
            <View style={styles.statusBox}>
              <ActivityIndicator color={colors.navy} />
              <Text style={styles.statusText}>Loading categories…</Text>
            </View>
          ) : errorMessage ? (
            <View style={[styles.statusBox, styles.errorBox]}>
              <Text style={styles.statusTitle}>Something went wrong</Text>
              <Text style={styles.statusText}>{errorMessage}</Text>
            </View>
          ) : categories.length === 0 ? (
            <View style={styles.statusBox}>
              <Text style={styles.statusTitle}>No categories yet</Text>
              <Text style={styles.statusText}>
                The campus store hasn&apos;t added any categories. Check back soon.
              </Text>
            </View>
          ) : (
            <View style={styles.grid}>
              {categories.map((category) => (
                <CategoryCard key={category.id} category={category} onPress={handleCategoryPress} />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.navy },
  content: { flexGrow: 1, backgroundColor: colors.paper, paddingBottom: 32 },
  header: {
    backgroundColor: colors.navy,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  brandBlock: { flex: 1 },
  appName: { fontSize: 28, fontWeight: '800', color: colors.highlighter },
  tagline: { fontSize: 15, color: '#DCE3F2', marginTop: 2 },
  campusBadge: {
    backgroundColor: colors.navySoft,
    borderRadius: 12,
    paddingVertical: 6,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  campusBadgeLabel: { fontSize: 11, color: '#B9C3DB', textTransform: 'uppercase' },
  campusBadgeValue: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
  location: { fontSize: 13, color: '#B9C3DB', marginTop: 14 },
  searchBox: {
    marginHorizontal: 20,
    marginTop: -20,
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    paddingLeft: 14,
    paddingRight: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: { flex: 1, height: 48, fontSize: 16, color: colors.ink },
  clearButton: {
    backgroundColor: colors.paper,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  clearButtonText: { fontSize: 14, fontWeight: '700', color: colors.navy },
  searchPreview: { marginHorizontal: 20, marginTop: 12, fontSize: 14, color: colors.inkSoft },
  searchPreviewQuery: { fontWeight: '700', color: colors.navy },
  section: { paddingHorizontal: 20, marginTop: 24 },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: colors.navy },
  sectionText: { fontSize: 15, lineHeight: 22, color: colors.inkSoft, marginTop: 6 },
  statusBox: {
    marginTop: 16,
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  errorBox: { borderColor: colors.danger },
  statusTitle: { fontSize: 17, fontWeight: '800', color: colors.navy, textAlign: 'center' },
  statusText: { fontSize: 14, lineHeight: 20, color: colors.inkSoft, textAlign: 'center' },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
    marginTop: 16,
  },
});
