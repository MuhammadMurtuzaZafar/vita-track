import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  FlatList,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMedicationStore, type IntakeRecord, type Medication } from '../../core/store/medicationStore';
import { useThemeStore } from '../../core/store/themeStore';

export const ProgressAnalysisScreen: React.FC = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const themeMode = useThemeStore((state) => state.themeMode);
  
  // Medication store
  const { 
    medications, 
    intakeRecords, 
    isLoading, 
    loadMedications, 
    loadIntakeRecords,
    markIntakeTaken 
  } = useMedicationStore();

  // Load data on component mount
  useEffect(() => {
    const loadData = async () => {
      await loadMedications();
      await loadIntakeRecords();
      
      // Check if we need to initialize mock data
      if (medications.length === 0) {
        console.log("No medications found, initializing mock data...");
        await useMedicationStore.getState().initializeMockData();
        // Reload data after mock initialization
        await loadMedications();
        await loadIntakeRecords();
      }
    };
    
    loadData();
  }, []);

  // Current date for calculations
  const currentDate = new Date();

  // Theme-based styling
  const bgColor = themeMode === 'light' ? 'bg-light-background' : themeMode === 'dark' ? 'bg-[#1f271f]' : 'bg-night-background';
  const textColor = themeMode === 'light' ? 'text-light-text' : themeMode === 'dark' ? 'text-dark-text' : 'text-night-text';
  const cardBgColor = themeMode === 'light' ? 'bg-white' : themeMode === 'dark' ? 'bg-[#363d35]' : 'bg-iconBackground';

  // Calculate daily progress for the past 7 days
  const calculateDailyProgress = () => {
    if (medications.length === 0 || intakeRecords.length === 0) return [];
    
    const progress = [];
    const today = new Date(currentDate);
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const dayRecords = intakeRecords.filter(record => record.date === dateStr);
      const totalScheduled = dayRecords.length;
      const totalTaken = dayRecords.filter(record => record.status === 'taken').length;
      const totalMissed = dayRecords.filter(record => record.status === 'missed').length;
      const adherenceRate = totalScheduled > 0 ? (totalTaken / totalScheduled) * 100 : 0;
      
      const medicationProgress = medications.map(med => {
        const medRecords = dayRecords.filter(record => record.medicationId === med.id);
        return {
          id: med.id,
          name: med.name,
          scheduled: medRecords.length,
          taken: medRecords.filter(record => record.status === 'taken').length,
          missed: medRecords.filter(record => record.status === 'missed').length
        };
      });
      
      progress.push({
        date: dateStr,
        totalScheduled,
        totalTaken,
        totalMissed,
        adherenceRate,
        medications: medicationProgress
      });
    }
    
    return progress.reverse(); // Most recent first
  };

  const dailyProgress = calculateDailyProgress();

  // Calculate overall statistics
  const overallStats = {
    totalScheduled: intakeRecords.length,
    totalTaken: intakeRecords.filter(r => r.status === 'taken').length,
    totalMissed: intakeRecords.filter(r => r.status === 'missed').length,
    totalPending: intakeRecords.filter(r => r.status === 'pending').length,
    averageAdherence: dailyProgress.length > 0 ? 
      dailyProgress.reduce((sum, day) => sum + day.adherenceRate, 0) / dailyProgress.length : 0
  };

  // Get today's pending medications
  const todaysPending = intakeRecords.filter(record => 
    record.date === currentDate.toISOString().split('T')[0] && 
    record.status === 'pending'
  );

  // Mark medication as taken
  const handleMarkAsTaken = (recordId: string) => {
    Alert.alert(
      'Mark as Taken',
      'Confirm that you have taken this medication.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Confirm', 
          onPress: () => markIntakeTaken(recordId)
        }
      ]
    );
  };

  // Render empty state when no medications
  const renderEmptyState = () => (
    <View className={`${cardBgColor} rounded-2xl p-8 mx-6 items-center`}>
      <View className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 items-center justify-center mb-4">
        <Ionicons 
          name="medical-outline" 
          size={32} 
          color={themeMode === 'light' ? '#9CA3AF' : '#6B7280'} 
        />
      </View>
      <Text className={`text-lg font-semibold ${textColor} mb-2 text-center`}>
        No Medications Added
      </Text>
      <Text className={`text-sm ${textColor} opacity-70 text-center mb-6`}>
        Add your first medication to start tracking your progress and analyzing your adherence patterns.
      </Text>
      <TouchableOpacity 
        className="bg-blue-500 px-6 py-3 rounded-xl"
        onPress={() => router.back()}
      >
        <Text className="text-white font-medium">
          Add Medication
        </Text>
      </TouchableOpacity>
    </View>
  );

  // Render medication progress card
  const renderMedicationProgress = ({ item }: { item: Medication }) => {
    const medRecords = intakeRecords.filter(record => record.medicationId === item.id);
    const taken = medRecords.filter(record => record.status === 'taken').length;
    const total = medRecords.length;
    const adherence = total > 0 ? (taken / total) * 100 : 0;
    
    return (
      <View className={`${cardBgColor} rounded-2xl p-4 mr-4 shadow-sm border border-gray-100 dark:border-gray-700`} style={{ width: 280 }}>
        <View className="flex-row justify-between items-start mb-3">
          <View className="flex-1">
            <Text className={`font-bold ${textColor} text-base`} numberOfLines={1}>
              {item.name}
            </Text>
            <Text className={`text-sm ${themeMode === 'light' ? 'text-gray-600' : 'text-gray-300'}`}>
              {item.dosage} • {item.times.length}x daily
            </Text>
          </View>
          <View className={`px-2 py-1 rounded-full ${
            adherence >= 90 ? 'bg-green-100 dark:bg-green-900/30' :
            adherence >= 70 ? 'bg-yellow-100 dark:bg-yellow-900/30' :
            'bg-red-100 dark:bg-red-900/30'
          }`}>
            <Text className={`text-xs font-medium ${
              adherence >= 90 ? 'text-green-600 dark:text-green-400' :
              adherence >= 70 ? 'text-yellow-600 dark:text-yellow-400' :
              'text-red-600 dark:text-red-400'
            }`}>
              {adherence.toFixed(0)}%
            </Text>
          </View>
        </View>
        
        {/* Progress bar */}
        <View className="mb-3">
          <View className={`h-2 rounded-full ${themeMode === 'light' ? 'bg-gray-200' : 'bg-gray-700'}`}>
            <View 
              className={`h-2 rounded-full ${
                adherence >= 90 ? 'bg-green-500' :
                adherence >= 70 ? 'bg-yellow-500' :
                'bg-red-500'
              }`}
              style={{ width: `${adherence}%` }}
            />
          </View>
        </View>
        
        {/* Stats */}
        <View className="flex-row justify-between">
          <View className="items-center">
            <Text className={`text-lg font-bold text-green-500`}>
              {taken}
            </Text>
            <Text className={`text-xs ${textColor} opacity-70`}>
              Taken
            </Text>
          </View>
          <View className="items-center">
            <Text className={`text-lg font-bold text-red-500`}>
              {medRecords.filter(r => r.status === 'missed').length}
            </Text>
            <Text className={`text-xs ${textColor} opacity-70`}>
              Missed
            </Text>
          </View>
          <View className="items-center">
            <Text className={`text-lg font-bold text-blue-500`}>
              {medRecords.filter(r => r.status === 'pending').length}
            </Text>
            <Text className={`text-xs ${textColor} opacity-70`}>
              Pending
            </Text>
          </View>
        </View>
      </View>
    );
  };

  // Render today's pending medications
  const renderPendingMedication = ({ item }: { item: IntakeRecord }) => {
    return (
      <View className={`${cardBgColor} rounded-xl p-4 mb-3 shadow-sm flex-row items-center`}>
        <View className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/20 items-center justify-center mr-4">
          <Ionicons 
            name="medical-outline" 
            size={24} 
            color={themeMode === 'light' ? '#3b82f6' : '#93c5fd'} 
          />
        </View>
        
        <View className="flex-1">
          <Text className={`font-semibold ${textColor} text-base`}>
            {item.medicationName}
          </Text>
          <Text className={`text-sm ${themeMode === 'light' ? 'text-gray-600' : 'text-gray-300'}`}>
            {item.scheduledTime} • {item.dosage} {item.unit}
          </Text>
        </View>
        
        <TouchableOpacity 
          className="bg-blue-500 px-4 py-2 rounded-lg"
          onPress={() => handleMarkAsTaken(item.id)}
        >
          <Text className="text-white font-medium text-sm">
            Mark Taken
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1 }} edges={['right', 'left']}>
        <View className={`flex-1 ${bgColor} items-center justify-center`}>
          <Text className={`text-lg ${textColor}`}>
            Loading data...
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
              Progress & Analysis
            </Text>
          </View>

          {/* Overview Stats */}
          <View className={`${cardBgColor} rounded-2xl p-6 mb-6 shadow-sm`}>
            <Text className={`text-lg font-bold ${textColor} mb-4`}>
              Today's Overview
            </Text>
            
            <View className="flex-row justify-between">
              <View className="items-center">
                <Text className={`text-3xl font-bold text-blue-500`}>
                  {todaysPending.length}
                </Text>
                <Text className={`text-sm ${textColor} opacity-70 text-center`}>
                  Pending{'\n'}Doses
                </Text>
              </View>
              
              <View className="items-center">
                <Text className={`text-3xl font-bold text-green-500`}>
                  {dailyProgress[dailyProgress.length - 1]?.totalTaken || 0}
                </Text>
                <Text className={`text-sm ${textColor} opacity-70 text-center`}>
                  Taken{'\n'}Today
                </Text>
              </View>
              
              <View className="items-center">
                <Text className={`text-3xl font-bold ${
                  overallStats.averageAdherence >= 90 ? 'text-green-500' :
                  overallStats.averageAdherence >= 70 ? 'text-yellow-500' :
                  'text-red-500'
                }`}>
                  {overallStats.averageAdherence.toFixed(0)}%
                </Text>
                <Text className={`text-sm ${textColor} opacity-70 text-center`}>
                  Weekly{'\n'}Adherence
                </Text>
              </View>
            </View>
          </View>

          {/* Adherence Chart */}
          {medications.length > 0 ? (
            <View className={`${cardBgColor} rounded-2xl p-4 mb-4 shadow-sm`}>
              <Text className={`text-lg font-bold ${textColor} mb-4`}>
                Weekly Adherence
              </Text>
              
              <View className="flex-row items-end justify-between" style={{ height: 120 }}>
                {dailyProgress.map((day, index) => {
                  const barHeight = (day.adherenceRate / 100) * (120 - 20);
                  const isToday = day.date === currentDate.toISOString().split('T')[0];
                  const barColor = day.adherenceRate >= 90 ? 'bg-green-500' : 
                                 day.adherenceRate >= 70 ? 'bg-yellow-500' : 'bg-red-500';
                  
                  return (
                    <View key={day.date} className="items-center flex-1">
                      <View 
                        className={`${barColor} rounded-t-lg mb-2 w-8`}
                        style={{ height: Math.max(barHeight, 4) }}
                      />
                      <Text className={`text-xs ${textColor} text-center`}>
                        {new Date(day.date).toLocaleDateString('en', { weekday: 'short' })}
                      </Text>
                      {isToday && (
                        <View className="w-2 h-2 bg-blue-500 rounded-full mt-1" />
                      )}
                    </View>
                  );
                })}
              </View>
              
              <View className="flex-row justify-between mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <View className="items-center">
                  <Text className={`text-2xl font-bold text-green-500`}>
                    {overallStats.averageAdherence.toFixed(0)}%
                  </Text>
                  <Text className={`text-xs ${textColor} opacity-70`}>
                    Average
                  </Text>
                </View>
                <View className="items-center">
                  <Text className={`text-2xl font-bold ${textColor}`}>
                    {overallStats.totalTaken}
                  </Text>
                  <Text className={`text-xs ${textColor} opacity-70`}>
                    Taken
                  </Text>
                </View>
                <View className="items-center">
                  <Text className={`text-2xl font-bold text-red-500`}>
                    {overallStats.totalMissed}
                  </Text>
                  <Text className={`text-xs ${textColor} opacity-70`}>
                    Missed
                  </Text>
                </View>
              </View>
            </View>
          ) : renderEmptyState()}

          {/* Today's Pending Medications */}
          {todaysPending.length > 0 && (
            <View className="mb-6">
              <Text className={`text-lg font-bold ${textColor} mb-4`}>
                Pending Medications
              </Text>
              {todaysPending.map(item => (
                <View key={item.id}>
                  {renderPendingMedication({ item })}
                </View>
              ))}
            </View>
          )}

          {/* Medication Progress */}
          <View className="mb-6">
            <Text className={`text-lg font-bold ${textColor} mb-4`}>
              Medication Progress
            </Text>
            
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={medications}
              keyExtractor={(item) => item.id}
              renderItem={renderMedicationProgress}
              contentContainerStyle={{ paddingRight: 24 }}
            />
          </View>

          {/* Quick Actions */}
          <View className="mb-6">
            <Text className={`text-lg font-bold ${textColor} mb-4`}>
              Quick Actions
            </Text>
            
            <View className="space-y-3">
              <TouchableOpacity 
                className={`${cardBgColor} rounded-xl p-4 flex-row items-center shadow-sm`}
                onPress={() => router.push('/detailed-reports')}
              >
                <View className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-900/20 items-center justify-center mr-4">
                  <Ionicons 
                    name="analytics-outline" 
                    size={24} 
                    color={themeMode === 'light' ? '#8b5cf6' : '#a78bfa'} 
                  />
                </View>
                <View className="flex-1">
                  <Text className={`font-semibold ${textColor} text-base`}>
                    Detailed Reports
                  </Text>
                  <Text className={`text-sm ${themeMode === 'light' ? 'text-gray-600' : 'text-gray-300'}`}>
                    View comprehensive medication analytics
                  </Text>
                </View>
                <Ionicons 
                  name="chevron-forward" 
                  size={20} 
                  color={themeMode === 'light' ? '#9ca3af' : '#6b7280'} 
                />
              </TouchableOpacity>

              <TouchableOpacity 
                className={`${cardBgColor} rounded-xl p-4 flex-row items-center shadow-sm`}
                onPress={() => {/* Export data */}}
              >
                <View className="w-12 h-12 rounded-xl bg-green-50 dark:bg-green-900/20 items-center justify-center mr-4">
                  <Ionicons 
                    name="download-outline" 
                    size={24} 
                    color={themeMode === 'light' ? '#10b981' : '#6ee7b7'} 
                  />
                </View>
                <View className="flex-1">
                  <Text className={`font-semibold ${textColor} text-base`}>
                    Export Data
                  </Text>
                  <Text className={`text-sm ${themeMode === 'light' ? 'text-gray-600' : 'text-gray-300'}`}>
                    Download your medication history
                  </Text>
                </View>
                <Ionicons 
                  name="chevron-forward" 
                  size={20} 
                  color={themeMode === 'light' ? '#9ca3af' : '#6b7280'} 
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};