import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import programService from '../services/programService';
import { useProgram } from '../context/ProgramContext';

const ProgramView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentProgram } = useProgram();

  const [program, setProgram] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSession, setSelectedSession] = useState(null);

  useEffect(() => {
    const loadProgram = async () => {
      try {
        // Try to use currentProgram from context first
        if (currentProgram && currentProgram.id === id) {
          setProgram(currentProgram);
          setLoading(false);
        } else {
          // Otherwise fetch from API
          const data = await programService.getProgramById(id);
          setProgram(data);
          setLoading(false);
        }
      } catch (err) {
        console.error('Failed to load program:', err);
        setError('Failed to load program. Please try again.');
        setLoading(false);
      }
    };

    loadProgram();
  }, [id, currentProgram]);

  const handleSessionClick = (session) => {
    setSelectedSession(selectedSession?.id === session.id ? null : session);
  };

  const getDayName = (dayOfWeek) => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    return days[dayOfWeek - 1] || `Day ${dayOfWeek}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your workout program...</p>
        </div>
      </div>
    );
  }

  if (error || !program) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error || 'Program not found'}
          </div>
          <button
            onClick={() => navigate('/programs/generate')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Generate New Program
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Program Header */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{program.name}</h1>
              <p className="mt-2 text-gray-600">{program.description}</p>
            </div>
            <button
              onClick={() => navigate('/programs/generate')}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Generate New
            </button>
          </div>

          {/* Program Stats */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-50 p-4 rounded">
              <p className="text-sm text-gray-600">Goal</p>
              <p className="text-lg font-semibold text-gray-900">
                {program.goal.replace(/_/g, ' ')}
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded">
              <p className="text-sm text-gray-600">Duration</p>
              <p className="text-lg font-semibold text-gray-900">
                {program.durationWeeks} weeks
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded">
              <p className="text-sm text-gray-600">Days/Week</p>
              <p className="text-lg font-semibold text-gray-900">
                {program.daysPerWeek} days
              </p>
            </div>
            <div className="bg-gray-50 p-4 rounded">
              <p className="text-sm text-gray-600">Split Type</p>
              <p className="text-lg font-semibold text-gray-900">
                {program.splitType.replace(/_/g, ' ')}
              </p>
            </div>
          </div>
        </div>

        {/* Workout Sessions */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-gray-900">Weekly Schedule</h2>

          {program.sessions && program.sessions.length > 0 ? (
            program.sessions
              .sort((a, b) => a.dayOfWeek - b.dayOfWeek)
              .map((session) => (
                <div
                  key={session.id}
                  className="bg-white rounded-lg shadow overflow-hidden"
                >
                  {/* Session Header */}
                  <button
                    onClick={() => handleSessionClick(session)}
                    className="w-full px-6 py-4 flex justify-between items-center hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="bg-blue-600 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold">
                        {session.dayOfWeek}
                      </div>
                      <div className="text-left">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {getDayName(session.dayOfWeek)} - {session.name}
                        </h3>
                        <p className="text-sm text-gray-600">{session.focus}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className="text-sm text-gray-500">
                        {session.estimatedDurationMinutes} min
                      </span>
                      <svg
                        className={`w-5 h-5 text-gray-400 transition-transform ${
                          selectedSession?.id === session.id ? 'transform rotate-180' : ''
                        }`}
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path d="M19 9l-7 7-7-7"></path>
                      </svg>
                    </div>
                  </button>

                  {/* Session Exercises (Expanded) */}
                  {selectedSession?.id === session.id && (
                    <div className="px-6 pb-6 border-t border-gray-200">
                      <div className="mt-4 space-y-4">
                        {session.exercises && session.exercises.length > 0 ? (
                          session.exercises
                            .sort((a, b) => a.orderIndex - b.orderIndex)
                            .map((sessionExercise, index) => (
                              <div
                                key={sessionExercise.id}
                                className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg"
                              >
                                <div className="bg-gray-300 text-gray-700 rounded w-8 h-8 flex items-center justify-center font-semibold flex-shrink-0">
                                  {index + 1}
                                </div>
                                <div className="flex-grow">
                                  <h4 className="font-semibold text-gray-900">
                                    {sessionExercise.exercise.name}
                                  </h4>
                                  <p className="text-sm text-gray-600 mt-1">
                                    {sessionExercise.exercise.description}
                                  </p>
                                  <div className="mt-2 flex flex-wrap gap-2">
                                    <span className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                                      {sessionExercise.sets} sets
                                    </span>
                                    <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded">
                                      {sessionExercise.repsMin}-{sessionExercise.repsMax} reps
                                    </span>
                                    <span className="inline-flex items-center px-2 py-1 bg-purple-100 text-purple-800 text-xs font-medium rounded">
                                      {sessionExercise.restSeconds}s rest
                                    </span>
                                    <span className="inline-flex items-center px-2 py-1 bg-gray-100 text-gray-800 text-xs font-medium rounded">
                                      {sessionExercise.exercise.difficultyLevel}
                                    </span>
                                  </div>
                                  {sessionExercise.notes && (
                                    <p className="mt-2 text-sm text-gray-500 italic">
                                      Note: {sessionExercise.notes}
                                    </p>
                                  )}
                                </div>
                              </div>
                            ))
                        ) : (
                          <p className="text-gray-500 text-center py-4">
                            No exercises in this session
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))
          ) : (
            <div className="bg-white rounded-lg shadow p-6">
              <p className="text-gray-500 text-center">No sessions found in this program</p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex justify-center space-x-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 font-medium"
          >
            Back to Dashboard
          </button>
          <button
            onClick={() => window.print()}
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
          >
            Print Program
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProgramView;
