import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert, useColorScheme, Switch } from 'react-native';
import { useAuthStore } from '../../store/authStore';
import { useCourseStore, Course } from '../../store/courseStore';
import { useDialogStore } from '../../store/dialogStore';
import { mmkvStorage } from '../../services/storage/mmkvStore';
import { Image } from 'expo-image';
import { LogOut, BookOpen, Award, CheckCircle, Camera, UploadCloud, Edit2, Settings, Fingerprint } from 'lucide-react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';

// Beautiful pre-selected avatars for choice
const AVATAR_OPTIONS = [
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
];

export default function ProfileScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const { user, logout, updateProfileAvatar, syncStats } = useAuthStore();
  const { courses, enrolled } = useCourseStore();
  
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [courseProgressMap, setCourseProgressMap] = useState<Record<string, number>>({});
  const [biometricEnabled, setBiometricEnabled] = useState(false);

  // Filter courses that user has enrolled in
  const enrolledCourses = courses.filter((c) => enrolled.includes(c.id));

  // Calculate average progress from async storage
  const calculateStats = () => {
    if (enrolled.length === 0) return { count: 0, average: 0 };
    let totalProgress = 0;
    enrolled.forEach((courseId) => {
      totalProgress += courseProgressMap[courseId] || 0;
    });
    const average = Math.round(totalProgress / enrolled.length);
    return { count: enrolled.length, average };
  };

  const { count: enrolledCount, average: averageProgress } = calculateStats();

  // Load course progress from async storage when profile screen comes into focus
  useFocusEffect(
    useCallback(() => {
      const loadProgress = async () => {
        const progressMap: Record<string, number> = {};
        await Promise.all(
          enrolled.map(async (courseId) => {
            const prog = await mmkvStorage.get<number>(`course_progress_${courseId}`);
            progressMap[courseId] = prog || 0;
          })
        );
        setCourseProgressMap(progressMap);

        const bioEnabled = await mmkvStorage.get<boolean>('biometric_enabled');
        setBiometricEnabled(!!bioEnabled);
      };
      loadProgress();
    }, [enrolled])
  );

  // Sync calculated metrics to auth store
  useEffect(() => {
    syncStats(enrolledCount, averageProgress);
  }, [enrolledCount, averageProgress]);


  const handleLogout = () => {
    useDialogStore.getState().showDialog({
      type: 'warning',
      title: 'Log Out',
      message: 'Are you sure you want to sign out of your session?',
      buttons: [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Log Out', style: 'destructive', onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        } },
      ]
    });
  };

  const selectAvatar = (url: string) => {
    updateProfileAvatar(url);
    setShowAvatarPicker(false);
    useDialogStore.getState().showDialog({
      type: 'success',
      title: 'Success',
      message: 'Profile picture updated successfully!'
    });
  };

  const pickImageFromSystem = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (permissionResult.granted === false) {
        useDialogStore.getState().showDialog({
          type: 'error',
          title: 'Permission Denied',
          message: 'You need to grant camera roll permissions to upload a custom photo.'
        });
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const sourceUri = result.assets[0].uri;
        
        // On web or environments where FileSystem is limited, documentDirectory is null.
        // We bypass the TypeScript error by casting it, and check if it actually exists.
        const docDir = (FileSystem as any).documentDirectory;
        
        if (docDir) {
          // Save to document directory so it persists across native app reloads
          const filename = sourceUri.split('/').pop() || 'avatar.jpg';
          const destUri = `${docDir}${filename}`;
          
          await FileSystem.copyAsync({
            from: sourceUri,
            to: destUri
          });

          selectAvatar(destUri);
        } else {
          // On Web, simply use the generated URI (blob/data URL)
          selectAvatar(sourceUri);
        }
      }
    } catch (error) {
      console.warn('Error picking image:', error);
    }
  };

  const toggleBiometric = async (value: boolean) => {
    setBiometricEnabled(value);
    await mmkvStorage.set('biometric_enabled', value);
  };

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-900">
      <View className="p-6">
        
        {/* User Card Header */}
        <View className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-100 dark:border-slate-700/50 shadow-sm items-center mb-6">
          <View className="items-center relative">
            <TouchableOpacity 
              activeOpacity={0.8}
              onPress={() => setShowAvatarPicker(!showAvatarPicker)}
              className="relative"
            >
              <Image
                source={{ uri: user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150' }}
                style={{ width: 96, height: 96, borderRadius: 48, borderWidth: 4, borderColor: 'rgba(14, 165, 233, 0.2)' }}
                className="bg-slate-100 dark:bg-slate-700"
                contentFit="cover"
              />
              {/* Edit Icon Overlay */}
              <View className="absolute bottom-0 right-0 bg-sky-500 rounded-full p-2 border-2 border-white dark:border-slate-800">
                <Edit2 size={14} color="white" />
              </View>
            </TouchableOpacity>
          </View>

          {/* Avatar Options Selector Sheet */}
          {showAvatarPicker && (
            <View className="mt-5 items-center w-full">
              <TouchableOpacity
                onPress={pickImageFromSystem}
                className="bg-sky-50 dark:bg-sky-950/30 border border-sky-100 dark:border-sky-800/50 py-3 rounded-xl flex-row items-center justify-center space-x-2 w-full mb-4"
              >
                <UploadCloud size={16} className="text-sky-500" />
                <Text className="text-sky-600 dark:text-sky-400 font-bold text-xs">
                  Upload from Device Gallery
                </Text>
              </TouchableOpacity>

              <Text className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">
                Or Choose a Preset
              </Text>
              <View className="flex-row space-x-3">
                {AVATAR_OPTIONS.map((url, idx) => (
                  <TouchableOpacity
                    key={`av-${idx}`}
                    onPress={() => selectAvatar(url)}
                    className="border border-slate-200 dark:border-slate-700 rounded-full p-0.5"
                  >
                    <Image source={{ uri: url }} style={{ width: 40, height: 40, borderRadius: 20 }} />
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          <Text className="text-lg font-black text-slate-800 dark:text-white mt-4">
            {user?.username || 'Learner'}
          </Text>
          <Text className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            {user?.email || 'learner@minilms.com'}
          </Text>
        </View>

        {/* Stats Grid Dashboard */}
        <View className="flex-row mb-6">
          <View className="flex-1 bg-white dark:bg-slate-800 rounded-2xl p-4 mr-3 border border-slate-100 dark:border-slate-700/50 shadow-sm flex-row items-center">
            <View className="bg-sky-500/10 p-3 rounded-xl mr-3">
              <BookOpen size={20} className="text-sky-500" />
            </View>
            <View>
              <Text className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Enrolled
              </Text>
              <Text className="text-base font-black text-slate-800 dark:text-white mt-0.5">
                {enrolledCount} {enrolledCount === 1 ? 'Course' : 'Courses'}
              </Text>
            </View>
          </View>

          <View className="flex-1 bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-slate-700/50 shadow-sm flex-row items-center">
            <View className="bg-emerald-500/10 p-3 rounded-xl mr-3">
              <Award size={20} className="text-emerald-500" />
            </View>
            <View>
              <Text className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Progress
              </Text>
              <Text className="text-base font-black text-slate-800 dark:text-white mt-0.5">
                {averageProgress}% Avg
              </Text>
            </View>
          </View>
        </View>

        {/* Enrolled Courses list */}
        <View className="mb-6">
          <Text className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 px-1">
            My Enrolled Classrooms
          </Text>

          {enrolledCourses.length === 0 ? (
            <View className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700/50 shadow-sm items-center">
              <Text className="text-xs text-slate-400 dark:text-slate-500 text-center">
                You haven't enrolled in any courses yet.
              </Text>
            </View>
          ) : (
            enrolledCourses.map((course) => {
              const progress = courseProgressMap[course.id] || 0;
              return (
                <TouchableOpacity
                  key={`enr-${course.id}`}
                  activeOpacity={0.8}
                  onPress={() => router.push(`/course/webview/${course.id}`)}
                  className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-slate-700/50 shadow-sm mb-3 flex-row items-center justify-between"
                >
                  <View className="flex-1 pr-4">
                    <Text numberOfLines={1} className="text-sm font-bold text-slate-800 dark:text-white">
                      {course.title}
                    </Text>
                    <Text className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                      {course.lessonsCount} lessons by {course.instructor.name}
                    </Text>
                    {/* Tiny Progress Indicator */}
                    <View className="flex-row items-center mt-3">
                      <View className="flex-1 bg-slate-100 dark:bg-slate-700 h-1.5 rounded-full mr-2 overflow-hidden">
                        <View
                          className="bg-emerald-500 h-full rounded-full"
                          style={{ width: `${progress}%` }}
                        />
                      </View>
                      <Text className="text-[10px] font-bold text-emerald-500">{progress}%</Text>
                    </View>
                  </View>
                  <CheckCircle size={20} className={progress === 100 ? "text-emerald-500" : "text-slate-300 dark:text-slate-600"} />
                </TouchableOpacity>
              );
            })
          )}
        </View>

        {/* Settings Section */}
        <View className="mb-8">
          <Text className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 px-1">
            Settings
          </Text>
          <View className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm overflow-hidden">
            
            <View className="flex-row items-center justify-between p-4 border-b border-slate-100 dark:border-slate-700/50">
              <View className="flex-row items-center space-x-3">
                <View className="bg-sky-50 dark:bg-sky-500/10 p-2 rounded-lg">
                  <Fingerprint size={18} className="text-sky-500" />
                </View>
                <View>
                  <Text className="text-sm font-bold text-slate-800 dark:text-white">Biometric Login</Text>
                  <Text className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Use fingerprint or face to sign in</Text>
                </View>
              </View>
              <Switch
                value={biometricEnabled}
                onValueChange={toggleBiometric}
                trackColor={{ false: isDark ? '#334155' : '#cbd5e1', true: '#0ea5e9' }}
                thumbColor={'#ffffff'}
                ios_backgroundColor={isDark ? '#334155' : '#cbd5e1'}
              />
            </View>

          </View>
        </View>

        {/* Action Logout Button */}
        <TouchableOpacity
          onPress={handleLogout}
          className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 py-3.5 px-4 rounded-xl flex-row items-center justify-center space-x-2 active:bg-red-100 dark:active:bg-red-950/40"
        >
          <LogOut size={16} className="text-red-500" />
          <Text className="text-red-600 dark:text-red-400 font-bold text-sm">
            Sign Out Session
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
