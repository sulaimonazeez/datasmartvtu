import { useEffect } from "react";
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider } from "./context/authContext.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";
import { PWAProvider } from "./context/PWAContext.jsx";
import ErrorBoundary from "./components/core/ErrorBoundary.jsx";
import MyRoute from "./routes/routes.jsx";
import NetworkBanner from "./components/pwa/NetworkBanner.jsx";
import UpdateBanner from "./components/pwa/UpdateBanner.jsx";
import InstallPrompt from "./components/pwa/InstallPrompt.jsx";
import NotificationPrompt from "./components/pwa/NotificationPrompt.jsx";
import BackgroundSyncListener from "./components/pwa/BackgroundSyncListener.jsx";

function App() {
  useEffect(() => {
    window.onerror = function (message, source, lineno, colno, error) {
      console.error("💥 Global Error:", { message, source, lineno, colno, error });
    };

    window.onunhandledrejection = function (event) {
      console.error("💥 Unhandled Promise Rejection:", event.reason);
    };

    return () => {
      window.onerror = null;
      window.onunhandledrejection = null;
    };
  }, []);

  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <PWAProvider>
            {/* PWA overlays — render outside the router so they work on all pages */}
            <NetworkBanner />
            <UpdateBanner />
            <InstallPrompt />
            <NotificationPrompt />
            <BackgroundSyncListener />

            {/* Main app */}
            <ErrorBoundary>
              <MyRoute />
            </ErrorBoundary>
          </PWAProvider>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
