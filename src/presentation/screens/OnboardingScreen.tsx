import React, { useState } from 'react';
import { View, Text, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Image } from 'expo-image';
import { useThemeStore, ThemeMode } from '../../core/store/themeStore';
import { useLanguageStore, Language } from '../../core/store/languageStore';
import { saveTheme, saveLanguage, setFirstLaunch } from '../../core/utils/storage';
import { Button } from '../components/common/Button';
import { LanguageOption } from '../components/common/LanguageOption';
import { ThemeOption } from '../components/common/ThemeOption';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

type OnboardingStep = 'language' | 'theme';

export const OnboardingScreen: React.FC = () => {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const { setThemeMode } = useThemeStore();
  const { setLanguage } = useLanguageStore();

  // Current step in the onboarding process
  const [currentStep, setCurrentStep] = useState<OnboardingStep>('language');

  // Selected preferences
  const [selectedLanguage, setSelectedLanguage] = useState<Language>('en');
  const [selectedTheme, setSelectedTheme] = useState<ThemeMode>('light');

  // Animation values
  const fadeAnim = React.useRef(new Animated.Value(1)).current;
  const slideAnim = React.useRef(new Animated.Value(0)).current;

  // Handle language selection
  const handleLanguageSelect = (language: Language) => {
    setSelectedLanguage(language);
    i18n.changeLanguage(language);
  };

  // Handle theme selection
  const handleThemeSelect = (theme: ThemeMode) => {
    setSelectedTheme(theme);
  };

  // Handle continue button press
  const handleContinue = async () => {
    if (currentStep === 'language') {
      // Animate transition to theme step
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: -100,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setCurrentStep('theme');
        slideAnim.setValue(100);
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }),
        ]).start();
      });
    } else {
      // Save preferences and navigate to sign-in
      await saveLanguage(selectedLanguage);
      await saveTheme(selectedTheme);
      await setFirstLaunch();

      // Update global state
      setLanguage(selectedLanguage);
      setThemeMode(selectedTheme);

      // Navigate to sign-in
      router.replace('/(auth)/signin');
    }
  };



  return (
    <SafeAreaView style={{ flex: 1 }} edges={['right', 'left']}>
      <View className="flex-1 bg-white p-6">
        {/* Logo and title */}
        <View className="items-center mb-10">
          <Image
            source={require('../../../assets/images/icon.png')}
            style={{ width: 100, height: 100 }}
            contentFit="contain"
            className="mb-4 rounded-xl"
          />
          <Text className="text-3xl font-bold text-gray-900">
            {t('common.appName')}
          </Text>
        </View>

        {/* Content */}
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateX: slideAnim }],
          }}
          className="flex-1"
        >
          {currentStep === 'language' ? (
            <>
              <Text className="text-2xl font-bold text-gray-900 mb-6">
                Choose your language
              </Text>

              <LanguageOption
                language="en"
                selectedLanguage={selectedLanguage}
                label="English"
                flag="🇬🇧"
                onSelect={handleLanguageSelect}
              />
              <LanguageOption
                language="de"
                selectedLanguage={selectedLanguage}
                label="Deutsch"
                flag="🇩🇪"
                onSelect={handleLanguageSelect}
              />
            </>
          ) : (
            <>
              <Text className="text-2xl font-bold text-gray-900 mb-6">
                {t('common.language') === 'Language' ? 'Choose your theme' : 'Wählen Sie Ihr Thema'}
              </Text>

              <ThemeOption
                theme="light"
                selectedTheme={selectedTheme}
                label={t('common.light')}
                icon="☀️"
                onSelect={handleThemeSelect}
              />
              <ThemeOption
                theme="dark"
                selectedTheme={selectedTheme}
                label={t('common.dark')}
                icon="🌙"
                onSelect={handleThemeSelect}
              />
              {/* <ThemeOption
                theme="night"
                selectedTheme={selectedTheme}
                label={t('common.night')}
                icon="🌃"
                onSelect={handleThemeSelect}
              /> */}
            </>
          )}
        </Animated.View>

        {/* Continue button */}
        <Button
          onPress={handleContinue}
          fullWidth
          size="large"
          className="mt-4 mb-10"
        >
          {t('common.continue')}
        </Button>
      </View>
    </SafeAreaView>
  );
};
