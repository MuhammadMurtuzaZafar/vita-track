// Shopify API configuration
import { getEnv } from '../../utils/environment';

export const SHOPIFY_CONFIG = {
  shopUrl: getEnv('SHOPIFY_SHOP_URL'),
  storefrontToken: getEnv('SHOPIFY_STOREFRONT_TOKEN'),
  apiVersion: getEnv('SHOPIFY_API_VERSION'),
};

export const SHOPIFY_STOREFRONT_ENDPOINT = `https://${SHOPIFY_CONFIG.shopUrl}/api/${SHOPIFY_CONFIG.apiVersion}/graphql.json`;
