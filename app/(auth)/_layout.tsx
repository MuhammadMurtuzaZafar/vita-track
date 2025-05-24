import { Stack } from 'expo-router';
import { useThemeStore } from '../../src/core/store/themeStore';
import { getTheme } from '../../src/core/theme/theme';

export default function AuthLayout() {
  const themeMode = useThemeStore((state) => state.themeMode);
  const theme = getTheme(themeMode);
  
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: {
          backgroundColor: theme.background,
        },
      }}
    />
  );
}
