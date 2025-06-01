import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useThemeStore, ThemeMode } from '../../core/store/themeStore';
import { useLanguageStore, Language } from '../../core/store/languageStore';
import { saveTheme, saveLanguage } from '../../core/utils/storage';
import { Button } from '../components/common/Button';
import { useAuth } from '../../core/context/AuthContext';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialIcons, FontAwesome } from '@expo/vector-icons';
import Icon from 'react-native-vector-icons/Ionicons';

export const SettingsScreen: React.FC = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const themeMode = useThemeStore((state) => state.themeMode);
  const { setThemeMode } = useThemeStore();
  const { setLanguage } = useLanguageStore();
  const { signOut, user } = useAuth();
  
  // Local state for preferences
  const [selectedTheme, setSelectedTheme] = useState<ThemeMode>(themeMode);
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(useLanguageStore.getState().language);
  const [hasChanges, setHasChanges] = useState(false);
  
  // User profile state - will be expanded in future updates
  // Currently the User interface only has id and phoneNumber
  
  // Update local state when global state changes
  useEffect(() => {
    setSelectedTheme(themeMode);
    setSelectedLanguage(useLanguageStore.getState().language);
  }, [themeMode]);
  
  // Check if there are changes
  useEffect(() => {
    const hasThemeChanged = selectedTheme !== themeMode;
    const hasLanguageChanged = selectedLanguage !== useLanguageStore.getState().language;
    setHasChanges(hasThemeChanged || hasLanguageChanged);
  }, [selectedTheme, selectedLanguage, themeMode]);
  
  // Handle sign out
  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)/signin');
  };
  
  // Handle theme change
  const handleThemeChange = (theme: ThemeMode) => {
    setSelectedTheme(theme);
  };
  
  // Handle language change
  const handleLanguageChange = (language: Language) => {
    setSelectedLanguage(language);
  };
  
  // Save changes
  const saveChanges = async () => {
    // Save theme if changed
    if (selectedTheme !== themeMode) {
      await saveTheme(selectedTheme);
      setThemeMode(selectedTheme);
    }
    
    // Save language if changed
    if (selectedLanguage !== useLanguageStore.getState().language) {
      await saveLanguage(selectedLanguage);
      setLanguage(selectedLanguage);
    }
    
    setHasChanges(false);
  };
  
  // Set background color based on theme
  let bgColor = 'bg-white';
  let textColor = 'text-black';
  
  if (themeMode === 'dark') {
    bgColor = 'bg-dark-bg';
    textColor = 'text-dark-text';
  } else if (themeMode === 'night') {
    bgColor = 'bg-night-bg';
    textColor = 'text-night-text';
  }
  
  // Helper functions to determine styles based on theme and selection
  const getThemeButtonBackgroundColor = (buttonTheme: ThemeMode) => {
    if (selectedTheme === buttonTheme) return 'bg-primary';
    return themeMode === 'light' ? 'bg-gray-200' : 'bg-gray-700';
  };
  
  const getThemeButtonIconColor = (buttonTheme: ThemeMode) => {
    if (selectedTheme === buttonTheme) return 'white';
    return themeMode === 'light' ? '#666' : '#ccc';
  };
  
  const getSettingsItemBackground = () => {
    return themeMode === 'light' ? 'bg-gray-100' : 'bg-gray-800';
  };
  
  const getIconColor = () => {
    return themeMode === 'light' ? '#333' : '#ccc';
  };
  
  // Card background color based on theme
  let cardBgColor = '';
  if (themeMode === 'light') {
    cardBgColor = 'bg-white';
  } else if (themeMode === 'dark') {
    cardBgColor = 'bg-[#363d35]';
  } else {
    cardBgColor = 'bg-iconBackground';
  }
  return (
    <ScrollView className={`flex-1 ${bgColor}`}>

      
      <View className="flex-1 p-6 ">
        <View className='flex-row items-center mb-8'>
        <TouchableOpacity className={`w-10 h-10 rounded-full ${cardBgColor} items-center justify-center`} onPress={() => router.back()}>
                  <Icon name="arrow-back" size={20} color={themeMode === 'light' ? '#111827' : '#FFFFFF'} />
        </TouchableOpacity>
        <Text className={`text-2xl font-bold  ${textColor} ml-4`}>
          {t('common.settings')}
        </Text>
        </View>
      
        
        {/* Profile Section */}
        <View className="items-center mb-8">
          <View className="w-24 h-24 rounded-full bg-primary items-center justify-center mb-4">
            <FontAwesome name="user" size={50} color="white" />
          </View>
          <Text className={`text-xl font-bold ${textColor}`}>
            {user?.phoneNumber ?? t('common.yourProfile')}
          </Text>
          <Text className={`text-base ${textColor} text-center mt-2 opacity-60`}>
            {t('common.profileUpdateComingSoon')}
          </Text>
        </View>
        
        {/* Language Settings */}
        <View className="mb-8">
          <Text className={`text-xl font-medium mb-4 ${textColor}`}>
            {t('common.language')}
          </Text>
          
          <View className="flex-row space-x-4">
            <TouchableOpacity 
              className={`flex-1 items-center p-4 rounded-xl ${getSettingsItemBackground()} ${selectedLanguage === 'en' ? 'border-2 border-primary' : ''}`}
              onPress={() => handleLanguageChange('en')}
            >
              <Text className="text-2xl mb-2">🇬🇧</Text>
              <Text className={`text-base font-medium ${textColor}`}>
                {t('common.english')}
              </Text>
              {selectedLanguage === 'en' && (
                <View className="absolute top-2 right-2 w-6 h-6 rounded-full bg-primary items-center justify-center">
                  <Ionicons name="checkmark" size={16} color="white" />
                </View>
              )}
            </TouchableOpacity>
            
            <TouchableOpacity 
              className={`flex-1 items-center p-4 rounded-xl ${getSettingsItemBackground()} ${selectedLanguage === 'de' ? 'border-2 border-primary' : ''}`}
              onPress={() => handleLanguageChange('de')}
            >
              <Text className="text-2xl mb-2">🇩🇪</Text>
              <Text className={`text-base font-medium ${textColor}`}>
                {t('common.german')}
              </Text>
              {selectedLanguage === 'de' && (
                <View className="absolute top-2 right-2 w-6 h-6 rounded-full bg-primary items-center justify-center">
                  <Ionicons name="checkmark" size={16} color="white" />
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Theme Settings */}
        <View className="mb-8">
          <Text className={`text-xl font-medium mb-4 ${textColor}`}>
            {t('common.theme')}
          </Text>
          
          <View className="flex-row justify-between">
            <TouchableOpacity 
              className={`items-center ${selectedTheme === 'light' ? 'opacity-100' : 'opacity-50'}`}
              onPress={() => handleThemeChange('light')}
            >
              <View className={`w-12 h-12 rounded-full items-center justify-center mb-2 ${getThemeButtonBackgroundColor('light')}`}>
                <Ionicons name="sunny" size={24} color={getThemeButtonIconColor('light')} />
              </View>
              <Text className={`text-sm ${textColor}`}>{t('common.light')}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              className={`items-center ${selectedTheme === 'dark' ? 'opacity-100' : 'opacity-50'}`}
              onPress={() => handleThemeChange('dark')}
            >
              <View className={`w-12 h-12 rounded-full items-center justify-center mb-2 ${getThemeButtonBackgroundColor('dark')}`}>
                <Ionicons name="moon" size={24} color={getThemeButtonIconColor('dark')} />
              </View>
              <Text className={`text-sm ${textColor}`}>{t('common.dark')}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              className={`items-center ${selectedTheme === 'night' ? 'opacity-100' : 'opacity-50'}`}
              onPress={() => handleThemeChange('night')}
            >
              <View className={`w-12 h-12 rounded-full items-center justify-center mb-2 ${getThemeButtonBackgroundColor('night')}`}>
                <Ionicons name="cloudy-night" size={24} color={getThemeButtonIconColor('night')} />
              </View>
              <Text className={`text-sm ${textColor}`}>{t('common.night')}</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Sign Out Option */}
        <TouchableOpacity 
          className={`flex-row items-center p-4 rounded-xl ${themeMode === 'light' ? 'bg-red-100' : 'bg-red-900/30'} mb-8`}
          onPress={handleSignOut}
        >
          <View className="w-10 h-10 rounded-full bg-red-500 items-center justify-center mr-4">
            <MaterialIcons name="logout" size={24} color="white" />
          </View>
          <View className="flex-1">
            <Text className={`text-lg font-medium ${themeMode === 'light' ? 'text-red-600' : 'text-red-400'}`}>
              {t('common.signOut')}
            </Text>
          </View>
        </TouchableOpacity>
        
        {/* Save Button */}
        {hasChanges && (
          <Button
            onPress={saveChanges}
            fullWidth
            size="large"
            className="mt-4"
          >
            {t('common.save')}
          </Button>
        )}
      </View>
    </ScrollView>
  );
};
