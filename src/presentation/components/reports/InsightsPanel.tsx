import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Insight } from '../../../types/reports';

interface InsightsPanelProps {
  insights: Insight[];
  textColor: string;
  cardBgColor: string;
}

/**
 * Displays adherence insights and achievements with icons and descriptive text
 */
export const InsightsPanel: React.FC<InsightsPanelProps> = ({
  insights,
  textColor,
  cardBgColor
}) => {
  if (insights.length === 0) {
    return null;
  }

  return (
    <View className="mb-6">
      <Text className={`text-lg font-bold ${textColor} mb-4`}>
        Insights & Achievements
      </Text>
      
      <View className="space-y-3">
        {insights.map((insight, index) => (
          <View key={index} className={`${cardBgColor} rounded-xl p-4 shadow-sm`}>
            <View className="flex-row items-center">
              <View className={`w-12 h-12 rounded-xl bg-gray-50 dark:bg-gray-800 items-center justify-center mr-4`}>
                <Ionicons 
                  name={insight.icon as any} 
                  size={24} 
                  color={insight.color.includes('green') ? '#10b981' : 
                         insight.color.includes('red') ? '#ef4444' :
                         insight.color.includes('yellow') ? '#f59e0b' : '#3b82f6'} 
                />
              </View>
              <View className="flex-1">
                <View className="flex-row items-center">
                  <Text className={`font-bold ${textColor}`}>{insight.title}</Text>
                  <Text className={`ml-2 font-bold ${insight.color}`}>{insight.value}</Text>
                </View>
                <Text className={`text-sm text-gray-500 dark:text-gray-400 mt-1`}>
                  {insight.description}
                </Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};
