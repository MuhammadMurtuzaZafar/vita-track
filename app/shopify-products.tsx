import React, { useEffect, useState, useCallback } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  ActivityIndicator, 
  useColorScheme, 
  SafeAreaView,
  TextInput,
  TouchableOpacity,
  Keyboard,
  Platform
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useShopifyStore } from '../src/core/store/shopifyStore';
import ShopifyProductCard from '../components/ShopifyProductCard';
import { Colors } from '../constants/Colors';
import { Ionicons } from '@expo/vector-icons';

export default function ShopifyProductsScreen() {
  const router = useRouter();
  const { products, isLoading, error, loadProducts } = useShopifyStore();
  const themeMode = useColorScheme() || 'light';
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
  
  // Handle back button press
  const handleBack = () => {
    router.back();
  };
  
  // Clear search query
  const clearSearch = () => {
    setSearchQuery('');
    setIsSearching(false);
    Keyboard.dismiss();
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-100 dark:bg-[#121212]">
      <Stack.Screen
        options={{
          title: 'Supplements',
          headerStyle: {
            backgroundColor: themeMode === 'dark' ? '#1F2023' : '#FFFFFF',
          },
          headerTintColor: themeMode === 'dark' ? '#F3F4F6' : '#1F2937',
          headerShadowVisible: false,
          headerShown: false, // Hide default header to use our custom one
        }}
      />

      {/* Custom header with back button */}
      <View className={`px-4 pt-${Platform.OS === 'ios' ? '12' : '6'} pb-2 flex-row items-center justify-between ${themeMode === 'dark' ? 'bg-[#1F2023]' : 'bg-white'}`}>
        <TouchableOpacity 
          onPress={handleBack}
          className="p-2 -ml-2 rounded-full">
          <Ionicons
            name="arrow-back"
            size={24}
            color={themeMode === 'dark' ? '#F3F4F6' : '#1F2937'}
          />
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex-1 ml-2">
          Supplements
        </Text>
      </View>
      
      {/* Search bar */}
      <View className={`px-4 py-2 ${themeMode === 'dark' ? 'bg-[#1F2023]' : 'bg-white'}`}>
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
      <View className="px-4 pt-2 pb-4">
        <Text className="text-2xl font-bold text-gray-900 dark:text-gray-100">Health Supplements</Text>
        <Text className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          Browse our selection of high-quality vitamins and supplements
        </Text>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center p-4">
          <ActivityIndicator size="large" color={themeMode === 'dark' ? '#10B981' : '#059669'} />
          <Text className="mt-4 text-base text-gray-700 dark:text-gray-300">Loading supplements...</Text>
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center p-4">
          <Ionicons name="warning-outline" size={48} color="#f87171" />
          <Text className="mt-2 text-lg font-medium text-red-500 dark:text-red-400">Failed to load products</Text>
          <Text className="mt-1 text-sm text-gray-500 dark:text-gray-400 text-center">{error}</Text>
          <View className="mt-6 bg-white dark:bg-gray-800 px-4 py-2 rounded-full" onTouchEnd={handleRefresh}>
            <Text className="text-green-600 dark:text-green-400 font-medium">Try Again</Text>
          </View>
        </View>
      ) : filteredProducts.length === 0 && !searchQuery ? (
        <View className="flex-1 items-center justify-center p-4">
          <Ionicons name="nutrition-outline" size={48} color={themeMode === 'dark' ? '#6B7280' : '#9CA3AF'} />
          <Text className="mt-2 text-lg font-medium text-gray-500 dark:text-gray-400">No supplements found</Text>
          <View className="mt-6 bg-white dark:bg-gray-800 px-4 py-2 rounded-full" onTouchEnd={handleRefresh}>
            <Text className="text-green-600 dark:text-green-400 font-medium">Refresh</Text>
          </View>
        </View>
      ) : filteredProducts.length === 0 && searchQuery ? (
        <View className="flex-1 items-center justify-center p-4">
          <Ionicons name="search-outline" size={48} color={themeMode === 'dark' ? '#6B7280' : '#9CA3AF'} />
          <Text className="mt-2 text-lg font-medium text-gray-500 dark:text-gray-400">No matching products</Text>
          <Text className="mt-1 text-sm text-center text-gray-400 dark:text-gray-500 max-w-xs">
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
          renderItem={({ item }) => <ShopifyProductCard product={item} />}
          keyExtractor={(item) => item.id}
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 30 }}
          showsVerticalScrollIndicator={false}
          initialNumToRender={4}
          maxToRenderPerBatch={6}
          windowSize={5}
          onRefresh={handleRefresh}
          refreshing={isLoading}
        />
      )}
    </SafeAreaView>
  );
}
