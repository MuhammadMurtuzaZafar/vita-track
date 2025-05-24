import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useLanguageStore, Language } from '../../../core/store/languageStore';
import { useThemeStore } from '../../../core/store/themeStore';

interface LanguageSelectorProps {
  containerClassName?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  containerClassName = '',
}) => {
  const { t, i18n } = useTranslation();
  const { language, setLanguage } = useLanguageStore();
  const themeMode = useThemeStore((state) => state.themeMode);
  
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
  
  // Language option classes
  const getOptionClasses = (lang: Language) => {
    let classes = 'py-2 px-3 flex-1 items-center justify-center';
    
    if (lang === language) {
      classes += ' bg-primary';
    } else {
      // Set background based on theme mode
      let bgClass = ' bg-gray-100'; // Default for light mode
      
      if (themeMode === 'dark') {
        bgClass = ' bg-gray-800';
      } else if (themeMode === 'night') {
        bgClass = ' bg-gray-900';
      }
      
      classes += bgClass;
    }
    
    return classes;
  };
  
  // Text classes
  const getTextClasses = (lang: Language) => {
    let classes = 'text-sm font-medium';
    
    if (lang === language) {
      classes += ' text-white';
    } else {
      // Set text color based on theme mode
      classes += themeMode === 'light' ? ' text-gray-800' : ' text-gray-200';
    }
    
    return classes;
  };
  
  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    i18n.changeLanguage(lang);
  };
  
  return (
    <View className={containerClasses}>
      <TouchableOpacity
        className={getOptionClasses('en')}
        onPress={() => handleLanguageChange('en')}
      >
        <Text className={getTextClasses('en')}>🇬🇧 {t('common.english')}</Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        className={getOptionClasses('de')}
        onPress={() => handleLanguageChange('de')}
      >
        <Text className={getTextClasses('de')}>🇩🇪 {t('common.german')}</Text>
      </TouchableOpacity>
    </View>
  );
};
