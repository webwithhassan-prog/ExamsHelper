import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import StudentQuickActions from './components/StudentQuickActions';
import Sidebar from './components/Sidebar';
import BottomNav from './components/BottomNav';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Dashboard from './pages/Dashboard';
import FocusChillWidget from './components/FocusChillWidget';

// Code-split heavy routes with React.lazy
const ExplorePage = React.lazy(() => import('./pages/ExplorePage'));
const ReaderPage = React.lazy(() => import('./pages/ReaderPage'));
const McqSimulatorPage = React.lazy(() => import('./pages/McqSimulatorPage'));
const AdminDashboardPage = React.lazy(() => import('./pages/AdminDashboardPage'));
const ExamBlitzPage = React.lazy(() => import('./pages/ExamBlitzPage'));
const AiLabPage = React.lazy(() => import('./pages/AiLabPage'));
const BossBattlePage = React.lazy(() => import('./pages/BossBattlePage'));
const StudentProfilePage = React.lazy(() => import('./pages/StudentProfilePage'));
const LearningPlanPage = React.lazy(() => import('./pages/LearningPlanPage'));
const StudyPackPreviewPage = React.lazy(() => import('./pages/StudyPackPreviewPage'));
const BsnMcqPage = React.lazy(() => import('./pages/BsnMcqPage'));

// Fluid Page Transition Wrapper
const PageTransition = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
    transition={{ duration: 0.22, ease: "easeOut" }}
    className="w-full flex-1"
  >
    {children}
  </motion.div>
);

// Protected Route Guard
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-light dark:bg-surface-dark">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs font-semibold text-slate-500 font-mono">
            Verifying Single-Device Token...
          </span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireAdmin && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Route Suspense Loading Fallback
const RouteLoadingFallback = () => (
  <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 gap-3">
    <div className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
    <span className="text-xs font-mono font-medium text-slate-400">Loading module...</span>
  </div>
);

// Main App Layout with responsive Sidebar & BottomNav
const AppLayout = ({ children, hideSidebar = false }) => {
  const { user } = useAuth();
  const location = useLocation();
  const isReader = location.pathname.startsWith('/reader/') || location.pathname.startsWith('/study/');

  return (
    <div className="min-h-screen flex flex-col bg-surface-light dark:bg-surface-dark text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Render Sidebar on internal pages for authenticated users */}
        {user && !hideSidebar && !isReader && <Sidebar />}

        <main className={`flex-1 p-4 sm:p-6 lg:p-8 min-w-0 ${isReader ? 'w-full' : ''}`}>
          {user && <StudentQuickActions />}
          <Suspense fallback={<RouteLoadingFallback />}>
            <PageTransition key={location.pathname}>
              {children}
            </PageTransition>
          </Suspense>
        </main>
      </div>

      {/* Floating Pomodoro & Ambient Chill Synthesizer */}
      {user && <FocusChillWidget />}

      {/* Sticky Bottom Navigation for Mobile Screens */}
      {user && <BottomNav />}
    </div>
  );
};

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/admin/study-pack-preview" element={<ProtectedRoute requireAdmin><AppLayout><StudyPackPreviewPage /></AppLayout></ProtectedRoute>} />
            {/* Public Routes */}
            <Route
              path="/"
              element={
                <AppLayout hideSidebar={true}>
                  <LandingPage />
                </AppLayout>
              }
            />
            <Route
              path="/login"
              element={
                <AppLayout hideSidebar={true}>
                  <LoginPage />
                </AppLayout>
              }
            />
            <Route
              path="/register"
              element={
                <AppLayout hideSidebar={true}>
                  <RegisterPage />
                </AppLayout>
              }
            />

            {/* Protected Student Portal Routes */}
            <Route path="/learning-plan" element={<ProtectedRoute><AppLayout><LearningPlanPage /></AppLayout></ProtectedRoute>} />
            <Route path="/bsn-mcqs" element={<ProtectedRoute><AppLayout><BsnMcqPage /></AppLayout></ProtectedRoute>} />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <StudentProfilePage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <Dashboard />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/explore"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ExplorePage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/explore/:categorySlug"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ExplorePage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/catalog"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ExplorePage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/catalog/:categorySlug"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ExplorePage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            {/* 4-Tab Study Reader Routes */}
            <Route
              path="/study/:subjectId/unit/:unitId"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ReaderPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/reader/:chapterId"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ReaderPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            {/* MCQ Simulator Routes */}
            <Route
              path="/simulator"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <McqSimulatorPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/mcq"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <McqSimulatorPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            {/* 60-Second Exam Blitz Arcade Mini-Game */}
            <Route
              path="/blitz"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <ExamBlitzPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            {/* RPG Final Exam Boss Battle Arena */}
            <Route
              path="/boss-battle"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <BossBattlePage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            {/* AI Viva & Past Paper Grader Studio */}
            <Route
              path="/ai-lab"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <AiLabPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            {/* Protected Admin Command Center */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AppLayout>
                    <AdminDashboardPage />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            {/* Catch-all fallback route redirects gracefully to dashboard */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
