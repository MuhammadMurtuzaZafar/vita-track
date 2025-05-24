import React from 'react';
import { TouchableOpacity, Text } from 'react-native';
import { Language } from '../../../core/store/languageStore';

interface LanguageOptionProps {
  language: Language;
  selectedLanguage: Language;
  label: string;
  flag: string;
  onSelect: (language: Language) => void;
}

export const LanguageOption: React.FC<LanguageOptionProps> = ({
  language,
  selectedLanguage,
  label,
  flag,
  onSelect,
}) => {
  // Determine background and border classes based on selection
  const bgBorderClasses = selectedLanguage === language
    ? 'bg-primary border-primary'
    : 'bg-gray-100 border-gray-200';
  
  // Determine text color based on selection
  const textColorClass = selectedLanguage === language
    ? 'text-white'
    : 'text-gray-800';
  
  return (
    <TouchableOpacity
      className={`flex-row items-center p-4 rounded-lg mb-4 border ${bgBorderClasses}`}
      onPress={() => onSelect(language)}
    >
      <Text className="text-2xl mr-3">{flag}</Text>
      <Text className={`text-lg font-medium ${textColorClass}`}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};
