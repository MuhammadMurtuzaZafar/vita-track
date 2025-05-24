import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import "./global.css";

// Import i18n configuration
import { useI18nInit } from '../src/core/i18n/i18n';

// Import theme store
import { useThemeStore } from '../src/core/store/themeStore';
import { getTheme } from '../src/core/theme/theme';

// Import AuthProvider
import { AuthProvider } from '../src/core/context/AuthContext';

export default function RootLayout() {
  // Initialize i18n
  useI18nInit();
  
  // Get current theme
  const themeMode = useThemeStore((state) => state.themeMode);
  const theme = getTheme(themeMode);
  
  // Load fonts
  const [loaded] = useFonts({
    // You can add custom fonts here
  });

  if (!loaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ThemeProvider value={themeMode === 'light' ? DefaultTheme : DarkTheme}>
          <Stack screenOptions={{ 
            headerShown: false,
            contentStyle: { 
              backgroundColor: theme.background
            },
            // Add safe area insets to prevent content from overlapping with system UI
            animation: 'fade',
          }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="signin" />
            <Stack.Screen name="signup" />
            <Stack.Screen name="+not-found" />
          </Stack>
          <StatusBar style={themeMode === 'light' ? 'dark' : 'light'} />
        </ThemeProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
