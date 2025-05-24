import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useThemeStore, ThemeMode } from '../../../core/store/themeStore';

interface ThemeSwitcherProps {
  containerClassName?: string;
}

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({
  containerClassName = '',
}) => {
  const { t } = useTranslation();
  const { themeMode, setThemeMode } = useThemeStore();
  
  // Container classes
  let containerClasses = 'flex-row rounded-lg overflow-hidden border';
  if (themeMode === 'light') {
    containerClasses += ' border-gray-200';
  } else {
    containerClasses += ' border-gray-700';
  }
  if (containerClassName) {
    containerClasses += ` ${containerClassName}`;
  }
  
  // Theme option classes
  const getOptionClasses = (mode: ThemeMode) => {
    let classes = 'py-2 px-3 flex-1 items-center justify-center';
    
    if (mode === themeMode) {
      classes += ' bg-primary';
      classes += ' text-white';
    } else {
      if (themeMode === 'light') {
        classes += ' bg-gray-100';
        classes += ' text-gray-800';
      } else if (themeMode === 'dark') {
        classes += ' bg-gray-800';
        classes += ' text-gray-200';
      } else {
        classes += ' bg-gray-900';
        classes += ' text-gray-200';
      }
    }
    
    return classes;
  };
  
  // Text classes
  const getTextClasses = (mode: ThemeMode) => {
    let classes = 'text-sm font-medium';
    
    if (mode === themeMode) {
      classes += ' text-white';
    } else {
      if (themeMode === 'light') {
        classes += ' text-gray-800';
      } else {
        classes += ' text-gray-200';
      }
    }
    
    return classes;
  };
  
  return (
    <View className={containerClasses}>
      <TouchableOpacity
        className={getOptionClasses('light')}
        onPress={() => setThemeMode('light')}
      >
        <Text className={getTextClasses('light')}>{t('common.light')}</Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        className={getOptionClasses('dark')}
        onPress={() => setThemeMode('dark')}
      >
        <Text className={getTextClasses('dark')}>{t('common.dark')}</Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        className={getOptionClasses('night')}
        onPress={() => setThemeMode('night')}
      >
        <Text className={getTextClasses('night')}>{t('common.night')}</Text>
      </TouchableOpacity>
    </View>
  );
};
