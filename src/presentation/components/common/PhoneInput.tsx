import React, { useState } from 'react';
import { View, Text, TextInput } from 'react-native';
import { useThemeStore } from '../../../core/store/themeStore';
import { useTranslation } from 'react-i18next';

interface PhoneInputProps {
  value: string;
  onChange: (text: string) => void;
  onChangeFormattedValue?: (text: string) => void;
  label?: string;
  error?: string;
  containerClassName?: string;
}

// Simple phone input component that doesn't rely on external libraries
export const PhoneInput: React.FC<PhoneInputProps> = ({
  value,
  onChange,
  onChangeFormattedValue,
  label,
  error,
  containerClassName = '',
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const themeMode = useThemeStore((state) => state.themeMode);
  const { t } = useTranslation();

  // Container classes
  let containerClasses = 'mb-4';
  if (containerClassName) {
    containerClasses += ` ${containerClassName}`;
  }

  // Label classes
  let labelClasses = 'text-sm font-medium mb-1';
  if (themeMode === 'light') {
    labelClasses += ' text-gray-700';
  } else {
    labelClasses += ' text-gray-300';
  }

  // Input wrapper classes
  let inputWrapperClasses = 'flex-row items-center border rounded-lg overflow-hidden';
  if (isFocused) {
    inputWrapperClasses += ' border-primary';
  } else if (error) {
    inputWrapperClasses += ' border-error';
  } else {
    inputWrapperClasses += themeMode === 'light' ? ' border-gray-300' : ' border-gray-600';
  }

  // Input background based on theme
  if (themeMode === 'light') {
    inputWrapperClasses += ' bg-light-input';
  } else if (themeMode === 'dark') {
    inputWrapperClasses += ' bg-dark-input';
  } else {
    inputWrapperClasses += ' bg-night-input';
  }

  // Input classes
  let inputClasses = 'flex-1 px-3 py-2';
  if (themeMode === 'light') {
    inputClasses += ' text-gray-900';
  } else {
    inputClasses += ' text-white';
  }

  // Error text classes
  const errorClasses = 'text-xs mt-1 text-error';

  // Format the phone number and notify parent if needed
  const handleTextChange = (text: string) => {
    // Only allow digits
    const cleanedText = text.replace(/\D/g, '');
    onChange(cleanedText);
    
    if (onChangeFormattedValue) {
      // Format as +49 XXX XXX XXXX for German numbers
      const formattedValue = cleanedText ? `+49 ${cleanedText}` : '';
      onChangeFormattedValue(formattedValue);
    }
  };

  return (
    <View className={containerClasses}>
      {label && <Text className={labelClasses}>{label}</Text>}
      
      <View className={inputWrapperClasses}>
        {/* Country code prefix */}
        <View className="px-3 border-r border-gray-300 dark:border-gray-600">
          <Text className={themeMode === 'light' ? 'text-gray-900' : 'text-white'}>+49</Text>
        </View>
        
        <TextInput
          className={inputClasses}
          value={value}
          onChangeText={handleTextChange}
          placeholder={t('common.phoneNumber')}
          placeholderTextColor={themeMode === 'light' ? '#9CA3AF' : '#6B7280'}
          keyboardType="phone-pad"
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
      </View>
      
      {error && <Text className={errorClasses}>{error}</Text>}
    </View>
  );
};
