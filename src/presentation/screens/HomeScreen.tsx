import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useThemeStore } from '../../core/store/themeStore';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../components/common/Button';

// Mock data for medications
const mockMedications = [
  {
    id: '1',
    name: 'Vitamin D3',
    dosage: '1000 IU',
    frequency: 'Daily',
    time: '8:00 AM',
    type: 'supplement',
    lastTaken: new Date(),
  },
  {
    id: '2',
    name: 'Multivitamin',
    dosage: '1 tablet',
    frequency: 'Daily',
    time: '8:00 AM',
    type: 'supplement',
    lastTaken: new Date(Date.now() - 86400000), // Yesterday
  },
  {
    id: '3',
    name: 'Ibuprofen',
    dosage: '400mg',
    frequency: 'As needed',
    time: 'As needed',
    type: 'medicine',
    lastTaken: new Date(Date.now() - 172800000), // 2 days ago
  },
  {
    id: '4',
    name: 'Omega-3',
    dosage: '1000mg',
    frequency: 'Daily',
    time: '8:00 PM',
    type: 'supplement',
    lastTaken: null,
  },
];

export const HomeScreen: React.FC = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const themeMode = useThemeStore((state) => state.themeMode);
  
  // State for medications
  const [medications, setMedications] = useState(mockMedications);
  const [activeTab, setActiveTab] = useState<'all' | 'medicine' | 'supplement'>('all');
  
  // Background color based on theme
  let bgColor = '';
  if (themeMode === 'light') {
    bgColor = 'bg-light-background';
  } else if (themeMode === 'dark') {
    bgColor = 'bg-dark-background';
  } else {
    bgColor = 'bg-night-background';
  }
  
  // Text color based on theme
  let textColor = '';
  if (themeMode === 'light') {
    textColor = 'text-light-text';
  } else if (themeMode === 'dark') {
    textColor = 'text-dark-text';
  } else {
    textColor = 'text-night-text';
  }
  
  // Card background color based on theme
  let cardBgColor = '';
  if (themeMode === 'light') {
    cardBgColor = 'bg-white';
  } else if (themeMode === 'dark') {
    cardBgColor = 'bg-gray-800';
  } else {
    cardBgColor = 'bg-gray-900';
  }
  
  // Helper function to get tab background class based on active state and theme
  const getTabBackgroundClass = (tabName: 'all' | 'medicine' | 'supplement') => {
    if (activeTab === tabName) {
      return 'bg-primary';
    }
    
    return themeMode === 'light' ? 'bg-gray-100' : 'bg-gray-800';
  };
  
  // Filter medications based on active tab
  const filteredMedications = medications.filter(
    (med) => activeTab === 'all' || med.type === activeTab
  );
  
  // Handle medication taken
  const handleMedicationTaken = (id: string) => {
    setMedications(
      medications.map((med) =>
        med.id === id ? { ...med, lastTaken: new Date() } : med
      )
    );
  };
  
  // Format date to relative time
  const formatRelativeTime = (date: Date | null) => {
    if (!date) return 'Never';
    
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} days ago`;
  };
  
  // Navigate to settings
  const goToSettings = () => {
    router.push('/settings');
  };
  
  return (
    <View className={`flex-1 ${bgColor}`}>
      {/* Header */}
      <View className={`pt-12 px-6 pb-4 flex-row justify-between items-center ${themeMode === 'light' ? 'bg-primary-500' : 'bg-primary-700'}`}>
        <View>
          <Text className="text-white text-2xl font-bold">{t('common.appName')}</Text>
          <Text className="text-white opacity-80">Track your medications</Text>
        </View>
        
        <TouchableOpacity
          onPress={goToSettings}
          className="w-10 h-10 rounded-full bg-white/20 items-center justify-center"
        >
          <Ionicons name="settings-outline" size={22} color="white" />
        </TouchableOpacity>
      </View>
      
      {/* Tab Navigation */}
      <View className="flex-row border-b px-4 py-2 border-gray-200 dark:border-gray-700">
        <TouchableOpacity
          className={`px-4 py-2 rounded-full mr-2 ${getTabBackgroundClass('all')}`}
          onPress={() => setActiveTab('all')}
        >
          <Text
            className={
              activeTab === 'all'
                ? 'text-white font-medium'
                : `${textColor} font-medium`
            }
          >
            All
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          className={`px-4 py-2 rounded-full mr-2 ${getTabBackgroundClass('medicine')}`}
          onPress={() => setActiveTab('medicine')}
        >
          <Text
            className={
              activeTab === 'medicine'
                ? 'text-white font-medium'
                : `${textColor} font-medium`
            }
          >
            Medicines
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          className={`px-4 py-2 rounded-full ${getTabBackgroundClass('supplement')}`}
          onPress={() => setActiveTab('supplement')}
        >
          <Text
            className={
              activeTab === 'supplement'
                ? 'text-white font-medium'
                : `${textColor} font-medium`
            }
          >
            Supplements
          </Text>
        </TouchableOpacity>
      </View>
      
      {/* Medication List */}
      <FlatList
        data={filteredMedications}
        keyExtractor={(item) => item.id}
        contentContainerClassName="p-4"
        ListEmptyComponent={
          <View className="items-center justify-center py-8">
            <Text className={`${textColor} text-lg`}>No medications found</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View
            className={`mb-4 p-4 rounded-lg ${cardBgColor} shadow`}
          >
            <View className="flex-row justify-between items-start">
              <View className="flex-1">
                <Text className={`text-lg font-bold ${textColor}`}>{item.name}</Text>
                <Text className={`${textColor} opacity-70`}>{item.dosage}</Text>
                <Text className={`${textColor} opacity-70`}>
                  {item.frequency} • {item.time}
                </Text>
                <Text className={`mt-2 ${textColor} opacity-70`}>
                  Last taken: {formatRelativeTime(item.lastTaken)}
                </Text>
              </View>
              
              <View className="ml-4">
                <Button
                  onPress={() => handleMedicationTaken(item.id)}
                  size="small"
                  variant={item.lastTaken && new Date().getTime() - item.lastTaken.getTime() < 86400000 ? 'outline' : 'primary'}
                >
                  {item.lastTaken && new Date().getTime() - item.lastTaken.getTime() < 86400000 ? 'Taken' : 'Take'}
                </Button>
              </View>
            </View>
          </View>
        )}
      />
      
      {/* Add Medication Button */}
      <TouchableOpacity
        className="absolute bottom-6 right-6 w-14 h-14 rounded-full bg-primary items-center justify-center shadow-lg"
      >
        <Ionicons name="add" size={30} color="white" />
      </TouchableOpacity>
    </View>
  );
};
