import { create } from 'zustand';
import { axiosInstance, registerOnAuthFailure } from '../services/api/axiosClient';
import { saveSecureItem, deleteSecureItem, getSecureItem } from '../services/storage/secureStore';
import { mmkvStorage } from '../services/storage/mmkvStore';

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  avatar: string;
  coursesEnrolled: number;
  progress: number; // overall progress percentage (0-100)
}

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (usernameOrEmail: string, password: string) => Promise<boolean>;
  register: (username: string, email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  updateProfileAvatar: (uri: string) => void;
  syncStats: (coursesCount: number, progress: number) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => {
  // Bind global axios failure to trigger state logout
  registerOnAuthFailure(() => {
    get().logout();
  });

  return {
    // Initial state — async cache will be loaded on checkAuth
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,

    clearError: () => set({ error: null }),

    login: async (usernameOrEmail, password) => {
      set({ isLoading: true, error: null });
      try {
        const isEmail = usernameOrEmail.includes('@');
        const payload = isEmail 
          ? { email: usernameOrEmail, password } 
          : { username: usernameOrEmail, password };

        const response = await axiosInstance.post('/users/login', payload);
        const data = response.data?.data;

        if (data && data.user) {
          const { user, accessToken, refreshToken } = data;
          
          await saveSecureItem('accessToken', accessToken);
          await saveSecureItem('refreshToken', refreshToken);

          const coursesCount = (await mmkvStorage.get<number>('stats_courses_count')) ?? 0;
          const progress = (await mmkvStorage.get<number>('stats_progress')) ?? 0;

          const profile: UserProfile = {
            id: user._id || user.id,
            username: user.username,
            email: user.email,
            avatar: user.avatar?.url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
            coursesEnrolled: coursesCount,
            progress: progress,
          };

          await mmkvStorage.set('user_profile', profile);
          set({ user: profile, isAuthenticated: true, isLoading: false });
          return true;
        } else {
          throw new Error('Invalid server response structure');
        }
      } catch (err: any) {
        const errMsg = err.response?.data?.message || err.message || 'Login failed';
        set({ error: errMsg, isLoading: false });
        return false;
      }
    },

    register: async (username, email, password) => {
      set({ isLoading: true, error: null });
      try {
        const payload = {
          username,
          email,
          password,
          role: 'USER',
        };

        await axiosInstance.post('/users/register', payload);
        set({ isLoading: false });
        return true;
      } catch (err: any) {
        const errMsg = err.response?.data?.message || err.message || 'Registration failed';
        set({ error: errMsg, isLoading: false });
        return false;
      }
    },

    logout: async () => {
      set({ isLoading: true });
      try {
        await axiosInstance.post('/users/logout').catch(() => {});
      } finally {
        await deleteSecureItem('accessToken');
        await deleteSecureItem('refreshToken');
        await mmkvStorage.delete('user_profile');
        set({ user: null, isAuthenticated: false, isLoading: false, error: null });
      }
    },

    checkAuth: async () => {
      set({ isLoading: true });
      try {
        const token = await getSecureItem('accessToken');
        if (!token) {
          set({ isAuthenticated: false, isLoading: false });
          return;
        }

        const response = await axiosInstance.get('/users/current-user');
        const data = response.data?.data;

        if (data) {
          const coursesCount = (await mmkvStorage.get<number>('stats_courses_count')) ?? 0;
          const progress = (await mmkvStorage.get<number>('stats_progress')) ?? 0;

          const profile: UserProfile = {
            id: data._id || data.id,
            username: data.username,
            email: data.email,
            avatar: data.avatar?.url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
            coursesEnrolled: coursesCount,
            progress: progress,
          };

          await mmkvStorage.set('user_profile', profile);
          set({ user: profile, isAuthenticated: true, isLoading: false });
        } else {
          throw new Error('Session validation failed');
        }
      } catch (err) {
        const cachedUser = await mmkvStorage.get<UserProfile>('user_profile');
        const token = await getSecureItem('accessToken');
        
        if (cachedUser && token) {
          set({ user: cachedUser, isAuthenticated: true, isLoading: false });
        } else {
          await deleteSecureItem('accessToken');
          await deleteSecureItem('refreshToken');
          set({ user: null, isAuthenticated: false, isLoading: false });
        }
      }
    },

    updateProfileAvatar: (uri) => {
      const currentUser = get().user;
      if (currentUser) {
        const updated = { ...currentUser, avatar: uri };
        mmkvStorage.set('user_profile', updated);
        set({ user: updated });
      }
    },

    syncStats: (coursesCount, progress) => {
      const currentUser = get().user;
      mmkvStorage.set('stats_courses_count', coursesCount);
      mmkvStorage.set('stats_progress', progress);
      if (currentUser) {
        const updated = { ...currentUser, coursesEnrolled: coursesCount, progress };
        mmkvStorage.set('user_profile', updated);
        set({ user: updated });
      }
    }
  };
});
