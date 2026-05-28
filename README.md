# Mini LMS Pro - EdTech Application

Welcome to **Mini LMS Pro**, a beautiful, modern Learning Management System built with React Native (Expo Router), TypeScript, NativeWind, and Zustand. 

## Features
- **Rich Course Catalog**: Browse through beautiful course cards mapped dynamically from backend data.
- **Interactive WebView Classrooms**: An HTML-injected bridging simulator that tracks lesson completion in real-time.
- **Smart Progress Tracking**: Progress is securely synchronized across tabs using fast local storage (MMKV).
- **Persistent Profile Management**: Take or upload custom profile pictures that persist safely within the device's document directory.
- **Dark Mode Support**: Beautiful dynamic themes mapped via NativeWind that also sync down into the WebView classroom.
- **Smart Recommendations**: Algorithmic course recommendations based on your enrollments and bookmarks.

## 🚀 Running the Project (Development)

1. **Install Dependencies**
   Open your terminal and run:
   ```bash
   npm install
   ```

2. **Start the Expo Server**
   To ensure all NativeWind CSS styles compile freshly, run:
   ```bash
   npx expo start -c
   ```
   *The `-c` flag clears the metro cache and is highly recommended to prevent stale CSS bugs.*

3. **Open the App**
   - **Android**: Press `a` in the terminal to open on a connected Android device or emulator.
   - **iOS**: Press `i` in the terminal to open in the iOS Simulator.
   - **Web**: Press `w` to run in your browser (Note: Some native features like persistent image storage have web-safe fallbacks).

## 📱 How to Use the App

### 1. Catalog & Enrollment
- When you launch the app, you'll see a catalog of courses fetched securely from the backend API.
- Tap the **bookmark** icon on any course to save it for later.
- Tap a course card to view the **Course Details** page, where you can see the instructor, syllabus, and metrics.
- Click **Enroll Now** to unlock access to the classroom.

### 2. Studying in the Classroom (WebView Bridge)
- Once enrolled, you will be redirected to the **Study Sandbox**.
- Click **"Mark Next Lesson Completed"** to simulate progress. The HTML webview will instantly communicate this progress back up to the Native App framework via a bidirectional bridge!
- **Inject Boost**: Scroll down and click the "Native Controls" Inject Boost button. This will beam a command directly from React Native down into the Web engine to instantly set your progress to 100%.

### 3. Checking Your Profile
- Navigate to the **Profile Tab**.
- You will instantly see your **Enrolled Courses**, your **Average Progress**, and a breakdown of every course you are taking.
- When a course hits 100%, a beautiful green checkmark will appear next to it.
- Tap your profile picture to upload a custom avatar from your device's photo gallery!

## 📦 After Installing the APK File (Production)

If you have built and installed the standalone Android APK on your real device:

1. **Permissions**: When you first try to change your Profile Picture, the app will ask for Photo Gallery access. You must tap "Allow" to pick images.
2. **Offline Support**: The app uses MMKV storage. If the server ever goes offline, the app will gracefully fall back to a cached list of courses, so you can keep studying without interruption.
3. **App Restarts**: Your bookmarks, enrolled courses, course progress, and custom profile pictures are all saved to persistent native storage. If you force-close the app and reopen it, everything will be exactly as you left it!
