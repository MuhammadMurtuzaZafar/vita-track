import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useThemeStore } from '../../core/store/themeStore';
import { Image } from 'expo-image';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { CustomPhoneInput } from '../components/common/CustomPhoneInput';
import { VerificationCodeInput } from '../components/common/VerificationCodeInput';
import { TextInput } from '../components/common/TextInput';
import { Button } from '../components/common/Button';
import { useAuth } from '../../core/context/AuthContext';

// Step type for the sign-up process
type SignUpStep = 'phone' | 'verification' | 'details';

// User details type
interface UserDetails {
  phoneNumber: string;
  name: string;
  age: string;
  weight: string;
}

export const SignUpScreen: React.FC = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const themeMode = useThemeStore((state) => state.themeMode);
  const insets = useSafeAreaInsets();
  const { sendVerificationCode, verifyCode, isAuthenticated } = useAuth();
  
  // Check if user is already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/home');
    }
  }, [isAuthenticated, router]);
  
  // Current step in the sign-up process
  const [currentStep, setCurrentStep] = useState<SignUpStep>('phone');
  
  // User details state
  const [userDetails, setUserDetails] = useState<UserDetails>({
    phoneNumber: '',
    name: '',
    age: '',
    weight: '',
  });
  
  // Form errors
  const [errors, setErrors] = useState<Partial<UserDetails>>({});
  
  // Loading state
  const [isLoading, setIsLoading] = useState(false);
  
  // Verification state
  const [verificationSent, setVerificationSent] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [verificationError, setVerificationError] = useState('');

  
  // Text color based on theme
  let textColor = '';
  if (themeMode === 'light') {
    textColor = 'text-light-text';
  } else if (themeMode === 'dark') {
    textColor = 'text-dark-text';
  } else {
    textColor = 'text-night-text';
  }
  
  // Handle input changes
  const handleInputChange = (field: keyof UserDetails, value: string) => {
    setUserDetails((prev) => ({
      ...prev,
      [field]: value,
    }));
    
    // Clear error when user types
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: undefined,
      }));
    }
  };
  
  // Validate phone number step
  const validatePhoneStep = () => {
    if (!userDetails.phoneNumber || userDetails.phoneNumber.length < 8) {
      setErrors({ phoneNumber: t('errors.invalidPhone') });
      return false;
    }
    return true;
  };
  
  // Validate details step
  const validateDetailsStep = () => {
    const newErrors: Partial<UserDetails> = {};
    
    if (!userDetails.name) {
      newErrors.name = t('errors.requiredField');
    }
    
    if (!userDetails.age) {
      newErrors.age = t('errors.requiredField');
    } else {
      // Check if age is a valid number
      if (isNaN(Number(userDetails.age)) || Number(userDetails.age) <= 0) {
        newErrors.age = 'Please enter a valid age';
      }
    }
    
    if (!userDetails.weight) {
      newErrors.weight = t('errors.requiredField');
    } else {
      // Check if weight is a valid number
      if (isNaN(Number(userDetails.weight)) || Number(userDetails.weight) <= 0) {
        newErrors.weight = 'Please enter a valid weight';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  // Handle continue button press
  const handleContinue = async () => {
    if (currentStep === 'phone') {
      if (validatePhoneStep()) {
        // Send verification code and move to verification step
        await handleSendVerificationCode();
      }
    } else if (currentStep === 'verification') {
      // Verify the code and move to details step
      await handleVerifyCode();
    } else {
      // Final step - sign up
      if (validateDetailsStep()) {
        handleSignUp();
      }
    }
  };
  
  // Handle sending verification code
  const handleSendVerificationCode = async () => {
    setErrors({});
    setIsLoading(true);
    
    try {
      // Format phone number with country code if not already included
      const formattedPhoneNumber = userDetails.phoneNumber.startsWith('+') 
        ? userDetails.phoneNumber 
        : `+${userDetails.phoneNumber}`;
      
      // Send verification code
      const success = await sendVerificationCode(formattedPhoneNumber);
      
      if (success) {
        // Move to verification step
        setVerificationSent(true);
        setCurrentStep('verification');
      } else {
        setErrors({ phoneNumber: t('errors.verificationFailed') });
      }
    } catch (error) {
      console.error('Error sending verification code:', error);
      setErrors({ phoneNumber: t('errors.verificationFailed') });
    } finally {
      setIsLoading(false);
    }
  };
  
  // Handle verification code submission
  const handleVerifyCode = async () => {
    // Validate verification code
    if (!verificationCode || verificationCode.length < 6) {
      setVerificationError(t('errors.invalidCode'));
      return;
    }
    
    setVerificationError('');
    // setIsLoading(true);

    setCurrentStep('details');
    return;
    try {
      // Verify the code
      const user = await verifyCode(verificationCode);
      
      if (user) {
        // Move to details step after successful verification
        setCurrentStep('details');
        // Keep verification code in case we need it later
      } else {
        setVerificationError(t('errors.invalidCode'));
      }
    } catch (error) {
      console.error('Error verifying code:', error);
      setVerificationError(t('errors.invalidCode'));
    } finally {
      setIsLoading(false);
    }
  };
  
  // Handle sign-up submission
  const handleSignUp = () => {
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      // Navigate to home screen after successful sign-up
      router.replace('/home');
    }, 1500);
  };
  
  // Handle back button press
  const handleBack = () => {
    if (currentStep === 'verification') {
      setCurrentStep('phone');
    } else if (currentStep === 'details') {
      setCurrentStep('verification');
    } else {
      router.back();
    }
  };
  
  return (
    <SafeAreaView style={{ flex: 1 }} edges={['right', 'left', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <View className="flex-1">
          <ScrollView 
            className="flex-1" 
            contentContainerStyle={{ paddingTop: 60, paddingBottom: 20 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Logo section - smaller and positioned at top */}
            {/* <View className="items-center mb-6">
              <Image
                source={require('../../../assets/images/icon.png')}
                style={{ width: 200, height: 150 }}
                contentFit="contain"
                className="rounded-xl"
              />
            </View>
           */}
            {/* Sign Up Form - aligned to left with better spacing */}
            <View className="px-6">
              <Text className={`text-2xl font-bold mb-6 ${textColor}`}>
                {t('common.signUp')}
              </Text>
            
            {/* Step indicator - enhanced version with 3 steps */}
            <View className="mb-20">
              <View className="flex-row justify-between mb-2">
                {/* Step 1 indicator - Phone Number */}
                <View className="items-center">
                  <View 
                    className={`w-10 h-10 rounded-full items-center justify-center ${currentStep === 'phone' ? 'bg-primary' : (currentStep === 'verification' || currentStep === 'details') ? 'bg-primary/20' : 'bg-gray-200'}`}
                  >
                    <Text className={`text-base font-bold ${currentStep === 'phone' ? 'text-white' : (currentStep === 'verification' || currentStep === 'details') ? 'text-primary' : 'text-gray-400'}`}>1</Text>
                  </View>
                  <Text className={`text-xs mt-1 ${currentStep === 'phone' ? 'text-primary font-medium' : `${textColor} opacity-60`}`}>
                    {t('auth.enterPhoneNumber')}
                  </Text>
                </View>
                
                {/* Connecting line 1-2 */}
                <View className="flex-1 h-[2px] bg-gray-200 self-center mx-1">
                  <View 
                    className={`h-full bg-primary ${(currentStep === 'verification' || currentStep === 'details') ? 'w-full' : 'w-0'}`}
                  />
                </View>
                
                {/* Step 2 indicator - Verification */}
                <View className="items-center">
                  <View 
                    className={`w-10 h-10 rounded-full items-center justify-center ${currentStep === 'verification' ? 'bg-primary' : currentStep === 'details' ? 'bg-primary/20' : 'bg-gray-200'}`}
                  >
                    <Text className={`text-base font-bold ${currentStep === 'verification' ? 'text-white' : currentStep === 'details' ? 'text-primary' : 'text-gray-400'}`}>2</Text>
                  </View>
                  <Text className={`text-xs mt-1 ${currentStep === 'verification' ? 'text-primary font-medium' : `${textColor} opacity-60`}`}>
                    {t('auth.verificationCode')}
                  </Text>
                </View>

                {/* Connecting line 2-3 */}
                <View className="flex-1 h-[2px] bg-gray-200 self-center mx-1">
                  <View 
                    className={`h-full bg-primary ${currentStep === 'details' ? 'w-full' : 'w-0'}`}
                  />
                </View>
                
                {/* Step 3 indicator - User Details */}
                <View className="items-center">
                  <View 
                    className={`w-10 h-10 rounded-full items-center justify-center ${currentStep === 'details' ? 'bg-primary' : 'bg-gray-200'}`}
                  >
                    <Text className={`text-base font-bold ${currentStep === 'details' ? 'text-white' : 'text-gray-400'}`}>3</Text>
                  </View>
                  <Text className={`text-xs mt-1 ${currentStep === 'details' ? 'text-primary font-medium' : `${textColor} opacity-60`}`}>
                    {t('auth.enterDetails')}
                  </Text>
                </View>
              </View>
            </View>

            {/* Phone Number Step */}
            {currentStep === 'phone' && (
              <>
                <Text className={`text-lg font-medium mt-10 mb-4 ${textColor}`}>
                  {t('auth.enterPhoneNumber')}
                </Text>

                <CustomPhoneInput
                  value={userDetails.phoneNumber}
                  onChange={(value) => handleInputChange('phoneNumber', value)}
                  label={t('common.phoneNumber')}
                  error={errors.phoneNumber}
                  containerClassName="mb-8"
                />
              </>
            )}
            
            {/* Verification Code Step */}
            {currentStep === 'verification' && (
              <>
                <Text className={`text-lg font-medium mt-10 mb-4 ${textColor}`}>
                  {t('auth.enterVerificationCode')}
                </Text>
                
                <Text className={`${textColor} mb-4`}>
                  {t('auth.verificationCodeSent')} {userDetails.phoneNumber}
                </Text>

                <VerificationCodeInput
                  value={verificationCode}
                  onChange={setVerificationCode}
                  label={t('auth.verificationCode')}
                  error={verificationError}
                  containerClassName="mb-6"
                />

                <TouchableOpacity
                  onPress={() => {
                    setCurrentStep('phone');
                    // setVerificationCode('');
                    // setVerificationError('');
                  }}
                  className="mb-4"
                >
                  <Text className="text-primary font-medium">
                    {t('auth.changePhoneNumber')}
                  </Text>
                </TouchableOpacity>
              </>
            )}

            {/* User Details Step */}
            {currentStep === 'details' && (
              <>
                <Text className={`text-lg font-medium mb-4 ${textColor}`}>
                  {t('auth.enterDetails')}
                </Text>

                <TextInput
                  value={userDetails.name}
                  onChangeText={(value) => handleInputChange('name', value)}
                  label={t('common.name')}
                  error={errors.name}
                  containerClassName="mb-4"
                />

                <TextInput
                  value={userDetails.age}
                  onChangeText={(value) => handleInputChange('age', value)}
                  label={t('common.age')}
                  error={errors.age}
                  keyboardType="number-pad"
                  containerClassName="mb-4"
                />

                <TextInput
                  value={userDetails.weight}
                  onChangeText={(value) => handleInputChange('weight', value)}
                  label={t('common.weight')}
                  error={errors.weight}
                  keyboardType="decimal-pad"
                  containerClassName="mb-6"
                />
              </>
            )}

            {/* Continue Button */}
            <View className="flex-row mt-4">
              <Button
                variant="outline"
                onPress={handleBack}
                className="flex-1 mr-2"
              >
                {t('common.back')}
              </Button>

              <Button
                onPress={handleContinue}
                isLoading={isLoading}
                className="flex-1 ml-2"
              >
                {currentStep === 'details'
                  ? t('common.signUp')
                  : currentStep === 'verification'
                  ? t('auth.verify')
                  : t('common.continue')}
              </Button>
            </View>
          </View>
        </ScrollView>

        {/* Sign In Link - Positioned at the bottom with safe area padding */}
        <View 
          className="p-6" 
          style={{ paddingBottom: Math.max(insets.bottom + 8, 16) }}
        >
          <View className="flex-row justify-center">
            <Text className={`${textColor} opacity-70 mr-1`}>
              Already have an account?
            </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/signin')}>
              <Text className="text-primary font-medium">
                {t('common.signIn')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  </SafeAreaView>
  );
};


