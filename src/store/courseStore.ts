import { create } from 'zustand';
import { axiosInstance } from '../services/api/axiosClient';
import { mmkvStorage } from '../services/storage/mmkvStore';
import { notifyBookmarkMilestone } from '../services/notifications/notificationService';
import { useDialogStore } from './dialogStore';

export interface Instructor {
  id: string;
  name: string;
  email: string;
  avatar: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  thumbnail: string;
  instructor: Instructor;
  duration: string;
  rating: number;
  studentsCount: number;
  lessonsCount: number;
}

interface CourseState {
  courses: Course[];
  bookmarks: string[]; // List of bookmarked course IDs
  enrolled: string[]; // List of enrolled course IDs
  recommendations: Course[]; // Smart recommended courses
  searchQuery: string;
  isLoading: boolean;
  error: string | null;

  setSearchQuery: (query: string) => void;
  fetchCourses: (forceRefresh?: boolean) => Promise<void>;
  toggleBookmark: (courseId: string, onBookmarkCountChange?: (count: number) => void) => Promise<void>;
  enrollInCourse: (courseId: string) => void;
  generateRecommendations: () => void;
}

// Pre-seeded fallback data for offline initial experience if FreeAPI is down
const FALLBACK_COURSES: Course[] = [
  {
    id: 'c1',
    title: 'React Native for Absolute Beginners',
    description: 'Learn to build native mobile apps using React Native, Expo Router, and TypeScript. Ideal for frontend web developers looking to transition to mobile.',
    category: 'Mobile Development',
    price: 49,
    thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600',
    instructor: {
      id: 'inst1',
      name: 'Alex Johnson',
      email: 'alex.j@mini-lms.com',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    },
    duration: '12 Hours',
    rating: 4.8,
    studentsCount: 3450,
    lessonsCount: 24,
  },
  {
    id: 'c2',
    title: 'Advanced State Management with Zustand',
    description: 'Master Zustand for React and React Native applications. Learn about state slices, local storage sync, and optimizing rendering lifecycle performance.',
    category: 'Web Development',
    price: 29,
    thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600',
    instructor: {
      id: 'inst2',
      name: 'Sarah Connor',
      email: 'sarah.c@mini-lms.com',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    },
    duration: '6 Hours',
    rating: 4.9,
    studentsCount: 1820,
    lessonsCount: 15,
  },
  {
    id: 'c3',
    title: 'UI/UX Design Fundamentals for Mobile',
    description: 'Learn the principles of professional user interface and experience design. Focus on typography, layout constraints, color matching, and micro-animations.',
    category: 'Design',
    price: 39,
    thumbnail: 'https://images.unsplash.com/photo-1561070791-26c113006238?w=600',
    instructor: {
      id: 'inst3',
      name: 'Michael Chen',
      email: 'm.chen@mini-lms.com',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    },
    duration: '10 Hours',
    rating: 4.7,
    studentsCount: 2900,
    lessonsCount: 20,
  },
  {
    id: 'c4',
    title: 'Introduction to Node.js and RESTful APIs',
    description: 'Learn the basics of backend development. Create secure databases, route endpoints, handle JSON requests, and integrate standard token authentication.',
    category: 'Backend Development',
    price: 59,
    thumbnail: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=600',
    instructor: {
      id: 'inst1',
      name: 'Alex Johnson',
      email: 'alex.j@mini-lms.com',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    },
    duration: '15 Hours',
    rating: 4.6,
    studentsCount: 4210,
    lessonsCount: 30,
  },
  {
    id: 'c5',
    title: 'Mastering TypeScript: Strict Mode Patterns',
    description: 'Level up your TypeScript skills. Dive into generic types, structural typing, utility types, and strict mode compiler options to write self-documenting code.',
    category: 'Software Engineering',
    price: 35,
    thumbnail: 'https://images.unsplash.com/photo-1618401471353-b98aedd07871?w=600',
    instructor: {
      id: 'inst4',
      name: 'Emily Watson',
      email: 'emily.w@mini-lms.com',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
    },
    duration: '8 Hours',
    rating: 4.9,
    studentsCount: 1540,
    lessonsCount: 18,
  }
];

export const useCourseStore = create<CourseState>((set, get) => ({
  // Start with fallback courses; async cache is loaded inside fetchCourses
  courses: FALLBACK_COURSES,
  bookmarks: [],
  enrolled: [],
  recommendations: [],
  searchQuery: '',
  isLoading: false,
  error: null,

  setSearchQuery: (query) => set({ searchQuery: query }),

  fetchCourses: async (forceRefresh = false) => {
    // Load bookmarks and enrolled from async storage on first fetch
    const [cachedBookmarks, cachedEnrolled, cached] = await Promise.all([
      mmkvStorage.get<string[]>('bookmarked_course_ids'),
      mmkvStorage.get<string[]>('enrolled_course_ids'),
      mmkvStorage.get<Course[]>('cached_courses'),
    ]);
    if (cachedBookmarks) set({ bookmarks: cachedBookmarks });
    if (cachedEnrolled) set({ enrolled: cachedEnrolled });

    if (!forceRefresh && cached && cached.length > 0) {
      set({ courses: cached, error: null });
      get().generateRecommendations();
      // Silently sync with server in background
    } else if (!cached || cached.length === 0) {
      set({ isLoading: true });
    }

    try {
      // 1. Fetch Random Products (Courses)
      const productsResponse = await axiosInstance.get('/public/randomproducts?page=1&limit=20');
      const products = productsResponse.data?.data?.data || [];

      // 2. Fetch Random Users (Instructors)
      const usersResponse = await axiosInstance.get('/public/randomusers?page=1&limit=10');
      const users = usersResponse.data?.data?.data || [];

      if (products.length === 0) {
        throw new Error('No products returned from API');
      }

      // 3. Map Products and Users to Courses
      const courseTitles = [
        "React Native Masterclass", "Advanced UI Design", "Fullstack Web Development",
        "Python for Data Science", "Machine Learning A-Z", "iOS Development with Swift",
        "Android App Development", "Cybersecurity Basics", "Cloud Computing with AWS",
        "Digital Marketing 101", "Graphic Design Bootcamp", "Financial Modeling",
        "Photography Fundamentals", "Music Production", "Public Speaking Mastery",
        "Game Development in Unity", "Blockchain & Web3", "SEO Optimization",
        "UI/UX Design Principles", "Startup Entrepreneurship"
      ];

      const courseThumbnails = [
        "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80",
        "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&q=80",
        "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80",
        "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&q=80",
        "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=800&q=80"
      ];

      const mappedCourses: Course[] = products.map((prod: any, idx: number) => {
        // Tie to a random user as instructor
        const user = users.length > 0 ? users[idx % users.length] : null;
        
        const instructor: Instructor = {
          id: user?.id ? String(user.id) : `inst-${idx}`,
          name: user ? `${user.name.first} ${user.name.last}` : 'Expert Instructor',
          email: user?.email || 'instructor@mini-lms.com',
          avatar: user?.picture?.large || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
        };

        const fakeTitle = courseTitles[idx % courseTitles.length];
        
        // Use beautiful Unsplash images exclusively since the FreeAPI products (phones/laptops)
        // have broken dummyjson thumbnail URLs which return 404s.
        const finalThumbnail = courseThumbnails[idx % courseThumbnails.length];

        return {
          id: String(prod.id || prod._id || `course-${idx}`),
          title: fakeTitle,
          category: prod.category || 'Technology',
          description: `Learn everything you need to know about ${fakeTitle} in this comprehensive, step-by-step course designed for all skill levels.`,
          thumbnail: finalThumbnail,
          instructor,
          price: prod.price || 49,
          rating: Number((4.0 + (idx % 10) * 0.1).toFixed(1)),
          studentsCount: 500 + (idx * 147),
          lessonsCount: 10 + (idx % 12),
        };
      });

      mmkvStorage.set('cached_courses', mappedCourses);
      set({ courses: mappedCourses, isLoading: false, error: null });
      get().generateRecommendations();
    } catch {
      const currentCourses = get().courses.length > 0 ? get().courses : FALLBACK_COURSES;
      set({ 
        courses: currentCourses,
        isLoading: false, 
        // Do not crash the app; show a friendly offline/cache loaded indicator
        error: 'You are currently offline. Showing cached courses.'
      });
      get().generateRecommendations();
    }
  },

  toggleBookmark: async (courseId, onBookmarkCountChange) => {
    const currentBookmarks = [...get().bookmarks];
    const index = currentBookmarks.indexOf(courseId);
    
    if (index >= 0) {
      currentBookmarks.splice(index, 1);
    } else {
      currentBookmarks.push(courseId);
      
      // Check for 5 bookmark milestone
      if (currentBookmarks.length === 5) {
        useDialogStore.getState().showDialog({
          type: 'success',
          title: 'Bookmark Milestone!',
          message: 'You have bookmarked 5 courses! Keep up the great enthusiasm for learning.'
        });
      }
    }

    await mmkvStorage.set('bookmarked_course_ids', currentBookmarks);
    set({ bookmarks: currentBookmarks });
    get().generateRecommendations();

    if (onBookmarkCountChange) {
      onBookmarkCountChange(currentBookmarks.length);
    }

    await notifyBookmarkMilestone(currentBookmarks.length);
  },

  enrollInCourse: (courseId) => {
    const currentEnrolled = [...get().enrolled];
    if (!currentEnrolled.includes(courseId)) {
      currentEnrolled.push(courseId);
      mmkvStorage.set('enrolled_course_ids', currentEnrolled);
      set({ enrolled: currentEnrolled });
    }
  },

  generateRecommendations: () => {
    const { courses, bookmarks, enrolled } = get();
    if (courses.length === 0) return;

    // Filter out already enrolled courses
    const availableCourses = courses.filter(c => !enrolled.includes(c.id));

    // If there are no bookmarks, recommend highest rating courses
    if (bookmarks.length === 0) {
      const topRated = [...availableCourses]
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 5);
      set({ recommendations: topRated });
      return;
    }

    // AI-driven recommendation logic:
    // Gather categories and instructors from bookmarks
    const bookmarkedCourses = courses.filter(c => bookmarks.includes(c.id));
    const favoredCategories = bookmarkedCourses.map(c => c.category);
    const favoredInstructors = bookmarkedCourses.map(c => c.instructor.id);

    const scoredCourses = availableCourses.map(course => {
      let score = 0;
      
      // Categorical score
      if (favoredCategories.includes(course.category)) {
        score += 5;
      }
      
      // Instructor connection score
      if (favoredInstructors.includes(course.instructor.id)) {
        score += 3;
      }

      // Add a factor of rating to break ties
      score += course.rating;

      // Deduct score slightly if already bookmarked so they appear at the end or not at all
      if (bookmarks.includes(course.id)) {
        score -= 2;
      }

      return { course, score };
    });

    // Sort descending and get top 5
    const recommended = scoredCourses
      .sort((a, b) => b.score - a.score)
      .map(item => item.course)
      .slice(0, 5);

    set({ recommendations: recommended });
  }
}));
