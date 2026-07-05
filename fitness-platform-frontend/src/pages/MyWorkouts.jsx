import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import workoutLogService from '../services/workoutLogService';

const MyWorkouts = () => {
    const navigate = useNavigate();
    const [workouts, setWorkouts] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, week, month

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [workoutsData, statsData] = await Promise.all([
                workoutLogService.getMyWorkouts(),
                workoutLogService.getProgressStats()
            ]);
            setWorkouts(workoutsData);
            setStats(statsData);
        } catch (error) {
            console.error('Failed to load workout data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this workout log?')) return;
        try {
            await workoutLogService.deleteWorkout(id);
            setWorkouts(workouts.filter(w => w.id !== id));
        } catch (error) {
            console.error('Failed to delete workout:', error);
        }
    };

    const getFilteredWorkouts = () => {
        if (filter === 'all') return workouts;
        const now = new Date();
        const filterDate = new Date();
        if (filter === 'week') filterDate.setDate(now.getDate() - 7);
        if (filter === 'month') filterDate.setMonth(now.getMonth() - 1);
        return workouts.filter(w => new Date(w.workoutDate) >= filterDate);
    };

    const groupWorkoutsByDate = (workouts) => {
        const grouped = {};
        workouts.forEach(workout => {
            const date = new Date(workout.workoutDate).toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            if (!grouped[date]) grouped[date] = [];
            grouped[date].push(workout);
        });
        return grouped;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0f1216] flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-[#ff6b35] mx-auto"></div>
                    <p className="mt-6 text-white font-semibold text-lg">Loading Workouts...</p>
                </div>
            </div>
        );
    }

    const groupedWorkouts = groupWorkoutsByDate(getFilteredWorkouts());

    return (
        <div className="min-h-screen bg-[#0f1216] py-8">
            <div className="max-w-6xl mx-auto px-6">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-black text-white">My Workouts</h1>
                        <p className="text-gray-400 mt-1">Track your fitness journey</p>
                    </div>
                    <button
                        onClick={() => navigate('/workouts/start')}
                        className="px-6 py-3 bg-[#ff6b35] hover:bg-[#e55a2d] text-white rounded-xl font-bold transition flex items-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Log Workout
                    </button>
                </div>

                {/* Stats Cards */}
                {stats && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                        <div className="bg-[#1c222c] rounded-xl p-5 border border-[#2a303c]">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-10 h-10 bg-[#ff6b35]/20 rounded-lg flex items-center justify-center">
                                    <svg className="w-5 h-5 text-[#ff6b35]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                            </div>
                            <p className="text-3xl font-black text-white">{stats.totalWorkouts}</p>
                            <p className="text-gray-400 text-sm">Total Workouts</p>
                        </div>
                        <div className="bg-[#1c222c] rounded-xl p-5 border border-[#2a303c]">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-10 h-10 bg-[#3b82f6]/20 rounded-lg flex items-center justify-center">
                                    <svg className="w-5 h-5 text-[#3b82f6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                </div>
                            </div>
                            <p className="text-3xl font-black text-white">{stats.currentStreak}</p>
                            <p className="text-gray-400 text-sm">Day Streak</p>
                        </div>
                        <div className="bg-[#1c222c] rounded-xl p-5 border border-[#2a303c]">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-10 h-10 bg-[#22c55e]/20 rounded-lg flex items-center justify-center">
                                    <svg className="w-5 h-5 text-[#22c55e]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                            </div>
                            <p className="text-3xl font-black text-white">{stats.thisWeekWorkouts}</p>
                            <p className="text-gray-400 text-sm">This Week</p>
                        </div>
                        <div className="bg-[#1c222c] rounded-xl p-5 border border-[#2a303c]">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-10 h-10 bg-[#f59e0b]/20 rounded-lg flex items-center justify-center">
                                    <svg className="w-5 h-5 text-[#f59e0b]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
                                    </svg>
                                </div>
                            </div>
                            <p className="text-3xl font-black text-white">{stats.totalWeightLifted?.toLocaleString() || 0}</p>
                            <p className="text-gray-400 text-sm">kg Lifted (total)</p>
                        </div>
                    </div>
                )}

                {/* Filter Tabs */}
                <div className="flex gap-2 mb-6">
                    {['all', 'week', 'month'].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded-lg font-semibold text-sm transition ${filter === f
                                    ? 'bg-[#ff6b35] text-white'
                                    : 'bg-[#1c222c] text-gray-400 hover:text-white'
                                }`}
                        >
                            {f === 'all' ? 'All Time' : f === 'week' ? 'This Week' : 'This Month'}
                        </button>
                    ))}
                </div>

                {/* Workout List */}
                {Object.keys(groupedWorkouts).length === 0 ? (
                    <div className="bg-[#1c222c] rounded-xl p-12 text-center border border-[#2a303c]">
                        <div className="text-6xl mb-4">💪</div>
                        <h3 className="text-xl font-bold text-white mb-2">No workouts logged yet</h3>
                        <p className="text-gray-400 mb-6">Start tracking your fitness progress today!</p>
                        <button
                            onClick={() => navigate('/workouts/start')}
                            className="px-6 py-3 bg-[#ff6b35] hover:bg-[#e55a2d] text-white rounded-xl font-bold transition"
                        >
                            Log Your First Workout
                        </button>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {Object.entries(groupedWorkouts).map(([date, dayWorkouts]) => (
                            <div key={date} className="bg-[#1c222c] rounded-xl border border-[#2a303c] overflow-hidden">
                                <div className="px-6 py-4 bg-[#0f1216] border-b border-[#2a303c]">
                                    <h3 className="text-white font-bold">{date}</h3>
                                    <p className="text-gray-400 text-sm">{dayWorkouts.length} exercise{dayWorkouts.length > 1 ? 's' : ''} logged</p>
                                </div>
                                <div className="divide-y divide-[#2a303c]">
                                    {dayWorkouts.map((workout) => (
                                        <div key={workout.id} className="px-6 py-4 flex items-center justify-between hover:bg-[#0f1216]/50 transition">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-[#ff6b35]/20 rounded-xl flex items-center justify-center">
                                                    <span className="text-[#ff6b35] font-bold text-sm">{workout.muscleGroup?.slice(0, 2) || '💪'}</span>
                                                </div>
                                                <div>
                                                    <h4 className="text-white font-semibold">{workout.exerciseName}</h4>
                                                    <div className="flex gap-3 mt-1">
                                                        <span className="text-[#ff6b35] text-sm font-medium">{workout.sets} sets</span>
                                                        <span className="text-gray-400 text-sm">×</span>
                                                        <span className="text-green-400 text-sm font-medium">{workout.reps} reps</span>
                                                        {workout.weight && (
                                                            <>
                                                                <span className="text-gray-400 text-sm">@</span>
                                                                <span className="text-blue-400 text-sm font-medium">{workout.weight} kg</span>
                                                            </>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                {workout.difficultyRating && (
                                                    <div className="flex gap-0.5">
                                                        {[1, 2, 3, 4, 5].map((star) => (
                                                            <svg
                                                                key={star}
                                                                className={`w-4 h-4 ${star <= workout.difficultyRating ? 'text-yellow-400' : 'text-gray-600'}`}
                                                                fill="currentColor"
                                                                viewBox="0 0 20 20"
                                                            >
                                                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                                            </svg>
                                                        ))}
                                                    </div>
                                                )}
                                                <button
                                                    onClick={() => handleDelete(workout.id)}
                                                    className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyWorkouts;
