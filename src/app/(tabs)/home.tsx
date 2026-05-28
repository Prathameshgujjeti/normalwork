import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, ActivityIndicator, RefreshControl, ScrollView, TouchableOpacity, useColorScheme, FlatList } from 'react-native';
import { LegendList } from '@legendapp/list';
import { useCourseStore, Course } from '../../store/courseStore';
import { CourseCard } from '../../features/courses/components/CourseCard';
import { useDebounce } from '../../hooks/useDebounce';
import { Search, Sparkles, AlertCircle } from 'lucide-react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';

export default function CourseCatalogScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const {
    courses,
    bookmarks,
    recommendations,
    isLoading,
    error,
    fetchCourses,
    toggleBookmark,
  } = useCourseStore();

  const [searchText, setSearchText] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const debouncedSearchText = useDebounce(searchText, 300);

  // Fetch courses on mount
  useEffect(() => {
    fetchCourses();
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchCourses(true); // force refresh from network
    setIsRefreshing(false);
  };

  const handleToggleBookmark = (courseId: string) => {
    toggleBookmark(courseId, (count) => {
      // Bookmark count milestone logic could go here
    });
  };

  // Filter courses based on search text
  const filteredCourses = courses.filter((course) => {
    const query = debouncedSearchText.toLowerCase();
    return (
      course.title.toLowerCase().includes(query) ||
      course.instructor.name.toLowerCase().includes(query) ||
      course.category.toLowerCase().includes(query)
    );
  });

  // Render Horizontal Recommendation Card
  const renderRecommendationItem = (course: Course) => {
    const isBookmarked = bookmarks.includes(course.id);
    return (
      <TouchableOpacity
        key={`rec-${course.id}`}
        activeOpacity={0.8}
        onPress={() => router.push(`/course/${course.id}`)}
        className="w-64 bg-sky-500 dark:bg-sky-600 rounded-3xl p-4 mr-4 shadow-sm border border-sky-400/20"
      >
        <View className="flex-row justify-between items-center mb-3">
          <Text className="bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
            {course.category}
          </Text>
          <Sparkles size={14} color="white" />
        </View>

        <Text numberOfLines={2} className="text-white font-black text-sm leading-5 mb-4">
          {course.title}
        </Text>

        <View className="flex-row items-center justify-between border-t border-white/20 pt-3">
          <View className="flex-row items-center">
            <Image
              source={{ uri: course.instructor.avatar }}
              style={{ width: 24, height: 24, borderRadius: 12 }}
              className="bg-white/20 mr-2"
              contentFit="cover"
            />
            <Text numberOfLines={1} className="text-white text-[11px] font-medium w-28">
              {course.instructor.name}
            </Text>
          </View>
          <Text className="text-white font-extrabold text-xs">
            ${course.price}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  // List Header Component
  const renderHeader = () => (
    <View className="mb-4">
      {/* Smart Recommendations Section */}
      {recommendations.length > 0 && (
        <View className="mb-6">
          <View className="flex-row items-center space-x-1.5 mb-3 px-1">
            <Sparkles size={16} className="text-sky-500" />
            <Text className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
              Smart Recommendations
            </Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingLeft: 2, paddingRight: 16 }}
          >
            {recommendations.map(renderRecommendationItem)}
          </ScrollView>
        </View>
      )}

      {/* Catalog Title */}
      <View className="px-1 mb-2">
        <Text className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
          Explore Courses ({filteredCourses.length})
        </Text>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-slate-50 dark:bg-slate-900 px-4 pt-4">
      {/* Search Input Bar */}
      <View className="flex-row items-center border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 bg-white dark:bg-slate-800/80 mb-4 shadow-sm">
        <Search size={18} className="text-slate-400 mr-2" />
        <TextInput
          className="flex-1 text-slate-800 dark:text-slate-100 text-sm py-0.5"
          placeholder="Search courses, categories, or instructors..."
          placeholderTextColor="#94a3b8"
          value={searchText}
          onChangeText={setSearchText}
          autoCapitalize="none"
        />
      </View>

      {/* Error banner */}
      {error && (
        <View className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 rounded-2xl p-4 mb-4 flex-row items-start">
          <AlertCircle size={18} className="text-amber-600 dark:text-amber-500 mr-2.5 mt-0.5" />
          <View className="flex-1">
            <Text className="text-xs font-semibold text-amber-800 dark:text-amber-400">
              Connection Notice
            </Text>
            <Text className="text-xs text-amber-700 dark:text-amber-500/90 mt-0.5">
              {error}
            </Text>
          </View>
        </View>
      )}

      {/* Primary Course List using LegendList */}
      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#0284c7" />
          <Text className="text-xs text-slate-400 mt-2">Loading Course Catalog...</Text>
        </View>
      ) : filteredCourses.length === 0 ? (
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center' }}
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor="#0ea5e9" />
          }
        >
          <Text className="text-slate-400 text-sm text-center">
            No courses found matching "{searchText}"
          </Text>
        </ScrollView>
      ) : (
        <FlatList
          data={filteredCourses}
          renderItem={({ item, index }) => (
            <CourseCard
              course={item}
              isBookmarked={bookmarks.includes(item.id)}
              onToggleBookmark={handleToggleBookmark}
              index={index}
            />
          )}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={renderHeader}
          contentContainerStyle={{ paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor="#0ea5e9"
              colors={['#0ea5e9']}
            />
          }
        />
      )}
    </View>
  );
}
