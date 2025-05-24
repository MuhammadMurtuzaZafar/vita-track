import React, { useEffect } from 'react';
import { View, Text, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useThemeStore } from '../../core/store/themeStore';
import { useLanguageStore } from '../../core/store/languageStore';
import { isFirstLaunch, getSavedTheme, getSavedLanguage } from '../../core/utils/storage';
import { Image } from 'expo-image';
import * as ExpoSplashScreen from 'expo-splash-screen';

export const SplashScreen: React.FC = () => {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const themeMode = useThemeStore((state) => state.themeMode);
  const { setThemeMode } = useThemeStore();
  const { setLanguage } = useLanguageStore();
  
  // Animation values
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const scaleAnim = React.useRef(new Animated.Value(0.9)).current;
  
  useEffect(() => {
    // Hide the native splash screen once our component is ready
    ExpoSplashScreen.hideAsync().catch((error: any) => {
      console.log('Error hiding splash screen:', error);
    });
    
    // Start animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
    
    // Check if it's the first launch and load saved preferences
    const checkFirstLaunch = async () => {
      try {
        // Check if it's the first launch
        const firstLaunch = await isFirstLaunch();
        
        // If not first launch, load saved preferences
        if (!firstLaunch) {
          const savedTheme = await getSavedTheme();
          const savedLanguage = await getSavedLanguage();
          
          if (savedTheme) {
            setThemeMode(savedTheme);
          }
          
          if (savedLanguage) {
            setLanguage(savedLanguage);
            i18n.changeLanguage(savedLanguage);
          }
        }
        
        // Navigate to appropriate screen after 2.5 seconds
        const timer = setTimeout(() => {
          if (firstLaunch) {
            router.replace('/onboarding');
          } else {
            router.replace('/(auth)/signin');
          }
        }, 2500);
        
        return () => clearTimeout(timer);
      } catch (error) {
        console.error('Error checking first launch:', error);
        // Default to sign-in screen if there's an error
        const timer = setTimeout(() => {
          router.replace('/(auth)/signin');
        }, 2500);
        
        return () => clearTimeout(timer);
      }
    };
    
    checkFirstLaunch();
  }, []);
  
  // Background color based on theme
  let bgColor = '';
  if (themeMode === 'light') {
    bgColor = 'bg-light-background';
  } else if (themeMode === 'dark') {
    bgColor = 'bg-dark-background';
  } else {
    bgColor = 'bg-night-background';
  }
  
  // Text color based on theme
  let textColor = '';
  if (themeMode === 'light') {
    textColor = 'text-light-text';
  } else if (themeMode === 'dark') {
    textColor = 'text-dark-text';
  } else {
    textColor = 'text-night-text';
  }
  
  return (
    <View className={`flex-1 justify-center items-center ${bgColor}`}>
      <Animated.View
        style={{
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
        }}
        className="items-center"
      >
        {/* App Logo */}
        <Image
          source={require('../../../assets/images/splash_screen.jpg')}
          style={{ width: 240, height: 240 }}
          contentFit="cover"
          className="mb-6 rounded-2xl"
        />
        
        {/* App Name */}
        <Text className={`text-4xl font-bold mb-2 ${textColor}`}>
          {t('common.appName')}
        </Text>
        
        {/* App Version */}
        <Text className={`text-sm ${textColor} opacity-70`}>
          {t('common.version')}
        </Text>
      </Animated.View>
    </View>
  );
};
