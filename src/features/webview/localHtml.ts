import { Course } from '../../store/courseStore';

function escapeHtml(value: string | undefined | null): string {
  if (!value) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Returns a complete HTML string representing the interactive course details content.
 * Integrates directly with the WebView communication bridge.
 */
export function getLocalHtmlForCourse(course: Course, initialProgress: number = 0): string {
  const safeCourse = {
    id: escapeHtml(course.id),
    title: escapeHtml(course.title),
    description: escapeHtml(course.description),
    category: escapeHtml(course.category),
  };

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>${safeCourse.title}</title>
  <style>
    :root {
      --bg-color: #f8fafc;
      --card-bg: #ffffff;
      --text-main: #0f172a;
      --text-sec: #475569;
      --accent: #0ea5e9;
      --accent-hover: #0284c7;
      --progress-bg: #e2e8f0;
      --progress-fill: #10b981;
    }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background-color: var(--bg-color);
      color: var(--text-main);
      margin: 0;
      padding: 16px;
      transition: background-color 0.3s, color 0.3s;
    }

    .card {
      background-color: var(--card-bg);
      border-radius: 16px;
      padding: 20px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
      margin-bottom: 16px;
      transition: background-color 0.3s;
    }

    h1 {
      font-size: 22px;
      font-weight: 800;
      margin-top: 0;
      margin-bottom: 8px;
      line-height: 1.3;
    }

    .description {
      font-size: 14px;
      line-height: 1.6;
      color: var(--text-sec);
      margin-bottom: 0;
    }

    .badge {
      display: inline-block;
      background-color: #e0f2fe;
      color: #0369a1;
      font-size: 11px;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 9999px;
      text-transform: uppercase;
      margin-bottom: 12px;
    }

    .section-title {
      font-size: 16px;
      font-weight: 700;
      margin-top: 0;
      margin-bottom: 12px;
    }

    button {
      background-color: var(--accent);
      color: white;
      border: none;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 600;
      padding: 14px 20px;
      width: 100%;
      margin-bottom: 12px;
      cursor: pointer;
      box-sizing: border-box;
      box-shadow: 0 2px 4px rgba(14, 165, 233, 0.2);
      transition: background-color 0.2s, transform 0.1s;
    }

    button:active {
      background-color: var(--accent-hover);
      transform: scale(0.98);
    }

    .progress-container {
      margin-top: 16px;
    }

    .progress-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 8px;
    }

    .progress-track {
      background-color: var(--progress-bg);
      height: 10px;
      border-radius: 999px;
      overflow: hidden;
    }

    .progress-bar {
      background-color: var(--progress-fill);
      height: 100%;
      width: 0%;
      border-radius: 999px;
      transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    #theme-info {
      text-align: center;
      font-size: 11px;
      color: var(--text-sec);
      opacity: 0.7;
      margin-top: 24px;
    }
  </style>
</head>
<body>

  <div class="card">
    <span class="badge">${safeCourse.category}</span>
    <h1>${safeCourse.title}</h1>
    <p class="description">${safeCourse.description}</p>
  </div>

  <div class="card">
    <div class="section-title">Study Simulation Bridge</div>
    <p class="description" style="margin-bottom: 16px;">
      Interactive simulation for reporting learning milestones back to your native app store.
    </p>
    
    <button onclick="advanceLesson()">Mark Next Lesson Completed</button>
    <button onclick="triggerToast()" style="background-color: #64748b; box-shadow: none;">
      Send WebView Message
    </button>

    <div class="progress-container">
      <div class="progress-header">
        <span>Study Progress</span>
        <span id="progress-text">${initialProgress}%</span>
      </div>
      <div class="progress-track">
        <div id="progress-bar" class="progress-bar" style="width: ${initialProgress}%"></div>
      </div>
    </div>
  </div>

  <div id="theme-info">WebView Bridge Connected (Light Theme)</div>

  <script>
    let studyProgress = ${initialProgress};
    const barEl = document.getElementById('progress-bar');
    const textEl = document.getElementById('progress-text');
    const infoEl = document.getElementById('theme-info');

    function advanceLesson() {
      if (studyProgress < 100) {
        studyProgress += 10;
        if (studyProgress > 100) studyProgress = 100;
        updateProgress();

        // Bidirectional Message to Native
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'PROGRESS_UPDATE',
          progress: studyProgress,
          courseId: "${safeCourse.id}"
        }));
      }
    }

    function triggerToast() {
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'WEBVIEW_ALERT',
        message: 'Notification from WebView: Course simulation running perfectly!'
      }));
    }

    function updateProgress() {
      barEl.style.width = studyProgress + '%';
      textEl.innerText = studyProgress + '%';
    }

    // Bidirectional Receiver from React Native
    function handleNativeMessage(event) {
      try {
        const payload = JSON.parse(event.data);
        
        if (payload.type === 'THEME_SYNC') {
          const isDark = payload.isDark;
          document.documentElement.style.setProperty('--bg-color', isDark ? '#0f172a' : '#f8fafc');
          document.documentElement.style.setProperty('--card-bg', isDark ? '#1e293b' : '#ffffff');
          document.documentElement.style.setProperty('--text-main', isDark ? '#f8fafc' : '#0f172a');
          document.documentElement.style.setProperty('--text-sec', isDark ? '#94a3b8' : '#475569');
          document.documentElement.style.setProperty('--progress-bg', isDark ? '#334155' : '#e2e8f0');
          
          infoEl.innerText = 'WebView Bridge Connected (' + (isDark ? 'Dark Theme' : 'Light Theme') + ')';
        } else if (payload.type === 'AUTO_COMPLETE') {
          studyProgress = 100;
          updateProgress();
          
          window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'PROGRESS_UPDATE',
            progress: 100,
            courseId: "${safeCourse.id}"
          }));
        }
      } catch (err) {}
    }

    window.addEventListener('message', handleNativeMessage);
    document.addEventListener('message', handleNativeMessage);
  </script>
</body>
</html>
  `;
}
