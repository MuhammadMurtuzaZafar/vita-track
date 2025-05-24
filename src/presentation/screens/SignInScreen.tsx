import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useThemeStore } from '../../core/store/themeStore';
import { Image } from 'expo-image';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { CustomPhoneInput } from '../components/common/CustomPhoneInput';
import { VerificationCodeInput } from '../components/common/VerificationCodeInput';
import { Button } from '../components/common/Button';
import { useAuth } from '../../core/context/AuthContext';

export const SignInScreen: React.FC = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const themeMode = useThemeStore((state) => state.themeMode);
  const insets = useSafeAreaInsets();
  const { sendVerificationCode, verifyCode, isAuthenticated } = useAuth();
  
  const [phoneNumber, setPhoneNumber] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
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
  
  // Check if user is already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/home');
    }
  }, [isAuthenticated, router]);
  
  // Handle sending verification code
  const handleSendVerificationCode = async () => {
    // Validate phone number
    if (!phoneNumber || phoneNumber.length < 8) {
      setPhoneError(t('errors.invalidPhone'));
      return;
    }
    
    setPhoneError('');
    setIsLoading(true);
    
    try {
      // Format phone number with country code if not already included
      const formattedPhoneNumber = phoneNumber.startsWith('+') 
        ? phoneNumber 
        : `+${phoneNumber}`;
      
      // Send verification code
      const success = await sendVerificationCode(formattedPhoneNumber);
      
      if (success) {
        setVerificationSent(true);
      } else {
        setPhoneError(t('errors.verificationFailed'));
      }
    } catch (error) {
      console.error('Error sending verification code:', error);
      setPhoneError(t('errors.verificationFailed'));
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
    setIsLoading(true);
    
    try {
      // Verify the code
      const user = await verifyCode(verificationCode);
      
      if (user) {
        // Navigate to home screen on successful verification
        router.replace('/home');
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
  
  // Handle back button press
  const handleBack = () => {
    setVerificationSent(false);
    setVerificationCode('');
    setVerificationError('');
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
            contentContainerStyle={{ paddingTop: 80, paddingBottom: 20 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Logo section - smaller and positioned at top */}
            <View className="items-center mb-8">
              <Image
                source={require('../../../assets/images/icon.png')}
                style={{ width: 200, height: 150 }}
                contentFit="contain"
                className="rounded-xl"
              />
            </View>
            
            {/* Sign In Form - aligned to left with better spacing */}
            <View className="px-6">
              <Text className={`text-2xl font-bold mb-8 ${textColor}`}>
                {t('common.signIn')}
              </Text>
              
              {!verificationSent ? (
                // Phone number input
                <>
                  <CustomPhoneInput
                    value={phoneNumber}
                    onChange={setPhoneNumber}
                    label={t('common.phoneNumber')}
                    error={phoneError}
                    containerClassName="mb-8"
                  />
                  
                  <Button
                    onPress={handleSendVerificationCode}
                    isLoading={isLoading}
                    fullWidth
                    size="large"
                  >
                    {t('common.continue')}
                  </Button>
                </>
              ) : (
                // Verification code input
                <>
                  <Text className={`${textColor} mb-4`}>
                    {t('auth.verificationCodeSent')} {phoneNumber}
                  </Text>
                  
                  <VerificationCodeInput
                    value={verificationCode}
                    onChange={setVerificationCode}
                    label={t('auth.verificationCode')}
                    error={verificationError}
                    containerClassName="mb-8"
                  />
                  
                  <View className="flex-row">
                    <Button
                      variant="outline"
                      onPress={handleBack}
                      className="flex-1 mr-2"
                    >
                      {t('common.back')}
                    </Button>
                    
                    <Button
                      onPress={handleVerifyCode}
                      isLoading={isLoading}
                      className="flex-1 ml-2"
                    >
                      {t('auth.verify')}
                    </Button>
                  </View>
                </>
              )}
            </View>
          </ScrollView>
            
          {/* Sign Up Link - Positioned at the bottom with safe area padding */}
          <View 
            className="p-6" 
            style={{ paddingBottom: Math.max(insets.bottom + 8, 16) }}
          >
            <View className="flex-row justify-center">
              <Text className={`${textColor} opacity-70 mr-1`}>
                Don't have an account?
              </Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/signup')}>
                <Text className="text-primary font-medium">
                  {t('common.signUp')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};
