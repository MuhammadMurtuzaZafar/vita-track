import React from 'react';
import { View, Text, FlatList } from 'react-native';
import { MonthlyStats } from '../../../types/reports';

interface MonthlySummaryProps {
  monthlyStats: MonthlyStats[];
  textColor: string;
  secondaryTextColor: string;
  cardBgColor: string;
}

/**
 * Displays a monthly summary of medication adherence stats
 */
export const MonthlySummary: React.FC<MonthlySummaryProps> = ({
  monthlyStats,
  textColor,
  secondaryTextColor,
  cardBgColor
}) => {
  if (monthlyStats.length === 0) {
    return null;
  }

  return (
    <View className="mb-6">
      <Text className={`text-lg font-bold ${textColor} mb-4`}>
        Monthly Summary
      </Text>
      
      <View className={`${cardBgColor} rounded-xl shadow-sm`}>
        <View className="flex-row px-4 py-3 border-b border-gray-200 dark:border-gray-700">
          <Text className={`flex-1 font-medium ${textColor}`}>Month</Text>
          <Text className={`w-20 font-medium ${textColor} text-center`}>Adherence</Text>
          <Text className={`w-20 font-medium ${textColor} text-center`}>Doses</Text>
        </View>
        
        <FlatList
          data={monthlyStats}
          keyExtractor={(item) => `${item.month}-${item.year}`}
          scrollEnabled={false}
          renderItem={({item}) => (
            <View className="flex-row px-4 py-3 border-b border-gray-100 dark:border-gray-800">
              <View className="flex-1">
                <Text className={`font-medium ${textColor}`}>
                  {item.month} {item.year}
                </Text>
                <Text className={`text-xs ${secondaryTextColor}`}>
                  {item.daysWithData} days tracked
                </Text>
              </View>
              <View className="w-20 items-center justify-center">
                <Text className={`font-medium ${
                  item.adherenceRate >= 80 ? 'text-green-500' :
                  item.adherenceRate >= 60 ? 'text-yellow-500' : 'text-red-500'
                }`}>
                  {item.adherenceRate.toFixed(0)}%
                </Text>
              </View>
              <View className="w-20 items-center justify-center">
                <Text className={`font-medium ${textColor}`}>
                  {item.totalTaken}
                </Text>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <View className="p-4 items-center">
              <Text className={secondaryTextColor}>No monthly data available</Text>
            </View>
          }
        />
      </View>
    </View>
  );
};
