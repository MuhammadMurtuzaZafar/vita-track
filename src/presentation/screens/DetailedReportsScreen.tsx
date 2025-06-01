import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Dimensions,
    FlatList,
    ScrollView,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMedicationStore } from '../../core/store/medicationStore';
import { useThemeStore } from '../../core/store/themeStore';

const { width } = Dimensions.get('window');

interface DailyStats {
  date: string;
  totalScheduled: number;
  totalTaken: number;
  totalMissed: number;
  adherenceRate: number;
  medications: Array<{
    id: string;
    name: string;
    scheduled: number;
    taken: number;
    missed: number;
    adherenceRate: number;
  }>;
}

interface MonthlyStats {
  month: string;
  year: number;
  totalScheduled: number;
  totalTaken: number;
  totalMissed: number;
  adherenceRate: number;
  daysWithData: number;
}

type ReportPeriod = 'week' | 'month' | '3months' | '6months';

export const DetailedReportsScreen: React.FC = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const themeMode = useThemeStore((state) => state.themeMode);
  
  // Medication store
  const { 
    medications, 
    intakeRecords, 
    isLoading, 
    loadMedications, 
    loadIntakeRecords 
  } = useMedicationStore();

  // State
  const [selectedPeriod, setSelectedPeriod] = useState<ReportPeriod>('month');
  const [selectedMedication, setSelectedMedication] = useState<string>('all');

  // Load data on component mount
  useEffect(() => {
    loadMedications();
    loadIntakeRecords();
  }, []);

  // Theme-based styling
  const bgColor = themeMode === 'light' ? 'bg-light-background' : themeMode === 'dark' ? 'bg-[#1f271f]' : 'bg-night-background';
  const textColor = themeMode === 'light' ? 'text-light-text' : themeMode === 'dark' ? 'text-dark-text' : 'text-night-text';
  const cardBgColor = themeMode === 'light' ? 'bg-white' : themeMode === 'dark' ? 'bg-[#363d35]' : 'bg-iconBackground';
  const secondaryTextColor = themeMode === 'light' ? 'text-gray-600' : 'text-gray-300';

  // Calculate daily statistics for selected period
  const calculatePeriodStats = (): DailyStats[] => {
    if (medications.length === 0 || intakeRecords.length === 0) return [];

    const today = new Date();
    const daysToShow = selectedPeriod === 'week' ? 7 : 
                     selectedPeriod === 'month' ? 30 :
                     selectedPeriod === '3months' ? 90 : 180;

    const stats: DailyStats[] = [];

    for (let i = daysToShow - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      let dayRecords = intakeRecords.filter(record => record.date === dateStr);
      
      // Filter by selected medication if not 'all'
      if (selectedMedication !== 'all') {
        dayRecords = dayRecords.filter(record => record.medicationId === selectedMedication);
      }

      const totalScheduled = dayRecords.length;
      const totalTaken = dayRecords.filter(record => record.status === 'taken').length;
      const totalMissed = dayRecords.filter(record => record.status === 'missed').length;
      const adherenceRate = totalScheduled > 0 ? (totalTaken / totalScheduled) * 100 : 0;

      const medicationProgress = medications.map(med => {
        const medRecords = dayRecords.filter(record => record.medicationId === med.id);
        const medTaken = medRecords.filter(record => record.status === 'taken').length;
        const medTotal = medRecords.length;
        
        return {
          id: med.id,
          name: med.name,
          scheduled: medTotal,
          taken: medTaken,
          missed: medRecords.filter(record => record.status === 'missed').length,
          adherenceRate: medTotal > 0 ? (medTaken / medTotal) * 100 : 0
        };
      });

      stats.push({
        date: dateStr,
        totalScheduled,
        totalTaken,
        totalMissed,
        adherenceRate,
        medications: medicationProgress
      });
    }

    return stats;
  };

  // Calculate monthly aggregated stats
  const calculateMonthlyStats = (): MonthlyStats[] => {
    if (medications.length === 0 || intakeRecords.length === 0) return [];

    const monthsMap = new Map<string, MonthlyStats>();
    const dailyStats = calculatePeriodStats();

    dailyStats.forEach(day => {
      const date = new Date(day.date);
      const monthKey = `${date.getFullYear()}-${date.getMonth()}`;
      const monthName = date.toLocaleDateString('en', { month: 'long' });

      if (!monthsMap.has(monthKey)) {
        monthsMap.set(monthKey, {
          month: monthName,
          year: date.getFullYear(),
          totalScheduled: 0,
          totalTaken: 0,
          totalMissed: 0,
          adherenceRate: 0,
          daysWithData: 0
        });
      }

      const monthStats = monthsMap.get(monthKey)!;
      monthStats.totalScheduled += day.totalScheduled;
      monthStats.totalTaken += day.totalTaken;
      monthStats.totalMissed += day.totalMissed;
      
      if (day.totalScheduled > 0) {
        monthStats.daysWithData++;
      }
    });

    // Calculate adherence rates
    Array.from(monthsMap.values()).forEach(month => {
      month.adherenceRate = month.totalScheduled > 0 ? 
        (month.totalTaken / month.totalScheduled) * 100 : 0;
    });

    return Array.from(monthsMap.values()).sort((a, b) => 
      b.year - a.year || new Date(`${b.month} 1, ${b.year}`).getMonth() - new Date(`${a.month} 1, ${a.year}`).getMonth()
    );
  };

  const dailyStats = calculatePeriodStats();
  const monthlyStats = calculateMonthlyStats();

  // Calculate insights
  const calculateInsights = () => {
    if (dailyStats.length === 0) return [];

    const insights = [];
    const totalAdherence = dailyStats.reduce((sum, day) => sum + day.adherenceRate, 0) / dailyStats.length;

    // Best performing medication
    const medicationStats = medications.map(med => {
      const medRecords = intakeRecords.filter(r => r.medicationId === med.id);
      const taken = medRecords.filter(r => r.status === 'taken').length;
      const total = medRecords.length;
      return {
        medication: med,
        adherence: total > 0 ? (taken / total) * 100 : 0,
        total
      };
    }).filter(m => m.total > 0).sort((a, b) => b.adherence - a.adherence);

    if (medicationStats.length > 0) {
      insights.push({
        type: 'best_medication',
        title: 'Best Adherence',
        value: `${medicationStats[0].adherence.toFixed(0)}%`,
        description: `${medicationStats[0].medication.name} has your highest adherence rate`,
        icon: 'trophy-outline',
        color: 'text-yellow-500'
      });
    }

    // Streak calculation
    let currentStreak = 0;
    let maxStreak = 0;
    let tempStreak = 0;

    for (let i = dailyStats.length - 1; i >= 0; i--) {
      if (dailyStats[i].adherenceRate >= 80) {
        tempStreak++;
        if (i === dailyStats.length - 1) currentStreak = tempStreak;
      } else {
        maxStreak = Math.max(maxStreak, tempStreak);
        tempStreak = 0;
      }
    }
    maxStreak = Math.max(maxStreak, tempStreak);

    if (currentStreak > 0) {
      insights.push({
        type: 'current_streak',
        title: 'Current Streak',
        value: `${currentStreak} days`,
        description: 'Days with 80%+ adherence',
        icon: 'flame-outline',
        color: 'text-orange-500'
      });
    }

    // Improvement trend
    const recentDays = dailyStats.slice(-7);
    const earlierDays = dailyStats.slice(-14, -7);
    
    if (recentDays.length > 0 && earlierDays.length > 0) {
      const recentAvg = recentDays.reduce((sum, day) => sum + day.adherenceRate, 0) / recentDays.length;
      const earlierAvg = earlierDays.reduce((sum, day) => sum + day.adherenceRate, 0) / earlierDays.length;
      const improvement = recentAvg - earlierAvg;

      if (Math.abs(improvement) > 5) {
        insights.push({
          type: 'trend',
          title: improvement > 0 ? 'Improving Trend' : 'Declining Trend',
          value: `${Math.abs(improvement).toFixed(0)}%`,
          description: `${improvement > 0 ? 'Better' : 'Lower'} than last week`,
          icon: improvement > 0 ? 'trending-up-outline' : 'trending-down-outline',
          color: improvement > 0 ? 'text-green-500' : 'text-red-500'
        });
      }
    }

    return insights;
  };

  const insights = calculateInsights();

  // Render period selector
  const renderPeriodSelector = () => (
    <View className="flex-row mb-6">
      {[
        { key: 'week', label: '7D' },
        { key: 'month', label: '30D' },
        { key: '3months', label: '3M' },
        { key: '6months', label: '6M' }
      ].map(period => (
        <TouchableOpacity
          key={period.key}
          className={`flex-1 py-3 mx-1 rounded-xl ${
            selectedPeriod === period.key 
              ? 'bg-blue-500' 
              : `${cardBgColor} border border-gray-200 dark:border-gray-600`
          }`}
          onPress={() => setSelectedPeriod(period.key as ReportPeriod)}
        >
          <Text className={`text-center font-medium ${
            selectedPeriod === period.key ? 'text-white' : textColor
          }`}>
            {period.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  // Render medication filter
  const renderMedicationFilter = () => (
    <View className="mb-6">
      <Text className={`text-lg font-bold ${textColor} mb-3`}>
        Filter by Medication
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <TouchableOpacity
          className={`px-4 py-2 mr-3 rounded-xl ${
            selectedMedication === 'all' 
              ? 'bg-blue-500' 
              : `${cardBgColor} border border-gray-200 dark:border-gray-600`
          }`}
          onPress={() => setSelectedMedication('all')}
        >
          <Text className={`font-medium ${
            selectedMedication === 'all' ? 'text-white' : textColor
          }`}>
            All Medications
          </Text>
        </TouchableOpacity>
        
        {medications.map(med => (
          <TouchableOpacity
            key={med.id}
            className={`px-4 py-2 mr-3 rounded-xl ${
              selectedMedication === med.id 
                ? 'bg-blue-500' 
                : `${cardBgColor} border border-gray-200 dark:border-gray-600`
            }`}
            onPress={() => setSelectedMedication(med.id)}
          >
            <Text className={`font-medium ${
              selectedMedication === med.id ? 'text-white' : textColor
            }`} numberOfLines={1}>
              {med.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  // Render detailed chart
  const renderDetailedChart = () => (
    <View className={`${cardBgColor} rounded-2xl p-4 mb-6 shadow-sm`}>
      <Text className={`text-lg font-bold ${textColor} mb-4`}>
        Adherence Trend
      </Text>
      
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="flex-row items-end" style={{ height: 150, width: Math.max(dailyStats.length * 40, width - 80) }}>
          {dailyStats.map((day, index) => {
            const barHeight = (day.adherenceRate / 100) * 130;
            const barColor = day.adherenceRate >= 90 ? 'bg-green-500' : 
                           day.adherenceRate >= 70 ? 'bg-yellow-500' : 
                           day.adherenceRate >= 50 ? 'bg-orange-500' : 'bg-red-500';
            
            return (
              <View key={day.date} className="items-center mr-2" style={{ width: 36 }}>
                <View 
                  className={`${barColor} rounded-t-lg mb-2`}
                  style={{ height: Math.max(barHeight, 4), width: 24 }}
                />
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
            );
          })}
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

  // Render insights
  const renderInsights = () => (
    <View className="mb-6">
      <Text className={`text-lg font-bold ${textColor} mb-4`}>
        Insights & Achievements
      </Text>
      
      {insights.length > 0 ? (
        <View className="space-y-3">
          {insights.map((insight, index) => (
            <View key={index} className={`${cardBgColor} rounded-xl p-4 shadow-sm`}>
              <View className="flex-row items-center">
                <View className={`w-12 h-12 rounded-xl bg-gray-50 dark:bg-gray-800 items-center justify-center mr-4`}>
                  <Ionicons 
                    name={insight.icon as any} 
                    size={24} 
                    className={insight.color}
                  />
                </View>
                <View className="flex-1">
                  <Text className={`font-semibold ${textColor} text-base`}>
                    {insight.title}
                  </Text>
                  <Text className={`text-sm ${secondaryTextColor}`}>
                    {insight.description}
                  </Text>
                </View>
                <Text className={`text-xl font-bold ${insight.color}`}>
                  {insight.value}
                </Text>
              </View>
            </View>
          ))}
        </View>
      ) : (
        <View className={`${cardBgColor} rounded-xl p-6 items-center`}>
          <Ionicons 
            name="bulb-outline" 
            size={32} 
            color={themeMode === 'light' ? '#9CA3AF' : '#6B7280'} 
          />
          <Text className={`text-base font-medium ${textColor} mt-2 text-center`}>
            No insights available yet
          </Text>
          <Text className={`text-sm ${secondaryTextColor} text-center mt-1`}>
            Continue tracking medications to unlock insights
          </Text>
        </View>
      )}
    </View>
  );

  // Render monthly summary
  const renderMonthlySummary = () => (
    <View className="mb-6">
      <Text className={`text-lg font-bold ${textColor} mb-4`}>
        Monthly Summary
      </Text>
      
      {monthlyStats.length > 0 ? (
        <FlatList
          data={monthlyStats.slice(0, 6)}
          keyExtractor={(item, index) => `${item.year}-${item.month}-${index}`}
          renderItem={({ item }) => (
            <View className={`${cardBgColor} rounded-xl p-4 mb-3 shadow-sm`}>
              <View className="flex-row justify-between items-center mb-3">
                <Text className={`font-semibold ${textColor} text-base`}>
                  {item.month} {item.year}
                </Text>
                <Text className={`font-bold ${
                  item.adherenceRate >= 90 ? 'text-green-500' :
                  item.adherenceRate >= 70 ? 'text-yellow-500' : 'text-red-500'
                }`}>
                  {item.adherenceRate.toFixed(0)}%
                </Text>
              </View>
              
              <View className="flex-row justify-between">
                <View className="items-center">
                  <Text className={`text-xs ${secondaryTextColor}`}>Taken</Text>
                  <Text className={`text-lg font-bold text-green-500`}>
                    {item.totalTaken}
                  </Text>
                </View>
                <View className="items-center">
                  <Text className={`text-xs ${secondaryTextColor}`}>Missed</Text>
                  <Text className={`text-lg font-bold text-red-500`}>
                    {item.totalMissed}
                  </Text>
                </View>
                <View className="items-center">
                  <Text className={`text-xs ${secondaryTextColor}`}>Active Days</Text>
                  <Text className={`text-lg font-bold ${textColor}`}>
                    {item.daysWithData}
                  </Text>
                </View>
              </View>
            </View>
          )}
        />
      ) : (
        <View className={`${cardBgColor} rounded-xl p-6 items-center`}>
          <Text className={`text-base ${textColor} text-center`}>
            No monthly data available yet
          </Text>
        </View>
      )}
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1 }} edges={['right', 'left']}>
        <View className={`flex-1 ${bgColor} items-center justify-center`}>
          <Text className={`text-lg ${textColor}`}>
            Loading detailed reports...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['right', 'left']}>
      <ScrollView className={`flex-1 ${bgColor}`} showsVerticalScrollIndicator={false}>
        <View className="flex-1 px-6 py-6">
          {/* Header */}
          <View className="flex-row items-center mb-6">
            <TouchableOpacity 
              className={`w-10 h-10 rounded-full ${cardBgColor} items-center justify-center mr-4`} 
              onPress={() => router.back()}
            >
              <Ionicons 
                name="arrow-back" 
                size={20} 
                color={themeMode === 'light' ? '#111827' : '#FFFFFF'} 
              />
            </TouchableOpacity>
            <Text className={`text-2xl font-bold ${textColor}`}>
              Detailed Reports
            </Text>
          </View>

          {medications.length === 0 ? (
            <View className={`${cardBgColor} rounded-2xl p-8 items-center`}>
              <View className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 items-center justify-center mb-4">
                <Ionicons 
                  name="analytics-outline" 
                  size={32} 
                  color={themeMode === 'light' ? '#9CA3AF' : '#6B7280'} 
                />
              </View>
              <Text className={`text-lg font-semibold ${textColor} mb-2 text-center`}>
                No Data Available
              </Text>
              <Text className={`text-sm ${secondaryTextColor} text-center mb-6`}>
                Add medications and start tracking to generate detailed reports and insights.
              </Text>
              <TouchableOpacity 
                className="bg-blue-500 px-6 py-3 rounded-xl"
                onPress={() => router.back()}
              >
                <Text className="text-white font-medium">
                  Start Tracking
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              {/* Period Selector */}
              {renderPeriodSelector()}

              {/* Medication Filter */}
              {renderMedicationFilter()}

              {/* Detailed Chart */}
              {renderDetailedChart()}

              {/* Insights */}
              {renderInsights()}

              {/* Monthly Summary */}
              {renderMonthlySummary()}
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};