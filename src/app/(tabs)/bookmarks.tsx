import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { LegendList } from '@legendapp/list';
import { useCourseStore } from '../../store/courseStore';
import { CourseCard } from '../../features/courses/components/CourseCard';
import { Bookmark, Sparkles } from 'lucide-react-native';

export default function BookmarksScreen() {
  const { courses, bookmarks, toggleBookmark } = useCourseStore();

  // Find course details corresponding to bookmark IDs
  const bookmarkedCourses = courses.filter((course) => bookmarks.includes(course.id));

  return (
    <View className="flex-1 bg-slate-50 dark:bg-slate-900 px-4 pt-4">
      {bookmarkedCourses.length === 0 ? (
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center' }}
          className="px-6"
        >
          <View className="bg-slate-100 dark:bg-slate-800 p-6 rounded-full mb-4">
            <Bookmark size={40} className="text-slate-400 dark:text-slate-500" />
          </View>
          <Text className="text-lg font-black text-slate-800 dark:text-white text-center">
            No Bookmarked Courses
          </Text>
          <Text className="text-sm text-slate-500 dark:text-slate-400 text-center mt-2 leading-5">
            Explore the catalog and bookmark courses you are interested in. They will show up here for quick offline access!
          </Text>
        </ScrollView>
      ) : (
        <LegendList
          data={bookmarkedCourses}
          renderItem={({ item }) => (
            <CourseCard
              course={item}
              isBookmarked={true}
              onToggleBookmark={toggleBookmark}
            />
          )}
          keyExtractor={(item) => item.id}
          estimatedItemSize={120}
          contentContainerStyle={{ paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}
