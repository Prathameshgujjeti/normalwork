import React, { useRef, useState } from 'react';
import { View, Text, ActivityIndicator, TouchableOpacity, Alert, useColorScheme } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { Play, RotateCcw, AlertTriangle } from 'lucide-react-native';
import { getLocalHtmlForCourse } from './localHtml';
import { Course } from '../../store/courseStore';
import { useDialogStore } from '../../store/dialogStore';

interface CourseWebViewProps {
  course: Course;
  initialProgress?: number;
  onProgressUpdate?: (progress: number) => void;
}

export function CourseWebView({ course, initialProgress = 0, onProgressUpdate }: CourseWebViewProps) {
  const webViewRef = useRef<WebView>(null);
  const colorScheme = useColorScheme();
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  // HTML content loaded dynamically with dynamic course properties
  const htmlContent = getLocalHtmlForCourse(course, initialProgress);
  const nativeHeadersScript = `
    window.__MINI_LMS_HEADERS__ = ${JSON.stringify({
      'x-course-id': course.id,
      'x-course-title': course.title,
      'x-native-platform': 'expo',
    })};
    true;
  `;

  // Send Theme Data to WebView on Load
  const syncThemeWithWebView = () => {
    setIsLoading(false);
    setHasError(false);
    
    const themeMessage = {
      type: 'THEME_SYNC',
      isDark: colorScheme === 'dark',
    };
    
    webViewRef.current?.postMessage(JSON.stringify(themeMessage));
  };

  // Trigger auto-complete from native app to WebView
  const triggerAutoComplete = () => {
    const boostMessage = {
      type: 'AUTO_COMPLETE',
    };
    webViewRef.current?.postMessage(JSON.stringify(boostMessage));
    useDialogStore.getState().showDialog({
      type: 'success',
      title: 'Native Action',
      message: 'Sent Auto-Complete command to WebView. Study progress is now 100%!'
    });
  };

  // Handle messages sent from WebView to Native App
  const handleMessageReceived = (event: WebViewMessageEvent) => {
    try {
      const payload = JSON.parse(event.nativeEvent.data);
      
      switch (payload.type) {
        case 'PROGRESS_UPDATE':
          if (onProgressUpdate) {
            onProgressUpdate(payload.progress);
          }
          break;
        case 'WEBVIEW_ALERT':
          useDialogStore.getState().showDialog({
            type: 'info',
            title: 'Message from WebView',
            message: payload.message
          });
          break;
        default:
          break;
      }
    } catch {
      setHasError(false);
    }
  };

  const handleReload = () => {
    setIsLoading(true);
    setHasError(false);
    webViewRef.current?.reload();
  };

  return (
    <View className="flex-1 bg-gray-50 dark:bg-slate-900">
      {/* WebView Container */}
      <View className="flex-1 overflow-hidden rounded-2xl border border-gray-200/80 dark:border-slate-800 m-4">
        {hasError ? (
          <View className="flex-1 justify-center items-center p-6 bg-white dark:bg-slate-800">
            <AlertTriangle size={48} className="text-red-500 mb-4" />
            <Text className="text-base font-bold text-gray-800 dark:text-gray-100 mb-2">
              Failed to load course viewer
            </Text>
            <Text className="text-sm text-gray-500 dark:text-gray-400 text-center mb-6">
              There was an issue launching the local web sandbox framework.
            </Text>
            <TouchableOpacity 
              onPress={handleReload}
              className="bg-primary-600 flex-row items-center space-x-2 px-6 py-3 rounded-xl active:opacity-90"
            >
              <RotateCcw size={16} color="white" />
              <Text className="text-white font-semibold">Try Loading Again</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <WebView
            ref={webViewRef}
            originWhitelist={['*']}
            source={{ html: htmlContent }}
            javaScriptEnabled={true}
            injectedJavaScriptBeforeContentLoaded={nativeHeadersScript}
            onLoadEnd={syncThemeWithWebView}
            onError={() => setHasError(true)}
            onMessage={handleMessageReceived}
            style={{ flex: 1, backgroundColor: colorScheme === 'dark' ? '#0f172a' : '#f8fafc' }}
          />
        )}

        {/* Loading Spinner Overlays */}
        {isLoading && !hasError && (
          <View className="absolute inset-0 bg-white/80 dark:bg-slate-900/80 justify-center items-center">
            <ActivityIndicator size="large" color="#0284c7" />
            <Text className="mt-3 text-sm text-slate-500 dark:text-slate-400 font-medium">
              Initializing Web Sandbox...
            </Text>
          </View>
        )}
      </View>

      {/* Native Control Center Interface */}
      <View className="px-4 pb-6 pt-2 bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800">
        <Text className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wider mb-3">
          Native Controls (Bridges Native to Web)
        </Text>
        <TouchableOpacity
          onPress={triggerAutoComplete}
          className="bg-sky-500 hover:bg-sky-600 active:bg-sky-700 flex-row items-center justify-center py-3.5 px-4 rounded-xl space-x-2 shadow-sm"
        >
          <Play size={18} color="white" />
          <Text className="text-white font-bold text-sm">
            Inject Boost: Set Progress to 100%
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
