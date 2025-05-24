import * as ExpoSplashScreen from 'expo-splash-screen';

// Prevent the splash screen from auto-hiding
ExpoSplashScreen.preventAutoHideAsync().catch((error) => {
  console.warn('Error preventing splash screen auto-hide:', error);
});

export { ExpoSplashScreen };
