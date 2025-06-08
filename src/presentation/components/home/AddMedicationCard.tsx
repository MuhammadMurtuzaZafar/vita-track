import React from 'react';
import { TouchableOpacity, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemeMode } from '@/src/core/store/themeStore';

type Props = {
  themeMode: ThemeMode;
  onPress: () => void;
};

const AddMedicationCard: React.FC<Props> = ({ themeMode, onPress }) => {
  const cardBg = themeMode === 'light' ? 'bg-white' : 'bg-[#2A2F2A]';
  const borderColor = themeMode === 'light' ? 'border-gray-200' : 'border-gray-700';
  const iconColor = themeMode === 'light' ? '#4B5563' : '#9CA3AF';
  const textColor = themeMode === 'light' ? 'text-gray-700' : 'text-gray-300';
  const iconBg = themeMode === 'light' ? 'bg-blue-50' : 'bg-blue-900/20';

  return (
    <TouchableOpacity
      className={`w-44 h-44 ${cardBg} rounded-2xl items-center justify-center mr-4 border-2 border-dashed ${borderColor}`}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View className="items-center">
        <View className={`w-12 h-12 rounded-full ${iconBg} items-center justify-center mb-2`}>
          <Ionicons name="add" size={24} color={iconColor} />
        </View>
        <Text className={`text-center font-medium mt-2 ${textColor}`}>
          Add Medication
        </Text>
      </View>
    </TouchableOpacity>
  );
};

export default AddMedicationCard;
