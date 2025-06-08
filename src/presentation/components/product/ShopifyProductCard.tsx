import React from 'react';
import { View, Text, Pressable, Linking, useColorScheme } from 'react-native';
import { Image } from 'expo-image';
import { ShopifyProduct } from '../../../core/api/shopify/client';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../../core/store/themeStore';

interface ProductCardProps {
  product: ShopifyProduct;
}
// text-gray-900
export default function ShopifyProductCard({ product }: ProductCardProps) {
  const themeMode = useThemeStore((state) => state.themeMode);

  // Text color based on theme
  let textColor = '';
  if (themeMode === 'light') {
    textColor = 'text-light-text';
  } else if (themeMode === 'dark') {
    textColor = 'text-dark-text';
  } else {
    textColor = 'text-night-text';
  }
  const imageUrl = product.images.edges.length > 0
    ? product.images.edges[0].node.url
    : 'https://via.placeholder.com/400';

  // Card background color based on theme
  let cardBgColor = '';
  if (themeMode === 'light') {
    cardBgColor = 'bg-gradient-to-br from-white via-[#f0f4f8] to-[#e3e9f3]';
  } else if (themeMode === 'dark') {
    cardBgColor = 'bg-gradient-to-br from-[#232a23] via-[#363d35] to-[#222a22]';
  } else {
    cardBgColor = 'bg-gradient-to-br from-[#232a2d] via-[#2a2a35] to-[#1a1f2a]';
  }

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
      className={`${cardBgColor} rounded-xl mx-4 ml-4 mr-4 mb-4 overflow-hidden 
      shadow-sm border border-gray-200  max-w-[400px] w-full self-center`}
      onPress={handlePress}
      style={{
        elevation: 6, // Stronger Android shadow
      }}
    >
      {/* Image container with fixed aspect ratio */}
      <View className="w-full aspect-[3/3] bg-white">
        <Image
          source={{ uri: imageUrl }}
          className="w-full h-full"
          contentFit="contain"
          transition={300}
          cachePolicy="memory-disk"
        />
      </View>

      {/* Product information */}
      <View className="p-3 md:p-4">
        <Text className={`text-sm font-semibold ${textColor} mb-1`} numberOfLines={2}>
          {product.title
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ')}
        </Text>

        <Text className="text-base font-bold text-green-600 dark:text-green-400 mb-2">
          {formattedPrice}
        </Text>
        {/* <Text className={`text-sm ${themeMode === 'dark' ? 'text-gray-800' : 'text-gray-500'} leading-5`} numberOfLines={3}>
          {cleanDescription}
        </Text> */}
      </View>

      {/* External link icon */}
      <View className="absolute top-3 right-3 bg-white dark:bg-gray-800 rounded-full p-2 shadow-md">
        <Ionicons name="open-outline" size={18} color={themeMode === 'dark' ? '#E5E7EB' : '#fff'} />
      </View>

      {/* 'View Product' button */}
      <View className="px-4 pb-4 pt-1">
        <View className={`bg-black rounded-xl py-2 items-center  ${themeMode === 'dark' ? 'text-gray-800' : 'text-gray-1000'}  `}>
          <Text className="text-sm font-medium text-green-700 dark:text-green-300">
            Details
          </Text>
        </View>
      </View>
    </Pressable>
  );
}


