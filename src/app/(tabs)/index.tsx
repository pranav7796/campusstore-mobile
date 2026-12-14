import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CategoryCard from '@/components/CategoryCard';
import { categories, type Category } from '@/data/categories';
import { colors } from '@/theme/colors';

export default function HomeScreen() {
  // Controlled input: the TextInput always shows whatever is stored in searchQuery.
  const [searchQuery, setSearchQuery] = useState('');
  const trimmedQuery = searchQuery.trim();

  const router = useRouter();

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

          <View style={styles.grid}>
            {categories.map((category) => (
              <CategoryCard key={category.id} category={category} onPress={handleCategoryPress} />
            ))}
          </View>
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
    marginTop: 16,
  },
});
