import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { router } from 'expo-router';

import { getSecureItem } from '../services/storage/secureStore';

export default function IndexScreen() {
  useEffect(() => {
    async function resolveInitialRoute() {
      const token = await getSecureItem('accessToken');
      if (token) {
        router.replace('/home');
      } else {
        router.replace('/login');
      }
    }

    resolveInitialRoute();
  }, []);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffffff' }}>
      <ActivityIndicator size="large" color="#0284c7" />
    </View>
  );
}
