import { NativeTabs } from 'expo-router/native-tabs';

import { colors } from '@/theme/colors';

// A1/A2: the app root is the template's native tab navigator (Home + Explore).
export default function RootLayout() {
  return (
    <NativeTabs
      backgroundColor={colors.card}
      indicatorColor={colors.highlighter}
      labelStyle={{ selected: { color: colors.navy } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/home.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="explore">
        <NativeTabs.Trigger.Label>Explore</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/explore.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
