import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ThemeMode } from '@/src/core/store/themeStore';

type Props = {
  themeMode: ThemeMode;
  cardBgColor: string;
};

const HeaderRightIcons: React.FC<Props> = ({ themeMode, cardBgColor }) => {
  const router = useRouter();

  return (
    <View style={{ flexDirection: 'row' }}>
      <TouchableOpacity
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: cardBgColor,
          alignItems: 'center',
          justifyContent: 'center',
        }}
        onPress={() => router.push('/settings')}
      >
        <Ionicons
          name="settings-outline"
          size={20}
          color={themeMode === 'light' ? '#111827' : '#FFFFFF'}
        />
      </TouchableOpacity>
      <TouchableOpacity
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: cardBgColor,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons
          name="notifications-outline"
          size={20}
          color={themeMode === 'light' ? '#111827' : '#FFFFFF'}
        />
      </TouchableOpacity>
    </View>
  );
};

export default HeaderRightIcons;
