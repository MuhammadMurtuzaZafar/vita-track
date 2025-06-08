// components/MedicationCard.tsx
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeMode } from '@/src/core/store/themeStore';
import { useMedicationStore, type IntakeRecord, type Medication } from '../../../core/store/medicationStore';

type Props = {
  item: Medication;
  themeMode: ThemeMode;
};

const MedicationCard: React.FC<Props> = ({ item, themeMode }) => {
  const cardBgColor = themeMode === 'light' ? 'bg-white' : 'bg-[#2A2F2A]';
  const textPrimary = themeMode === 'light' ? 'text-gray-900' : 'text-gray-100';
  const textSecondary = themeMode === 'light' ? 'text-gray-600' : 'text-gray-300';
  const textTertiary = themeMode === 'light' ? 'text-gray-500' : 'text-gray-400';

  const getMedicationIcon = () => {
    const name = item.name.toLowerCase();
    if (name.includes('vitamin') || name.includes('omega') || name.includes('magnesium')) {
      return 'nutrition-outline';
    } else if (name.includes('paracetamol') || name.includes('ibuprofen')) {
      return 'medkit-outline';
    } else if (name.includes('iron') || name.includes('zinc')) {
      return 'fitness-outline';
    }
    return 'medkit-outline';
  };
   // Calculate remaining days
   const calculateRemainingDays = (med: Medication) => {
    const dailyDosage = med.times.length;
    if (dailyDosage === 0) return 0;
    return Math.ceil(med.count / dailyDosage);
  };

  const iconName = getMedicationIcon();
  const daysLeft = calculateRemainingDays(item);
  const isLowStock = daysLeft <= 3;
  const stockStatusColor = isLowStock ? 'bg-amber-500' : 'bg-emerald-500';
 

  return (
    <View className={`w-44 rounded-2xl p-4 mr-4 ${cardBgColor} shadow-sm border border-gray-100 dark:border-gray-700`}>
      {/* Header with icon and menu */}
      <View className="flex-row justify-between items-start">
        <View className="rounded-xl bg-blue-50 dark:bg-blue-900/20 items-center justify-center p-2">
          <Ionicons
            name={iconName}
            size={20}
            color={themeMode === 'light' ? '#3b82f6' : '#93c5fd'}
          />
        </View>
        <TouchableOpacity className="p-1 -mr-1">
          <Ionicons
            name="ellipsis-vertical"
            size={18}
            color={themeMode === 'light' ? '#9CA3AF' : '#6B7280'}
          />
        </TouchableOpacity>
      </View>

      {/* Medication Info */}
      <View className="mt-2">
        <Text className={`font-bold ${textPrimary} text-base`} numberOfLines={1}>
          {item.name}
        </Text>
        <Text className={`text-sm ${textSecondary} mt-0.5`}>
          {item.dosage}
          {item.isPrescription && (
            <Text className="text-amber-500 text-xs ml-1.5">
              <Ionicons name="shield-checkmark" size={12} /> Rx
            </Text>
          )}
        </Text>
      </View>

      {/* Next Dose */}
      <View className="mt-2 space-y-1">
        <View className="flex-row items-center">
          <Ionicons
            name="time-outline"
            size={14}
            color={themeMode === 'light' ? '#6B7280' : '#9CA3AF'}
          />
          <Text className={`text-xs ${textTertiary} ml-1.5`}>
            Next dose: <Text className="font-medium text-emerald-500">{item.times[0] || '--:--'}</Text>
          </Text>
        </View>
        <View className="flex-row items-center">
          <Ionicons
            name="calendar-outline"
            size={14}
            color={themeMode === 'light' ? '#6B7280' : '#9CA3AF'}
          />
          <Text className={`text-xs ${textTertiary} ml-1.5`}>
            {item.frequency}
          </Text>
        </View>
      </View>

      {/* Footer */}
      <View className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700">
        <View className="flex-row justify-between items-center">
          <View className="flex-row items-center">
            <View className={`w-2 h-2 rounded-full ${stockStatusColor}`} />
            <Text className={`text-xs font-medium ${isLowStock ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'} ml-1.5`}>
              {daysLeft}d left
            </Text>
          </View>
          <View className="px-2 py-1 bg-blue-50 dark:bg-blue-900/30 rounded-full">
            <Text className="text-xs font-medium text-blue-600 dark:text-blue-400">
              {item.count} left
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default MedicationCard;
