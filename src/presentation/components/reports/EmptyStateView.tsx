import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

interface EmptyStateViewProps {
  textColor: string;
  onStartTracking: () => void;
}

/**
 * Component shown when there's no medication data to display
 */
export const EmptyStateView: React.FC<EmptyStateViewProps> = ({
  textColor,
  onStartTracking
}) => {
  const { t } = useTranslation();
  
  return (
    <View className="items-center justify-center py-10">
      <Ionicons name="analytics-outline" size={80} color="#CBD5E1" />
      <Text className={`text-xl font-bold ${textColor} mt-6 mb-2 text-center`}>
        No Data Available
      </Text>
      <Text className="text-gray-500 dark:text-gray-400 text-center mb-8 px-6">
        Add medications and start tracking to generate detailed reports and insights.
      </Text>
      <TouchableOpacity 
        className="bg-blue-500 px-6 py-3 rounded-xl"
        onPress={onStartTracking}
      >
        <Text className="text-white font-medium">Start Tracking</Text>
      </TouchableOpacity>
    </View>
  );
};
