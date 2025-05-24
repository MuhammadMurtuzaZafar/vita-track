import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { useLanguageStore } from '../store/languageStore';

// English translations
const enTranslations = {
  common: {
    appName: 'VitaTrack',
    version: 'Version 1.0.0',
    continue: 'Continue',
    back: 'Back',
    signIn: 'Sign In',
    signUp: 'Sign Up',
    signOut: 'Sign Out',
    phoneNumber: 'Phone Number',
    name: 'Name',
    age: 'Age',
    weight: 'Weight',
    submit: 'Submit',
    save: 'Save Changes',
    settings: 'Settings',
    theme: 'Theme',
    light: 'Light',
    dark: 'Dark',
    night: 'Night',
    language: 'Language',
    english: 'English',
    german: 'German',
    profileSettings: 'Profile Settings',
    updateYourInfo: 'Update your personal information',
    yourProfile: 'Your Profile',
    profileUpdateComingSoon: 'Profile update feature coming soon',
  },
  auth: {
    enterPhoneNumber: 'Enter your phone number',
    enterDetails: 'Enter your details',
    createAccount: 'Create Account',
    verify: 'Verify',
    verificationCodeSent: 'Verification code sent to',
    verificationCode: 'Verification Code',
  },
  errors: {
    invalidPhone: 'Please enter a valid phone number',
    requiredField: 'This field is required',
    invalidCode: 'Invalid verification code',
    verificationFailed: 'Verification failed',
  },
};

// German translations
const deTranslations = {
  common: {
    appName: 'VitaTrack',
    version: 'Version 1.0.0',
    continue: 'Weiter',
    back: 'Zurück',
    signIn: 'Anmelden',
    signUp: 'Registrieren',
    signOut: 'Abmelden',
    phoneNumber: 'Telefonnummer',
    name: 'Name',
    age: 'Alter',
    weight: 'Gewicht',
    submit: 'Absenden',
    save: 'Änderungen speichern',
    settings: 'Einstellungen',
    theme: 'Thema',
    light: 'Hell',
    dark: 'Dunkel',
    night: 'Nacht',
    language: 'Sprache',
    english: 'Englisch',
    german: 'Deutsch',
    profileSettings: 'Profileinstellungen',
    updateYourInfo: 'Aktualisieren Sie Ihre persönlichen Daten',
    yourProfile: 'Ihr Profil',
    profileUpdateComingSoon: 'Profilaktualisierung in Kürze verfügbar',
  },
  auth: {
    enterPhoneNumber: 'Geben Sie Ihre Telefonnummer ein',
    enterDetails: 'Geben Sie Ihre Daten ein',
    createAccount: 'Konto erstellen',
    verify: 'Verifizieren',
    verificationCodeSent: 'Verifizierungscode an',
    verificationCode: 'Verifizierungscode',
  },
  errors: {
    invalidPhone: 'Bitte geben Sie eine gültige Telefonnummer ein',
    requiredField: 'Dieses Feld ist erforderlich',
    invalidCode: 'Ungültiger Verifizierungscode',
    verificationFailed: 'Verifizierung fehlgeschlagen',
  },
};

// Initialize i18n
i18n.use(initReactI18next).init({
  resources: {
    en: {
      translation: enTranslations,
    },
    de: {
      translation: deTranslations,
    },
  },
  lng: 'en', // Default language
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false, // React already escapes values
  },
});

// Create a hook to update i18n language when the language store changes
export const useI18nInit = () => {
  const language = useLanguageStore((state) => state.language);
  
  // Update i18n language when the language store changes
  if (i18n.language !== language) {
    i18n.changeLanguage(language);
  }
  
  return i18n;
};

export default i18n;
