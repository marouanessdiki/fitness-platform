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
    <nav className="bg-[#1e1e1e] shadow-2xl border-b-2 border-[#d32f2f]">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <Link to="/" className="flex items-center group">
            <span className="text-3xl">💪</span>
            <span className="ml-3 text-2xl font-black text-white uppercase tracking-tight group-hover:text-[#d32f2f] transition">
              FitForce
            </span>
          </Link>
          <div className="flex gap-6 items-center">
            {isAuthenticated ? (
              <>
                <span className="text-gray-400 font-medium hidden md:block">
                  {user?.firstName}
                  {isAdmin && <span className="ml-2 px-2 py-1 bg-[#d32f2f] text-white text-xs font-bold rounded uppercase">Admin</span>}
                </span>
                <Link
                  to="/"
                  className="text-white hover:text-[#d32f2f] transition font-bold uppercase text-sm"
                >
                  Dashboard
                </Link>
                <Link
                  to="/exercises"
                  className="text-white hover:text-[#d32f2f] transition font-bold uppercase text-sm hidden md:block"
                >
                  Exercises
                </Link>
                <Link
                  to="/programs/generate"
                  className="text-white hover:text-[#d32f2f] transition font-bold uppercase text-sm hidden md:block"
                >
                  Programs
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin/users"
                    className="text-white hover:text-[#d32f2f] transition font-bold uppercase text-sm"
                  >
                    Users
                  </Link>
                )}
                <button
                  onClick={logout}
                  className="bg-[#d32f2f] hover:bg-[#b71c1c] text-white px-5 py-2 rounded font-bold uppercase text-sm transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-white hover:text-[#d32f2f] transition font-bold uppercase text-sm"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-[#d32f2f] hover:bg-[#b71c1c] text-white px-5 py-2 rounded font-bold uppercase text-sm transition"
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
    <div className="min-h-screen bg-[#0a0a0a]">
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

      <footer className="bg-[#1e1e1e] shadow-2xl mt-8 border-t-2 border-[#d32f2f]">
        <div className="container mx-auto px-4 py-6 text-center">
          <p className="text-white font-black uppercase tracking-wide">FitForce Platform</p>
          <p className="text-gray-400 text-sm mt-2 font-medium">
            TRANSFORM YOUR BODY, ELEVATE YOUR MIND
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
