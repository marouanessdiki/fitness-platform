import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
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
import EditProfile from './pages/EditProfile';
import './App.css';

function Navigation() {
  const { isAuthenticated, user, logout } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  return (
    <nav className="bg-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <Link to="/" className="flex items-center">
            <span className="text-2xl font-bold text-blue-600">💪</span>
            <span className="ml-2 text-xl font-bold text-gray-800">
              Fitness Platform
            </span>
          </Link>
          <div className="flex gap-4 items-center">
            {isAuthenticated ? (
              <>
                <span className="text-gray-600">
                  Welcome, {user?.firstName}!
                  {isAdmin && <span className="ml-2 px-2 py-1 bg-purple-100 text-purple-800 text-xs font-semibold rounded">ADMIN</span>}
                </span>
                <Link
                  to="/"
                  className="text-gray-600 hover:text-blue-600 transition"
                >
                  Dashboard
                </Link>
                <Link
                  to="/exercises"
                  className="text-gray-600 hover:text-blue-600 transition"
                >
                  Exercises
                </Link>
                <Link
                  to="/programs/generate"
                  className="text-gray-600 hover:text-blue-600 transition"
                >
                  Generate Program
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin/users"
                    className="text-gray-600 hover:text-blue-600 transition"
                  >
                    Manage Users
                  </Link>
                )}
                <button
                  onClick={logout}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-gray-600 hover:text-blue-600 transition"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition"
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
  return (
    <div className="min-h-screen bg-gray-100">
      <Navigation />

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
              <ProtectedRoute requireProfileComplete>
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
                <UserList />
              </ProtectedRoute>
            }
          />

          {/* Exercise routes - accessible to all authenticated users */}
          <Route
            path="/exercises"
            element={
              <ProtectedRoute requireProfileComplete>
                <ExerciseList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/exercises/:id"
            element={
              <ProtectedRoute requireProfileComplete>
                <ExerciseDetail />
              </ProtectedRoute>
            }
          />

          {/* Program Generator routes - accessible to all authenticated users */}
          <Route
            path="/programs/generate"
            element={
              <ProtectedRoute requireProfileComplete>
                <ProgramGenerator />
              </ProtectedRoute>
            }
          />
          <Route
            path="/programs/:id"
            element={
              <ProtectedRoute requireProfileComplete>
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

          {/* Admin-only routes */}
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

      <footer className="bg-white shadow-lg mt-8">
        <div className="container mx-auto px-4 py-6 text-center text-gray-600">
          <p>Fitness Platform - Your Fitness Journey Companion</p>
          <p className="text-sm mt-2">
            API: {import.meta.env.VITE_API_BASE_URL || 'http://localhost:9090/api'}
          </p>
        </div>
      </footer>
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
