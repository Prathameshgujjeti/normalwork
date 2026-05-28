import React from 'react';
import { View, Text, TouchableOpacity, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { Star, Clock, Bookmark } from 'lucide-react-native';
import { Course } from '../../../store/courseStore';
import { useRouter } from 'expo-router';

import Animated, { FadeInDown } from 'react-native-reanimated';

interface CourseCardProps {
  course: Course;
  isBookmarked: boolean;
  onToggleBookmark: (courseId: string) => void;
  index?: number;
}

export const CourseCard = React.memo(({ course, isBookmarked, onToggleBookmark, index = 0 }: CourseCardProps) => {
  const router = useRouter();

  return (
    <Animated.View entering={FadeInDown.delay(index * 100).springify().damping(12)}>
      <Pressable
        onPress={() => router.push(`/course/${course.id}`)}
        className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden mb-4 border border-slate-100 dark:border-slate-700/50 shadow-sm flex-row p-3 active:opacity-80"
      >
      {/* Thumbnail */}
      <Image
        source={{ uri: course.thumbnail }}
        style={{ width: 96, height: 96, borderRadius: 12 }}
        className="bg-slate-100 dark:bg-slate-700"
        contentFit="cover"
        transition={200}
      />

      {/* Info Container */}
      <View className="flex-1 pl-3 justify-between">
        <View>
          {/* Header row with Category and Bookmark */}
          <View className="flex-row justify-between items-center mb-1">
            <Text className="bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              {course.category}
            </Text>
            <View
              onStartShouldSetResponder={() => true}
              onResponderRelease={(e) => {
                e.stopPropagation();
                onToggleBookmark(course.id);
              }}
              className="p-2 -m-1"
            >
              <Bookmark
                size={18}
                color={isBookmarked ? '#0ea5e9' : '#94a3b8'}
                fill={isBookmarked ? '#0ea5e9' : 'transparent'}
              />
            </View>
          </View>

          {/* Title */}
          <Text 
            numberOfLines={2} 
            className="text-slate-800 dark:text-white font-bold text-sm leading-5 mb-1.5"
          >
            {course.title}
          </Text>

          {/* Instructor Row */}
          <View className="flex-row items-center mb-1.5">
            <Image
              source={{ uri: course.instructor.avatar }}
              style={{ width: 16, height: 16, borderRadius: 8 }}
              className="mr-1.5 bg-slate-100 dark:bg-slate-700"
              contentFit="cover"
            />
            <Text className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              By {course.instructor.name}
            </Text>
          </View>
        </View>

        {/* Stats Row */}
        <View className="flex-row items-center justify-between border-t border-slate-50 dark:border-slate-700/30 pt-1.5">
          <View className="flex-row items-center">
            <View className="flex-row items-center mr-3">
              <Star size={11} color="#f59e0b" fill="#f59e0b" />
              <Text className="text-[11px] font-bold text-slate-700 dark:text-slate-300 ml-0.5">
                {course.rating}
              </Text>
            </View>
            <View className="flex-row items-center">
              <Clock size={11} color="#64748b" />
              <Text className="text-[11px] font-medium text-slate-500 dark:text-slate-400 ml-0.5">
                {course.duration}
              </Text>
            </View>
          </View>
          <Text className="text-xs font-black text-sky-500">
            ${course.price}
          </Text>
        </View>
      </View>
    </Pressable>
    </Animated.View>
  );
});

CourseCard.displayName = 'CourseCard';
