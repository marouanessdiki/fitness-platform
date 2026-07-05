import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import programService from '../services/programService';
import exerciseService from '../services/exerciseService';

const ManualProgramCreator = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [exercises, setExercises] = useState([]);
  const [selectedExercises, setSelectedExercises] = useState({});

  const [programData, setProgramData] = useState({
    name: '',
    description: '',
    goal: 'MUSCLE_GAIN',
    durationWeeks: 8,
    daysPerWeek: 4,
    splitType: 'UPPER_LOWER',
    difficultyLevel: 'INTERMEDIATE'
  });

  const [sessions, setSessions] = useState([
    {
      dayOfWeek: 1,
      name: 'Day 1',
      sessionType: 'UPPER',
      description: '',
      estimatedDurationMinutes: 60,
      exercises: []
    }
  ]);

  // Load exercises
  useEffect(() => {
    const loadExercises = async () => {
      try {
        // Fetch all exercises (use large page size to get all)
        const exerciseData = await exerciseService.getExercises({ size: 1000 });
        // Handle paginated response - content contains the actual exercises
        setExercises(exerciseData.content || exerciseData);
      } catch (err) {
        console.error('Failed to load exercises:', err);
        setError('Failed to load exercises');
      }
    };
    loadExercises();
  }, []);

  const handleProgramChange = (e) => {
    const { name, value, type } = e.target;
    setProgramData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseInt(value) : value
    }));
  };

  const handleSessionChange = (index, field, value) => {
    const newSessions = [...sessions];
    newSessions[index][field] = field === 'dayOfWeek' || field === 'estimatedDurationMinutes'
      ? parseInt(value)
      : value;
    setSessions(newSessions);
  };

  const addSession = () => {
    setSessions([...sessions, {
      dayOfWeek: sessions.length + 1,
      name: `Day ${sessions.length + 1}`,
      sessionType: 'FULL_BODY',
      description: '',
      estimatedDurationMinutes: 60,
      exercises: []
    }]);
  };

  const removeSession = (index) => {
    if (sessions.length > 1) {
      setSessions(sessions.filter((_, i) => i !== index));
    }
  };

  const addExerciseToSession = (sessionIndex) => {
    const newSessions = [...sessions];
    newSessions[sessionIndex].exercises.push({
      exerciseId: '',
      orderIndex: newSessions[sessionIndex].exercises.length,
      sets: 3,
      repsMin: 8,
      repsMax: 12,
      restSeconds: 60,
      notes: ''
    });
    setSessions(newSessions);
  };

  const removeExerciseFromSession = (sessionIndex, exerciseIndex) => {
    const newSessions = [...sessions];
    newSessions[sessionIndex].exercises = newSessions[sessionIndex].exercises
      .filter((_, i) => i !== exerciseIndex)
      .map((ex, i) => ({ ...ex, orderIndex: i }));
    setSessions(newSessions);
  };

  const handleExerciseChange = (sessionIndex, exerciseIndex, field, value) => {
    const newSessions = [...sessions];
    newSessions[sessionIndex].exercises[exerciseIndex][field] =
      ['sets', 'repsMin', 'repsMax', 'restSeconds', 'orderIndex'].includes(field)
        ? parseInt(value)
        : value;
    setSessions(newSessions);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validate that all sessions have at least one exercise
    for (let i = 0; i < sessions.length; i++) {
      if (sessions[i].exercises.length === 0) {
        setError(`Session ${i + 1} must have at least one exercise`);
        setLoading(false);
        return;
      }
      // Validate that all exercises have an exercise selected
      for (let j = 0; j < sessions[i].exercises.length; j++) {
        if (!sessions[i].exercises[j].exerciseId) {
          setError(`Please select an exercise for all exercises in Session ${i + 1}`);
          setLoading(false);
          return;
        }
      }
    }

    try {
      const requestData = {
        ...programData,
        sessions: sessions
      };
      const program = await programService.createManualProgram(requestData);
      navigate(`/programs/${program.id}`);
    } catch (err) {
      console.error('Failed to create program:', err);
      setError(err.response?.data?.message || 'Failed to create program. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full px-4 py-3 bg-[#0f1216] border border-[#2a303c] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#ff6b35] focus:border-transparent transition";
  const labelClass = "block text-sm font-medium text-gray-300 mb-2";

  return (
    <div className="min-h-screen bg-[#0f1216] py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-[#ff6b35] hover:text-[#e55a2d] mb-6 flex items-center font-medium transition-colors"
          >
            <span className="mr-2">←</span> Back to Dashboard
          </button>
          <h1 className="text-4xl font-bold text-white">
            Create <span className="text-[#ff6b35]">Custom Program</span>
          </h1>
          <p className="mt-3 text-gray-400 text-lg">
            Build your perfect workout plan
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/30 text-red-400 px-6 py-4 rounded-xl flex items-center gap-3">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Program Details */}
          <div className="bg-[#1c222c] rounded-[20px] shadow-xl border border-[#2a303c] p-8">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-[#ff6b35]/10 text-[#ff6b35] flex items-center justify-center text-sm">01</span>
              Program Details
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className={labelClass}>
                  Program Name <span className="text-[#ff6b35]">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={programData.name}
                  onChange={handleProgramChange}
                  required
                  className={inputClass}
                  placeholder="e.g., My Custom Program"
                />
              </div>

              <div>
                <label className={labelClass}>
                  Primary Goal <span className="text-[#ff6b35]">*</span>
                </label>
                <div className="relative">
                  <select
                    name="goal"
                    value={programData.goal}
                    onChange={handleProgramChange}
                    required
                    className={`${inputClass} appearance-none`}
                  >
                    <option value="MUSCLE_GAIN">Muscle Gain</option>
                    <option value="WEIGHT_LOSS">Weight Loss</option>
                    <option value="STRENGTH">Strength</option>
                    <option value="ENDURANCE">Endurance</option>
                    <option value="GENERAL_FITNESS">General Fitness</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              <div>
                <label className={labelClass}>
                  Duration (Weeks) <span className="text-[#ff6b35]">*</span>
                </label>
                <input
                  type="number"
                  name="durationWeeks"
                  value={programData.durationWeeks}
                  onChange={handleProgramChange}
                  min="1"
                  max="52"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Difficulty Level <span className="text-[#ff6b35]">*</span>
                </label>
                <div className="relative">
                  <select
                    name="difficultyLevel"
                    value={programData.difficultyLevel}
                    onChange={handleProgramChange}
                    required
                    className={`${inputClass} appearance-none`}
                  >
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>
                  Description
                </label>
                <textarea
                  name="description"
                  value={programData.description}
                  onChange={handleProgramChange}
                  rows="3"
                  className={inputClass}
                  placeholder="Describe your program goals and approach..."
                />
              </div>
            </div>
          </div>

          {/* Sessions */}
          <div className="bg-[#1c222c] rounded-[20px] shadow-xl border border-[#2a303c] p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-[#ff6b35]/10 text-[#ff6b35] flex items-center justify-center text-sm">02</span>
                Training Sessions
              </h2>
              <button
                type="button"
                onClick={addSession}
                className="px-4 py-2 bg-[#ff6b35] text-white rounded-xl hover:bg-[#e55a2d] transition font-semibold text-sm"
              >
                + Add Session
              </button>
            </div>

            {sessions.map((session, sessionIndex) => (
              <div key={sessionIndex} className="mb-6 p-6 bg-[#0f1216] rounded-xl border border-[#2a303c]">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold text-white">Session {sessionIndex + 1}</h3>
                  {sessions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSession(sessionIndex)}
                      className="text-red-400 hover:text-red-300 font-medium text-sm"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-2">
                      Day of Week <span className="text-[#ff6b35]">*</span>
                    </label>
                    <select
                      value={session.dayOfWeek}
                      onChange={(e) => handleSessionChange(sessionIndex, 'dayOfWeek', e.target.value)}
                      className={`${inputClass} text-sm`}
                    >
                      <option value="1">Monday</option>
                      <option value="2">Tuesday</option>
                      <option value="3">Wednesday</option>
                      <option value="4">Thursday</option>
                      <option value="5">Friday</option>
                      <option value="6">Saturday</option>
                      <option value="7">Sunday</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-2">
                      Session Name <span className="text-[#ff6b35]">*</span>
                    </label>
                    <input
                      type="text"
                      value={session.name}
                      onChange={(e) => handleSessionChange(sessionIndex, 'name', e.target.value)}
                      className={`${inputClass} text-sm`}
                      placeholder="e.g., Upper Body"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-2">
                      Session Type <span className="text-[#ff6b35]">*</span>
                    </label>
                    <select
                      value={session.sessionType}
                      onChange={(e) => handleSessionChange(sessionIndex, 'sessionType', e.target.value)}
                      className={`${inputClass} text-sm`}
                    >
                      <option value="PUSH">Push</option>
                      <option value="PULL">Pull</option>
                      <option value="LEGS">Legs</option>
                      <option value="UPPER">Upper</option>
                      <option value="LOWER">Lower</option>
                      <option value="FULL_BODY">Full Body</option>
                      <option value="CARDIO">Cardio</option>
                      <option value="CUSTOM">Custom</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-gray-400 mb-2">
                      Description
                    </label>
                    <input
                      type="text"
                      value={session.description}
                      onChange={(e) => handleSessionChange(sessionIndex, 'description', e.target.value)}
                      className={`${inputClass} text-sm`}
                      placeholder="e.g., Focus on chest, shoulders, triceps"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-2">
                      Duration (min) <span className="text-[#ff6b35]">*</span>
                    </label>
                    <input
                      type="number"
                      value={session.estimatedDurationMinutes}
                      onChange={(e) => handleSessionChange(sessionIndex, 'estimatedDurationMinutes', e.target.value)}
                      min="10"
                      className={`${inputClass} text-sm`}
                    />
                  </div>
                </div>

                {/* Exercises */}
                <div className="mt-4">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="text-sm font-semibold text-gray-300">Exercises</h4>
                    <button
                      type="button"
                      onClick={() => addExerciseToSession(sessionIndex)}
                      className="px-3 py-1 bg-[#ff6b35] text-white rounded-lg hover:bg-[#e55a2d] transition font-medium text-xs"
                    >
                      + Add Exercise
                    </button>
                  </div>

                  {session.exercises.map((exercise, exerciseIndex) => (
                    <div key={exerciseIndex} className="mb-3 p-4 bg-[#1c222c] rounded-xl border border-[#2a303c]">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-medium text-gray-400">Exercise {exerciseIndex + 1}</span>
                        <button
                          type="button"
                          onClick={() => removeExerciseFromSession(sessionIndex, exerciseIndex)}
                          className="text-red-400 hover:text-red-300 text-xs font-medium"
                        >
                          Remove
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
                        <div className="lg:col-span-2">
                          <label className="block text-xs text-gray-400 mb-1">Exercise <span className="text-[#ff6b35]">*</span></label>
                          <select
                            value={exercise.exerciseId}
                            onChange={(e) => handleExerciseChange(sessionIndex, exerciseIndex, 'exerciseId', e.target.value)}
                            className={`${inputClass} text-sm`}
                          >
                            <option value="">Select exercise...</option>
                            {exercises.map(ex => (
                              <option key={ex.id} value={ex.id}>{ex.name}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs text-gray-400 mb-1">Sets <span className="text-[#ff6b35]">*</span></label>
                          <input
                            type="number"
                            value={exercise.sets}
                            onChange={(e) => handleExerciseChange(sessionIndex, exerciseIndex, 'sets', e.target.value)}
                            min="1"
                            className={`${inputClass} text-sm`}
                          />
                        </div>

                        <div>
                          <label className="block text-xs text-gray-400 mb-1">Reps (Min-Max) <span className="text-[#ff6b35]">*</span></label>
                          <div className="flex gap-2">
                            <input
                              type="number"
                              value={exercise.repsMin}
                              onChange={(e) => handleExerciseChange(sessionIndex, exerciseIndex, 'repsMin', e.target.value)}
                              min="1"
                              className={`w-1/2 px-3 py-2 bg-[#0f1216] border border-[#2a303c] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#ff6b35] text-sm`}
                              placeholder="Min"
                            />
                            <input
                              type="number"
                              value={exercise.repsMax}
                              onChange={(e) => handleExerciseChange(sessionIndex, exerciseIndex, 'repsMax', e.target.value)}
                              min="1"
                              className={`w-1/2 px-3 py-2 bg-[#0f1216] border border-[#2a303c] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#ff6b35] text-sm`}
                              placeholder="Max"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs text-gray-400 mb-1">Rest (sec) <span className="text-[#ff6b35]">*</span></label>
                          <input
                            type="number"
                            value={exercise.restSeconds}
                            onChange={(e) => handleExerciseChange(sessionIndex, exerciseIndex, 'restSeconds', e.target.value)}
                            min="0"
                            className={`${inputClass} text-sm`}
                          />
                        </div>
                      </div>

                      <div className="mt-3">
                        <label className="block text-xs text-gray-400 mb-1">Notes</label>
                        <input
                          type="text"
                          value={exercise.notes || ''}
                          onChange={(e) => handleExerciseChange(sessionIndex, exerciseIndex, 'notes', e.target.value)}
                          className={`${inputClass} text-sm`}
                          placeholder="Optional notes..."
                        />
                      </div>
                    </div>
                  ))}

                  {session.exercises.length === 0 && (
                    <p className="text-sm text-gray-500 italic">No exercises added yet. Click "Add Exercise" to start.</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="px-8 py-3 border border-[#2a303c] text-gray-300 rounded-xl hover:bg-[#2a303c] transition font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3 bg-[#ff6b35] text-white rounded-xl hover:bg-[#e55a2d] transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-[#ff6b35]/20"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Creating...
                </span>
              ) : 'Create Program'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ManualProgramCreator;
