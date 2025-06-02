import React from 'react';
import { View, Text, Pressable, Linking, useColorScheme } from 'react-native';
import { Image } from 'expo-image';
import { ShopifyProduct } from '../src/core/api/shopify/client';
import { Ionicons } from '@expo/vector-icons';

interface ProductCardProps {
  product: ShopifyProduct;
}

export default function ShopifyProductCard({ product }: ProductCardProps) {
  const themeMode = useColorScheme() || 'light';
  const imageUrl = product.images.edges.length > 0 
    ? product.images.edges[0].node.url 
    : 'https://via.placeholder.com/400';
  
  const price = product.priceRange.minVariantPrice.amount;
  const currency = product.priceRange.minVariantPrice.currencyCode;
  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
  }).format(parseFloat(price));

  // Clean description and truncate if needed
  const cleanDescription = product.description.replace(/<[^>]*>?/gm, '');
  
  const handlePress = () => {
    if (product.onlineStoreUrl) {
      Linking.openURL(product.onlineStoreUrl);
    }
  };

  return (
    <Pressable 
      className={`bg-white dark:bg-[#1F2023] rounded-2xl mx-4 mb-6 overflow-hidden shadow-md`}
      onPress={handlePress}
      style={{
        elevation: 3, // Android shadow
      }}
    >
      {/* Image container with fixed aspect ratio */}
      <View className="w-full aspect-[4/3] bg-white dark:bg-black">
        <Image
          source={{ uri: imageUrl }}
          className="w-full h-full"
          contentFit="contain"
          transition={300}
          cachePolicy="memory-disk"
        />
      </View>
      
      {/* Product information */}
      <View className="p-4">
        <Text className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1" numberOfLines={2}>
          {product.title}
        </Text>
        <Text className="text-base font-bold text-green-600 dark:text-green-400 mb-2">
          {formattedPrice}
        </Text>
        <Text className="text-sm text-gray-600 dark:text-gray-300 leading-5" numberOfLines={3}>
          {cleanDescription}
        </Text>
      </View>
      
      {/* External link icon */}
      <View className="absolute top-3 right-3 bg-white dark:bg-gray-800 rounded-full p-2 shadow-md">
        <Ionicons name="open-outline" size={18} color={themeMode === 'dark' ? '#E5E7EB' : '#4B5563'} />
      </View>
      
      {/* 'View Product' button */}
      <View className="px-4 pb-4 pt-1">
        <View className="bg-green-50 dark:bg-green-900/30 rounded-xl py-2 items-center">
          <Text className="text-sm font-medium text-green-700 dark:text-green-300">
            View Product Details
          </Text>
        </View>
      </View>
    </Pressable>
  );
}


