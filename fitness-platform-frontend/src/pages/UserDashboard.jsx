import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import programService from '../services/programService';

const UserDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = useState(null);
  const [userPrograms, setUserPrograms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        // User profile comes from AuthContext, just fetch programs
        const programs = await programService.getUserPrograms();
        setUserPrograms(programs);
        // Set userProfile from AuthContext user
        setUserProfile(user);
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      loadDashboardData();
    } else {
      setLoading(false);
    }
  }, [user]);

  // Calculate days active
  const getDaysActive = () => {
    if (!userProfile?.createdAt) return 0;
    const created = new Date(userProfile.createdAt);
    const now = new Date();
    const diffTime = Math.abs(now - created);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Format enum values to readable text
  const formatEnumValue = (value) => {
    if (!value) return 'Not set';
    return value.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  // Format date to readable format
  const formatMemberSince = () => {
    if (!userProfile?.createdAt) return 'Today';
    const created = new Date(userProfile.createdAt);
    return created.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const quickStats = [
    {
      label: 'Current Weight',
      value: userProfile?.weight ? `${userProfile.weight} kg` : '-- kg',
      icon: '⚖️'
    },
    {
      label: 'Goal',
      value: formatEnumValue(userProfile?.primaryGoal),
      icon: '🎯'
    },
    {
      label: 'Experience',
      value: formatEnumValue(userProfile?.experienceLevel),
      icon: '💪'
    },
    {
      label: 'Days Active',
      value: getDaysActive(),
      icon: '📅'
    }
  ];

  // Get day name from session dayOfWeek
  const getDayName = (dayOfWeek) => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    return days[dayOfWeek - 1] || `Day ${dayOfWeek}`;
  };

  // Get upcoming workouts from user's active program (most recent program)
  const getUpcomingWorkouts = () => {
    if (!userPrograms || userPrograms.length === 0) return [];

    // Get the most recent program
    const latestProgram = userPrograms[0];
    if (!latestProgram?.sessions || latestProgram.sessions.length === 0) return [];

    // Return up to 3 sessions
    return latestProgram.sessions.slice(0, 3).map(session => ({
      id: session.id,
      programId: latestProgram.id,
      day: getDayName(session.dayOfWeek),
      workout: session.name,
      description: session.focus,
      duration: session.estimatedDurationMinutes
    }));
  };

  const upcomingWorkouts = getUpcomingWorkouts();

  const recentActivity = [
    { date: 'Today', activity: 'Completed profile setup', type: 'milestone' },
    { date: 'Today', activity: 'Account created', type: 'account' }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.firstName}! 👋
          </h1>
          <p className="mt-2 text-gray-600">
            Here's your fitness journey overview
          </p>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {quickStats.map((stat, index) => (
            <div key={index} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                  <p className="mt-2 text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className="text-4xl">{stat.icon}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Workout Plan */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-900">Your Workout Programs</h2>
                {userPrograms.length > 0 && (
                  <button
                    onClick={() => navigate(`/programs/${userPrograms[0].id}`)}
                    className="text-indigo-600 hover:text-indigo-700 text-sm font-medium"
                  >
                    View Full Program
                  </button>
                )}
              </div>
              <div className="p-6">
                {upcomingWorkouts.length > 0 ? (
                  <>
                    <div className="space-y-4">
                      {upcomingWorkouts.map((workout) => (
                        <div key={workout.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                          <div className="flex items-center space-x-4">
                            <div className="flex-shrink-0">
                              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                                <span className="text-indigo-600 font-bold text-xs">{workout.day.slice(0, 3)}</span>
                              </div>
                            </div>
                            <div>
                              <h3 className="text-sm font-medium text-gray-900">{workout.workout}</h3>
                              <p className="text-sm text-gray-500">{workout.description}</p>
                              <p className="text-xs text-gray-400 mt-1">{workout.duration} minutes</p>
                            </div>
                          </div>
                          <button
                            onClick={() => navigate(`/programs/${workout.programId}`)}
                            className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition"
                          >
                            View
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <button
                        onClick={() => navigate('/programs/generate')}
                        className="w-full px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition font-medium"
                      >
                        + Generate New Program
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-8">
                    <div className="text-6xl mb-4">🏋️</div>
                    <p className="text-gray-500 mb-4">You don't have any workout programs yet</p>
                    <button
                      onClick={() => navigate('/programs/generate')}
                      className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium"
                    >
                      Generate Your First Program
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Progress Chart Placeholder */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900">Progress Overview</h2>
              </div>
              <div className="p-6">
                <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-6xl mb-4">📊</div>
                    <p className="text-gray-500">Progress tracking coming soon!</p>
                    <p className="text-sm text-gray-400 mt-2">
                      Start logging your workouts to see your progress here
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Profile Summary */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900">Your Profile</h2>
              </div>
              <div className="p-6">
                <div className="flex items-center space-x-4 mb-6">
                  <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center">
                    <span className="text-indigo-600 font-bold text-xl">
                      {user?.firstName?.[0]}{user?.lastName?.[0]}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {user?.firstName} {user?.lastName}
                    </h3>
                    <p className="text-sm text-gray-500">{user?.email}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Member since</span>
                    <span className="font-medium text-gray-900">{formatMemberSince()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Height</span>
                    <span className="font-medium text-gray-900">
                      {userProfile?.height ? `${userProfile.height} cm` : 'Not set'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Profile</span>
                    <span className="font-medium text-green-600">Complete</span>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/profile/edit')}
                  className="mt-6 w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium"
                >
                  Edit Profile
                </button>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900">Recent Activity</h2>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {recentActivity.map((activity, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className={`w-2 h-2 mt-2 rounded-full ${
                        activity.type === 'milestone' ? 'bg-green-500' : 'bg-blue-500'
                      }`} />
                      <div>
                        <p className="text-sm text-gray-900">{activity.activity}</p>
                        <p className="text-xs text-gray-500">{activity.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900">Quick Actions</h2>
              </div>
              <div className="p-6 space-y-3">
                <button className="w-full px-4 py-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition font-medium text-left">
                  🏋️ Log Workout
                </button>
                <button className="w-full px-4 py-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition font-medium text-left">
                  📝 Update Progress
                </button>
                <button className="w-full px-4 py-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition font-medium text-left">
                  🎯 Set New Goal
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
