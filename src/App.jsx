import { useEffect, lazy, Suspense } from "react";
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider } from "./context/authContext.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";
import { PWAProvider } from "./context/PWAContext.jsx";
import RealtimeProvider from "./realtime/RealtimeProvider.jsx";
import ErrorBoundary from "./components/core/ErrorBoundary.jsx";
import MyRoute from "./routes/routes.jsx";
import { LazyMotion, domAnimation } from "framer-motion";
const NetworkBanner = lazy(() => import("./components/pwa/NetworkBanner.jsx"));
const UpdateBanner = lazy(() => import("./components/pwa/UpdateBanner.jsx"));
const InstallPrompt = lazy(() => import("./components/pwa/InstallPrompt.jsx"));
const NotificationPrompt = lazy(() => import("./components/pwa/NotificationPrompt.jsx"));
const BackgroundSyncListener = lazy(() => import("./components/pwa/BackgroundSyncListener.jsx"));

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
          <RealtimeProvider>
          <PWAProvider>
            {/* PWA overlays — render outside the router so they work on all pages */}
            <Suspense fallback={null}>
            <NetworkBanner />
            <UpdateBanner />
            <InstallPrompt />
            <NotificationPrompt />
            <BackgroundSyncListener />
            </Suspense>

            {/* Main app */}
            <ErrorBoundary>
              <LazyMotion features={domAnimation}>
              <MyRoute />
              </LazyMotion>
            </ErrorBoundary>
          </PWAProvider>
        </RealtimeProvider>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
