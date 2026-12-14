# CampusStore

A mobile app for browsing campus essentials: stationery, snacks, study gear, bottles and hostel-room items.
It is browse-only. There is no checkout, cart, login or backend.

Built with Expo, Expo Router, TypeScript and React Native core components, using local mock data.

## Run it

```bash
npm install
npx expo start        # press a (Android), i (iOS) or w (web), or scan the QR code with Expo Go
```

Checks:

```bash
npx tsc --noEmit
npx expo lint
```

## Milestones

| Tag | What it adds |
| --- | --- |
| `assignment-1` | Static Home: header row, search box, "Shop by Category" intro, safe area, StyleSheet |
| `assignment-2` | Controlled search with Clear button and "Searching for" preview; typed categories; reusable `CategoryCard` grid |
| `assignment-3` | Root Stack + `(tabs)` group; one dynamic `category/[id]` screen; "Category not found" fallback |
| `assignment-4` | Typed `Product` data linked by `categoryId`; `products.filter` per category; reusable `ProductCard` with ADD alert |

## Assignment 1: Static Home

- `SafeAreaView` (from `react-native-safe-area-context`) keeps the header clear of the notch and status bar.
- Header uses `flexDirection: 'row'` with `justifyContent: 'space-between'`: brand and tagline on the left, a campus badge on the right.
- Search `TextInput` has a placeholder. It is uncontrolled in this milestone.
- `ScrollView` holds the "Shop by Category" title and intro text, so small phones can scroll.
- Every string is inside `<Text>`. All styles are in `StyleSheet.create`, and colours come from `src/theme/colors.ts`.

## Assignment 2: Interactive Home and Data-Driven Categories

- `searchQuery` is held in `useState`. The `TextInput` gets `value={searchQuery}` and `onChangeText={setSearchQuery}`, which makes it a controlled input.
- **Clear** only appears when `searchQuery.length > 0`.
- "Searching for: ..." only appears when `searchQuery.trim()` is not empty. Nothing is filtered yet.
- `src/data/categories.ts` exports `type Category = { id; name; image }` and a typed `Category[]` with 5 campus categories.
- `src/components/CategoryCard.tsx` takes `category: Category` and `onPress: (category: Category) => void`. It renders a `Pressable` card with an accessibility label, an `Image` and the name.
  If the remote image fails to load, the card shows the category's first letter instead.
- Home renders `categories.map(...)` with `key={category.id}` into a two-column grid (`flexWrap: 'wrap'`, cards at `width: '48%'`).
- Tapping a card shows `Alert.alert(category.name, ...)`.

## Assignment 3: Category Navigation

- `src/app/_layout.tsx` is the root `Stack`. Its first screen is the `(tabs)` group, with the header hidden.
- `src/app/(tabs)/_layout.tsx` keeps the template's native tab navigator (`NativeTabs`) with the Home and Explore tabs.
- Home calls `router.push({ pathname: '/category/[id]', params: { id: category.id } })` inside the card's `onPress` callback.
- `src/app/category/[id].tsx` is the only category screen:
  - `const { id } = useLocalSearchParams<{ id: string }>()`
  - `categories.find((item) => item.id === id)`
  - `<Stack.Screen options={{ title: category?.name ?? 'Category' }} />`
- An unknown ID such as `/category/999` shows "Category not found" with a Back to Home button. It does not crash.
- The category screen opens in the root Stack, above the tabs. The Stack's Back button returns to Home.

## Assignment 4: Product Data and Reusable Cards

- `src/data/products.ts` exports `type Product = { id; categoryId; name; price: number; quantity; image }` and 12 products spread over 5 categories. Each category has at least 2.
- `product.categoryId` holds a real `Category.id`. That is the only link between the two arrays.
- The category screen runs `products.filter((product) => product.categoryId === id)`, so a product can only show up in its own category.
- `src/components/ProductCard.tsx` takes `product: Product` and `onAdd: (product: Product) => void`. It shows the image, the name (limited to 2 lines with `numberOfLines={2}`), the pack size, `₹{product.price}` and an **ADD** button.
- `price` is stored as a number. The ₹ sign is only added in the UI.
- **ADD** shows a product-specific alert: "Cart coming soon: <name> (₹price) can't be added yet." There is no cart state, counter or storage.
- This milestone renders products with `ScrollView` + `map` (`key={product.id}`) in a two-column `flexWrap` grid.
