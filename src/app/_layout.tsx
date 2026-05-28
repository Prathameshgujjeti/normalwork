import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { useColorScheme } from 'react-native';
import * as Device from 'expo-device';
import '../global.css';

import { scheduleReminderNotification } from '../services/notifications/notificationService';
import { CustomDialog } from '../components/ui/CustomDialog';
import { useDialogStore } from '../store/dialogStore';

export { ErrorBoundary } from 'expo-router';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const showDialog = useDialogStore((state) => state.showDialog);

  useEffect(() => {
    async function checkDeviceSecurity() {
      if (!Device.isDevice) return; // Skip for simulators/emulators
      try {
        const isRooted = await Device.isRootedExperimentalAsync();
        if (isRooted) {
          showDialog({
            type: 'warning',
            title: 'Security Warning',
            message: 'This device appears to be jailbroken or rooted. Using this app on a compromised device poses a security risk to your learning data.',
            buttons: [{ text: 'I Understand', style: 'default' }]
          });
        }
      } catch (error) {
        console.warn('Root detection check failed', error);
      }
    }
    
    checkDeviceSecurity();
    
    // Reset the 24 hour inactivity reminder every time the app opens
    scheduleReminderNotification();
  }, []);

  const headerOptions = {
    headerShown: true,
    headerStyle: { backgroundColor: isDark ? '#0f172a' : '#ffffff' },
    headerTintColor: isDark ? '#f8fafc' : '#0f172a',
    headerTitleStyle: { fontWeight: '700' as any },
  };

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="course/[id]"
          options={{
            ...headerOptions,
            headerTitle: 'Course Details',
          }}
        />
        <Stack.Screen
          name="course/webview/[id]"
          options={{
            ...headerOptions,
            headerTitle: 'Interactive Classroom',
          }}
        />
      </Stack>
      <CustomDialog />
    </>
  );
}
