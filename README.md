# Vita Track - Supplement & Medication Tracker

A comprehensive React Native application built with Expo for tracking supplement and medication intake with advanced analytics and progress monitoring.

## 🚀 Recent Updates

### Modular Component Architecture
- **Modular Reports Screen**: Completely modularized the DetailedReportsScreen into smaller, reusable components
- **Improved Maintainability**: Each component has a single responsibility and can be tested independently
- **Type-Safe Implementation**: Strong typing with TypeScript interfaces for all components and data
- **Enhanced Performance**: Optimized rendering with simplified component structure
- **Theme Consistency**: Proper theme propagation to all modular components

### Shopify Integration
- **Supplements Store**: Browse and purchase supplements directly from Shopify
- **External Product Catalog**: Integration with Shopify Storefront API
- **Seamless Shopping**: Direct links to product pages for purchase
- **Responsive UI**: Optimized product cards with proper image display
- **Theme Support**: Consistent dark/light mode styling

### JSON-based Mock Data Implementation
- **External Mock Data File**: Moved mock data to a dedicated JSON file for easier maintenance
- **Simplified Testing**: Easier modification of test data without code changes
- **Improved Separation of Concerns**: Better code organization with data separate from logic

### Analytics & Progress Tracking Features
- **Advanced Analytics Dashboard**: Complete progress analysis with adherence tracking, weekly patterns, and historical trends
- **Interactive Charts**: Visual representations of medication adherence using Victory Native charts
- **Smart Mock Data**: Realistic 90-day historical data with varying adherence patterns for testing analytics features
- **Comprehensive Progress Metrics**: Individual medication performance tracking with detailed statistics

### Enhanced User Experience  
- **Improved Navigation**: Streamlined tab navigation with proper screen routing
- **Modern UI Components**: Clean, accessible interface with proper spacing and typography
- **Real-time Updates**: Live tracking of medication intake with instant progress updates
- **Pending Dose Management**: Clear indication of pending medications with easy marking functionality

## ✨ Features

- **Medication Management**: Add, edit, and remove medications with detailed information
- **Intake Tracking**: Mark medications as taken with timestamp tracking
- **Progress Analytics**: Comprehensive adherence analysis with visual charts
- **Multi-language Support**: Internationalization ready with i18n
- **Theme Support**: Light and dark theme options
- **Secure Storage**: Local data persistence with AsyncStorage
- **JSON Mock Data**: Pre-populated realistic data in JSON format for easier testing and demonstration
- **Shopify Integration**: Browse and purchase supplements from the Shopify store

## 🛠 Tech Stack

- **Framework**: React Native with Expo
- **Navigation**: Expo Router (file-based routing)
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **State Management**: Zustand
- **Charts**: Victory Native for data visualization
- **Storage**: AsyncStorage for local data persistence
- **Internationalization**: react-i18next
- **Development**: TypeScript, ESLint

## 📱 Screens

- **Home**: Overview of today's medications and pending doses
- **Progress & Analysis**: Detailed analytics with charts and adherence metrics
- **Settings**: App configuration, theme selection, and language preferences
- **Detailed Reports**: Comprehensive medication history and trends
- **Authentication**: Sign in/up screens with phone verification

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Expo CLI
- iOS Simulator or Android Emulator (or physical device with Expo Go)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd vita-track
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
# Configure your environment variables
```

4. Start the development server:
```bash
npx expo start
```

5. Run on your preferred platform:
   - Press `i` for iOS Simulator
   - Press `a` for Android Emulator
   - Scan QR code with Expo Go app on your device

## 📊 Mock Data & Analytics Features

### JSON Mock Data
- **Centralized Data File**: All mock data stored in `src/core/data/mockData.json`
- **Easy Customization**: Simply edit the JSON file to modify test data
- **Development Ready**: Mock data automatically loaded when no real data exists
- **Realistic Test Data**: Includes medications with varying adherence patterns for testing

## 📊 Analytics Features

The app includes comprehensive analytics capabilities:

- **Adherence Tracking**: Real-time calculation of medication adherence rates
- **Weekly Patterns**: Identification of adherence patterns by day of the week
- **Historical Trends**: 90-day trend analysis with visual charts
- **Individual Performance**: Per-medication adherence statistics
- **Smart Insights**: Automatic detection of adherence improvements or declines

## 🗃 Data Structure

### Medications
- Comprehensive medication information (name, dosage, frequency, schedule)
- Support for various medication types (tablets, capsules, liquids)
- Prescription and non-prescription categorization
- Flexible scheduling with multiple daily doses

### Intake Records
- Detailed tracking of each medication dose
- Scheduled vs actual intake times
- Status tracking (taken, missed, pending)
- Historical data for analytics

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the root directory:
```
# Add your environment-specific variables here
API_URL=your_api_url
```

### Customization
- **Themes**: Modify `src/core/theme/theme.ts`
- **Colors**: Update `constants/Colors.ts`
- **Languages**: Add translations in `src/core/i18n/`

## 🚧 Development

### Project Structure
```
src/
├── core/           # Core functionality (store, theme, i18n)
│   ├── api/        # API integrations (Shopify, etc.)
│   ├── data/       # JSON mock data files
│   ├── store/      # State management with Zustand
│   └── utils/      # Utility functions
├── presentation/   # UI components and screens
components/         # Reusable UI components
app/               # Expo Router screens
```

### State Management
The app uses Zustand for state management with persistent storage:
- `medicationStore`: Manages medications and intake records
- `themeStore`: Handles theme preferences
- `languageStore`: Manages language selection

## 📈 Analytics Implementation

The analytics system processes intake records to provide:
- Daily, weekly, and monthly adherence rates
- Trend analysis with configurable time periods
- Performance comparisons between medications
- Visual charts using Victory Native

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
