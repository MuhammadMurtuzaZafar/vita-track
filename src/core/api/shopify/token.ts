import AsyncStorage from '@react-native-async-storage/async-storage';
import { getEnv } from '../../utils/environment';

const STORAGE_KEY = 'shopify_storefront_token';

/**
 * Get the Shopify Storefront Access Token
 * First tries to get from AsyncStorage, then falls back to environment variables
 */
export const getStorefrontToken = async (): Promise<string> => {
  try {
    // Try to get from AsyncStorage first
    const storedToken = await AsyncStorage.getItem(STORAGE_KEY);
    if (storedToken) {
      return storedToken;
    }
    
    // Fall back to environment variable
    const envToken = getEnv('SHOPIFY_STOREFRONT_TOKEN');
    
    if (envToken) {
      // Save to AsyncStorage for future use
      await AsyncStorage.setItem(STORAGE_KEY, envToken);
      return envToken;
    }
    
    console.warn('Shopify Storefront Token not found');
    return '';
  } catch (error) {
    console.error('Error getting Shopify token:', error);
    return '';
  }
};
