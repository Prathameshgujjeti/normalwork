import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useRouter } from 'expo-router';
import { useAuthStore } from '../../store/authStore';
import { useDialogStore } from '../../store/dialogStore';
import { Shield, Mail, Lock, Fingerprint, Eye, EyeOff } from 'lucide-react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { mmkvStorage } from '../../services/storage/mmkvStore';

const loginSchema = z.object({
  usernameOrEmail: z.string().min(3, { message: 'Username or Email is too short' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
});

type LoginSchemaType = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const router = useRouter();
  const { login, isLoading, error, clearError } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<LoginSchemaType>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      usernameOrEmail: '',
      password: '',
    },
  });

  useEffect(() => {
    // Clear any residual store errors on mount
    clearError();
    // Check if biometric is enabled
    const checkBiometricSettings = async () => {
      const isEnabled = await mmkvStorage.get<boolean>('biometric_enabled');
      setBiometricEnabled(!!isEnabled);
    };
    checkBiometricSettings();
  }, []);

  const onSubmit = async (data: LoginSchemaType) => {
    const success = await login(data.usernameOrEmail, data.password);
    if (success) {
      router.replace('/home');
    }
  };

  const handleBiometricAuth = async () => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (!hasHardware || !isEnrolled) {
      useDialogStore.getState().showDialog({
        type: 'warning',
        title: 'Biometrics Unavailable',
        message: 'Biometric authentication is not set up on this device.'
      });
      return;
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Authenticate to access Mini LMS Pro',
      fallbackLabel: 'Use password',
    });

    if (result.success) {
      // In a real app with a backend, you'd exchange a secure token or verify a signature here.
      // For this assignment, we will bypass the password check if biometrics succeed.
      // We'll just login with a test account as a demonstration.
      const success = await login('testuser12345', 'password123');
      if (success) router.replace('/home');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-slate-50 dark:bg-slate-900"
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View className="flex-1 justify-center px-6 py-12">
          {/* Header Banner */}
          <View className="items-center mb-10">
            <View className="bg-sky-500/10 p-4 rounded-3xl mb-4 border border-sky-500/20">
              <Shield size={40} className="text-sky-500" />
            </View>
            <Text className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
              Mini LMS Pro
            </Text>
            <Text className="text-sm text-slate-500 dark:text-slate-400 mt-2 text-center">
              Please enter your details to sign in
            </Text>
          </View>

          {/* Form Container */}
          <View className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700/50">
            
            {/* Store Error Banner */}
            {error && (
              <View className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl p-3 mb-5">
                <Text className="text-xs text-red-600 dark:text-red-400 font-medium text-center">
                  {error}
                </Text>
              </View>
            )}

            {/* Username/Email Input */}
            <View className="mb-4">
              <Text className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">
                Username or Email
              </Text>
              <Controller
                control={control}
                name="usernameOrEmail"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View className="flex-row items-center border border-slate-200 dark:border-slate-700 rounded-xl px-3 bg-slate-50 dark:bg-slate-900/50 focus-within:border-sky-500">
                    <View className="w-8 items-center justify-center mr-1">
                      <Mail size={16} className="text-slate-400" />
                    </View>
                    <TextInput
                      className="flex-1 py-3 text-slate-800 dark:text-slate-100 text-sm"
                      placeholder="Enter username or email"
                      placeholderTextColor="#94a3b8"
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      autoCapitalize="none"
                      keyboardType="email-address"
                    />
                  </View>
                )}
              />
              {errors.usernameOrEmail && (
                <Text className="text-xs text-red-500 mt-1.5 ml-1 font-medium">
                  {errors.usernameOrEmail.message}
                </Text>
              )}
            </View>

            {/* Password Input */}
            <View className="mb-6">
              <Text className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">
                Password
              </Text>
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View className="flex-row items-center border border-slate-200 dark:border-slate-700 rounded-xl px-3 bg-slate-50 dark:bg-slate-900/50 focus-within:border-sky-500">
                    <View className="w-8 items-center justify-center mr-1">
                      <Lock size={16} className="text-slate-400" />
                    </View>
                    <TextInput
                      className="flex-1 py-3 text-slate-800 dark:text-slate-100 text-sm"
                      placeholder="Password"
                      placeholderTextColor="#94a3b8"
                      secureTextEntry={!showPassword}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      autoCapitalize="none"
                    />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)} className="p-2">
                      {showPassword ? (
                        <EyeOff size={18} className="text-slate-400" />
                      ) : (
                        <Eye size={18} className="text-slate-400" />
                      )}
                    </TouchableOpacity>
                  </View>
                )}
              />
              {errors.password && (
                <Text className="text-xs text-red-500 mt-1.5 ml-1 font-medium">
                  {errors.password.message}
                </Text>
              )}
            </View>

            {/* Action Submit Button */}
            <TouchableOpacity
              onPress={handleSubmit(onSubmit)}
              disabled={isLoading}
              className="bg-sky-500 active:bg-sky-600 rounded-xl py-3.5 items-center shadow-sm flex-row justify-center space-x-2"
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="white" />
              ) : (
                <Text className="text-white font-bold text-sm">Sign In</Text>
              )}
            </TouchableOpacity>

            {/* Biometric Login Button */}
            {biometricEnabled && (
              <TouchableOpacity
                onPress={handleBiometricAuth}
                className="mt-4 bg-slate-100 dark:bg-slate-700 active:bg-slate-200 dark:active:bg-slate-600 rounded-xl py-3.5 items-center shadow-sm flex-row justify-center space-x-2 border border-slate-200 dark:border-slate-600"
              >
                <Fingerprint size={18} className="text-slate-600 dark:text-slate-300" />
                <Text className="text-slate-700 dark:text-slate-200 font-bold text-sm">
                  Login with Biometrics
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Redirect to Register link */}
          <View className="flex-row justify-center mt-6">
            <Text className="text-sm text-slate-500 dark:text-slate-400">
              Don't have an account?{' '}
            </Text>
            <Link href="/(auth)/register" asChild>
              <TouchableOpacity>
                <Text className="text-sm text-sky-500 font-bold">Sign Up</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
