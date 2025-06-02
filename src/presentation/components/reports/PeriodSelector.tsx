import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { ReportPeriod } from '../../../types/reports';

interface PeriodSelectorProps {
  selectedPeriod: ReportPeriod;
  onSelectPeriod: (period: ReportPeriod) => void;
  textColor: string;
  cardBgColor: string;
}

/**
 * Renders a period selector for reports (7D, 30D, 3M, 6M)
 */
export const PeriodSelector: React.FC<PeriodSelectorProps> = ({
  selectedPeriod,
  onSelectPeriod,
  textColor,
  cardBgColor
}) => {
  const periods: Array<{ key: ReportPeriod; label: string }> = [
    { key: 'week', label: '7D' },
    { key: 'month', label: '30D' },
    { key: '3months', label: '3M' },
    { key: '6months', label: '6M' }
  ];

  return (
    <View className="flex-row mb-6">
      {periods.map(period => (
        <TouchableOpacity
          key={period.key}
          className={`mr-2 px-4 py-2 rounded-full ${
            selectedPeriod === period.key
              ? 'bg-blue-500'
              : cardBgColor
          }`}
          onPress={() => onSelectPeriod(period.key)}
        >
          <Text
            className={
              selectedPeriod === period.key
                ? 'text-white font-medium'
                : `${textColor} font-medium`
            }
          >
            {period.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};
