import { useEffect } from "react";
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider } from "./context/authContext.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";
import MyRoute from "./routes/routes.jsx";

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
          <MyRoute />
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
