
import { SplashScreen } from '../src/presentation/screens/SplashScreen';
// Import the splash screen configuration to prevent auto-hiding
import '../src/core/utils/splashScreen';

export default function HomeScreen() {
  // The splash screen will be hidden by the SplashScreen component
  return <SplashScreen />;
}
