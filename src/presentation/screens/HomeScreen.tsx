import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import { Alert, FlatList, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useThemeStore } from '../../core/store/themeStore';
import AddMedicationModal from '../components/forms/AddMedicationModal';
import { useTranslation } from 'react-i18next';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

// Types
type Medication = {
  id: string;
  name: string;
  category: 'vitamin' | 'mineral' | 'herb' | 'amino' | 'probiotic' | 'other';
  type: 'tablet' | 'capsule' | 'powder' | 'syrup';
  dosage: string;
  count: number;
  frequency: 'Daily' | 'Weekly' | 'As Needed' | 'Custom';
  times: string[];
  isPrescription: boolean;
  dosagePerIntake: number;
  startDate: string;
  endDate: string;
  durationDays: number;
  totalDosageRequired?: number;
  intakeFrequency?: number; // Number of times per day (for syrup and powder)
};

export const HomeScreen: React.FC = () => {
  // Using router for potential future navigation
  const router = useRouter();
  useTranslation(); // Keep for potential future use
  const themeMode = useThemeStore((state) => state.themeMode);

  // Modal state
  const [isModalVisible, setIsModalVisible] = useState(false);
  
  // Initialize medication state
  const [medication, setMedication] = useState<Medication>({
    name: '',
    category: 'vitamin',
    type: 'tablet',
    dosage: '',
    count: 0,
    frequency: 'Daily',
    times: [],
    isPrescription: false,
    dosagePerIntake: 1,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    durationDays: 1,
    intakeFrequency: 2, // Default intake frequency (times per day)
    id: '' // Empty ID for initial state, will be set when adding
  });
  
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const [showDateRange, setShowDateRange] = useState(false);
  
  // Categories and types for the form
  const categories = [
    { label: 'Vitamin', value: 'vitamin' },
    { label: 'Mineral', value: 'mineral' },
    { label: 'Herb', value: 'herb' },
    { label: 'Amino Acid', value: 'amino' },
    { label: 'Probiotic', value: 'probiotic' },
    { label: 'Other', value: 'other' },
  ] as const;

  const types = [
    { label: 'Tablet', value: 'tablet' },
    { label: 'Capsule', value: 'capsule' },
    { label: 'Powder', value: 'powder' },
    { label: 'Syrup', value: 'syrup' },
  ] as const;
  
  // Medications list
  const [medications, setMedications] = useState<Medication[]>([]);
  
  // Sample medication suggestions
  const medicationSuggestions = [
    'Paracetamol',
    'Ibuprofen',
    'Vitamin C',
    'Vitamin D',
    'Omega-3',
    'Magnesium',
    'Zinc',
    'Iron',
  ].filter(item => 
    item.toLowerCase().includes(medication.name.toLowerCase())
  );
  
  // Frequency options
  type FrequencyType = 'Daily' | 'Weekly' | 'As Needed' | 'Custom';
  
  const frequencyOptions = [
    { value: 'Daily' as const, label: 'Daily' },
    { value: 'Weekly' as const, label: 'Weekly' },
    { value: 'As Needed' as const, label: 'As Needed' },
    { value: 'Custom' as const, label: 'Custom' },
  ] as const;

  // Time options (every 2 hours)
  const timeOptions = Array.from({ length: 12 }, (_, i) => {
    const hour = 6 + i * 2;
    return `${hour < 10 ? '0' : ''}${hour}:00`;
  });

  // Background color based on theme
  let bgColor = '';
  if (themeMode === 'light') {
    bgColor = 'bg-light-background';
  } else if (themeMode === 'dark') {
    bgColor = 'bg-[#1f271f]';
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
    cardBgColor = 'bg-[#363d35]';
  } else {
    cardBgColor = 'bg-iconBackground';
  }

  // Calculate total dosage required
  const calculateTotalDosage = () => {
    if (!medication.startDate || !medication.endDate) return 0;
    
    const start = new Date(medication.startDate);
    const end = new Date(medication.endDate);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    
    // Calculate based on medication type
    if (medication.type === 'tablet' || medication.type === 'capsule') {
      return days * medication.times.length * medication.dosagePerIntake;
    } else if (medication.type === 'syrup' || medication.type === 'powder') {
      return days * (medication.intakeFrequency || 0) * medication.dosagePerIntake;
    }
    
    return 0;
  };

  // Handle date range change
  const handleDateRangeChange = (start: string, end: string) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    
    setMedication(prev => ({
      ...prev,
      startDate: start,
      endDate: end,
      durationDays: days,
      count: days * prev.times.length * prev.dosagePerIntake
    }));
  };

  // Handle adding a new medication
  const handleAddMedication = (newMedication: Medication) => {
    // Validation is now handled in the AddMedicationModal component
    
    // Add the medication to the list
    setMedications([...medications, newMedication]);
    
    // Reset modal visibility
    setIsModalVisible(false);
    
    // Reset the medication state
    setMedication({
      id: '', 
      name: '',
      category: 'vitamin',
      type: 'tablet',
      dosage: '',
      count: 0,
      frequency: 'Daily',
      times: [],
      isPrescription: false,
      dosagePerIntake: 1,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      durationDays: 1,
      intakeFrequency: 2
    });
    setIsModalVisible(false);
  };
  
  // Toggle time selection
  const toggleTime = (time: string) => {
    setMedication(prev => {
      const times = prev.times.includes(time)
        ? prev.times.filter(t => t !== time)
        : [...prev.times, time].sort((a, b) => a.localeCompare(b));
      
      // Update count based on medication type
      let newCount = 0;
      if (prev.type === 'tablet' || prev.type === 'capsule') {
        newCount = prev.dosagePerIntake * times.length * (prev.durationDays || 1);
      } else if (prev.type === 'syrup' || prev.type === 'powder') {
        newCount = prev.dosagePerIntake * (prev.intakeFrequency || 0) * (prev.durationDays || 1);
      }
      
      return {
        ...prev,
        times,
        count: newCount
      };
    });
  };
  
  // Calculate remaining days
  const calculateRemainingDays = (med: Medication) => {
    const dailyDosage = med.times.length;
    if (dailyDosage === 0) return 0;
    return Math.ceil(med.count / dailyDosage);
  };

  // Render medication item
  const renderMedicationItem = ({ item }: { item: Medication }) => {
    const cardBgColor = themeMode === 'light' ? 'bg-white' : 'bg-[#2A2F2A]';
    const textPrimary = themeMode === 'light' ? 'text-gray-900' : 'text-gray-100';
    const textSecondary = themeMode === 'light' ? 'text-gray-600' : 'text-gray-300';
    const textTertiary = themeMode === 'light' ? 'text-gray-500' : 'text-gray-400';
    
    // Get medication icon based on name or type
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
    
    const iconName = getMedicationIcon();
    const daysLeft = calculateRemainingDays(item);
    const isLowStock = daysLeft <= 3;
    const stockStatusColor = isLowStock ? 'bg-amber-500' : 'bg-emerald-500';
    
    return (
      <View className={`w-44 rounded-2xl p-4 mr-4 ${cardBgColor} shadow-sm border border-gray-100 dark:border-gray-700`}>
        {/* Header with icon and menu */}
        <View className="flex-row justify-between items-start">
          <View className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 items-center justify-center">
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
        <View className="mt-3">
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
        <View className="mt-4 space-y-1">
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

  // Render add medication card
  const renderAddCard = () => {
    const cardBg = themeMode === 'light' ? 'bg-white' : 'bg-[#2A2F2A]';
    const borderColor = themeMode === 'light' ? 'border-gray-200' : 'border-gray-700';
    const iconColor = themeMode === 'light' ? '#4B5563' : '#9CA3AF';
    const textColor = themeMode === 'light' ? 'text-gray-700' : 'text-gray-300';
    
    return (
      <TouchableOpacity 
        className={`w-40 h-44 ${cardBg} rounded-2xl items-center justify-center mr-4 border-2 border-dashed ${borderColor}`}
        onPress={() => setIsModalVisible(true)}
        activeOpacity={0.8}
      >
        <View className="items-center">
          <View className={`w-12 h-12 rounded-full ${themeMode === 'light' ? 'bg-blue-50' : 'bg-blue-900/20'} items-center justify-center mb-2`}>
            <Ionicons name="add" size={24} color={iconColor} />
          </View>
          <Text className={`text-center font-medium mt-2 ${textColor}`}>
            Add Medication
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
       
    
    <View className="flex-1">
    <ScrollView className={`flex-1 ${bgColor}`}
     contentContainerStyle={{ paddingTop: 80, paddingBottom: 20 }}
     keyboardShouldPersistTaps="handled"
     showsVerticalScrollIndicator={false}>
      <View className={`flex-1 ${bgColor}`}>
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-2">
          <View className="flex-row items-center space-x-2">
            <Image
              source={{ uri: 'https://writestylesonline.com/wp-content/uploads/2018/11/Three-Statistics-That-Will-Make-You-Rethink-Your-Professional-Profile-Picture.jpg' }}
              className="w-10 h-10 rounded-full"
            />
            <View className="flex-col">
              <Text className={`text-xs font-semibold ${textColor}`}>Hello</Text>
              <Text className={`text-sm ${textColor}`}>Umar</Text>
            </View>
          </View>

          <View className="flex-row space-x-3">
            <TouchableOpacity className={`w-10 h-10 rounded-full ${cardBgColor} items-center justify-center`} onPress={() => router.push('/settings')}>
              <Ionicons name="settings-outline" size={20} color={themeMode === 'light' ? '#111827' : '#FFFFFF'} />
            </TouchableOpacity>
            <TouchableOpacity className={`w-10 h-10 rounded-full ${cardBgColor} items-center justify-center`}>
              <Ionicons name="notifications-outline" size={20} color={themeMode === 'light' ? '#111827' : '#FFFFFF'} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Medications Section */}
        <View className="mt-6">
          <View className="px-6 mb-3">
            <Text className={`text-xl font-bold ${textColor}`}>
              My Medications
            </Text>
            <Text className={`text-sm ${themeMode === 'light' ? 'text-gray-500' : 'text-gray-400'} mt-1`}>
              Track your daily supplements and medications
            </Text>
          </View>

          {/* Horizontal Scrollable List */}
          <View style={{ height: 200 }}>
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 8 }}
              data={medications}
              keyExtractor={(item) => item.id}
              renderItem={renderMedicationItem}
              ListHeaderComponent={renderAddCard}
            />
          </View>
        </View>

        {/* Features Section */}
        <View className="mt-6 px-6">
          <Text className={`text-xl font-bold ${textColor} mb-4`}>
            Quick Access
          </Text>
          <View className="space-y-4 mb-6">
            {/* Health Status Card */}
            <TouchableOpacity 
              className={`w-full py-5 rounded-2xl ${cardBgColor} flex-row items-center px-6`}
              activeOpacity={0.9}
              onPress={() => {}}
            >
              <View className="w-14 h-14 bg-blue-100 dark:bg-blue-900/30 rounded-full items-center justify-center mr-4 mt-2">
                <Ionicons 
                  name="heart-outline" 
                  size={26} 
                  color={themeMode === 'light' ? '#3b82f6' : '#93c5fd'} 
                />
              </View>
              <View className="flex-1">
                <Text className={`font-semibold text-base ${textColor}`}>
                  Health Status
                </Text>
                <Text className="text-xs text-blue-500 dark:text-blue-400">
                  View your stats and health metrics
                </Text>
              </View>
              <Ionicons 
                name="chevron-forward" 
                size={20} 
                color={themeMode === 'light' ? '#9ca3af' : '#6b7280'} 
              />
            </TouchableOpacity>

            {/* Products Card */}
            <TouchableOpacity 
              className={`w-full py-5 rounded-2xl ${cardBgColor} flex-row items-center px-6 mt-2`}
              activeOpacity={0.9}
              onPress={() => {}}
            >
              <View className="w-14 h-14 bg-green-100 dark:bg-green-900/30 rounded-full items-center justify-center mr-4">
                <Ionicons 
                  name="cart-outline" 
                  size={26} 
                  color={themeMode === 'light' ? '#10b981' : '#6ee7b7'}
                />
              </View>
              <View className="flex-1">
                <Text className={`font-semibold text-base ${textColor}`}>
                  Products
                </Text>
                <Text className="text-xs text-green-500 dark:text-green-400">
                  Browse and shop supplements
                </Text>
              </View>
              <Ionicons 
                name="chevron-forward" 
                size={20} 
                color={themeMode === 'light' ? '#9ca3af' : '#6b7280'}
              />
            </TouchableOpacity>

            {/* Progress & Analysis */}
            <TouchableOpacity 
              className={`w-full py-5 rounded-2xl ${cardBgColor} flex-row items-center px-6 mt-2`}
              activeOpacity={0.9}
              onPress={() => {}}
            >
              <View className="w-14 h-14 bg-purple-100 dark:bg-purple-900/30 rounded-full items-center justify-center mr-4">
                <Ionicons 
                  name="stats-chart-outline" 
                  size={26} 
                  color={themeMode === 'light' ? '#8b5cf6' : '#a78bfa'}
                />
              </View>
              <View className="flex-1">
                <Text className={`font-semibold text-base ${textColor}`}>
                  Progress & Analysis
                </Text>
                <Text className="text-xs text-purple-500 dark:text-purple-400">
                  Track your health journey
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

        {/* Add Medication Modal */}
        <AddMedicationModal
          visible={isModalVisible}
          onClose={() => setIsModalVisible(false)}
          onAddMedication={handleAddMedication}
          initialMedication={medication}
        />




      </View>
    </ScrollView>
    </View>
  );
};
