import React from 'react';
import { TouchableOpacity, Text } from 'react-native';
import { ThemeMode } from '../../../core/store/themeStore';

interface ThemeOptionProps {
  theme: ThemeMode;
  selectedTheme: ThemeMode;
  label: string;
  icon: string;
  onSelect: (theme: ThemeMode) => void;
}

export const ThemeOption: React.FC<ThemeOptionProps> = ({
  theme,
  selectedTheme,
  label,
  icon,
  onSelect,
}) => {
  // Determine background and border classes based on selection and theme
  let bgBorderClasses = '';
  
  if (selectedTheme === theme) {
    bgBorderClasses = 'bg-primary border-primary';
  } else if (theme === 'light') {
    bgBorderClasses = 'bg-gray-100 border-gray-200';
  } else if (theme === 'dark') {
    bgBorderClasses = 'bg-gray-800 border-gray-700';
  } else {
    bgBorderClasses = 'bg-gray-900 border-gray-800';
  }
  
  // Determine text color based on selection and theme
  let textColorClass = '';
  
  if (selectedTheme === theme) {
    textColorClass = 'text-white';
  } else if (theme === 'light') {
    textColorClass = 'text-gray-800';
  } else {
    textColorClass = 'text-gray-200';
  }
  
  return (
    <TouchableOpacity
      className={`flex-row items-center p-4 rounded-lg mb-4 border ${bgBorderClasses}`}
      onPress={() => onSelect(theme)}
    >
      <Text className="text-2xl mr-3">{icon}</Text>
      <Text className={`text-lg font-medium ${textColorClass}`}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};
