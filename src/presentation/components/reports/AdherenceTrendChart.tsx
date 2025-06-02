import React from 'react';
import { View, Text, ScrollView, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DailyStats } from '../../../types/reports';
import { calculateMovingAverage, findStreaks, getTrendInsights } from './AnalyticsHelpers';

const { width } = Dimensions.get('window');

interface AdherenceTrendChartProps {
  dailyStats: DailyStats[];
  selectedPeriod: string;
  textColor: string;
  secondaryTextColor: string;
  cardBgColor: string;
}

/**
 * Renders a detailed adherence trend chart with moving average and streak highlights
 */
export const AdherenceTrendChart: React.FC<AdherenceTrendChartProps> = ({
  dailyStats,
  selectedPeriod,
  textColor,
  secondaryTextColor,
  cardBgColor
}) => {
  const movingAverages = calculateMovingAverage(dailyStats);
  const streaks = findStreaks(dailyStats);
  const trendInsights = getTrendInsights(dailyStats);
  
  return (
    <View className={`${cardBgColor} rounded-2xl p-4 mb-6 shadow-sm`}>
      <View className="flex-row justify-between items-center mb-4">
        <Text className={`text-lg font-bold ${textColor}`}>
          Adherence Trend
        </Text>
        <View className="flex-row items-center">
          <View className="h-2 w-2 rounded-full bg-blue-400 mr-1"></View>
          <Text className="text-xs text-blue-400 mr-3">7-day Avg</Text>
          
          {trendInsights.direction === 'improving' && (
            <View className="flex-row items-center bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded-full">
              <Ionicons name="trending-up" size={14} color="#10b981" />
              <Text className="text-xs text-green-600 dark:text-green-400 ml-1">
                +{Math.abs(trendInsights.percentage).toFixed(0)}%
              </Text>
            </View>
          )}
          
          {trendInsights.direction === 'declining' && (
            <View className="flex-row items-center bg-red-100 dark:bg-red-900/30 px-2 py-1 rounded-full">
              <Ionicons name="trending-down" size={14} color="#ef4444" />
              <Text className="text-xs text-red-600 dark:text-red-400 ml-1">
                -{Math.abs(trendInsights.percentage).toFixed(0)}%
              </Text>
            </View>
          )}
        </View>
      </View>
      
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ height: 180, width: Math.max(dailyStats.length * 40, width - 80) }}>
          {/* Background grid lines */}
          <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 130 }}>
            <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 1, backgroundColor: 'rgba(156, 163, 175, 0.1)' }} />
            <View style={{ position: 'absolute', left: 0, right: 0, top: 32.5, height: 1, backgroundColor: 'rgba(156, 163, 175, 0.1)' }} />
            <View style={{ position: 'absolute', left: 0, right: 0, top: 65, height: 1, backgroundColor: 'rgba(156, 163, 175, 0.1)' }} />
            <View style={{ position: 'absolute', left: 0, right: 0, top: 97.5, height: 1, backgroundColor: 'rgba(156, 163, 175, 0.1)' }} />
            <View style={{ position: 'absolute', left: 0, right: 0, top: 130, height: 1, backgroundColor: 'rgba(156, 163, 175, 0.2)' }} />
            
            {/* Y-axis labels */}
            <Text style={{ position: 'absolute', left: -5, top: -10, fontSize: 10 }} className={secondaryTextColor}>100%</Text>
            <Text style={{ position: 'absolute', left: -5, top: 55, fontSize: 10 }} className={secondaryTextColor}>50%</Text>
            <Text style={{ position: 'absolute', left: -5, top: 120, fontSize: 10 }} className={secondaryTextColor}>0%</Text>
          </View>
          
          {/* Highlight streak if exists */}
          {streaks.longestStreak >= 3 && (
            <View 
              style={{
                position: 'absolute',
                left: streaks.longestStreakStart * 40 + 10,
                width: (streaks.longestStreakEnd - streaks.longestStreakStart + 1) * 40 - 20,
                top: 0,
                height: 130,
                backgroundColor: 'rgba(16, 185, 129, 0.05)',
                borderRadius: 8
              }}
            />
          )}
          
          {/* Bars and labels */}
          <View className="flex-row items-end" style={{ height: 130 }}>
            {dailyStats.map((day, index) => {
              const barHeight = (day.adherenceRate / 100) * 130;
              const barColor = day.adherenceRate >= 90 ? 'bg-green-500' : 
                            day.adherenceRate >= 70 ? 'bg-yellow-500' : 
                            day.adherenceRate >= 50 ? 'bg-orange-500' : 'bg-red-500';
              
              return (
                <View key={day.date} className="items-center mr-2" style={{ width: 36 }}>
                  <View 
                    className={`${barColor} rounded-t-lg`}
                    style={{ height: Math.max(barHeight, 4), width: 24 }}
                  />
                </View>
              );
            })}
          </View>
          
          {/* Line chart overlay for moving average */}
          <View style={{ position: 'absolute', top: 0, left: 0, height: 130, width: '100%' }}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: '100%' }}>
              {movingAverages.map((avg, index) => {
                const nextPoint = index < movingAverages.length - 1 ? movingAverages[index + 1] : null;
                if (nextPoint === null) return null;
                
                const x1 = 12 + index * 40;
                const y1 = 130 - (avg / 100) * 130;
                const x2 = 12 + (index + 1) * 40;
                const y2 = 130 - (nextPoint / 100) * 130;
                
                return (
                  <View 
                    key={`line-${index}`}
                    style={{
                      position: 'absolute',
                      height: 2,
                      backgroundColor: '#60a5fa',
                      width: Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2)),
                      left: x1,
                      top: y1,
                      transform: [{
                        rotate: `${Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI)}deg`
                      }],
                      transformOrigin: 'left top'
                    }}
                  />
                );
              })}
              
              {movingAverages.map((avg, index) => {
                return (
                  <View 
                    key={`point-${index}`}
                    style={{
                      position: 'absolute',
                      height: 6,
                      width: 6,
                      borderRadius: 3,
                      backgroundColor: '#60a5fa',
                      left: 12 + index * 40 - 3,
                      top: 130 - (avg / 100) * 130 - 3
                    }}
                  />
                );
              })}
            </View>
          </View>
          
          {/* X-axis labels */}
          <View className="flex-row items-center" style={{ height: 40, marginTop: 10 }}>
            {dailyStats.map((day, index) => (
              <View key={`label-${day.date}`} className="items-center mr-2" style={{ width: 36 }}>
                <Text className={`text-xs ${textColor} text-center`} numberOfLines={1}>
                  {selectedPeriod === 'week' 
                    ? new Date(day.date).toLocaleDateString('en', { weekday: 'short' })
                    : new Date(day.date).getDate().toString()
                  }
                </Text>
                <Text className={`text-xs ${secondaryTextColor} text-center`}>
                  {day.adherenceRate.toFixed(0)}%
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
      
      <View className="flex-row justify-between mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <View className="items-center">
          <Text className={`text-sm font-medium ${textColor}`}>Perfect Days</Text>
          <Text className="text-lg font-bold text-green-500">
            {dailyStats.filter(d => d.adherenceRate === 100).length}
          </Text>
        </View>
        <View className="items-center">
          <Text className={`text-sm font-medium ${textColor}`}>Avg Adherence</Text>
          <Text className={`text-lg font-bold ${
            dailyStats.length > 0 && (dailyStats.reduce((sum, day) => sum + day.adherenceRate, 0) / dailyStats.length) >= 80
              ? 'text-green-500' : 'text-yellow-500'
          }`}>
            {dailyStats.length > 0 
              ? (dailyStats.reduce((sum, day) => sum + day.adherenceRate, 0) / dailyStats.length).toFixed(0)
              : 0}%
          </Text>
        </View>
        <View className="items-center">
          <Text className={`text-sm font-medium ${textColor}`}>Total Doses</Text>
          <Text className={`text-lg font-bold ${textColor}`}>
            {dailyStats.reduce((sum, day) => sum + day.totalTaken, 0)}
          </Text>
        </View>
      </View>
    </View>
  );
};
