import React, { useEffect } from 'react';
import { View, Text, FlatList, ActivityIndicator, useColorScheme, SafeAreaView } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useShopifyStore } from '../src/core/store/shopifyStore';
import ShopifyProductCard from '../components/ShopifyProductCard';
import { Colors } from '../constants/Colors';
import { Ionicons } from '@expo/vector-icons';

export default function ShopifyProductsScreen() {
  const router = useRouter();
  const { products, isLoading, error, loadProducts } = useShopifyStore();
  const themeMode = useColorScheme() || 'light';
  
  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Refresh function to reload products
  const handleRefresh = () => {
    loadProducts();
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
          headerLeft: () => (
            <Ionicons
              name="arrow-back"
              size={24}
              color={themeMode === 'dark' ? '#F3F4F6' : '#1F2937'}
              style={{ marginRight: 15 }}
              onPress={() => router.back()}
            />
          ),
        }}
      />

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
      ) : products.length === 0 ? (
        <View className="flex-1 items-center justify-center p-4">
          <Ionicons name="nutrition-outline" size={48} color={themeMode === 'dark' ? '#6B7280' : '#9CA3AF'} />
          <Text className="mt-2 text-lg font-medium text-gray-500 dark:text-gray-400">No supplements found</Text>
          <View className="mt-6 bg-white dark:bg-gray-800 px-4 py-2 rounded-full" onTouchEnd={handleRefresh}>
            <Text className="text-green-600 dark:text-green-400 font-medium">Refresh</Text>
          </View>
        </View>
      ) : (
        <FlatList
          data={products}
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
