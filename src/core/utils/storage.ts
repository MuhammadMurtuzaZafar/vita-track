import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeMode } from '../store/themeStore';
import { Language } from '../store/languageStore';

// Storage keys
const STORAGE_KEYS = {
  FIRST_LAUNCH: 'vita_track_first_launch',
  THEME: 'vita_track_theme',
  LANGUAGE: 'vita_track_language',
};

// Check if it's the first launch
export const isFirstLaunch = async (): Promise<boolean> => {
  try {
    const value = await AsyncStorage.getItem(STORAGE_KEYS.FIRST_LAUNCH);
    return value === null;
  } catch (error) {
    console.error('Error checking first launch:', error);
    return true;
  }
};

// Set first launch status
export const setFirstLaunch = async (): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.FIRST_LAUNCH, 'false');
  } catch (error) {
    console.error('Error setting first launch:', error);
  }
};

// Save theme preference
export const saveTheme = async (theme: ThemeMode): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.THEME, theme);
  } catch (error) {
    console.error('Error saving theme:', error);
  }
};

// Get saved theme
export const getSavedTheme = async (): Promise<ThemeMode | null> => {
  try {
    const theme = await AsyncStorage.getItem(STORAGE_KEYS.THEME);
    return theme as ThemeMode | null;
  } catch (error) {
    console.error('Error getting saved theme:', error);
    return null;
  }
};

// Save language preference
export const saveLanguage = async (language: Language): Promise<void> => {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.LANGUAGE, language);
  } catch (error) {
    console.error('Error saving language:', error);
  }
};

// Get saved language
export const getSavedLanguage = async (): Promise<Language | null> => {
  try {
    const language = await AsyncStorage.getItem(STORAGE_KEYS.LANGUAGE);
    return language as Language | null;
  } catch (error) {
    console.error('Error getting saved language:', error);
    return null;
  }
};
