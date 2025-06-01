import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Alert, Modal, ScrollView, Text, TextInput, TouchableOpacity, View, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useThemeStore } from '../../../core/store/themeStore';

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

type AddMedicationModalProps = {
  visible: boolean;
  onClose: () => void;
  onAddMedication: (medication: Medication) => void;
  initialMedication?: Medication;
};

const AddMedicationModal: React.FC<AddMedicationModalProps> = ({
  visible,
  onClose,
  onAddMedication,
  initialMedication
}) => {
  const { themeMode } = useThemeStore();
  const textColor = themeMode === 'light' ? 'text-gray-700' : 'text-gray-300';

  // Default medication state
  const defaultMedication: Medication = {
    id: Date.now().toString(),
    name: '',
    category: 'vitamin',
    type: 'tablet',
    dosage: '',
    count: 0,
    frequency: 'Daily',
    times: [],
    isPrescription: false,
    dosagePerIntake: 1,
    startDate: new Date().toISOString(),
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    durationDays: 7,
    intakeFrequency: 1
  };

  const [medication, setMedication] = useState<Medication>(initialMedication ?? defaultMedication);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerMode, setDatePickerMode] = useState('date');
  const [datePickerDate, setDatePickerDate] = useState(new Date());
  const [medicationSuggestions, setMedicationSuggestions] = useState<string[]>([]);

  // Categories and types
  const categories = [
    { label: 'Vitamin', value: 'vitamin' as const },
    { label: 'Mineral', value: 'mineral' as const },
    { label: 'Herb', value: 'herb' as const },
    { label: 'Amino Acid', value: 'amino' as const },
    { label: 'Probiotic', value: 'probiotic' as const },
    { label: 'Other', value: 'other' as const },
  ];

  const types = [
    { label: 'Tablet', value: 'tablet' as const },
    { label: 'Capsule', value: 'capsule' as const },
    { label: 'Powder', value: 'powder' as const },
    { label: 'Syrup', value: 'syrup' as const },
  ];

  const timeOptions = ['Morning', 'Afternoon', 'Evening', 'Night', 'Before Meal', 'After Meal'];

  // Calculate total dosage based on medication type and intake frequency/times
  useEffect(() => {
    // Calculate duration days based on start and end dates
    const startDate = new Date(medication.startDate);
    const endDate = new Date(medication.endDate);
    const durationDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    
    // Update medication with calculated duration days
    setMedication(prev => ({
      ...prev,
      durationDays: durationDays > 0 ? durationDays : 1
    }));
  }, [medication.startDate, medication.endDate]);

  // Calculate total dosage whenever relevant values change
  useEffect(() => {
    calculateTotalDosage();
  }, [
    medication.type, 
    medication.dosagePerIntake, 
    medication.times, 
    medication.durationDays, 
    medication.intakeFrequency
  ]);

  // Function to calculate total dosage based on medication type
  const calculateTotalDosage = () => {
    let totalDosage = 0;
    
    if (medication.type === 'tablet' || medication.type === 'capsule') {
      // For tablets and capsules, use times array length
      totalDosage = medication.dosagePerIntake * medication.times.length * medication.durationDays;
    } else if (medication.type === 'syrup' || medication.type === 'powder') {
      // For syrup and powder, use intakeFrequency
      totalDosage = medication.dosagePerIntake * (medication.intakeFrequency ?? 0) * medication.durationDays;
    }
    
    setMedication(prev => ({
      ...prev,
      totalDosageRequired: totalDosage,
      count: totalDosage
    }));
  };

  // Toggle time selection for tablet and capsule types
  const toggleTime = (time: string) => {
    if (medication.times.includes(time)) {
      setMedication({
        ...medication,
        times: medication.times.filter(t => t !== time)
      });
    } else {
      setMedication({
        ...medication,
        times: [...medication.times, time]
      });
    }
  };

  // Handle medication name input and suggestions
  const handleNameChange = (text: string) => {
    setMedication({...medication, name: text});
    
    // Simple suggestion logic - in a real app, this would be more sophisticated
    if (text.length > 2) {
      const suggestions = [
        'Vitamin C',
        'Vitamin D3',
        'Vitamin B12',
        'Multivitamin',
        'Calcium',
        'Magnesium',
        'Zinc',
        'Iron',
        'Omega-3',
        'Probiotics',
        'Melatonin',
        'Ibuprofen',
        'Acetaminophen',
        'Aspirin'
      ].filter(item => 
        item.toLowerCase().includes(text.toLowerCase())
      );
      setMedicationSuggestions(suggestions);
    } else {
      setMedicationSuggestions([]);
    }
  };

  // Handle add medication
  const handleAddMedication = () => {
    // Validate required fields
    if (!medication.name) {
      Alert.alert('Error', 'Please enter a medication name');
      return;
    }
    
    if (!medication.dosage) {
      Alert.alert('Error', 'Please enter a dosage unit');
      return;
    }
    
    // Validate based on medication type
    if ((medication.type === 'tablet' || medication.type === 'capsule') && medication.times.length === 0) {
      Alert.alert('Error', 'Please select at least one intake time');
      return;
    }
    
    if ((medication.type === 'syrup' || medication.type === 'powder') && 
        (!medication.intakeFrequency || medication.intakeFrequency <= 0)) {
      Alert.alert('Error', 'Please enter a valid intake frequency');
      return;
    }
    
    // Call the onAddMedication prop with the medication data
    onAddMedication(medication);
    
    // Reset form and close modal
    setMedication(defaultMedication);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      statusBarTranslucent={true}
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end">
        <TouchableOpacity 
          className="absolute top-0 left-0 right-0 bottom-0 bg-black/50"
          activeOpacity={1}
          onPress={onClose}
        />
        <View 
          className={`max-h-[85%] rounded-t-3xl ${themeMode === 'light' ? 'bg-white' : 'bg-[#2A2F2A]'}`}
        >
          <View className="py-4">
            <View className={`w-10 h-1 ${themeMode === 'light' ? 'bg-gray-200' : 'bg-gray-600'} rounded-full self-center`} />
          </View>
          <View className="px-6 pb-2">
            <View className="flex-row justify-between items-center mb-2">
              <Text className={`text-2xl font-bold ${themeMode === 'light' ? 'text-gray-900' : 'text-white'}`}>
                Add Medication
              </Text>
              <TouchableOpacity 
                onPress={onClose}
                className="p-2 -mr-2"
              >
                <Ionicons 
                  name="close" 
                  size={24} 
                  color={themeMode === 'light' ? '#6B7280' : '#9CA3AF'}
                />
              </TouchableOpacity>
            </View>
            <Text className={`text-sm ${themeMode === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>
              Track your supplements and medications
            </Text>
          </View>

          <ScrollView 
            style={{ maxHeight: '80%' }}
            contentContainerStyle={{ paddingBottom: 24 }}
            showsVerticalScrollIndicator={false}
          >
            <View className="px-6">
              {/* Medication Name */}
              <View className="mb-6">
                <Text className={`text-sm font-medium mb-1.5 ${textColor}`}>
                  Medication Name
                  <Text className="text-red-500"> *</Text>
                </Text>
                <View className="relative">
                  <View className={`flex-row items-center p-3 rounded-xl border ${
                    themeMode === 'light' 
                      ? 'bg-white border-gray-200' 
                      : 'bg-[#363D35] border-gray-600'
                  }`}>
                    <Ionicons 
                      name="medkit-outline" 
                      size={18} 
                      color={themeMode === 'light' ? '#6B7280' : '#9CA3AF'}
                      style={{ marginRight: 10 }}
                    />
                    <TextInput
                      className={`flex-1 ${themeMode === 'light' ? 'text-gray-900' : 'text-gray-100'} text-base`}
                      placeholder="e.g., Ibuprofen"
                      placeholderTextColor={themeMode === 'light' ? '#9CA3AF' : '#6B7280'}
                      value={medication.name}
                      onChangeText={handleNameChange}
                    />
                  </View>
                  {medication.name.length > 0 && medicationSuggestions.length > 0 && (
                    <View className={`absolute top-14 left-0 right-0 z-10 rounded-xl shadow-lg overflow-hidden ${
                      themeMode === 'light' 
                        ? 'bg-white border border-gray-200' 
                        : 'bg-[#2A2F2A] border border-gray-600'
                    }`}>
                      <ScrollView style={{ maxHeight: 160 }}>
                        {medicationSuggestions.map((suggestion) => (
                          <TouchableOpacity
                            key={suggestion}
                            className={`px-4 py-3 ${
                              themeMode === 'light' 
                                ? 'active:bg-gray-50 border-b border-gray-100' 
                                : 'active:bg-[#363D35] border-b border-gray-700'
                            }`}
                            onPress={() => {
                              setMedication({...medication, name: suggestion});
                              setMedicationSuggestions([]);
                            }}
                          >
                            <Text className={themeMode === 'light' ? 'text-gray-800' : 'text-gray-200'}>
                              {suggestion}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                    </View>
                  )}
                </View>
              </View>

              {/* Category */}
              <View className="mb-6">
                <Text className={`text-sm font-medium mb-1.5 ${textColor}`}>
                  Category
                </Text>
                <View className="flex-row flex-wrap -mx-1">
                  {categories.map((category) => {
                    // Determine background color based on selection and theme
                    const isSelected = medication.category === category.value;
                    const bgColor = isSelected
                      ? (themeMode === 'light' ? 'bg-blue-500' : 'bg-blue-600')
                      : (themeMode === 'light' ? 'bg-gray-100' : 'bg-[#2A2F2A]');
                    
                    // Determine text color based on selection and theme
                    const textColorClass = isSelected
                      ? 'text-white'
                      : (themeMode === 'light' ? 'text-gray-700' : 'text-gray-300');
                    
                    return (
                      <TouchableOpacity
                        key={category.value}
                        className={`m-1 px-4 py-2.5 rounded-lg ${bgColor}`}
                        onPress={() => setMedication({...medication, category: category.value})}
                      >
                        <Text className={`text-sm font-medium ${textColorClass}`}>
                          {category.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Type */}
              <View className="mb-6">
                <Text className={`text-sm font-medium mb-1.5 ${textColor}`}>
                  Type
                </Text>
                <View className="flex-row flex-wrap -mx-1">
                  {types.map(type => {
                    // Determine background color based on selection and theme
                    const isSelected = medication.type === type.value;
                    const bgColor = isSelected
                      ? (themeMode === 'light' ? 'bg-blue-500' : 'bg-blue-600')
                      : (themeMode === 'light' ? 'bg-gray-100' : 'bg-[#2A2F2A]');
                    
                    // Determine text color based on selection and theme
                    const textColorClass = isSelected
                      ? 'text-white'
                      : (themeMode === 'light' ? 'text-gray-700' : 'text-gray-300');
                    
                    return (
                      <TouchableOpacity
                        key={type.value}
                        className={`m-1 px-4 py-2.5 rounded-lg ${bgColor}`}
                        onPress={() => setMedication({...medication, type: type.value})}
                      >
                        <Text className={`text-sm font-medium ${textColorClass}`}>
                          {type.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Dosage per Intake */}
              <View className="mb-6">
                <Text className={`text-sm font-medium mb-1.5 ${textColor}`}>
                  Dosage per Intake
                  <Text className="text-red-500"> *</Text>
                </Text>
                <View className="flex-row">
                  <View className={`flex-1 flex-row items-center p-3 rounded-l-xl border ${
                    themeMode === 'light' 
                      ? 'bg-white border-gray-200' 
                      : 'bg-[#363D35] border-gray-600'
                  }`}>
                    <TextInput
                      className={`flex-1 ${themeMode === 'light' ? 'text-gray-900' : 'text-gray-100'} text-base`}
                      placeholder="e.g., 1"
                      placeholderTextColor={themeMode === 'light' ? '#9CA3AF' : '#6B7280'}
                      value={medication.dosagePerIntake.toString()}
                      onChangeText={(text) => {
                        const value = parseInt(text) || 0;
                        setMedication({
                          ...medication,
                          dosagePerIntake: value
                        });
                      }}
                      keyboardType="numeric"
                    />
                  </View>
                  <View className={`w-1/3 justify-center items-center p-3 rounded-r-xl border-l-0 ${
                    themeMode === 'light' 
                      ? 'bg-white border border-gray-200' 
                      : 'bg-[#363D35] border border-gray-600'
                  }`}>
                    <Text className={themeMode === 'light' ? 'text-gray-700' : 'text-gray-300'}>
                      {(() => {
                        if (medication.type === 'tablet') return 'Tablet';
                        if (medication.type === 'capsule') return 'Capsule';
                        if (medication.type === 'powder') return 'Scoop';
                        return 'mL';
                      })()}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Date Range */}
              <View className="mb-6">
                <Text className={`text-sm font-medium mb-1.5 ${textColor} p-1`}>
                  Course Duration
                  <Text className="text-red-500"> *</Text>
                </Text>
                <View className="flex-row space-x-3">
                  <View className="flex-1">
                    <Text className="text-xs text-gray-500 mb-1">Start Date</Text>
                    <TouchableOpacity 
                      className={`p-3 rounded-xl border ${
                        themeMode === 'light' 
                          ? 'bg-white border-gray-200' 
                          : 'bg-[#363D35] border-gray-600'
                      }`}
                      onPress={() => {
                        // Show date picker
                        setShowDatePicker(true);
                      }}
                    >
                      <Text className={themeMode === 'light' ? 'text-gray-900' : 'text-gray-100'}>
                        {new Date(medication.startDate).toLocaleDateString()}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  <View className="flex-1 ml-2">
                    <Text className="text-xs text-gray-500 mb-1">Duration (days)</Text>
                    <View className={`rounded-xl border ${
                      themeMode === 'light' 
                        ? 'bg-white border-gray-200' 
                        : 'bg-[#363D35] border-gray-600'
                    } p-1`}>
                      <TextInput
                        className={themeMode === 'light' ? 'text-gray-900' : 'text-gray-100'}
                        value={medication.durationDays?.toString() ?? '1'}
                        keyboardType="numeric"
                        onChangeText={(value) => {
                          const days = parseInt(value) || 1;
                          const startDate = new Date(medication.startDate);
                          const endDate = new Date(startDate);
                          endDate.setDate(startDate.getDate() + days);
                          
                          setMedication({
                            ...medication,
                            durationDays: days,
                            endDate: endDate.toISOString().split('T')[0]
                          });
                        }}
                      />
                    </View>
                  </View>
                </View>
                
                {/* Date Picker */}
                {showDatePicker && (
                  <DateTimePicker
                    value={new Date(medication.startDate)}
                    mode="date"
                    display="default"
                    onChange={(event, selectedDate) => {
                      setShowDatePicker(Platform.OS === 'ios'); // Keep iOS picker open
                      
                      if (selectedDate) {
                        const formattedDate = selectedDate.toISOString().split('T')[0];
                        const endDate = new Date(selectedDate);
                        endDate.setDate(selectedDate.getDate() + (medication.durationDays || 1));
                        
                        setMedication({
                          ...medication,
                          startDate: formattedDate,
                          endDate: endDate.toISOString().split('T')[0]
                        });
                      }
                    }}
                  />
                )}
                
                <View className="mt-2">
                  <Text className="text-xs text-gray-500">
                    Duration: {medication.durationDays} day{medication.durationDays !== 1 ? 's' : ''}
                  </Text>
                </View>
              </View>

              {/* Dosage Unit */}
              <View className="mb-6">
                <Text className={`text-sm font-medium mb-1.5 ${textColor}`}>
                  Dosage Unit
                  <Text className="text-red-500"> *</Text>
                </Text>
                <View className={`flex-row items-center p-3 rounded-xl border ${
                  themeMode === 'light' 
                    ? 'bg-white border-gray-200' 
                    : 'bg-[#363D35] border-gray-600'
                }`}>
                  <Ionicons 
                    name="fitness-outline" 
                    size={18} 
                    color={themeMode === 'light' ? '#6B7280' : '#9CA3AF'}
                    style={{ marginRight: 10 }}
                  />
                  <TextInput
                    className={`flex-1 ${themeMode === 'light' ? 'text-gray-900' : 'text-gray-100'} text-base`}
                    placeholder="e.g., mg, IU, mcg"
                    placeholderTextColor={themeMode === 'light' ? '#9CA3AF' : '#6B7280'}
                    value={medication.dosage}
                    onChangeText={(text) => setMedication({...medication, dosage: text})}
                    keyboardType="default"
                  />
                </View>
              </View>

              {/* Total Dosage */}
              <View className="mb-6">
                <Text className={`text-sm font-medium mb-1.5 ${themeMode === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                  Total Dosage Required
                </Text>
                <View className={`p-3 rounded-xl ${
                  themeMode === 'light' ? 'bg-blue-50' : 'bg-blue-900/20'
                }`}>
                  <Text className={`text-lg font-semibold text-center ${
                    themeMode === 'light' ? 'text-blue-700' : 'text-blue-300'
                  }`}>
                    {(() => {
                      let totalAmount = 0;
                      let unit = '';

                      if (medication.type === 'syrup' || medication.type === 'powder') {
                        totalAmount = medication.dosagePerIntake * (medication.intakeFrequency ?? 0) * (medication.durationDays ?? 1);
                      } else {
                        totalAmount = medication.dosagePerIntake * medication.times.length * (medication.durationDays ?? 1);
                      }

                      if (medication.type === 'tablet') unit = ' tablets';
                      else if (medication.type === 'capsule') unit = ' capsules';
                      else if (medication.type === 'powder') unit = ' scoops';
                      else unit = ' mL';

                      return `${totalAmount}${unit}`;
                    })()}
                  </Text>
                  <Text className="text-xs text-center text-gray-500 mt-1">
                    {(() => {
                      let frequency = '';
                      if (medication.type === 'syrup' || medication.type === 'powder') {
                        frequency = (medication.intakeFrequency ?? 0) + ' times/day';
                      } else {
                        frequency = medication.times.length + ' times/day';
                      }
                      return `(${medication.dosagePerIntake} × ${frequency} × ${medication.durationDays ?? 0} days)`;
                    })()}
                  </Text>
                </View>
              </View>

              {/* Intake Frequency for Syrup and Powder */}
              {(medication.type === 'syrup' || medication.type === 'powder') && (
                <View className="mb-6">
                  <Text className={`text-sm font-medium mb-1.5 ${textColor}`}>
                    Intake Frequency (times per day)
                    <Text className="text-red-500"> *</Text>
                  </Text>
                  <View className="flex-row">
                    <View className={`flex-1 flex-row items-center p-3 rounded-xl border ${
                      themeMode === 'light' 
                        ? 'bg-white border-gray-200' 
                        : 'bg-[#363D35] border-gray-600'
                    }`}>
                      <TextInput
                        className={`flex-1 ${themeMode === 'light' ? 'text-gray-900' : 'text-gray-100'} text-base`}
                        placeholder="e.g., 2"
                        placeholderTextColor={themeMode === 'light' ? '#9CA3AF' : '#6B7280'}
                        value={(medication.intakeFrequency ?? 0).toString()}
                        onChangeText={(text) => {
                          const value = parseInt(text) || 0;
                          setMedication({
                            ...medication,
                            intakeFrequency: value
                          });
                        }}
                        keyboardType="numeric"
                      />
                    </View>
                    <View className={`w-1/3 justify-center items-center p-3 rounded-r-xl border-l-0 ${
                      themeMode === 'light' 
                        ? 'bg-white border border-gray-200' 
                        : 'bg-[#363D35] border border-gray-600'
                    }`}>
                      <Text className={themeMode === 'light' ? 'text-gray-700' : 'text-gray-300'}>
                        times/day
                      </Text>
                    </View>
                  </View>
                </View>
              )}

              {/* Intake Times for Tablet and Capsule */}
              {(medication.type === 'tablet' || medication.type === 'capsule') && (
                <View className="mb-6">
                  <Text className={`text-sm font-medium mb-1.5 ${textColor}`}>
                    Intake Times
                    <Text className="text-red-500"> *</Text>
                  </Text>
                  <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false}
                    className="mb-2 -mx-1"
                  >
                    <View className="flex-row">
                      {timeOptions.map((time) => (
                        <TouchableOpacity
                          key={time}
                          className={`m-1 px-4 py-2.5 rounded-lg ${
                            medication.times.includes(time)
                              ? themeMode === 'light' ? 'bg-blue-500' : 'bg-blue-600'
                              : themeMode === 'light' ? 'bg-gray-100' : 'bg-[#2A2F2A]'
                          }`}
                          onPress={() => toggleTime(time)}
                        >
                          <Text className={`text-sm font-medium ${
                            medication.times.includes(time)
                              ? 'text-white'
                              : themeMode === 'light' ? 'text-gray-700' : 'text-gray-300'
                          }`}>
                            {time}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </ScrollView>
                </View>
              )}

              {/* Prescription */}
              <View className="flex-row items-center mb-8">
                <TouchableOpacity
                  className="flex-row items-center"
                  onPress={() => setMedication({...medication, isPrescription: !medication.isPrescription})}
                  activeOpacity={0.8}
                >
                  <View className={`w-6 h-6 rounded-md border-2 items-center justify-center mr-3 ${
                    medication.isPrescription 
                      ? 'bg-blue-500 border-blue-500' 
                      : (themeMode === 'light' ? 'border-gray-300' : 'border-gray-500')
                  }`}>
                    {medication.isPrescription && (
                      <Ionicons name="checkmark" size={16} color="white" />
                    )}
                  </View>
                  <Text className={`text-sm ${themeMode === 'light' ? 'text-gray-700' : 'text-gray-300'}`}>
                    Prescription Medication
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Submit Button */}
              <TouchableOpacity
                onPress={handleAddMedication}
                className={`py-4 rounded-xl items-center justify-center ${
                  (() => {
                    const isDisabled = !medication.name || !medication.dosage || 
                      ((medication.type === 'tablet' || medication.type === 'capsule') && medication.times.length === 0) ||
                      ((medication.type === 'syrup' || medication.type === 'powder') && (!medication.intakeFrequency || medication.intakeFrequency <= 0));
                    
                    // Determine button background color based on disabled state and theme
                    let bgColorClass = '';
                    if (isDisabled) {
                      bgColorClass = themeMode === 'light' ? 'bg-blue-300' : 'bg-blue-900/40';
                    } else {
                      bgColorClass = themeMode === 'light' ? 'bg-blue-500' : 'bg-blue-600';
                    }
                    
                    return bgColorClass;
                  })()
                } ${themeMode === 'dark' ? 'shadow-lg shadow-blue-900/20' : ''}`}
                disabled={!medication.name || !medication.dosage || 
                  ((medication.type === 'tablet' || medication.type === 'capsule') && medication.times.length === 0) ||
                  ((medication.type === 'syrup' || medication.type === 'powder') && (!medication.intakeFrequency || medication.intakeFrequency <= 0))}
                activeOpacity={0.9}
              >
                <Text className={`font-medium text-base ${
                  (() => {
                    const isDisabled = !medication.name || !medication.dosage || 
                      ((medication.type === 'tablet' || medication.type === 'capsule') && medication.times.length === 0) ||
                      ((medication.type === 'syrup' || medication.type === 'powder') && (!medication.intakeFrequency || medication.intakeFrequency <= 0));
                    
                    // Determine text color based on disabled state and theme
                    let textColorClass = '';
                    if (isDisabled) {
                      textColorClass = themeMode === 'light' ? 'text-white/80' : 'text-blue-400/80';
                    } else {
                      textColorClass = 'text-white';
                    }
                    
                    return textColorClass;
                  })()
                }`}>
                  Start Tracking
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

export default AddMedicationModal;
