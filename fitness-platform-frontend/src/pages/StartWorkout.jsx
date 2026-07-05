import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import programService from '../services/programService';
import workoutLogService from '../services/workoutLogService';

const StartWorkout = () => {
    const { sessionId } = useParams();
    const [searchParams] = useSearchParams();
    const programId = searchParams.get('programId');
    const navigate = useNavigate();

    const [session, setSession] = useState(null);
    const [program, setProgram] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [exerciseLogs, setExerciseLogs] = useState([]);
    const [quickLogMode, setQuickLogMode] = useState(!sessionId);
    const [quickLog, setQuickLog] = useState({
        exerciseName: '',
        muscleGroup: 'CHEST',
        sets: 3,
        reps: 10,
        weight: '',
        difficultyRating: 3,
        notes: '',
        workoutDate: new Date().toISOString().split('T')[0]
    });
    const [workoutDate, setWorkoutDate] = useState(new Date().toISOString().split('T')[0]);
    const [timer, setTimer] = useState(0);
    const [isTimerRunning, setIsTimerRunning] = useState(false);
    const [restTimer, setRestTimer] = useState(0);
    const [isResting, setIsResting] = useState(false);

    const muscleGroups = ['CHEST', 'BACK', 'SHOULDERS', 'BICEPS', 'TRICEPS', 'LEGS', 'CORE', 'CARDIO'];

    useEffect(() => {
        if (sessionId && programId) {
            loadSessionData();
        } else {
            setLoading(false);
        }
    }, [sessionId, programId]);

    // Workout timer
    useEffect(() => {
        let interval;
        if (isTimerRunning) {
            interval = setInterval(() => setTimer(t => t + 1), 1000);
        }
        return () => clearInterval(interval);
    }, [isTimerRunning]);

    // Rest timer
    useEffect(() => {
        let interval;
        if (isResting && restTimer > 0) {
            interval = setInterval(() => {
                setRestTimer(t => {
                    if (t <= 1) {
                        setIsResting(false);
                        // Play notification sound
                        new Audio('/notification.mp3').play().catch(() => { });
                        return 0;
                    }
                    return t - 1;
                });
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isResting, restTimer]);

    const loadSessionData = async () => {
        try {
            const programData = await programService.getProgramById(programId);
            setProgram(programData);
            const sessionData = programData.sessions?.find(s => s.id === sessionId);
            if (sessionData) {
                setSession(sessionData);
                // Initialize exercise logs with session exercises
                const logs = sessionData.exercises?.map(ex => ({
                    exerciseId: ex.exercise?.id,
                    exerciseName: ex.exercise?.name || 'Unknown Exercise',
                    targetSets: ex.sets,
                    targetRepsMin: ex.repsMin,
                    targetRepsMax: ex.repsMax,
                    restSeconds: ex.restSeconds,
                    sets: ex.sets,
                    reps: ex.repsMin,
                    weight: '',
                    completed: false,
                    difficultyRating: 3
                })) || [];
                setExerciseLogs(logs);
            }
        } catch (error) {
            console.error('Failed to load session:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const startRestTimer = (seconds) => {
        setRestTimer(seconds);
        setIsResting(true);
    };

    const updateExerciseLog = (index, field, value) => {
        const updated = [...exerciseLogs];
        updated[index] = { ...updated[index], [field]: value };
        setExerciseLogs(updated);
    };

    const toggleExerciseComplete = (index) => {
        const updated = [...exerciseLogs];
        updated[index].completed = !updated[index].completed;
        setExerciseLogs(updated);

        // Start rest timer if completing an exercise
        if (updated[index].completed && updated[index].restSeconds) {
            startRestTimer(updated[index].restSeconds);
        }
    };

    const handleSaveWorkout = async () => {
        setSaving(true);
        try {
            const completedExercises = exerciseLogs.filter(ex => ex.completed);

            if (completedExercises.length === 0) {
                alert('Please complete at least one exercise before saving.');
                setSaving(false);
                return;
            }

            const workoutData = completedExercises.map(ex => ({
                programId: programId || null,
                sessionId: sessionId || null,
                workoutDate: new Date(workoutDate + 'T12:00:00').toISOString(),
                exerciseName: ex.exerciseName,
                muscleGroup: session?.sessionType || 'MIXED',
                sets: parseInt(ex.sets) || 0,
                reps: parseInt(ex.reps) || 0,
                weight: ex.weight ? parseFloat(ex.weight) : null,
                durationMinutes: Math.round(timer / 60),
                difficultyRating: ex.difficultyRating
            }));

            await workoutLogService.logWorkoutBatch(workoutData);
            navigate('/my-workouts', { state: { message: 'Workout saved successfully!' } });
        } catch (error) {
            console.error('Failed to save workout:', error);
            alert('Failed to save workout. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const handleQuickLogSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await workoutLogService.logWorkout({
                workoutDate: new Date(quickLog.workoutDate + 'T12:00:00').toISOString(),
                exerciseName: quickLog.exerciseName,
                muscleGroup: quickLog.muscleGroup,
                sets: parseInt(quickLog.sets),
                reps: parseInt(quickLog.reps),
                weight: quickLog.weight ? parseFloat(quickLog.weight) : null,
                difficultyRating: quickLog.difficultyRating,
                notes: quickLog.notes
            });
            navigate('/my-workouts', { state: { message: 'Exercise logged!' } });
        } catch (error) {
            console.error('Failed to log exercise:', error);
            alert('Failed to log exercise. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0f1216] flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-[#ff6b35] mx-auto"></div>
                    <p className="mt-6 text-white font-semibold text-lg">Loading Workout...</p>
                </div>
            </div>
        );
    }

    // Quick Log Mode (no session)
    if (quickLogMode) {
        return (
            <div className="min-h-screen bg-[#0f1216] py-8">
                <div className="max-w-2xl mx-auto px-6">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h1 className="text-3xl font-black text-white">Quick Log</h1>
                            <p className="text-gray-400 mt-1">Log an exercise without a program</p>
                        </div>
                        <button
                            onClick={() => navigate(-1)}
                            className="p-2 text-gray-400 hover:text-white transition"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    <form onSubmit={handleQuickLogSubmit} className="bg-[#1c222c] rounded-xl p-6 border border-[#2a303c]">
                        <div className="space-y-5">
                            <div>
                                <label className="block text-gray-400 text-sm font-medium mb-2">Exercise Name *</label>
                                <input
                                    type="text"
                                    value={quickLog.exerciseName}
                                    onChange={(e) => setQuickLog({ ...quickLog, exerciseName: e.target.value })}
                                    placeholder="e.g., Bench Press"
                                    className="w-full px-4 py-3 bg-[#0f1216] border border-[#2a303c] rounded-xl text-white focus:outline-none focus:border-[#ff6b35]"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-gray-400 text-sm font-medium mb-2">Workout Date</label>
                                <input
                                    type="date"
                                    value={quickLog.workoutDate}
                                    onChange={(e) => setQuickLog({ ...quickLog, workoutDate: e.target.value })}
                                    max={new Date().toISOString().split('T')[0]}
                                    className="w-full px-4 py-3 bg-[#0f1216] border border-[#2a303c] rounded-xl text-white focus:outline-none focus:border-[#ff6b35]"
                                />
                            </div>

                            <div>
                                <label className="block text-gray-400 text-sm font-medium mb-2">Muscle Group</label>
                                <select
                                    value={quickLog.muscleGroup}
                                    onChange={(e) => setQuickLog({ ...quickLog, muscleGroup: e.target.value })}
                                    className="w-full px-4 py-3 bg-[#0f1216] border border-[#2a303c] rounded-xl text-white focus:outline-none focus:border-[#ff6b35]"
                                >
                                    {muscleGroups.map(mg => (
                                        <option key={mg} value={mg}>{mg}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-gray-400 text-sm font-medium mb-2">Sets</label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={quickLog.sets}
                                        onChange={(e) => setQuickLog({ ...quickLog, sets: e.target.value })}
                                        className="w-full px-4 py-3 bg-[#0f1216] border border-[#2a303c] rounded-xl text-white focus:outline-none focus:border-[#ff6b35]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-400 text-sm font-medium mb-2">Reps</label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={quickLog.reps}
                                        onChange={(e) => setQuickLog({ ...quickLog, reps: e.target.value })}
                                        className="w-full px-4 py-3 bg-[#0f1216] border border-[#2a303c] rounded-xl text-white focus:outline-none focus:border-[#ff6b35]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-400 text-sm font-medium mb-2">Weight (kg)</label>
                                    <input
                                        type="number"
                                        step="0.5"
                                        min="0"
                                        value={quickLog.weight}
                                        onChange={(e) => setQuickLog({ ...quickLog, weight: e.target.value })}
                                        placeholder="0"
                                        className="w-full px-4 py-3 bg-[#0f1216] border border-[#2a303c] rounded-xl text-white focus:outline-none focus:border-[#ff6b35]"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-gray-400 text-sm font-medium mb-2">Difficulty</label>
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setQuickLog({ ...quickLog, difficultyRating: star })}
                                            className="p-2"
                                        >
                                            <svg
                                                className={`w-8 h-8 ${star <= quickLog.difficultyRating ? 'text-yellow-400' : 'text-gray-600'} transition`}
                                                fill="currentColor"
                                                viewBox="0 0 20 20"
                                            >
                                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                            </svg>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-gray-400 text-sm font-medium mb-2">Notes (optional)</label>
                                <textarea
                                    value={quickLog.notes}
                                    onChange={(e) => setQuickLog({ ...quickLog, notes: e.target.value })}
                                    placeholder="How did this exercise feel?"
                                    rows={3}
                                    className="w-full px-4 py-3 bg-[#0f1216] border border-[#2a303c] rounded-xl text-white focus:outline-none focus:border-[#ff6b35] resize-none"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={saving || !quickLog.exerciseName}
                            className="w-full mt-6 py-4 bg-[#ff6b35] hover:bg-[#e55a2d] disabled:opacity-50 text-white rounded-xl font-bold text-lg transition"
                        >
                            {saving ? 'Saving...' : 'Log Exercise'}
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    // Session-based Workout Mode
    return (
        <div className="min-h-screen bg-[#0f1216] py-8">
            <div className="max-w-4xl mx-auto px-6">
                {/* Header */}
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h1 className="text-2xl font-black text-white">{session?.name || 'Workout'}</h1>
                        <p className="text-gray-400">{program?.name}</p>
                    </div>
                    <button
                        onClick={() => navigate(-1)}
                        className="p-2 text-gray-400 hover:text-white transition"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Workout Date Selector */}
                <div className="bg-[#1c222c] rounded-xl p-4 mb-4 flex items-center justify-between border border-[#2a303c]">
                    <div className="flex items-center gap-3">
                        <svg className="w-5 h-5 text-[#ff6b35]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span className="text-gray-400 text-sm font-medium">Workout Date:</span>
                    </div>
                    <input
                        type="date"
                        value={workoutDate}
                        onChange={(e) => setWorkoutDate(e.target.value)}
                        max={new Date().toISOString().split('T')[0]}
                        className="px-4 py-2 bg-[#0f1216] border border-[#2a303c] rounded-xl text-white focus:outline-none focus:border-[#ff6b35]"
                    />
                </div>

                {/* Timer Bar */}
                <div className="bg-[#1c222c] rounded-xl p-4 mb-6 flex items-center justify-between border border-[#2a303c]">
                    <div className="flex items-center gap-4">
                        <div className="text-3xl font-mono font-bold text-white">{formatTime(timer)}</div>
                        <button
                            onClick={() => setIsTimerRunning(!isTimerRunning)}
                            className={`px-4 py-2 rounded-lg font-semibold text-sm ${isTimerRunning ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'
                                }`}
                        >
                            {isTimerRunning ? 'Pause' : 'Start'}
                        </button>
                    </div>

                    {/* Rest Timer */}
                    {isResting && (
                        <div className="flex items-center gap-3 bg-[#ff6b35]/20 px-4 py-2 rounded-xl">
                            <span className="text-[#ff6b35] font-semibold">Rest:</span>
                            <span className="text-2xl font-mono font-bold text-white">{formatTime(restTimer)}</span>
                            <button
                                onClick={() => setIsResting(false)}
                                className="text-gray-400 hover:text-white"
                            >
                                Skip
                            </button>
                        </div>
                    )}

                    <div className="text-gray-400 text-sm">
                        {exerciseLogs.filter(e => e.completed).length}/{exerciseLogs.length} completed
                    </div>
                </div>

                {/* Exercise List */}
                <div className="space-y-4 mb-8">
                    {exerciseLogs.map((exercise, index) => (
                        <div
                            key={index}
                            className={`bg-[#1c222c] rounded-xl border ${exercise.completed ? 'border-green-500/50 bg-green-500/5' : 'border-[#2a303c]'
                                } overflow-hidden transition-all`}
                        >
                            <div className="p-5">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() => toggleExerciseComplete(index)}
                                            className={`w-8 h-8 rounded-lg flex items-center justify-center transition ${exercise.completed
                                                ? 'bg-green-500 text-white'
                                                : 'bg-[#2a303c] text-gray-400 hover:text-white'
                                                }`}
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                            </svg>
                                        </button>
                                        <div>
                                            <h3 className={`font-bold ${exercise.completed ? 'text-green-400' : 'text-white'}`}>
                                                {exercise.exerciseName}
                                            </h3>
                                            <p className="text-gray-400 text-sm">
                                                Target: {exercise.targetSets} × {exercise.targetRepsMin}-{exercise.targetRepsMax} reps
                                            </p>
                                        </div>
                                    </div>

                                    {exercise.restSeconds && (
                                        <button
                                            onClick={() => startRestTimer(exercise.restSeconds)}
                                            className="px-3 py-1.5 bg-[#2a303c] hover:bg-[#ff6b35] text-gray-300 hover:text-white rounded-lg text-sm font-medium transition"
                                        >
                                            Rest {exercise.restSeconds}s
                                        </button>
                                    )}
                                </div>

                                {/* Input Row */}
                                <div className="grid grid-cols-4 gap-3">
                                    <div>
                                        <label className="block text-gray-500 text-xs mb-1">Sets</label>
                                        <input
                                            type="number"
                                            min="1"
                                            value={exercise.sets}
                                            onChange={(e) => updateExerciseLog(index, 'sets', e.target.value)}
                                            className="w-full px-3 py-2 bg-[#0f1216] border border-[#2a303c] rounded-lg text-white text-center focus:outline-none focus:border-[#ff6b35]"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-gray-500 text-xs mb-1">Reps</label>
                                        <input
                                            type="number"
                                            min="1"
                                            value={exercise.reps}
                                            onChange={(e) => updateExerciseLog(index, 'reps', e.target.value)}
                                            className="w-full px-3 py-2 bg-[#0f1216] border border-[#2a303c] rounded-lg text-white text-center focus:outline-none focus:border-[#ff6b35]"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-gray-500 text-xs mb-1">Weight (kg)</label>
                                        <input
                                            type="number"
                                            step="0.5"
                                            min="0"
                                            value={exercise.weight}
                                            onChange={(e) => updateExerciseLog(index, 'weight', e.target.value)}
                                            placeholder="0"
                                            className="w-full px-3 py-2 bg-[#0f1216] border border-[#2a303c] rounded-lg text-white text-center focus:outline-none focus:border-[#ff6b35]"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-gray-500 text-xs mb-1">Difficulty</label>
                                        <div className="flex justify-center gap-1 py-1.5">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <button
                                                    key={star}
                                                    type="button"
                                                    onClick={() => updateExerciseLog(index, 'difficultyRating', star)}
                                                >
                                                    <svg
                                                        className={`w-5 h-5 ${star <= exercise.difficultyRating ? 'text-yellow-400' : 'text-gray-600'}`}
                                                        fill="currentColor"
                                                        viewBox="0 0 20 20"
                                                    >
                                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                                    </svg>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Save Button */}
                <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[#0f1216] via-[#0f1216] to-transparent">
                    <div className="max-w-4xl mx-auto">
                        <button
                            onClick={handleSaveWorkout}
                            disabled={saving || exerciseLogs.filter(e => e.completed).length === 0}
                            className="w-full py-4 bg-[#ff6b35] hover:bg-[#e55a2d] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold text-lg transition flex items-center justify-center gap-2"
                        >
                            {saving ? (
                                <>
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                    Finish Workout ({exerciseLogs.filter(e => e.completed).length}/{exerciseLogs.length} exercises)
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StartWorkout;
