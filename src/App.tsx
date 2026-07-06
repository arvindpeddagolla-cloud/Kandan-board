import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { BoardProvider } from './context/BoardContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/Layout';

// Pages
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Dashboard } from './pages/Dashboard';
import { Kanban } from './pages/Kanban';
import { Analytics } from './pages/Analytics';
import { Activity } from './pages/Activity';
import { Calendar } from './pages/Calendar';
import { Pomodoro } from './pages/Pomodoro';
import { Profile } from './pages/Profile';
import { Settings } from './pages/Settings';

function App() {
  return (
    <Router>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <BoardProvider>
              <Routes>
                {/* Public Marketing Route */}
                <Route path="/" element={<Landing />} />

                {/* Public Authentication routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />

                {/* Protected Dashboard/App routes */}
                <Route
                  element={
                    <ProtectedRoute>
                      <Layout />
                    </ProtectedRoute>
                  }
                >
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/kanban" element={<Kanban />} />
                  <Route path="/analytics" element={<Analytics />} />
                  <Route path="/activity" element={<Activity />} />
                  <Route path="/calendar" element={<Calendar />} />
                  <Route path="/pomodoro" element={<Pomodoro />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/settings" element={<Settings />} />
                </Route>

                {/* Catch-all redirect to landing page */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BoardProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
