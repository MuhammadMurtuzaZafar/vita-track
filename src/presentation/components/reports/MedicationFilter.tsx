import React from 'react';
import { View, Text, TouchableOpacity, FlatList } from 'react-native';

interface MedicationFilterProps {
  medications: Array<{id: string; name: string}>;
  selectedMedication: string | null;
  onSelectMedication: (id: string | null) => void;
  textColor: string;
  cardBgColor: string;
}

/**
 * Component for filtering reports by medication
 */
export const MedicationFilter: React.FC<MedicationFilterProps> = ({
  medications,
  selectedMedication,
  onSelectMedication,
  textColor,
  cardBgColor
}) => {
  if (!medications || medications.length === 0) {
    return null;
  }

  return (
    <View className="mb-6">
      <Text className={`text-sm font-medium ${textColor} mb-2`}>
        Filter by Medication
      </Text>
      <FlatList
        data={[{id: 'all', name: 'All Medications'}, ...medications]}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={item => item.id}
        renderItem={({item}) => (
          <TouchableOpacity
            className={`mr-2 px-4 py-2 rounded-full ${
              (item.id === 'all' && selectedMedication === null) || 
              (item.id !== 'all' && selectedMedication === item.id)
                ? 'bg-blue-500'
                : cardBgColor
            }`}
            onPress={() => onSelectMedication(item.id === 'all' ? null : item.id)}
          >
            <Text
              className={
                (item.id === 'all' && selectedMedication === null) || 
                (item.id !== 'all' && selectedMedication === item.id)
                  ? 'text-white font-medium'
                  : `${textColor} font-medium`
              }
              numberOfLines={1}
            >
              {item.name}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};
