import { Ionicons } from '@expo/vector-icons';
import { useRouter, Stack } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, FlatList, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useMedicationStore, type Medication } from '../../core/store/medicationStore';
import { useThemeStore } from '../../core/store/themeStore';
import AddMedicationModal from '../components/forms/AddMedicationModal';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HeaderRightIcons, MedicationCard, AddMedicationCard } from '../components/home/index';

export const HomeScreen: React.FC = () => {
  // Using router for potential future navigation
  const router = useRouter();
  useTranslation(); // Keep for potential future use
  const themeMode = useThemeStore((state) => state.themeMode);

  // Medication store
  const {
    medications,
    isLoading,
    loadMedications,
    addMedication,
    generateDailyIntakeRecords
  } = useMedicationStore();

  // Modal state
  const [isModalVisible, setIsModalVisible] = useState(false);

  // Initialize medication state for the modal
  const [medication, setMedication] = useState<Medication>({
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
    intakeFrequency: 2, // Default intake frequency (times per day)
  });

  // Load medications on component mount
  useEffect(() => {
    loadMedications();
  }, [loadMedications]);

  // Generate daily intake records when medications change
  useEffect(() => {
    if (medications.length > 0) {
      generateDailyIntakeRecords();
    }
  }, [medications, generateDailyIntakeRecords]);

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

  // Handle adding a new medication
  const handleAddMedication = async (newMedication: Medication) => {
    try {
      // Generate unique ID if not provided
      const medicationWithId = {
        ...newMedication,
        id: newMedication.id || Date.now().toString()
      };

      await addMedication(medicationWithId);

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
    } catch (error) {
      Alert.alert('Error', 'Failed to add medication. Please try again.');
    }
  };





  return (


    <View className="flex-1">
      <SafeAreaView style={{ flex: 1 }} edges={['right', 'left']}>
        <Stack.Screen
          options={{
            title: 'Dashboard',
            headerShadowVisible: false,
            headerStyle: {
              backgroundColor: themeMode === 'dark' ? '#363d35' : '#F3F4F6',
            },
            headerTintColor: themeMode === 'dark' ? '#FFFFFF' : '#1F2937',

            headerShown: true, // Hide default header to use our custom one
            headerRight: () => (
              <HeaderRightIcons themeMode={themeMode} cardBgColor={cardBgColor} />
            ),

          }}
        />
        <ScrollView className={`flex-1 ${bgColor}`}
          contentContainerStyle={{ paddingTop: 0, paddingBottom: 20 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View className={`flex-1 ${bgColor} px-3`}>


            {/* Medications Section */}
            <View className="mt-6">
              <View className=" mb-3">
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
                  contentContainerStyle={{ paddingVertical: 8 }}
                  data={medications}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <MedicationCard item={item} themeMode={themeMode} />
                  )}
                  ListHeaderComponent={
                    <AddMedicationCard themeMode={themeMode} onPress={() => setIsModalVisible(true)} />
                  }
                />

              </View>
            </View>

            {/* Features Section */}
            <View className="mt-6 ">
              <Text className={`text-xl font-bold ${textColor} mb-4`}>
                Quick Access
              </Text>
              <View className="space-y-4 mb-6">
                {/* Health Status Card */}
                {/* <TouchableOpacity 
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
            </TouchableOpacity> */}

                {/* Products Card */}
                <TouchableOpacity
                  className={`w-full py-5 rounded-2xl ${cardBgColor} flex-row items-center px-6 mt-2 border ${themeMode === 'light' ? 'border-gray-200' : 'border-white/20'}`}
                  activeOpacity={0.9}
                  onPress={() => router.push('/shopify_products')}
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
                  className={`w-full py-5 rounded-2xl ${cardBgColor} flex-row items-center px-6 mt-2 border ${themeMode === 'light' ? 'border-gray-200' : 'border-white/20'}`}
                  activeOpacity={0.9}
                  onPress={() => router.push('/progress')}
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
      </SafeAreaView>
    </View>
  );
};
