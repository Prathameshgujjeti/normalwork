import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCourseStore } from '../../../store/courseStore';
import { CourseWebView } from '../../../features/webview/CourseWebView';
import { mmkvStorage } from '../../../services/storage/mmkvStore';

export default function CourseWebviewScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { courses, enrolled } = useCourseStore();

  const course = courses.find((c) => c.id === id);
  const isEnrolled = enrolled.includes(id);

  const [initialProgress, setInitialProgress] = useState<number | null>(null);

  useEffect(() => {
    const loadInitialProgress = async () => {
      if (course) {
        const prog = await mmkvStorage.get<number>(`course_progress_${course.id}`);
        setInitialProgress(prog || 0);
      }
    };
    loadInitialProgress();
  }, [course]);

  if (!course) {
    return (
      <View className="flex-1 justify-center items-center bg-slate-50 dark:bg-slate-900 px-6">
        <Text className="text-sm font-bold text-slate-500">Course not found</Text>
        <TouchableOpacity
          onPress={() => router.canGoBack() ? router.back() : router.replace('/')}
          className="mt-4 bg-sky-500 px-6 py-2 rounded-xl"
        >
          <Text className="text-white font-bold text-sm">Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Double check enrollment safety guard
  if (!isEnrolled) {
    return (
      <View className="flex-1 justify-center items-center bg-slate-50 dark:bg-slate-900 px-6">
        <Text className="text-sm font-bold text-slate-500 text-center">
          You must enroll in this course to access the classroom sandbox.
        </Text>
        <TouchableOpacity
          onPress={() => router.replace(`/course/${course.id}`)}
          className="mt-4 bg-sky-500 px-6 py-2.5 rounded-xl"
        >
          <Text className="text-white font-bold text-sm">Go to Enrollment</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleProgressUpdate = async (progress: number) => {
    // Save progress updates to async storage for persistent stats calculations
    await mmkvStorage.set(`course_progress_${course.id}`, progress);
  };

  return (
    <View className="flex-1 bg-slate-50 dark:bg-slate-900">
      <View className="bg-white dark:bg-slate-800 px-4 py-3 border-b border-slate-100 dark:border-slate-700/50">
        <Text numberOfLines={1} className="text-sm font-extrabold text-slate-800 dark:text-white">
          {course.title}
        </Text>
        <Text className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
          WebView Communications Bridge Active
        </Text>
      </View>
      {initialProgress !== null && (
        <CourseWebView course={course} initialProgress={initialProgress} onProgressUpdate={handleProgressUpdate} />
      )}
    </View>
  );
}
