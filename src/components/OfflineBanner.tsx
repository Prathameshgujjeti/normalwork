import React from 'react';
import { View, Text } from 'react-native';
import { WifiOff } from 'lucide-react-native';
import { useOfflineStatus } from '../hooks/useOfflineStatus';

export function OfflineBanner() {
  const isOffline = useOfflineStatus();

  if (!isOffline) return null;

  return (
    <View className="bg-red-500/95 py-2.5 px-4 flex-row items-center justify-center space-x-2 absolute top-0 left-0 right-0 z-50 shadow-md">
      <WifiOff size={16} color="white" />
      <Text className="text-white text-xs font-semibold tracking-wide text-center">
        Offline Mode: Viewing Cached Content
      </Text>
    </View>
  );
}
