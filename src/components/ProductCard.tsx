import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Product } from '@/data/products';
import { colors } from '@/theme/colors';

type ProductCardProps = {
  product: Product;
  onAdd: (product: Product) => void;
};

export default function ProductCard({ product, onAdd }: ProductCardProps) {
  // Fallback block if the remote image cannot load.
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <View style={styles.card}>
      {imageFailed ? (
        <View style={[styles.image, styles.fallback]}>
          <Text style={styles.fallbackText}>{product.name.charAt(0)}</Text>
        </View>
      ) : (
        <Image
          source={{ uri: product.image }}
          style={styles.image}
          accessibilityLabel={product.name}
          onError={() => setImageFailed(true)}
        />
      )}

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.quantity}>{product.quantity}</Text>

        <View style={styles.footer}>
          <Text style={styles.price}>₹{product.price}</Text>
          <Pressable
            style={({ pressed }) => [styles.addButton, pressed && styles.addButtonPressed]}
            onPress={() => onAdd(product)}
            accessibilityRole="button"
            accessibilityLabel={`Add ${product.name}`}>
            <Text style={styles.addButtonText}>ADD</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.line,
  },
  image: { width: '100%', aspectRatio: 1, backgroundColor: colors.line },
  fallback: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.navySoft },
  fallbackText: { fontSize: 40, fontWeight: '800', color: colors.highlighter },
  info: { padding: 12, flex: 1 },
  name: { fontSize: 15, fontWeight: '700', color: colors.ink, lineHeight: 20, minHeight: 40 },
  quantity: { fontSize: 13, color: colors.inkSoft, marginTop: 4 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 'auto',
    paddingTop: 10,
  },
  price: { fontSize: 17, fontWeight: '800', color: colors.navy },
  addButton: {
    borderWidth: 1.5,
    borderColor: colors.green,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  addButtonPressed: { backgroundColor: '#E3F2EA' },
  addButtonText: { fontSize: 13, fontWeight: '800', color: colors.green },
});
