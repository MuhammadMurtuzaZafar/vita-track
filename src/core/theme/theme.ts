import { ThemeMode } from '../store/themeStore';

// Define our color palette
export const colors = {
  primary: {
    50: '#e6f7ff',
    100: '#bae7ff',
    200: '#91d5ff',
    300: '#69c0ff',
    400: '#40a9ff',
    500: '#1890ff', // Primary color
    600: '#096dd9',
    700: '#0050b3',
    800: '#003a8c',
    900: '#002766',
  },
  secondary: {
    50: '#f0f5ff',
    100: '#d6e4ff',
    200: '#adc6ff',
    300: '#85a5ff',
    400: '#597ef7',
    500: '#2f54eb', // Secondary color
    600: '#1d39c4',
    700: '#10239e',
    800: '#061178',
    900: '#030852',
  },
  success: {
    500: '#52c41a',
  },
  warning: {
    500: '#faad14',
  },
  error: {
    500: '#f5222d',
  },
  gray: {
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#9ca3af',
    500: '#6b7280',
    600: '#4b5563',
    700: '#374151',
    800: '#1f2937',
    900: '#111827',
    950: '#030712',
  },
};

// Define theme types
export type Theme = {
  background: string;
  card: string;
  text: string;
  border: string;
  notification: string;
  primary: string;
  secondary: string;
  accent: string;
  success: string;
  warning: string;
  error: string;
  inputBackground: string;
  inputText: string;
  inputPlaceholder: string;
  buttonText: string;
};

// Light theme
export const lightTheme: Theme = {
  background: '#FFFFFF',
  card: '#FFFFFF',
  text: colors.gray[900],
  border: colors.gray[200],
  notification: colors.error[500],
  primary: colors.primary[500],
  secondary: colors.secondary[500],
  accent: colors.primary[400],
  success: colors.success[500],
  warning: colors.warning[500],
  error: colors.error[500],
  inputBackground: colors.gray[100],
  inputText: colors.gray[900],
  inputPlaceholder: colors.gray[500],
  buttonText: '#FFFFFF',
};

// Dark theme
export const darkTheme: Theme = {
  background: colors.gray[900],
  card: colors.gray[800],
  text: '#FFFFFF',
  border: colors.gray[700],
  notification: colors.error[500],
  primary: colors.primary[500],
  secondary: colors.secondary[500],
  accent: colors.primary[400],
  success: colors.success[500],
  warning: colors.warning[500],
  error: colors.error[500],
  inputBackground: colors.gray[800],
  inputText: '#FFFFFF',
  inputPlaceholder: colors.gray[400],
  buttonText: '#FFFFFF',
};

// Night theme (blue light filter)
export const nightTheme: Theme = {
  background: '#121212',
  card: '#1E1E1E',
  text: '#E1E1E1',
  border: '#2C2C2C',
  notification: '#CF6679',
  primary: '#BB86FC',
  secondary: '#03DAC6',
  accent: '#BB86FC',
  success: '#03DAC6',
  warning: '#FFAB40',
  error: '#CF6679',
  inputBackground: '#2C2C2C',
  inputText: '#E1E1E1',
  inputPlaceholder: '#A1A1A1',
  buttonText: '#121212',
};

// Get theme based on mode
export const getTheme = (mode: ThemeMode): Theme => {
  switch (mode) {
    case 'light':
      return lightTheme;
    case 'dark':
      return darkTheme;
    case 'night':
      return nightTheme;
    default:
      return lightTheme;
  }
};
