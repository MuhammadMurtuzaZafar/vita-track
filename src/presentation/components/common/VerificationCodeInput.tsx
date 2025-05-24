import React from 'react';
import { View, Text, TextInput } from 'react-native';
import { useThemeStore } from '../../../core/store/themeStore';

interface VerificationCodeInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  label?: string;
  containerClassName?: string;
  maxLength?: number;
}

export const VerificationCodeInput: React.FC<VerificationCodeInputProps> = ({
  value,
  onChange,
  error,
  label,
  containerClassName = '',
  maxLength = 6,
}) => {
  const themeMode = useThemeStore((state) => state.themeMode);
  
  // Text color based on theme
  let textColor = '';
  let backgroundColor = '';
  if (themeMode === 'light') {
    textColor = 'text-light-text';
    backgroundColor = 'white';
  } else if (themeMode === 'dark') {
    textColor = 'text-dark-text';
    backgroundColor = 'bg-gray-800';
  } else {
    textColor = 'text-night-text';
    backgroundColor = 'bg-gray-800';
  }
  
  return (
    <View className={`${containerClassName}`}>
      {label && (
        <Text className={`text-sm font-medium mb-1 ${textColor}`}>
          {label}
        </Text>
      )}
      
      <TextInput
        value={value}
        onChangeText={onChange}
        keyboardType="number-pad"
        maxLength={maxLength}
        className={`bg-gray-800 dark:bg-gray-800 text-white px-4 py-3 rounded-lg text-center text-xl tracking-widest ${
          error ? 'border border-red-500' : ''
        }`}
        style={{ letterSpacing: 10 }}
        placeholder="• • • • • •"
      />
      
      {error && (
        <Text className="text-red-500 text-sm mt-1">
          {error}
        </Text>
      )}
    </View>
  );
};
