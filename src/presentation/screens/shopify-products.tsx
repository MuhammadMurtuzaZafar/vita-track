import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  Platform,
  SafeAreaView,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View
} from 'react-native';
import ShopifyProductCard from '../components/product/ShopifyProductCard';
import { useShopifyStore } from '../../core/store/shopifyStore';
import { useThemeStore } from '../../core/store/themeStore';

export default function ShopifyProductsScreen() {
  const router = useRouter();
  const { products, isLoading, error, loadProducts } = useShopifyStore();
  const themeMode = useThemeStore((state) => state.themeMode);

  // Background color based on theme
  let bgColor = '';
  if (themeMode === 'light') {
    bgColor = 'bg-light-background';
  } else if (themeMode === 'dark') {
    bgColor = 'bg-[#1f271f]';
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

  // Card background color based on theme
  let cardBgColor = '';
  if (themeMode === 'light') {
    cardBgColor = 'bg-gradient-to-br from-white via-[#f0f4f8] to-[#e3e9f3]';
  } else if (themeMode === 'dark') {
    cardBgColor = 'bg-gradient-to-br from-[#232a23] via-[#363d35] to-[#222a22]';
  } else {
    cardBgColor = 'bg-gradient-to-br from-[#232a2d] via-[#2a2a35] to-[#1a1f2a]';
  }
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredProducts, setFilteredProducts] = useState(products);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Update filtered products when products change or search query changes
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredProducts(products);
      return;
    }

    const lowercaseQuery = searchQuery.toLowerCase();
    const filtered = products.filter(product => {
      return (
        product.title.toLowerCase().includes(lowercaseQuery) ||
        product.description.toLowerCase().includes(lowercaseQuery)
      );
    });

    setFilteredProducts(filtered);
  }, [searchQuery, products]);

  // Refresh function to reload products
  const handleRefresh = () => {
    setSearchQuery('');
    loadProducts();
  };

  // Clear search query
  const clearSearch = () => {
    setSearchQuery('');
    setIsSearching(false);
    Keyboard.dismiss();
  };

  return (
    <SafeAreaView className={`flex-1 ${bgColor}`}>
      <Stack.Screen
        options={{
          title: 'Supplements',
          headerShadowVisible: false,
          headerStyle: {
            backgroundColor: themeMode === 'dark' ? '#363d35' : '#F3F4F6',
          },
          headerTintColor: themeMode === 'dark' ? '#FFFFFF' : '#1F2937',
        
          headerShown: true, // Hide default header to use our custom one
        }}
      />

   

      {/* Search bar */}
      <View className={`px-4 py-2 ${cardBgColor}`}>
        <View className="flex-row items-center bg-gray-100 dark:bg-gray-800 rounded-xl px-3 py-2">
          <Ionicons
            name="search-outline"
            size={20}
            color={themeMode === 'dark' ? '#9CA3AF' : '#6B7280'}
          />
          <TextInput
            className="flex-1 ml-2 text-gray-900 dark:text-gray-100"
            placeholder="Search supplements..."
            placeholderTextColor={themeMode === 'dark' ? '#9CA3AF' : '#6B7280'}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
            onFocus={() => setIsSearching(true)}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={clearSearch}>
              <Ionicons
                name="close-circle"
                size={20}
                color={themeMode === 'dark' ? '#9CA3AF' : '#6B7280'}
              />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Page header */}
      <View className="px-3 pt-2 pb-4">
        <Text className={`text-lg font-bold ${textColor}`}>Health Supplements</Text>
        <Text className={`text-xs ${textColor} opacity-70 mt-1`}>
          Browse our selection of high-quality vitamins and supplements
        </Text>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center p-4">
          <ActivityIndicator size="large" color={themeMode === 'dark' ? '#10B981' : '#059669'} />
          <Text className={`text-base ${textColor} opacity-80`}>Loading supplements...</Text>
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center p-4">
          <Ionicons name="warning-outline" size={48} color="#f87171" />
          <Text className="mt-2 text-lg font-medium text-red-500">Failed to load products</Text>
          <Text className={`mt-1 text-sm ${textColor} opacity-70 text-center`}>{error}</Text>
          <View className="mt-6 bg-white dark:bg-gray-800 px-4 py-2 rounded-full" onTouchEnd={handleRefresh}>
            <Text className="text-green-600 dark:text-green-400 font-medium">Try Again</Text>
          </View>
        </View>
      ) : filteredProducts.length === 0 && !searchQuery ? (
        <View className="flex-1 items-center justify-center p-4">
          <Ionicons name="nutrition-outline" size={48} color={themeMode === 'dark' ? '#6B7280' : '#9CA3AF'} />
          <Text className={`mt-2 text-lg font-medium ${textColor} opacity-80`}>No supplements found</Text>
          <View className="mt-6 bg-white dark:bg-gray-800 px-4 py-2 rounded-full" onTouchEnd={handleRefresh}>
            <Text className="text-green-600 dark:text-green-400 font-medium">Refresh</Text>
          </View>
        </View>
      ) : filteredProducts.length === 0 && searchQuery ? (
        <View className="flex-1 items-center justify-center p-4">
          <Ionicons name="search-outline" size={48} color={themeMode === 'dark' ? '#6B7280' : '#9CA3AF'} />
          <Text className={`mt-2 text-lg font-medium ${textColor} opacity-80`}>No matching products</Text>
          <Text className={`mt-1 text-sm text-center ${textColor} opacity-60 max-w-xs`}>
            We couldn't find any products matching "{searchQuery}"
          </Text>
          <TouchableOpacity
            className="mt-6 bg-green-50 dark:bg-green-900/30 px-4 py-2 rounded-full"
            onPress={clearSearch}>
            <Text className="text-green-600 dark:text-green-400 font-medium">Clear Search</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
        data={filteredProducts}
        numColumns={2} // grid layout
        renderItem={({ item }) => (
          <View className="w-1/2 p-2">
            <ShopifyProductCard product={item} />
          </View>
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingBottom: 10,
          paddingHorizontal: 2, // minimal padding between items
        }}
        showsVerticalScrollIndicator={false}
        initialNumToRender={4}
        maxToRenderPerBatch={6}
        windowSize={6}
        onRefresh={handleRefresh}
        refreshing={isLoading}
      />
      

      )}
    </SafeAreaView>
  );
}
