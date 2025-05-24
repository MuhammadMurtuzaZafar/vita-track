import React, { useState } from 'react';
import { View, TextInput as RNTextInput, Text, TextInputProps as RNTextInputProps } from 'react-native';
import { useThemeStore } from '../../../core/store/themeStore';
import { getTheme } from '../../../core/theme/theme';

interface TextInputProps extends RNTextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerClassName?: string;
  inputClassName?: string;
  labelClassName?: string;
}

export const TextInput: React.FC<TextInputProps> = ({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  containerClassName = '',
  inputClassName = '',
  labelClassName = '',
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const themeMode = useThemeStore((state) => state.themeMode);
  const theme = getTheme(themeMode);
  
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
  if (labelClassName) {
    labelClasses += ` ${labelClassName}`;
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
  if (leftIcon) {
    inputClasses += ' pl-0';
  }
  if (themeMode === 'light') {
    inputClasses += ' text-gray-900';
  } else {
    inputClasses += ' text-white';
  }
  if (inputClassName) {
    inputClasses += ` ${inputClassName}`;
  }
  
  // Error and helper text classes
  const messageClasses = 'text-xs mt-1';
  const errorClasses = `${messageClasses} text-error`;
  const helperClasses = `${messageClasses} ${themeMode === 'light' ? 'text-gray-500' : 'text-gray-400'}`;
  
  return (
    <View className={containerClasses}>
      {label && <Text className={labelClasses}>{label}</Text>}
      
      <View className={inputWrapperClasses}>
        {leftIcon && (
          <View className="pl-3">{leftIcon}</View>
        )}
        
        <RNTextInput
          className={inputClasses}
          placeholderTextColor={themeMode === 'light' ? '#9CA3AF' : '#6B7280'}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />
        
        {rightIcon && (
          <View className="pr-3">{rightIcon}</View>
        )}
      </View>
      
      {error && <Text className={errorClasses}>{error}</Text>}
      {!error && helperText && <Text className={helperClasses}>{helperText}</Text>}
    </View>
  );
};
