import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

// Types
export type Medication = {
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
  intakeFrequency?: number;
};

export type IntakeRecord = {
  id: string;
  medicationId: string;
  medicationName: string;
  scheduledTime: string;
  actualTime?: string;
  status: 'taken' | 'missed' | 'pending';
  date: string;
  dosage: number;
  unit: string;
};

// Mock data generator functions
const generateMockMedications = (): Medication[] => {
  const today = new Date();
  const threeMonthsAgo = new Date(today);
  threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
  
  const oneMonthFromNow = new Date(today);
  oneMonthFromNow.setMonth(oneMonthFromNow.getMonth() + 1);
  
  return [
    {
      id: 'med-1',
      name: 'Vitamin D3',
      category: 'vitamin',
      type: 'tablet',
      dosage: '1000 IU',
      count: 90,
      frequency: 'Daily',
      times: ['08:00'],
      isPrescription: false,
      dosagePerIntake: 1,
      startDate: threeMonthsAgo.toISOString().split('T')[0],
      endDate: oneMonthFromNow.toISOString().split('T')[0],
      durationDays: 120
    },
    {
      id: 'med-2',
      name: 'Omega-3',
      category: 'vitamin',
      type: 'capsule',
      dosage: '1000mg',
      count: 180,
      frequency: 'Daily',
      times: ['08:00', '20:00'],
      isPrescription: false,
      dosagePerIntake: 1,
      startDate: threeMonthsAgo.toISOString().split('T')[0],
      endDate: oneMonthFromNow.toISOString().split('T')[0],
      durationDays: 120
    },
    {
      id: 'med-3',
      name: 'Ibufen',
      category: 'other',
      type: 'tablet',
      dosage: '400mg',
      count: 60,
      frequency: 'Daily',
      times: ['08:00', '20:00'],
      isPrescription: true,
      dosagePerIntake: 1,
      startDate: threeMonthsAgo.toISOString().split('T')[0],
      endDate: oneMonthFromNow.toISOString().split('T')[0],
      durationDays: 120
    },
    {
      id: 'med-4',
      name: 'Magnesium',
      category: 'mineral',
      type: 'tablet',
      dosage: '200mg',
      count: 90,
      frequency: 'Daily',
      times: ['21:00'],
      isPrescription: false,
      dosagePerIntake: 1,
      startDate: threeMonthsAgo.toISOString().split('T')[0],
      endDate: oneMonthFromNow.toISOString().split('T')[0],
      durationDays: 120
    },
    {
      id: 'med-5',
      name: 'Probiotic Complex',
      category: 'probiotic',
      type: 'capsule',
      dosage: '50B CFU',
      count: 60,
      frequency: 'Daily',
      times: ['08:00'],
      isPrescription: false,
      dosagePerIntake: 1,
      startDate: threeMonthsAgo.toISOString().split('T')[0],
      endDate: oneMonthFromNow.toISOString().split('T')[0],
      durationDays: 120
    }
  ];
};

const generateMockIntakeRecords = (medications: Medication[]): IntakeRecord[] => {
  const records: IntakeRecord[] = [];
  const today = new Date();
  
  // Generate records for the past 90 days
  for (let i = 90; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    medications.forEach(med => {
      const medStartDate = new Date(med.startDate);
      const medEndDate = new Date(med.endDate);
      
      // Only generate records if the medication was active on this date
      if (date >= medStartDate && date <= medEndDate) {
        med.times.forEach(time => {
          const recordId = `${med.id}-${dateStr}-${time}`;
          
          // Create different adherence patterns for different medications
          let adherenceRate = 0.8; // Default 80% adherence
          
          // Vitamin D3 - very good adherence (95%)
          if (med.id === 'med-1') adherenceRate = 0.95;
          
          // Omega-3 - good adherence but declining over time (90% -> 70%)
          if (med.id === 'med-2') {
            const daysSinceStart = Math.floor((date.getTime() - medStartDate.getTime()) / (1000 * 60 * 60 * 24));
            adherenceRate = 0.9 - (daysSinceStart / 90) * 0.2;
          }
          
          // Ibufen (prescription) - variable adherence with recent improvement
          if (med.id === 'med-3') {
            if (i < 14) adherenceRate = 0.85; // Recent improvement
            else if (i < 30) adherenceRate = 0.6; // Was doing poorly
            else adherenceRate = 0.75; // Earlier period
          }
          
          // Magnesium - consistent but lower adherence (75%)
          if (med.id === 'med-4') adherenceRate = 0.75;
          
          // Probiotic - excellent adherence (98%)
          if (med.id === 'med-5') adherenceRate = 0.98;
          
          // Add some weekly patterns (worse on weekends for some medications)
          const dayOfWeek = date.getDay();
          if ((dayOfWeek === 0 || dayOfWeek === 6) && med.id !== 'med-5') {
            adherenceRate *= 0.8; // 20% worse on weekends
          }
          
          // Special handling for today's data - make some pending
          let status: 'taken' | 'missed' | 'pending';
          if (i === 0) { // Today
            if (time === '08:00') {
              status = Math.random() < 0.3 ? 'pending' : 'taken';
            } else if (time === '20:00' || time === '21:00') {
              status = 'pending';
            } else {
              status = Math.random() < adherenceRate ? 'taken' : 'missed';
            }
          } else {
            // Historical data
            status = Math.random() < adherenceRate ? 'taken' : 'missed';
          }
          
          // Add some realistic time variations for taken medications
          let actualTime: string | undefined;
          if (status === 'taken') {
            const scheduledHour = parseInt(time.split(':')[0]);
            const scheduledMinute = parseInt(time.split(':')[1]);
            
            // Add random variation (-30 to +60 minutes)
            const variation = Math.floor(Math.random() * 90) - 30;
            const actualDate = new Date(date);
            actualDate.setHours(scheduledHour, scheduledMinute + variation);
            actualTime = actualDate.toLocaleTimeString('en-US', { 
              hour12: false, 
              hour: '2-digit', 
              minute: '2-digit' 
            });
          }
          
          const record: IntakeRecord = {
            id: recordId,
            medicationId: med.id,
            medicationName: med.name,
            scheduledTime: time,
            actualTime,
            status,
            date: dateStr,
            dosage: med.dosagePerIntake,
            unit: med.type === 'tablet' ? 'tablet' : 
                  med.type === 'capsule' ? 'capsule' : 
                  med.dosage.includes('mL') ? 'mL' : 'unit'
          };
          
          records.push(record);
        });
      }
    });
  }
  
  return records;
};

interface MedicationStore {
  medications: Medication[];
  intakeRecords: IntakeRecord[];
  isLoading: boolean;
  
  // Actions
  loadMedications: () => Promise<void>;
  addMedication: (medication: Medication) => Promise<void>;
  removeMedication: (id: string) => Promise<void>;
  updateMedication: (medication: Medication) => Promise<void>;
  
  // Intake tracking
  loadIntakeRecords: () => Promise<void>;
  markIntakeTaken: (recordId: string) => Promise<void>;
  generateDailyIntakeRecords: () => Promise<void>;
  
  // Mock data functions
  initializeMockData: () => Promise<void>;
  clearAllData: () => Promise<void>;
}

export const useMedicationStore = create<MedicationStore>((set, get) => ({
  medications: [],
  intakeRecords: [],
  isLoading: true,

  loadMedications: async () => {
    try {
      const stored = await AsyncStorage.getItem('vita_track_medications');
      if (stored) {
        const medications = JSON.parse(stored);
        set({ medications, isLoading: false });
      } else {
        // If no data exists, initialize with mock data
        await get().initializeMockData();
      }
    } catch (error) {
      console.error('Error loading medications:', error);
      set({ isLoading: false });
    }
  },

  loadIntakeRecords: async () => {
    try {
      const stored = await AsyncStorage.getItem('vita_track_intake_records');
      if (stored) {
        const intakeRecords = JSON.parse(stored);
        set({ intakeRecords });
      } else {
        // If no records exist but we have medications, generate records
        const { medications } = get();
        if (medications.length > 0) {
          await get().generateDailyIntakeRecords();
        }
      }
    } catch (error) {
      console.error('Error loading intake records:', error);
    }
  },

  addMedication: async (medication: Medication) => {
    try {
      const { medications } = get();
      const newMedications = [...medications, medication];
      
      await AsyncStorage.setItem('vita_track_medications', JSON.stringify(newMedications));
      set({ medications: newMedications });
      
      // Generate intake records for the new medication
      await get().generateDailyIntakeRecords();
    } catch (error) {
      console.error('Error adding medication:', error);
    }
  },

  removeMedication: async (id: string) => {
    try {
      const { medications, intakeRecords } = get();
      const newMedications = medications.filter(med => med.id !== id);
      const newIntakeRecords = intakeRecords.filter(record => record.medicationId !== id);
      
      await AsyncStorage.setItem('vita_track_medications', JSON.stringify(newMedications));
      await AsyncStorage.setItem('vita_track_intake_records', JSON.stringify(newIntakeRecords));
      
      set({ medications: newMedications, intakeRecords: newIntakeRecords });
    } catch (error) {
      console.error('Error removing medication:', error);
    }
  },

  updateMedication: async (medication: Medication) => {
    try {
      const { medications } = get();
      const newMedications = medications.map(med => 
        med.id === medication.id ? medication : med
      );
      
      await AsyncStorage.setItem('vita_track_medications', JSON.stringify(newMedications));
      set({ medications: newMedications });
    } catch (error) {
      console.error('Error updating medication:', error);
    }
  },

  markIntakeTaken: async (recordId: string) => {
    try {
      const { intakeRecords } = get();
      const newIntakeRecords = intakeRecords.map(record => 
        record.id === recordId 
          ? { ...record, status: 'taken' as const, actualTime: new Date().toLocaleTimeString() }
          : record
      );
      
      await AsyncStorage.setItem('vita_track_intake_records', JSON.stringify(newIntakeRecords));
      set({ intakeRecords: newIntakeRecords });
    } catch (error) {
      console.error('Error marking intake as taken:', error);
    }
  },

  generateDailyIntakeRecords: async () => {
    try {
      const { medications } = get();
      const existingRecords = await AsyncStorage.getItem('vita_track_intake_records');
      let intakeRecords: IntakeRecord[] = existingRecords ? JSON.parse(existingRecords) : [];
      
      const today = new Date();
      const todayStr = today.toISOString().split('T')[0];
      
      // Generate records for today if they don't exist
      medications.forEach(med => {
        const startDate = new Date(med.startDate);
        const endDate = new Date(med.endDate);
        const currentDate = new Date(todayStr);
        
        // Only generate records if medication is active today
        if (currentDate >= startDate && currentDate <= endDate) {
          med.times.forEach(time => {
            const recordId = `${med.id}-${todayStr}-${time}`;
            
            // Check if record already exists
            const existingRecord = intakeRecords.find(record => record.id === recordId);
            
            if (!existingRecord) {
              const newRecord: IntakeRecord = {
                id: recordId,
                medicationId: med.id,
                medicationName: med.name,
                scheduledTime: time,
                status: 'pending',
                date: todayStr,
                dosage: med.dosagePerIntake,
                unit: med.type === 'tablet' ? 'tablet' : 
                      med.type === 'capsule' ? 'capsule' : 
                      med.dosage.includes('mL') ? 'mL' : 'unit'
              };
              
              intakeRecords.push(newRecord);
            }
          });
        }
      });
      
      await AsyncStorage.setItem('vita_track_intake_records', JSON.stringify(intakeRecords));
      set({ intakeRecords });
    } catch (error) {
      console.error('Error generating daily intake records:', error);
    }
  },

  initializeMockData: async () => {
    try {
      set({ isLoading: true });
      
      console.log('Loading mock data from JSON file...');
      
      // Import mock data from JSON file
      const mockData = require('../data/mockData.json');
      const { medications, intakeRecords } = mockData;
      
      // Save to AsyncStorage
      await AsyncStorage.setItem('vita_track_medications', JSON.stringify(medications));
      await AsyncStorage.setItem('vita_track_intake_records', JSON.stringify(intakeRecords));
      
      // Update state
      set({ 
        medications, 
        intakeRecords, 
        isLoading: false 
      });
      
      console.log(`Mock data loaded from JSON file with ${medications.length} medications and ${intakeRecords.length} intake records`);
    } catch (error) {
      console.error('Error loading mock data from JSON file:', error);
      set({ isLoading: false });
    }
  },

  clearAllData: async () => {
    try {
      await AsyncStorage.removeItem('vita_track_medications');
      await AsyncStorage.removeItem('vita_track_intake_records');
      set({ medications: [], intakeRecords: [], isLoading: false });
    } catch (error) {
      console.error('Error clearing data:', error);
    }
  }
}));