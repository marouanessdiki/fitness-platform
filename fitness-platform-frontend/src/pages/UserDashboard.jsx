import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import programService from '../services/programService';
import nutritionService from '../services/nutritionService';
import workoutLogService from '../services/workoutLogService';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ArcElement,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ArcElement
);

const UserDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = useState(null);
  const [userPrograms, setUserPrograms] = useState([]);
  const [nutritionPlan, setNutritionPlan] = useState(null);
  const [workoutStats, setWorkoutStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [nutritionLoading, setNutritionLoading] = useState(true);
  const [heroSlide, setHeroSlide] = useState(0);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [programs, stats] = await Promise.all([
          programService.getUserPrograms(),
          workoutLogService.getProgressStats()
        ]);
        setUserPrograms(programs);
        setWorkoutStats(stats);
        setUserProfile(user);
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    const loadNutritionData = async () => {
      try {
        const nutrition = await nutritionService.calculateNutrition();
        setNutritionPlan(nutrition);
      } catch (error) {
        console.error('Failed to load nutrition data:', error);
      } finally {
        setNutritionLoading(false);
      }
    };

    if (user) {
      loadDashboardData();
      loadNutritionData();
    } else {
      setLoading(false);
      setNutritionLoading(false);
    }
  }, [user]);

  // Progress chart data - use real data if available
  const progressData = {
    labels: workoutStats?.weeklyProgress?.map(w => w.week) || ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'],
    datasets: [
      {
        label: 'Workouts Completed',
        data: workoutStats?.weeklyProgress?.map(w => w.workoutsCompleted) || [0, 0, 0, 0, 0, 0],
        borderColor: '#ff6b35',
        backgroundColor: 'rgba(255, 107, 53, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#ff6b35',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5,
      },
    ],
  };

  const progressOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: '#1c222c',
        titleColor: '#fff',
        bodyColor: '#9ca3af',
        borderColor: '#2a303c',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(42, 48, 60, 0.5)',
        },
        ticks: {
          color: '#9ca3af',
        },
      },
      y: {
        grid: {
          color: 'rgba(42, 48, 60, 0.5)',
        },
        ticks: {
          color: '#9ca3af',
        },
        beginAtZero: true,
      },
    },
  };

  // Nutrition donut chart - use real data if available
  const nutritionData = {
    labels: ['Protein', 'Carbs', 'Fats'],
    datasets: [
      {
        data: nutritionPlan ? [
          nutritionPlan.protein?.percentage || 0,
          nutritionPlan.carbs?.percentage || 0,
          nutritionPlan.fats?.percentage || 0
        ] : [35, 45, 20],
        backgroundColor: ['#ff6b35', '#3b82f6', '#22c55e'],
        borderColor: '#1c222c',
        borderWidth: 3,
        hoverOffset: 4,
      },
    ],
  };

  const nutritionOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#9ca3af',
          padding: 15,
          usePointStyle: true,
        },
      },
    },
  };

  // Get upcoming workouts from user's active program
  const getUpcomingWorkouts = () => {
    if (!userPrograms || userPrograms.length === 0) return [];
    const latestProgram = userPrograms[0];
    if (!latestProgram?.sessions || latestProgram.sessions.length === 0) return [];
    return latestProgram.sessions.slice(0, 3).map(session => ({
      id: session.id,
      programId: latestProgram.id,
      day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][session.dayOfWeek - 1] || `Day ${session.dayOfWeek}`,
      workout: session.name,
      description: session.focus,
      duration: session.estimatedDurationMinutes
    }));
  };

  const upcomingWorkouts = getUpcomingWorkouts();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f1216] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-[#ff6b35] mx-auto"></div>
          <p className="mt-6 text-white font-semibold text-lg">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f1216] py-6">
      <div className="max-w-7xl mx-auto px-6">

        {/* Hero Section */}
        <section
          className="relative bg-cover bg-center rounded-[20px] overflow-hidden mb-8 transition-all duration-500"
          style={{
            backgroundImage: `linear-gradient(to right, rgba(15,18,22,0.95), rgba(15,18,22,0.3)), url('/hero-gym${heroSlide === 0 ? '' : heroSlide + 1}.jpg')`,
            height: '400px'
          }}
        >
          <div className="absolute inset-0 flex items-center">
            <div className="px-12">
              <h1 className="text-6xl font-black text-white leading-none tracking-tight">
                {heroSlide === 0 && <>UNLEASH<br />YOUR<br />POTENTIAL</>}
                {heroSlide === 1 && <>PUSH<br />YOUR<br />LIMITS</>}
                {heroSlide === 2 && <>ACHIEVE<br />YOUR<br />GOALS</>}
              </h1>
              <div className="w-24 h-1.5 bg-[#ff6b35] rounded-full mt-6"></div>
            </div>
          </div>

          {/* Slider Dots */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3">
            {[0, 1, 2].map((i) => (
              <button
                key={i}
                onClick={() => setHeroSlide(i)}
                className={`h-1.5 rounded-full transition-all ${heroSlide === i ? 'w-8 bg-[#ff6b35]' : 'w-8 bg-gray-600 hover:bg-gray-500'
                  }`}
              />
            ))}
          </div>
        </section>

        {/* Dashboard Cards Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">

          {/* Today's Workout Card */}
          <div className="bg-[#1c222c] rounded-[20px] p-6 hover:ring-1 hover:ring-[#ff6b35]/50 transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-[#ff6b35]/20 rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-[#ff6b35]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
              </div>
              <h3 className="text-white font-semibold">Today's Workout</h3>
            </div>

            {upcomingWorkouts.length > 0 ? (
              <div>
                <p className="text-2xl font-bold text-white mb-1">{upcomingWorkouts[0]?.workout}</p>
                <p className="text-gray-400 text-sm mb-4">{upcomingWorkouts[0]?.description}</p>
                <button
                  onClick={() => navigate(`/workouts/start/${upcomingWorkouts[0]?.id}?programId=${upcomingWorkouts[0]?.programId}`)}
                  className="w-full py-2.5 bg-[#ff6b35] hover:bg-[#e55a2d] text-white rounded-xl font-semibold text-sm transition"
                >
                  Start Workout
                </button>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-gray-400 mb-3">No workout scheduled</p>
                <button
                  onClick={() => navigate('/programs/generate')}
                  className="text-[#ff6b35] font-semibold text-sm hover:underline"
                >
                  Create a program →
                </button>
              </div>
            )}
          </div>

          {/* Progress Tracker Card */}
          <div className="bg-[#1c222c] rounded-[20px] p-6 hover:ring-1 hover:ring-[#3b82f6]/50 transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-[#3b82f6]/20 rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-[#3b82f6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                </svg>
              </div>
              <h3 className="text-white font-semibold">Progress Tracker</h3>
            </div>
            <div className="h-32">
              <Line data={progressData} options={progressOptions} />
            </div>
          </div>

          {/* Nutrition Plan Card */}
          <div
            onClick={() => navigate('/nutrition')}
            className="bg-[#1c222c] rounded-[20px] p-6 hover:ring-1 hover:ring-[#22c55e]/50 transition-all cursor-pointer"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-[#22c55e]/20 rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-[#22c55e]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <h3 className="text-white font-semibold">Nutrition Plan</h3>
            </div>

            {nutritionLoading ? (
              <div className="flex items-center justify-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#22c55e]"></div>
              </div>
            ) : nutritionPlan ? (
              <>
                <div className="mb-4">
                  <p className="text-2xl font-bold text-white">{nutritionPlan.targetCalories}</p>
                  <p className="text-gray-400 text-sm">Daily Calories</p>
                </div>
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div>
                    <p className="text-sm font-semibold text-[#ff6b35]">{nutritionPlan.protein?.grams?.toFixed(0)}g</p>
                    <p className="text-xs text-gray-400">Protein</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#3b82f6]">{nutritionPlan.carbs?.grams?.toFixed(0)}g</p>
                    <p className="text-xs text-gray-400">Carbs</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#22c55e]">{nutritionPlan.fats?.grams?.toFixed(0)}g</p>
                    <p className="text-xs text-gray-400">Fats</p>
                  </div>
                </div>
                <div className="h-32">
                  <Doughnut data={nutritionData} options={nutritionOptions} />
                </div>
              </>
            ) : (
              <div className="h-32 flex items-center justify-center">
                <p className="text-gray-400 text-sm text-center">
                  Complete your profile to get personalized nutrition recommendations
                </p>
              </div>
            )}
          </div>

          {/* Community Challenges Card */}
          <div className="bg-[#1c222c] rounded-[20px] p-6 hover:ring-1 hover:ring-[#f59e0b]/50 transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-[#f59e0b]/20 rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-[#f59e0b]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              </div>
              <h3 className="text-white font-semibold">Community</h3>
            </div>
            <p className="text-gray-400 text-sm mb-3">Join challenges with other fitness enthusiasts</p>
            <div className="flex -space-x-2">
              {['👤', '👤', '👤', '👤'].map((_, i) => (
                <div key={i} className="w-8 h-8 rounded-full bg-[#2a303c] border-2 border-[#1c222c] flex items-center justify-center text-xs">
                  👤
                </div>
              ))}
              <div className="w-8 h-8 rounded-full bg-[#ff6b35] border-2 border-[#1c222c] flex items-center justify-center text-xs text-white font-bold">
                +5
              </div>
            </div>
          </div>
        </section>

        {/* Lower Section - Programs & Profile */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">

          {/* Your Programs */}
          <div className="lg:col-span-2 bg-[#1c222c] rounded-[20px] p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white">Your Programs</h2>
              {userPrograms.length > 0 && (
                <button
                  onClick={() => navigate(`/programs/${userPrograms[0].id}`)}
                  className="text-[#ff6b35] font-semibold text-sm hover:underline"
                >
                  View All →
                </button>
              )}
            </div>

            {upcomingWorkouts.length > 0 ? (
              <div className="space-y-4">
                {upcomingWorkouts.map((workout) => (
                  <div key={workout.id} className="flex items-center justify-between p-4 bg-[#0f1216] rounded-xl hover:ring-1 hover:ring-[#2a303c] transition">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-[#ff6b35] rounded-xl flex items-center justify-center">
                        <span className="text-white font-bold text-sm">{workout.day}</span>
                      </div>
                      <div>
                        <h3 className="text-white font-semibold">{workout.workout}</h3>
                        <p className="text-gray-400 text-sm">{workout.description}</p>
                        <p className="text-[#ff6b35] text-xs font-semibold mt-1">{workout.duration} MIN</p>
                      </div>
                    </div>
                    <button
                      onClick={() => navigate(`/workouts/start/${workout.id}?programId=${workout.programId}`)}
                      className="px-5 py-2.5 bg-[#2a303c] hover:bg-[#ff6b35] text-white rounded-xl font-semibold text-sm transition"
                    >
                      Start
                    </button>
                  </div>
                ))}

                <div className="grid grid-cols-2 gap-3 pt-4">
                  <button
                    onClick={() => navigate('/programs/generate')}
                    className="py-3 bg-[#0f1216] hover:bg-[#ff6b35] text-white rounded-xl font-semibold text-sm transition border border-[#2a303c] hover:border-[#ff6b35]"
                  >
                    ⚡ Generate New
                  </button>
                  <button
                    onClick={() => navigate('/programs/create')}
                    className="py-3 bg-[#0f1216] hover:bg-[#ff6b35] text-white rounded-xl font-semibold text-sm transition border border-[#2a303c] hover:border-[#ff6b35]"
                  >
                    ✏️ Create Manual
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-6xl mb-6">💪</div>
                <p className="text-gray-400 mb-2 font-semibold text-lg">No Programs Yet</p>
                <p className="text-gray-500 mb-6 text-sm">Start your fitness journey today</p>
                <button
                  onClick={() => navigate('/programs/generate')}
                  className="px-8 py-3 bg-[#ff6b35] hover:bg-[#e55a2d] text-white rounded-xl font-bold transition"
                >
                  Create Your Program
                </button>
              </div>
            )}
          </div>

          {/* Profile Card */}
          <div className="bg-[#1c222c] rounded-[20px] p-6">
            <h2 className="text-xl font-bold text-white mb-6">Your Profile</h2>

            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-[#ff6b35] to-[#e55a2d] rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-xl">
                  {user?.firstName?.[0]}{user?.lastName?.[0]}
                </span>
              </div>
              <div>
                <h3 className="text-white font-semibold text-lg">
                  {user?.firstName} {user?.lastName}
                </h3>
                <p className="text-gray-400 text-sm">{user?.email}</p>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between py-2 border-b border-[#2a303c]">
                <span className="text-gray-400 text-sm">Weight</span>
                <span className="text-white font-medium text-sm">
                  {userProfile?.weight ? `${userProfile.weight} kg` : '-- kg'}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#2a303c]">
                <span className="text-gray-400 text-sm">Height</span>
                <span className="text-white font-medium text-sm">
                  {userProfile?.height ? `${userProfile.height} cm` : '-- cm'}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-[#2a303c]">
                <span className="text-gray-400 text-sm">Goal</span>
                <span className="text-[#ff6b35] font-medium text-sm">
                  {userProfile?.primaryGoal?.replace(/_/g, ' ') || 'Not set'}
                </span>
              </div>
            </div>

            <button
              onClick={() => navigate('/profile/edit')}
              className="w-full py-3 bg-[#0f1216] hover:bg-[#ff6b35] text-white rounded-xl font-semibold text-sm transition border border-[#2a303c] hover:border-[#ff6b35]"
            >
              Edit Profile
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default UserDashboard;
