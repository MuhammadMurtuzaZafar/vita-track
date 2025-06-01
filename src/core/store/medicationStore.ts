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
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Error loading medications:', error);
      set({ isLoading: false });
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

  loadIntakeRecords: async () => {
    try {
      const stored = await AsyncStorage.getItem('vita_track_intake_records');
      if (stored) {
        const intakeRecords = JSON.parse(stored);
        set({ intakeRecords });
      }
    } catch (error) {
      console.error('Error loading intake records:', error);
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
  }
}));