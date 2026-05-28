import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useRouter } from 'expo-router';
import { useAuthStore } from '../../store/authStore';
import { useDialogStore } from '../../store/dialogStore';
import { UserPlus, User, Mail, Lock, Eye, EyeOff } from 'lucide-react-native';

const registerSchema = z.object({
  username: z.string().min(3, { message: 'Username must be at least 3 characters' }),
  email: z.string().email({ message: 'Please enter a valid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
});

type RegisterSchemaType = z.infer<typeof registerSchema>;

export default function RegisterScreen() {
  const router = useRouter();
  const { register, isLoading, error, clearError } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<RegisterSchemaType>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    clearError();
  }, []);

  const onSubmit = async (data: RegisterSchemaType) => {
    // 1. Trigger registration
    const registerSuccess = await register(data.username, data.email, data.password);
    
    if (registerSuccess) {
      useDialogStore.getState().showDialog({
        type: 'success',
        title: 'Signup Complete',
        message: 'Account created! Please login to continue.'
      });
      router.replace('/(auth)/login');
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
          <View className="items-center mb-8">
            <View className="bg-sky-500/10 p-4 rounded-3xl mb-4 border border-sky-500/20">
              <UserPlus size={40} className="text-sky-500" />
            </View>
            <Text className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
              Create Account
            </Text>
            <Text className="text-sm text-slate-500 dark:text-slate-400 mt-2 text-center">
              Join Mini LMS Pro and start learning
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

            {/* Username Input */}
            <View className="mb-4">
              <Text className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">
                Username
              </Text>
              <Controller
                control={control}
                name="username"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View className="flex-row items-center border border-slate-200 dark:border-slate-700 rounded-xl px-3 bg-slate-50 dark:bg-slate-900/50 focus-within:border-sky-500">
                    <View className="w-8 items-center justify-center mr-1">
                      <User size={16} className="text-slate-400" />
                    </View>
                    <TextInput
                      className="flex-1 py-3 text-slate-800 dark:text-slate-100 text-sm"
                      placeholder="Choose a username"
                      placeholderTextColor="#94a3b8"
                      onBlur={onBlur}
                      onChangeText={onChange}
                      value={value}
                      autoCapitalize="none"
                    />
                  </View>
                )}
              />
              {errors.username && (
                <Text className="text-xs text-red-500 mt-1.5 ml-1 font-medium">
                  {errors.username.message}
                </Text>
              )}
            </View>

            {/* Email Input */}
            <View className="mb-4">
              <Text className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-2">
                Email Address
              </Text>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <View className="flex-row items-center border border-slate-200 dark:border-slate-700 rounded-xl px-3 bg-slate-50 dark:bg-slate-900/50 focus-within:border-sky-500">
                    <View className="w-8 items-center justify-center mr-1">
                      <Mail size={16} className="text-slate-400" />
                    </View>
                    <TextInput
                      className="flex-1 py-3 text-slate-800 dark:text-slate-100 text-sm"
                      placeholder="name@example.com"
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
              {errors.email && (
                <Text className="text-xs text-red-500 mt-1.5 ml-1 font-medium">
                  {errors.email.message}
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
                <Text className="text-white font-bold text-sm">Sign Up</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Redirect to Login link */}
          <View className="flex-row justify-center mt-6">
            <Text className="text-sm text-slate-500 dark:text-slate-400">
              Already have an account?{' '}
            </Text>
            <Link href="/(auth)/login" asChild>
              <TouchableOpacity>
                <Text className="text-sm text-sky-500 font-bold">Sign In</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
