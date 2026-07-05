import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProgramProvider } from './context/ProgramContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import CompleteProfile from './pages/CompleteProfile';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import UserList from './components/UserList';
import UserForm from './components/UserForm';
import UserDetails from './components/UserDetails';
import ExerciseList from './pages/ExerciseList';
import ExerciseDetail from './pages/ExerciseDetail';
import ProgramGenerator from './pages/ProgramGenerator';
import ProgramView from './pages/ProgramView';
import ManualProgramCreator from './pages/ManualProgramCreator';
import EditProfile from './pages/EditProfile';
import ArticleList from './pages/ArticleList';
import ArticleDetail from './pages/ArticleDetail';
import AdminScrapingDashboard from './pages/AdminScrapingDashboard';
import AdminArticleManagement from './pages/AdminArticleManagement';
import AdminExerciseManagement from './pages/AdminExerciseManagement';
import AdminUserManagement from './pages/AdminUserManagement';
import AdminSettings from './pages/AdminSettings';
import NutritionPage from './pages/NutritionPage';
import MyWorkouts from './pages/MyWorkouts';
import StartWorkout from './pages/StartWorkout';
import './App.css';

function Navigation() {
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();
  const isAdmin = user?.role === 'ADMIN';

  // Check if a path is active
  const isActive = (path) => {
    if (path === '/dashboard' || path === '/') {
      return location.pathname === '/' || location.pathname === '/dashboard';
    }
    return location.pathname.startsWith(path);
  };

  // Nav link style helper
  const getLinkClass = (path) => {
    const base = "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200";
    if (isActive(path)) {
      return `${base} bg-[#2a303c] text-[#ff6b35]`;
    }
    return `${base} text-gray-400 hover:text-white`;
  };

  return (
    <nav className="bg-[#0f1216] border-b border-[#1c222c]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex justify-between items-center py-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-[#ff6b35] rounded-xl flex items-center justify-center">
              <span className="text-white font-black text-xl">H</span>
            </div>
            <div className="leading-tight">
              <span className="text-white font-extrabold text-lg tracking-wide block">IRONCLAD</span>
              <span className="text-gray-500 text-xs font-medium tracking-wider">FITNESS</span>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="flex gap-2 items-center">
            {isAuthenticated ? (
              <>
                {!isAdmin && (
                  <>
                    <Link to="/dashboard" className={getLinkClass('/dashboard')}>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                      </svg>
                      Dashboard
                    </Link>
                    <Link to="/exercises" className={getLinkClass('/exercises')}>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                      </svg>
                      Exercises
                    </Link>
                    <Link to="/my-workouts" className={getLinkClass('/my-workouts')}>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                      </svg>
                      My Workouts
                    </Link>
                    <Link to="/articles" className={getLinkClass('/articles')}>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                      </svg>
                      Articles
                    </Link>
                    <Link to="/nutrition" className={getLinkClass('/nutrition')}>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                      </svg>
                      Nutrition
                    </Link>
                    <Link to="/profile/edit" className={getLinkClass('/profile')}>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      Profile
                    </Link>
                  </>
                )}
                {isAdmin && (
                  <>
                    <Link to="/admin" className={getLinkClass('/admin')}>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6z" />
                      </svg>
                      Dashboard
                    </Link>
                    <Link to="/admin/users" className={getLinkClass('/admin/users')}>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                      Users
                    </Link>
                    <Link to="/admin/articles" className={getLinkClass('/admin/articles')}>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      Articles
                    </Link>
                    <span className="ml-2 px-2 py-1 bg-[#ff6b35] text-white text-xs font-bold rounded-lg">ADMIN</span>
                  </>
                )}
                <button
                  onClick={logout}
                  className="ml-4 bg-[#ff6b35] hover:bg-[#e55a2d] text-white px-5 py-2 rounded-xl font-semibold text-sm transition-all duration-200"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-400 hover:text-white transition font-semibold text-sm px-4 py-2"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-[#ff6b35] hover:bg-[#e55a2d] text-white px-5 py-2 rounded-xl font-semibold text-sm transition-all duration-200"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

function DashboardRedirect() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  return <Navigate to={isAdmin ? "/admin" : "/dashboard"} replace />;
}

function AppContent() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="min-h-screen bg-[#0f1216]">
      {!isAdminRoute && <Navigation />}

      <main>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected route - requires auth but not profile completion */}
          <Route
            path="/complete-profile"
            element={
              <ProtectedRoute>
                <CompleteProfile />
              </ProtectedRoute>
            }
          />

          {/* Role-based dashboard routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute requireProfileComplete>
                <DashboardRedirect />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute requireProfileComplete blockRole="ADMIN">
                <UserDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute requireProfileComplete requireRole="ADMIN">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute requireProfileComplete requireRole="ADMIN">
                <AdminUserManagement />
              </ProtectedRoute>
            }
          />

          {/* Exercise routes - accessible to regular users only (block admins) */}
          <Route
            path="/exercises"
            element={
              <ProtectedRoute requireProfileComplete blockRole="ADMIN">
                <ExerciseList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/exercises/:id"
            element={
              <ProtectedRoute requireProfileComplete blockRole="ADMIN">
                <ExerciseDetail />
              </ProtectedRoute>
            }
          />

          {/* Program Generator routes - accessible to regular users only (block admins) */}
          <Route
            path="/programs/generate"
            element={
              <ProtectedRoute requireProfileComplete blockRole="ADMIN">
                <ProgramGenerator />
              </ProtectedRoute>
            }
          />
          <Route
            path="/programs/create"
            element={
              <ProtectedRoute requireProfileComplete blockRole="ADMIN">
                <ManualProgramCreator />
              </ProtectedRoute>
            }
          />
          <Route
            path="/programs/:id"
            element={
              <ProtectedRoute requireProfileComplete blockRole="ADMIN">
                <ProgramView />
              </ProtectedRoute>
            }
          />

          {/* Profile Edit route - accessible to all authenticated users */}
          <Route
            path="/profile/edit"
            element={
              <ProtectedRoute requireProfileComplete>
                <EditProfile />
              </ProtectedRoute>
            }
          />

          {/* Article routes - accessible to regular users only (block admins) */}
          <Route
            path="/articles"
            element={
              <ProtectedRoute requireProfileComplete blockRole="ADMIN">
                <ArticleList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/articles/:id"
            element={
              <ProtectedRoute requireProfileComplete>
                <ArticleDetail />
              </ProtectedRoute>
            }
          />

          {/* Nutrition route - accessible to regular users only (block admins) */}
          <Route
            path="/nutrition"
            element={
              <ProtectedRoute requireProfileComplete blockRole="ADMIN">
                <NutritionPage />
              </ProtectedRoute>
            }
          />

          {/* Workout logging routes - accessible to regular users only */}
          <Route
            path="/my-workouts"
            element={
              <ProtectedRoute requireProfileComplete blockRole="ADMIN">
                <MyWorkouts />
              </ProtectedRoute>
            }
          />
          <Route
            path="/workouts/start"
            element={
              <ProtectedRoute requireProfileComplete blockRole="ADMIN">
                <StartWorkout />
              </ProtectedRoute>
            }
          />
          <Route
            path="/workouts/start/:sessionId"
            element={
              <ProtectedRoute requireProfileComplete blockRole="ADMIN">
                <StartWorkout />
              </ProtectedRoute>
            }
          />

          {/* Admin-only routes */}
          <Route
            path="/admin/articles"
            element={
              <ProtectedRoute requireProfileComplete requireRole="ADMIN">
                <AdminArticleManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/scraping"
            element={
              <ProtectedRoute requireProfileComplete requireRole="ADMIN">
                <AdminScrapingDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/exercises"
            element={
              <ProtectedRoute requireProfileComplete requireRole="ADMIN">
                <AdminExerciseManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <ProtectedRoute requireProfileComplete requireRole="ADMIN">
                <AdminSettings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/users/new"
            element={
              <ProtectedRoute requireProfileComplete requireRole="ADMIN">
                <UserForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/users/:id"
            element={
              <ProtectedRoute requireProfileComplete requireRole="ADMIN">
                <UserDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/users/:id/edit"
            element={
              <ProtectedRoute requireProfileComplete requireRole="ADMIN">
                <UserForm />
              </ProtectedRoute>
            }
          />

          {/* Redirect unknown routes */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {!isAdminRoute && (
        <footer className="bg-[#1c222c] mt-12 border-t border-[#2a303c]">
          <div className="max-w-7xl mx-auto px-6 py-8 text-center">
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="w-8 h-8 bg-[#ff6b35] rounded-lg flex items-center justify-center">
                <span className="text-white font-black text-sm">H</span>
              </div>
              <span className="text-white font-bold tracking-wide">IRONCLAD FITNESS</span>
            </div>
            <p className="text-gray-500 text-sm">
              Transform your body. Elevate your mind.
            </p>
          </div>
        </footer>
      )}
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <ProgramProvider>
          <AppContent />
        </ProgramProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
