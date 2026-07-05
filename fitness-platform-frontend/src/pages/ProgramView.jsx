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
  const [imageModal, setImageModal] = useState({ isOpen: false, exercise: null });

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

  const handleImageClick = (exercise, sessionExercise) => {
    setImageModal({
      isOpen: true,
      exercise: exercise,
      sessionExercise: sessionExercise
    });
  };

  const closeImageModal = () => {
    setImageModal({ isOpen: false, exercise: null, sessionExercise: null });
  };

  const getDayName = (dayOfWeek) => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    return days[dayOfWeek - 1] || `Day ${dayOfWeek}`;
  };

  const handlePrintProgram = async () => {
    try {
      const response = await fetch(`/api/programs/${id}/pdf`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${program.name.replace(/\s+/g, '_')}_workout_program.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        a.remove();
      } else {
        // Fallback to browser print
        window.print();
      }
    } catch (err) {
      console.error('PDF generation failed, falling back to print:', err);
      window.print();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-[#f97316] mx-auto"></div>
          <p className="mt-6 text-white font-bold text-lg uppercase tracking-wide">Loading Program...</p>
        </div>
      </div>
    );
  }

  if (error || !program) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-red-900/20 border border-red-800 text-red-400 px-4 py-3 rounded mb-6">
            {error || 'Program not found'}
          </div>
          <button
            onClick={() => navigate('/programs/generate')}
            className="px-6 py-3 bg-[#f97316] text-white rounded-lg hover:bg-[#ea580c] transition font-bold uppercase tracking-wide"
          >
            Generate New Program
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Program Header */}
        <div className="bg-[#1e1e1e] rounded-lg shadow-lg border border-gray-800 p-6 mb-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl md:text-4xl font-black text-white uppercase">{program.name}</h1>
              <p className="mt-2 text-gray-300">{program.description}</p>
            </div>
            <button
              onClick={() => navigate('/programs/generate')}
              className="px-6 py-3 bg-[#f97316] text-white rounded-lg hover:bg-[#ea580c] transition font-bold uppercase text-sm"
            >
              Generate New
            </button>
          </div>

          {/* Program Stats */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-[#2a2a2a] p-4 rounded border border-gray-800">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Goal</p>
              <p className="text-lg font-black text-white uppercase mt-1">
                {program.goal.replace(/_/g, ' ')}
              </p>
            </div>
            <div className="bg-[#2a2a2a] p-4 rounded border border-gray-800">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Duration</p>
              <p className="text-lg font-black text-white uppercase mt-1">
                {program.durationWeeks} weeks
              </p>
            </div>
            <div className="bg-[#2a2a2a] p-4 rounded border border-gray-800">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Days/Week</p>
              <p className="text-lg font-black text-white uppercase mt-1">
                {program.daysPerWeek} days
              </p>
            </div>
            <div className="bg-[#2a2a2a] p-4 rounded border border-gray-800">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Split Type</p>
              <p className="text-lg font-black text-white uppercase mt-1">
                {program.splitType.replace(/_/g, ' ')}
              </p>
            </div>
          </div>
        </div>

        {/* Workout Sessions */}
        <div className="space-y-4">
          <h2 className="text-2xl font-black text-white uppercase">Weekly Schedule</h2>

          {program.sessions && program.sessions.length > 0 ? (
            program.sessions
              .sort((a, b) => a.dayOfWeek - b.dayOfWeek)
              .map((session) => (
                <div
                  key={session.id}
                  className="bg-[#1e1e1e] rounded-lg shadow-lg border border-gray-800 overflow-hidden"
                >
                  {/* Session Header */}
                  <button
                    onClick={() => handleSessionClick(session)}
                    className="w-full px-6 py-4 flex justify-between items-center hover:bg-[#2a2a2a] transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="bg-[#f97316] text-white rounded-full w-12 h-12 flex items-center justify-center font-black text-lg">
                        {session.dayOfWeek}
                      </div>
                      <div className="text-left">
                        <h3 className="text-lg font-bold text-white uppercase">
                          {getDayName(session.dayOfWeek)} - {session.name}
                        </h3>
                        <p className="text-sm text-gray-400">{session.focus}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className="text-sm text-[#f97316] font-bold uppercase">
                        {session.estimatedDurationMinutes} min
                      </span>
                      <svg
                        className={`w-5 h-5 text-gray-400 transition-transform ${selectedSession?.id === session.id ? 'transform rotate-180' : ''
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
                    <div className="px-6 pb-6 border-t border-gray-800">
                      <div className="mt-4 space-y-4">
                        {session.exercises && session.exercises.length > 0 ? (
                          session.exercises
                            .sort((a, b) => a.orderIndex - b.orderIndex)
                            .map((sessionExercise) => (
                              <div
                                key={sessionExercise.id}
                                className="flex items-start space-x-4 p-4 bg-[#2a2a2a] rounded-lg border border-gray-700"
                              >
                                {/* Exercise Image Thumbnail */}
                                <div
                                  className="flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                                  onClick={() => handleImageClick(sessionExercise.exercise, sessionExercise)}
                                >
                                  <img
                                    src={sessionExercise.exercise.imageUrl || '/placeholder-exercise.png'}
                                    alt={sessionExercise.exercise.name}
                                    className="w-16 h-16 object-cover rounded-lg border-2 border-[#f97316]"
                                    onError={(e) => {
                                      e.target.src = '/placeholder-exercise.png';
                                      e.target.onerror = null;
                                    }}
                                  />
                                </div>
                                <div className="flex-grow">
                                  <h4
                                    className="font-bold text-white uppercase cursor-pointer hover:text-[#f97316] transition-colors"
                                    onClick={() => handleImageClick(sessionExercise.exercise, sessionExercise)}
                                  >
                                    {sessionExercise.exercise.name}
                                  </h4>
                                  <p className="text-sm text-gray-400 mt-1">
                                    {sessionExercise.exercise.description}
                                  </p>
                                  <div className="mt-2 flex flex-wrap gap-2">
                                    <span className="inline-flex items-center px-2 py-1 bg-[#f97316]/20 text-[#f97316] border border-[#f97316]/50 text-xs font-bold rounded uppercase">
                                      {sessionExercise.sets} sets
                                    </span>
                                    <span className="inline-flex items-center px-2 py-1 bg-green-900/30 text-green-400 border border-green-800 text-xs font-bold rounded uppercase">
                                      {sessionExercise.repsMin}-{sessionExercise.repsMax} reps
                                    </span>
                                    <span className="inline-flex items-center px-2 py-1 bg-purple-900/30 text-purple-400 border border-purple-800 text-xs font-bold rounded uppercase">
                                      {sessionExercise.restSeconds}s rest
                                    </span>
                                    <span className="inline-flex items-center px-2 py-1 bg-gray-800 text-gray-300 border border-gray-700 text-xs font-bold rounded uppercase">
                                      {sessionExercise.exercise.difficultyLevel}
                                    </span>
                                  </div>
                                  {sessionExercise.notes && (
                                    <p className="mt-2 text-sm text-gray-400 italic">
                                      Note: {sessionExercise.notes}
                                    </p>
                                  )}
                                </div>
                              </div>
                            ))
                        ) : (
                          <p className="text-gray-400 text-center py-4 font-bold uppercase">
                            No exercises in this session
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))
          ) : (
            <div className="bg-[#1e1e1e] rounded-lg shadow-lg border border-gray-800 p-6">
              <p className="text-gray-400 text-center font-bold uppercase">No sessions found in this program</p>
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
            onClick={handlePrintProgram}
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
          >
            Print Program
          </button>
        </div>
      </div>

      {/* Exercise Image Modal */}
      {imageModal.isOpen && imageModal.exercise && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={closeImageModal}
        >
          <div
            className="bg-gradient-to-b from-[#1a1a1a] to-[#0f0f0f] rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-[#f97316]/30 shadow-2xl shadow-[#f97316]/10"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header with Image */}
            <div className="relative">
              <img
                src={imageModal.exercise.imageUrl || '/placeholder-exercise.png'}
                alt={imageModal.exercise.name}
                className="w-full h-56 object-cover rounded-t-2xl"
                onError={(e) => {
                  e.target.src = '/placeholder-exercise.png';
                  e.target.onerror = null;
                }}
              />
              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#1a1a1a] via-transparent to-transparent" />

              {/* Close Button */}
              <button
                onClick={closeImageModal}
                className="absolute top-3 right-3 w-8 h-8 bg-black/50 backdrop-blur rounded-full flex items-center justify-center text-white hover:bg-black/70 transition"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              {/* Exercise Name Overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <h3 className="text-xl font-black text-white uppercase tracking-wide drop-shadow-lg">
                  {imageModal.exercise.name}
                </h3>
                <div className="flex items-center gap-2 mt-2">
                  <span className="px-3 py-1 bg-[#f97316] text-white text-xs font-bold rounded-full uppercase">
                    {imageModal.exercise.difficultyLevel || 'Intermediate'}
                  </span>
                  <span className="px-3 py-1 bg-white/10 backdrop-blur text-white text-xs font-medium rounded-full capitalize">
                    {imageModal.exercise.description || 'Exercise'}
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-5">
              {/* Exercise Stats */}
              {imageModal.sessionExercise && (
                <div className="grid grid-cols-3 gap-3 mb-5">
                  <div className="bg-gradient-to-b from-[#f97316]/20 to-[#f97316]/5 p-4 rounded-xl border border-[#f97316]/30 text-center">
                    <p className="text-3xl font-black text-[#f97316]">{imageModal.sessionExercise.sets}</p>
                    <p className="text-xs font-bold text-gray-400 uppercase mt-1">Sets</p>
                  </div>
                  <div className="bg-gradient-to-b from-green-500/20 to-green-500/5 p-4 rounded-xl border border-green-500/30 text-center">
                    <p className="text-3xl font-black text-green-400">
                      {imageModal.sessionExercise.repsMin}-{imageModal.sessionExercise.repsMax}
                    </p>
                    <p className="text-xs font-bold text-gray-400 uppercase mt-1">Reps</p>
                  </div>
                  <div className="bg-gradient-to-b from-purple-500/20 to-purple-500/5 p-4 rounded-xl border border-purple-500/30 text-center">
                    <p className="text-3xl font-black text-purple-400">{imageModal.sessionExercise.restSeconds}s</p>
                    <p className="text-xs font-bold text-gray-400 uppercase mt-1">Rest</p>
                  </div>
                </div>
              )}

              {/* Instructions Section */}
              {imageModal.exercise.instructions && (
                <div className="mb-4">
                  <h4 className="text-sm font-bold text-[#f97316] uppercase mb-3 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                    </svg>
                    How to perform
                  </h4>
                  <div className="bg-[#0a0a0a] rounded-xl p-4 border border-gray-800">
                    <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-line">
                      {imageModal.exercise.instructions}
                    </p>
                  </div>
                </div>
              )}

              {/* Muscle Groups if available */}
              {imageModal.exercise.primaryMuscles && imageModal.exercise.primaryMuscles.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-bold text-gray-400 uppercase mb-2">Target Muscles</h4>
                  <div className="flex flex-wrap gap-2">
                    {imageModal.exercise.primaryMuscles.map((muscle, idx) => (
                      <span key={idx} className="px-3 py-1 bg-[#f97316]/10 text-[#f97316] text-xs font-medium rounded-full border border-[#f97316]/30 capitalize">
                        {muscle}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-gray-800">
              <button
                onClick={closeImageModal}
                className="w-full py-3 bg-gradient-to-r from-[#f97316] to-[#ea580c] text-white rounded-xl hover:from-[#ea580c] hover:to-[#dc2626] transition-all font-bold uppercase tracking-wide shadow-lg shadow-[#f97316]/20"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProgramView;
