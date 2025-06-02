import { useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View, TouchableOpacity, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useMedicationStore } from '../../core/store/medicationStore';
import { useThemeStore } from '../../core/store/themeStore';
import { AdherenceTrendChart } from '../components/reports/AdherenceTrendChart';
import { EmptyStateView } from '../components/reports/EmptyStateView';
import { InsightsPanel } from '../components/reports/InsightsPanel';
import { MedicationFilter } from '../components/reports/MedicationFilter';
import { MonthlySummary } from '../components/reports/MonthlySummary';
import { PeriodSelector } from '../components/reports/PeriodSelector';
import { 
  calculatePeriodStats, 
  calculateMonthlyStats, 
  calculateInsights 
} from '../components/reports/ReportDataCalculator';
import { ReportPeriod } from '../../types/reports';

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

  // Calculate data for display
  const dailyStats = calculatePeriodStats(medications, intakeRecords, selectedPeriod, selectedMedication);
  const monthlyStats = calculateMonthlyStats(medications, intakeRecords, selectedMedication);
  const insights = calculateInsights(medications, intakeRecords, dailyStats);

  // Render empty state if no data
  if (medications.length === 0 || intakeRecords.length === 0) {
    return (
      <EmptyStateView 
        textColor={textColor} 
        onStartTracking={() => router.push('/')} 
      />
    );
  }

  return (
    <SafeAreaView className={`flex-1 ${bgColor}`}>
      {/* Back Button */}
      <View className="flex-row items-center px-4 py-3">
        <TouchableOpacity 
          onPress={() => router.back()} 
          className={`flex-row items-center`}
        >
          <Ionicons name="arrow-back" size={24} color={themeMode === 'light' ? '#333' : '#fff'} />
          <Text className={`ml-2 text-base font-medium ${textColor}`}>{t('Back')}</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView className="flex-1">
        <View className="px-4 py-2">
          {/* Period Selector */}
          <PeriodSelector 
            selectedPeriod={selectedPeriod}
            onSelectPeriod={setSelectedPeriod}
            textColor={textColor}
            cardBgColor={cardBgColor}
          />
          
          {/* Medication Filter */}
          <MedicationFilter
            medications={medications}
            selectedMedication={selectedMedication}
            onSelectMedication={(id: string | null) => setSelectedMedication(id || 'all')}
            textColor={textColor}
            cardBgColor={cardBgColor}
          />
          
          {/* Adherence Trend Chart */}
          <AdherenceTrendChart
            dailyStats={dailyStats}
            selectedPeriod={selectedPeriod}
            textColor={textColor}
            secondaryTextColor={secondaryTextColor}
            cardBgColor={cardBgColor}
          />
          
          {/* Insights Panel */}
          <InsightsPanel 
            insights={insights}
            textColor={textColor}
            cardBgColor={cardBgColor}
          />
          
          {/* Monthly Summary */}
          <MonthlySummary
            monthlyStats={monthlyStats}
            textColor={textColor}
            secondaryTextColor={secondaryTextColor}
            cardBgColor={cardBgColor}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
