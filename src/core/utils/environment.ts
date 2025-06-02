import { Platform } from 'react-native';
import Constants from 'expo-constants';

/**
 * Helper to safely access environment variables in both development and production
 */
export const getEnv = (key: string): string => {
  // First try to get from process.env (works in development with expo-env)
  if (process.env[key]) {
    return process.env[key] as string;
  }

  // Then try to get from Constants.expoConfig.extra (works in production builds)
  if (Constants.expoConfig?.extra && key in Constants.expoConfig.extra) {
    return Constants.expoConfig.extra[key] as string;
  }

  // Fallback for specific known variables
  if (key === 'SHOPIFY_SHOP_URL') return 't17v97-nv.myshopify.com';
  if (key === 'SHOPIFY_API_VERSION') return '2023-07';
  
  console.warn(`Environment variable ${key} not found`);
  return '';
};
