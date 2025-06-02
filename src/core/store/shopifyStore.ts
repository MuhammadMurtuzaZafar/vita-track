import { create } from 'zustand';
import { fetchSupplementsCollection, ShopifyProduct } from '../api/shopify/client';

interface ShopifyStore {
  products: ShopifyProduct[];
  isLoading: boolean;
  error: string | null;
  loadProducts: () => Promise<void>;
}

export const useShopifyStore = create<ShopifyStore>((set) => ({
  products: [],
  isLoading: false,
  error: null,
  loadProducts: async () => {
    try {
      set({ isLoading: true, error: null });
      const products = await fetchSupplementsCollection();
      set({ products, isLoading: false });
      console.log(`Loaded ${products.length} products from Shopify`);
    } catch (error) {
      console.error('Error loading Shopify products:', error);
      set({ 
        error: error instanceof Error ? error.message : 'Failed to load products', 
        isLoading: false 
      });
    }
  },
}));
