import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet, TouchableOpacityProps } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useThemeStore } from '../../../core/store/themeStore';
import { getTheme } from '../../../core/theme/theme';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
type ButtonSize = 'small' | 'medium' | 'large';

interface ButtonProps extends TouchableOpacityProps {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  fullWidth?: boolean;
  textClassName?: string;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'medium',
  isLoading = false,
  fullWidth = false,
  className = '',
  textClassName = '',
  icon,
  disabled,
  ...props
}) => {
  const { t } = useTranslation();
  const themeMode = useThemeStore((state) => state.themeMode);
  const theme = getTheme(themeMode);
  
  // Base classes for the button
  let buttonClasses = 'rounded-lg flex-row items-center justify-center';
  let textClasses = 'font-medium text-center';
  
  // Size classes
  switch (size) {
    case 'small':
      buttonClasses += ' px-3 py-1.5';
      textClasses += ' text-sm';
      break;
    case 'medium':
      buttonClasses += ' px-4 py-2';
      textClasses += ' text-base';
      break;
    case 'large':
      buttonClasses += ' px-6 py-3';
      textClasses += ' text-lg';
      break;
  }
  
  // Variant classes
  switch (variant) {
    case 'primary':
      buttonClasses += ` bg-primary`;
      textClasses += ' text-white';
      break;
    case 'secondary':
      buttonClasses += ` bg-secondary`;
      textClasses += ' text-white';
      break;
    case 'outline':
      buttonClasses += ` border border-primary bg-transparent`;
      textClasses += ' text-primary';
      break;
    case 'ghost':
      buttonClasses += ' bg-transparent';
      textClasses += ' text-primary';
      break;
  }
  
  // Width classes
  if (fullWidth) {
    buttonClasses += ' w-full';
  }
  
  // Disabled state
  if (disabled || isLoading) {
    buttonClasses += ' opacity-50';
  }
  
  // Additional custom classes
  buttonClasses += ` ${className}`;
  textClasses += ` ${textClassName}`;
  
  return (
    <TouchableOpacity
      className={buttonClasses}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <ActivityIndicator size="small" color={variant === 'outline' || variant === 'ghost' ? theme.primary : theme.buttonText} />
      ) : (
        <>
          {icon && <span className="mr-2">{icon}</span>}
          <Text className={textClasses}>{children}</Text>
        </>
      )}
    </TouchableOpacity>
  );
};
