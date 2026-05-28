import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCourseStore } from '../../store/courseStore';
import { useDialogStore } from '../../store/dialogStore';
import { Image } from 'expo-image';
import { Star, Clock, BookOpen, Users, Bookmark, GraduationCap, ChevronLeft } from 'lucide-react-native';

export default function CourseDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { courses, bookmarks, enrolled, toggleBookmark, enrollInCourse } = useCourseStore();

  // Find course details
  const course = courses.find((c) => c.id === id);

  if (!course) {
    return (
      <View className="flex-1 justify-center items-center bg-slate-50 dark:bg-slate-900 px-6">
        <Text className="text-base text-slate-500 text-center font-bold">
          Course not found
        </Text>
        <TouchableOpacity
          onPress={() => router.canGoBack() ? router.back() : router.replace('/')}
          className="mt-4 bg-sky-500 px-6 py-2.5 rounded-xl"
        >
          <Text className="text-white font-bold text-sm">Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isBookmarked = bookmarks.includes(course.id);
  const isEnrolled = enrolled.includes(course.id);

  const handleEnroll = () => {
    if (isEnrolled) {
      // Direct navigation to Web Classroom WebView if already enrolled
      router.push(`/course/webview/${course.id}`);
    } else {
      // Trigger enrollment in store
      enrollInCourse(course.id);
      useDialogStore.getState().showDialog({
        type: 'success',
        title: 'Enrollment complete',
        message: "You have enrolled in the course successfully! Let's start studying.",
        buttons: [
          { text: 'Later', style: 'cancel' },
          { 
            text: 'Start Study', 
            onPress: () => router.push(`/course/webview/${course.id}`) 
          }
        ]
      });
    }
  };

  return (
    <View className="flex-1 bg-slate-50 dark:bg-slate-900">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Banner Image */}
        <Image
          source={{ uri: course.thumbnail }}
          style={{ width: '100%', height: 224 }}
          className="bg-slate-200 dark:bg-slate-800"
          contentFit="cover"
        />

        {/* Content Box */}
        <View className="px-6 py-6 bg-slate-50 dark:bg-slate-900 -mt-6 rounded-t-3xl flex-1">
          {/* Header Row */}
          <View className="flex-row justify-between items-center mb-3">
            <Text className="bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
              {course.category}
            </Text>
            <View className="flex-row items-center space-x-1">
              <Star size={16} color="#f59e0b" fill="#f59e0b" />
              <Text className="text-sm font-bold text-slate-800 dark:text-white ml-0.5">
                {course.rating}
              </Text>
            </View>
          </View>

          {/* Title */}
          <Text className="text-xl font-black text-slate-800 dark:text-white leading-7 mb-4">
            {course.title}
          </Text>

          {/* Metrics Grid */}
          <View className="flex-row bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-slate-700/50 shadow-sm justify-between mb-6">
            <View className="items-center flex-1 border-r border-slate-100 dark:border-slate-700/40">
              <BookOpen size={16} className="text-slate-400" />
              <Text className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-medium">Lessons</Text>
              <Text className="text-sm font-black text-slate-800 dark:text-white mt-0.5">{course.lessonsCount}</Text>
            </View>
            <View className="items-center flex-1 border-r border-slate-100 dark:border-slate-700/40">
              <Clock size={16} className="text-slate-400" />
              <Text className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-medium">Duration</Text>
              <Text className="text-sm font-black text-slate-800 dark:text-white mt-0.5">{course.duration}</Text>
            </View>
            <View className="items-center flex-1">
              <Users size={16} className="text-slate-400" />
              <Text className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-medium">Students</Text>
              <Text className="text-sm font-black text-slate-800 dark:text-white mt-0.5">{course.studentsCount}</Text>
            </View>
          </View>

          {/* Instructor Details Card */}
          <View className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-slate-700/50 shadow-sm mb-6">
            <Text className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">
              Your Instructor
            </Text>
            <View className="flex-row items-center">
              <Image
                source={{ uri: course.instructor.avatar }}
                style={{ width: 48, height: 48, borderRadius: 24 }}
                className="mr-3.5 bg-slate-100 dark:bg-slate-700"
                contentFit="cover"
              />
              <View>
                <Text className="text-sm font-extrabold text-slate-800 dark:text-white">
                  {course.instructor.name}
                </Text>
                <Text className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {course.instructor.email}
                </Text>
              </View>
            </View>
          </View>

          {/* Description Section */}
          <View className="mb-6">
            <Text className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
              Course Overview
            </Text>
            <Text className="text-sm text-slate-600 dark:text-slate-400 leading-6">
              {course.description}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Action Footer Navigation bar */}
      <View className="bg-white dark:bg-slate-850 px-6 py-4 flex-row items-center justify-between border-t border-slate-100 dark:border-slate-800 shadow-lg">
        {/* Price Tag */}
        <View className="mr-6">
          <Text className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            Total Price
          </Text>
          <Text className="text-xl font-black text-sky-500 mt-0.5">
            ${course.price}
          </Text>
        </View>

        {/* Buttons Box */}
        <View className="flex-1 flex-row space-x-3">
          {/* Bookmark Button */}
          <TouchableOpacity
            onPress={() => toggleBookmark(course.id)}
            activeOpacity={0.7}
            className="border border-slate-200 dark:border-slate-700 p-3.5 rounded-xl justify-center items-center active:bg-slate-100 mr-2"
          >
            <Bookmark
              size={18}
              color={isBookmarked ? '#0ea5e9' : '#94a3b8'}
              fill={isBookmarked ? '#0ea5e9' : 'transparent'}
            />
          </TouchableOpacity>

          {/* Main Action Button */}
          <TouchableOpacity
            onPress={handleEnroll}
            activeOpacity={0.8}
            className="flex-1 bg-sky-500 active:bg-sky-600 rounded-xl py-3.5 items-center justify-center flex-row space-x-2 shadow-md shadow-sky-500/20"
          >
            <GraduationCap size={18} color="white" />
            <Text className="text-white font-bold text-sm">
              {isEnrolled ? 'Enter Classroom' : 'Enroll Now'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
