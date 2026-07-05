import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import exerciseService from '../services/exerciseService';

const ExerciseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exercise, setExercise] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Get array of available images
  const getImages = () => {
    if (!exercise) return [];
    const images = [];
    if (exercise.imageUrl) images.push(exercise.imageUrl);
    if (exercise.imageUrl2) images.push(exercise.imageUrl2);
    return images;
  };

  const images = exercise ? getImages() : [];
  const hasMultipleImages = images.length > 1;

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  useEffect(() => {
    loadExercise();
  }, [id]);

  const loadExercise = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await exerciseService.getExerciseById(id);
      setExercise(data);
    } catch (err) {
      console.error('Failed to load exercise:', err);
      setError('Failed to load exercise details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (level) => {
    switch (level) {
      case 'BEGINNER': return 'bg-green-500/20 text-green-400 border border-green-500/30';
      case 'INTERMEDIATE': return 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30';
      case 'ADVANCED': return 'bg-red-500/20 text-red-400 border border-red-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border border-gray-500/30';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f1216] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-[#ff6b35] mx-auto"></div>
          <p className="mt-6 text-white font-semibold">Loading exercise...</p>
        </div>
      </div>
    );
  }

  if (error || !exercise) {
    return (
      <div className="min-h-screen bg-[#0f1216] flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-6">❌</div>
          <p className="text-red-400 text-lg mb-6 font-semibold">{error || 'Exercise Not Found'}</p>
          <button
            onClick={() => navigate('/exercises')}
            className="px-6 py-3 bg-[#ff6b35] hover:bg-[#e55a2d] text-white rounded-xl transition font-semibold"
          >
            Back to Exercises
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f1216] py-8">
      <div className="max-w-6xl mx-auto px-6">
        {/* Back Button */}
        <button
          onClick={() => navigate('/exercises')}
          className="mb-6 flex items-center text-[#ff6b35] hover:text-white transition font-semibold group"
        >
          <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Exercises
        </button>

        <div className="bg-[#1c222c] rounded-[20px] overflow-hidden">
          {/* Header with Image */}
          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* Image Section with Carousel */}
            <div className="relative group">
              {images.length > 0 ? (
                <>
                  <img
                    src={images[currentImageIndex]}
                    alt={`${exercise.name} - ${currentImageIndex === 0 ? 'Start Position' : 'End Position'}`}
                    className="w-full h-96 object-cover transition-opacity duration-300"
                  />

                  {/* Image Navigation Arrows */}
                  {hasMultipleImages && (
                    <>
                      {/* Left Arrow */}
                      <button
                        onClick={prevImage}
                        className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-[#ff6b35] text-white p-3 rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-105"
                        aria-label="Previous image"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                      </button>

                      {/* Right Arrow */}
                      <button
                        onClick={nextImage}
                        className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-[#ff6b35] text-white p-3 rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-105"
                        aria-label="Next image"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>

                      {/* Image Indicator Dots */}
                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                        {images.map((_, index) => (
                          <button
                            key={index}
                            onClick={() => setCurrentImageIndex(index)}
                            className={`w-8 h-1.5 rounded-full transition-all ${index === currentImageIndex
                                ? 'bg-[#ff6b35]'
                                : 'bg-white/40 hover:bg-white/60'
                              }`}
                            aria-label={`Go to image ${index + 1}`}
                          />
                        ))}
                      </div>

                      {/* Position Label */}
                      <div className="absolute top-4 left-4 bg-black/70 text-white px-3 py-1.5 rounded-lg text-sm font-semibold">
                        {currentImageIndex === 0 ? 'Start Position' : 'End Position'}
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="w-full h-96 bg-gradient-to-br from-[#ff6b35] to-[#e55a2d] flex items-center justify-center">
                  <span className="text-white text-8xl">💪</span>
                </div>
              )}
            </div>

            {/* Exercise Info */}
            <div className="p-8">
              <h1 className="text-3xl font-bold text-white mb-4">
                {exercise.name}
              </h1>

              <div className="mb-6">
                <span className={`inline-block px-4 py-2 rounded-xl text-sm font-semibold ${getDifficultyColor(exercise.difficultyLevel)}`}>
                  {exercise.difficultyLevel}
                </span>
              </div>

              <p className="text-gray-300 mb-6 leading-relaxed">
                {exercise.description}
              </p>

              {/* Muscle Groups */}
              {exercise.muscleGroups && exercise.muscleGroups.length > 0 && (
                <div className="mb-5">
                  <h3 className="text-sm font-semibold text-white mb-3">
                    Muscle Groups
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {exercise.muscleGroups.map((muscle, index) => (
                      <span
                        key={index}
                        className="px-3 py-1.5 bg-[#ff6b35]/20 text-[#ff6b35] border border-[#ff6b35]/30 rounded-lg text-sm font-medium"
                      >
                        {muscle}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Equipment */}
              {exercise.equipment && exercise.equipment.length > 0 && (
                <div className="mb-5">
                  <h3 className="text-sm font-semibold text-white mb-3">
                    Equipment Needed
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {exercise.equipment.map((equip, index) => (
                      <span
                        key={index}
                        className="px-3 py-1.5 bg-[#0f1216] text-gray-300 border border-[#2a303c] rounded-lg text-sm font-medium"
                      >
                        {equip}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Instructions */}
          {exercise.instructions && (
            <div className="border-t border-[#2a303c] p-8">
              <h2 className="text-2xl font-bold text-white mb-4">
                Instructions
              </h2>
              <div className="prose max-w-none">
                <pre className="whitespace-pre-wrap text-gray-300 font-sans leading-relaxed bg-[#0f1216] p-6 rounded-xl border border-[#2a303c]">
                  {exercise.instructions}
                </pre>
              </div>
            </div>
          )}

          {/* Video */}
          {exercise.videoUrl && (
            <div className="border-t border-[#2a303c] p-8">
              <h2 className="text-2xl font-bold text-white mb-4">
                Video Tutorial
              </h2>
              <div className="aspect-w-16 aspect-h-9">
                <iframe
                  src={exercise.videoUrl}
                  title={`${exercise.name} tutorial`}
                  className="w-full h-96 rounded-xl border border-[#2a303c]"
                  allowFullScreen
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExerciseDetail;
