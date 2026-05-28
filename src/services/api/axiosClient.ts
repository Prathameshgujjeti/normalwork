import axios, { InternalAxiosRequestConfig } from 'axios';
import { getSecureItem, saveSecureItem, deleteSecureItem } from '../storage/secureStore';

export const API_BASE_URL = 'https://api.freeapi.app/api/v1';

// Extend Axios configuration type to support custom retry properties
interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  _retryCount?: number;
}

export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000, // 15 seconds timeout
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request Interceptor: Attach Auth Token
axiosInstance.interceptors.request.use(
  async (config) => {
    try {
      const token = await getSecureItem('accessToken');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // Continue without a token; protected endpoints will return 401.
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Handle 401 Unauthorized & Token Refresh / Retry
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token!);
    }
  });
  failedQueue = [];
};

let onAuthFailureCallback: (() => void) | null = null;

/**
 * Register a callback to trigger app-wide logout when refresh token fails
 */
export function registerOnAuthFailure(callback: () => void) {
  onAuthFailureCallback = callback;
}

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as CustomAxiosRequestConfig;

    // Handle Network Offline or Timeout specifically
    if (!error.response) {
      return Promise.reject(new Error('Network connection issues. Please check your network.'));
    }

    const status = error.response.status;

    // 1. Handle Unauthorized 401 (Token Expired)
    const url = originalRequest.url || '';
    const isAuthEndpoint = url.includes('/users/login') || url.includes('/users/register') || url.includes('/users/refresh-token') || url.includes('/users/logout');

    if (status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return axiosInstance(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = await getSecureItem('refreshToken');
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        // Call standard FreeAPI refresh token endpoint
        // FreeAPI takes { refreshToken: "..." } or gets it via cookie.
        // We pass it in the body to make sure it functions properly.
        const refreshResponse = await axios.post(`${API_BASE_URL}/users/refresh-token`, {
          refreshToken: refreshToken,
        }, {
          headers: { 'Content-Type': 'application/json' }
        });

        const data = refreshResponse.data?.data;
        if (data && data.accessToken) {
          const newAccessToken = data.accessToken;
          const newRefreshToken = data.refreshToken || refreshToken;

          // Save new tokens
          await saveSecureItem('accessToken', newAccessToken);
          await saveSecureItem('refreshToken', newRefreshToken);

          // Retry pending requests
          processQueue(null, newAccessToken);
          isRefreshing = false;

          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          }
          return axiosInstance(originalRequest);
        } else {
          throw new Error('Refresh response data invalid');
        }
      } catch (refreshError) {
        processQueue(refreshError, null);
        isRefreshing = false;

        // Clear local storage and log out
        await deleteSecureItem('accessToken');
        await deleteSecureItem('refreshToken');

        if (onAuthFailureCallback) {
          onAuthFailureCallback();
        }

        return Promise.reject(refreshError);
      }
    }

    // 2. Exponential Backoff Retry for Server Failures (5xx status codes)
    const retryCount = originalRequest._retryCount || 0;
    if (status >= 500 && retryCount < 3) {
      originalRequest._retryCount = retryCount + 1;
      const delay = Math.pow(2, retryCount) * 1000; // 1s, 2s, 4s delay
      
      await new Promise((resolve) => setTimeout(resolve, delay));
      return axiosInstance(originalRequest);
    }

    return Promise.reject(error);
  }
);
