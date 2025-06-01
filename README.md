# VitaTrack - Medication Tracking & Health Analytics App 💊

A comprehensive React Native application built with Expo for tracking medications, supplements, and analyzing health adherence patterns.

## 🚀 Features

### 📱 Core Functionality
- **Medication Management**: Add, edit, and track various types of medications (tablets, capsules, syrups, powders)
- **Smart Scheduling**: Set custom intake times and frequencies for each medication
- **Progress Analytics**: Real-time adherence tracking with visual charts and statistics
- **Data Persistence**: All medication data is saved locally and persists between app sessions
- **Multi-theme Support**: Light, Dark, and Night mode themes
- **Internationalization**: Multi-language support ready

### 📊 Analytics & Tracking
- **Weekly Adherence Charts**: Visual representation of medication compliance over time
- **Real-time Statistics**: Track taken, missed, and pending medications
- **Individual Medication Progress**: Detailed adherence rates for each medication
- **Interactive Intake Marking**: Mark medications as taken directly from the analytics screen
- **Smart Notifications**: Pending medication reminders and status updates

### 🎨 User Experience
- **Intuitive Interface**: Clean, medical-app appropriate design
- **Theme Consistency**: Seamless experience across all app modes
- **Empty State Handling**: Helpful guidance for new users
- **Responsive Design**: Optimized for different screen sizes
- **Smooth Animations**: Professional touch interactions and feedback

## 🛠️ Tech Stack

- **Framework**: React Native with Expo
- **Routing**: Expo Router (file-based routing)
- **State Management**: Zustand
- **Styling**: NativeWind (TailwindCSS for React Native)
- **Data Persistence**: AsyncStorage
- **Icons**: Expo Vector Icons
- **Type Safety**: TypeScript
- **Internationalization**: react-i18next

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd vita-track
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npx expo start
   ```

4. **Run on your device**
   - Scan the QR code with Expo Go app (iOS/Android)
   - Or run on simulator: `npx expo start --ios` or `npx expo start --android`

## �� Project Structure

```
vita-track/
├── app/                          # File-based routing
│   ├── (auth)/                  # Authentication screens
│   ├── home.tsx                 # Main home screen
│   ├── progress.tsx             # Progress & Analytics screen
│   └── settings.tsx             # Settings screen
├── src/
│   ├── core/
│   │   ├── store/              # State management
│   │   │   ├── medicationStore.ts    # Medication data & logic
│   │   │   ├── themeStore.ts         # Theme management
│   │   │   └── languageStore.ts      # Language preferences
│   │   ├── context/            # React contexts
│   │   └── i18n/              # Internationalization
│   └── presentation/
│       ├── components/         # Reusable UI components
│       │   ├── common/        # Common UI elements
│       │   └── forms/         # Form components
│       └── screens/           # Screen components
│           ├── HomeScreen.tsx
│           ├── ProgressAnalysisScreen.tsx
│           └── ...
└── assets/                    # Images, fonts, icons
```

## 🔧 Key Components

### Medication Store (`medicationStore.ts`)
- Manages all medication data with AsyncStorage persistence
- Handles intake record generation and tracking
- Provides actions for adding, updating, and removing medications

### Progress Analytics (`ProgressAnalysisScreen.tsx`)
- Real-time adherence calculations and visualizations
- Interactive medication intake marking
- Weekly progress charts with color-coded adherence rates
- Empty state handling for new users

### Home Screen (`HomeScreen.tsx`)
- Medication overview cards with status indicators
- Quick access to analytics and other features
- Integration with the medication store for real-time updates

## 📊 Data Models

### Medication
```typescript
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
  intakeFrequency?: number;
};
```

### Intake Record
```typescript
type IntakeRecord = {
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
```

## 🎯 Usage

### Adding Medications
1. Navigate to the home screen
2. Tap the "Add Medication" card
3. Fill in medication details (name, type, dosage, schedule)
4. Set intake times and duration
5. Save to automatically generate tracking records

### Viewing Analytics
1. Go to "Progress & Analysis" from the home screen
2. View weekly adherence charts and statistics
3. Mark pending medications as taken
4. Monitor individual medication progress

### Theme Switching
1. Go to Settings
2. Select from Light, Dark, or Night themes
3. Changes apply immediately across the app

## 🚧 Development

### Running Tests
```bash
npm test
```

### Building for Production
```bash
npx expo build
```

### Code Quality
- ESLint configuration included
- TypeScript for type safety
- Consistent code formatting

## �� Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'feat: add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For support, email [your-email] or create an issue in the repository.

---

**Built with ❤️ using Expo and React Native**
