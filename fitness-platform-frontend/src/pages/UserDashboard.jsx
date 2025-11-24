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

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-[#d32f2f] mx-auto"></div>
          <p className="mt-6 text-white font-bold text-lg uppercase tracking-wide">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tight">
            Welcome back, <span className="text-[#d32f2f]">{user?.firstName}</span>
          </h1>
          <p className="mt-3 text-gray-400 text-lg font-medium">
            READY TO DOMINATE YOUR WORKOUT?
          </p>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {quickStats.map((stat, index) => (
            <div key={index} className="bg-[#1e1e1e] rounded-lg shadow-lg p-6 border border-gray-800 hover:border-[#d32f2f] transition">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{stat.label}</p>
                  <p className="mt-2 text-3xl font-black text-white">{stat.value}</p>
                </div>
                <div className="text-4xl opacity-50">{stat.icon}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Workout Plan */}
            <div className="bg-[#1e1e1e] rounded-lg shadow-lg border border-gray-800">
              <div className="px-6 py-4 border-b border-gray-800 flex justify-between items-center">
                <h2 className="text-2xl font-black text-white uppercase">Your Programs</h2>
                {userPrograms.length > 0 && (
                  <button
                    onClick={() => navigate(`/programs/${userPrograms[0].id}`)}
                    className="text-[#d32f2f] hover:text-white text-sm font-bold uppercase tracking-wide transition"
                  >
                    View All →
                  </button>
                )}
              </div>
              <div className="p-6">
                {upcomingWorkouts.length > 0 ? (
                  <>
                    <div className="space-y-3">
                      {upcomingWorkouts.map((workout) => (
                        <div key={workout.id} className="flex items-center justify-between p-4 bg-[#2a2a2a] rounded-lg hover:bg-[#333] transition border border-gray-800">
                          <div className="flex items-center space-x-4 flex-1">
                            <div className="flex-shrink-0">
                              <div className="w-14 h-14 bg-[#d32f2f] rounded flex items-center justify-center">
                                <span className="text-white font-black text-xs uppercase">{workout.day.slice(0, 3)}</span>
                              </div>
                            </div>
                            <div className="flex-1">
                              <h3 className="text-base font-bold text-white uppercase">{workout.workout}</h3>
                              <p className="text-sm text-gray-400 mt-1">{workout.description}</p>
                              <p className="text-xs text-[#d32f2f] mt-1 font-bold">{workout.duration} MIN</p>
                            </div>
                          </div>
                          <button
                            onClick={() => navigate(`/programs/${workout.programId}`)}
                            className="px-5 py-2 bg-[#d32f2f] text-white text-sm rounded hover:bg-[#b71c1c] transition font-bold uppercase"
                          >
                            Start
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="mt-6 pt-6 border-t border-gray-800">
                      <button
                        onClick={() => navigate('/programs/generate')}
                        className="w-full px-4 py-3 bg-[#2a2a2a] text-white rounded-lg hover:bg-[#d32f2f] transition font-bold uppercase tracking-wide border border-gray-800"
                      >
                        ⚡ Generate New Program
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12">
                    <div className="text-7xl mb-6">💪</div>
                    <p className="text-gray-400 mb-2 font-bold text-lg uppercase">No Programs Yet</p>
                    <p className="text-gray-500 mb-6 text-sm">Start your fitness journey today</p>
                    <button
                      onClick={() => navigate('/programs/generate')}
                      className="px-8 py-4 bg-[#d32f2f] text-white rounded-lg hover:bg-[#b71c1c] transition font-black uppercase tracking-wide text-lg"
                    >
                      Create Your Program
                    </button>
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Profile Summary */}
            <div className="bg-[#1e1e1e] rounded-lg shadow-lg border border-gray-800">
              <div className="px-6 py-4 border-b border-gray-800">
                <h2 className="text-xl font-bold text-white">Your Profile</h2>
              </div>
              <div className="p-6">
                <div className="flex items-center space-x-4 mb-6">
                  <div className="w-16 h-16 bg-[#d32f2f] rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-xl">
                      {user?.firstName?.[0]}{user?.lastName?.[0]}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-bold text-white">
                      {user?.firstName} {user?.lastName}
                    </h3>
                    <p className="text-sm text-gray-400">{user?.email}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Member since</span>
                    <span className="font-medium text-white">{formatMemberSince()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Height</span>
                    <span className="font-medium text-white">
                      {userProfile?.height ? `${userProfile.height} cm` : 'Not set'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Profile</span>
                    <span className="font-medium text-[#d32f2f]">Complete</span>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/profile/edit')}
                  className="mt-6 w-full px-4 py-3 bg-[#d32f2f] text-white rounded-lg hover:bg-[#b71c1c] transition font-bold uppercase tracking-wide"
                >
                  Edit Profile
                </button>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-[#1e1e1e] rounded-lg shadow-lg border border-gray-800">
              <div className="px-6 py-4 border-b border-gray-800">
                <h2 className="text-xl font-bold text-white">Quick Actions</h2>
              </div>
              <div className="p-6 space-y-3">
                <button
                  onClick={() => navigate('/programs/generate')}
                  className="w-full px-4 py-3 bg-[#2a2a2a] text-white rounded-lg hover:bg-[#d32f2f] transition font-bold text-left border border-gray-800"
                >
                  ⚡ Generate Program
                </button>
                <button
                  onClick={() => navigate('/exercises')}
                  className="w-full px-4 py-3 bg-[#2a2a2a] text-white rounded-lg hover:bg-[#d32f2f] transition font-bold text-left border border-gray-800"
                >
                  💪 Browse Exercises
                </button>
                <button
                  onClick={() => navigate('/profile/edit')}
                  className="w-full px-4 py-3 bg-[#2a2a2a] text-white rounded-lg hover:bg-[#d32f2f] transition font-bold text-left border border-gray-800"
                >
                  ⚙️ Update Settings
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
