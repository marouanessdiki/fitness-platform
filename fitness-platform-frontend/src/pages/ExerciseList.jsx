import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import exerciseService from '../services/exerciseService';

const ExerciseList = () => {
  const navigate = useNavigate();
  const [exercises, setExercises] = useState([]);
  const [muscleGroups, setMuscleGroups] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  // Filter state
  const [filters, setFilters] = useState({
    searchTerm: '',
    difficultyLevel: '',
    muscleGroupId: '',
    equipmentId: '',
    page: 0,
    size: 12,
    sortBy: 'name',
    sortDirection: 'ASC'
  });

  // Load muscle groups and equipment on mount
  useEffect(() => {
    const loadFilterOptions = async () => {
      try {
        const [muscleGroupsData, equipmentData] = await Promise.all([
          exerciseService.getMuscleGroups(),
          exerciseService.getEquipment()
        ]);
        setMuscleGroups(muscleGroupsData);
        setEquipment(equipmentData);
      } catch (err) {
        console.error('Failed to load filter options:', err);
      }
    };
    loadFilterOptions();
  }, []);

  // Load exercises when filters change
  useEffect(() => {
    loadExercises();
  }, [filters]);

  const loadExercises = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await exerciseService.getExercises(filters);
      setExercises(response.content);
      setCurrentPage(response.pageable.pageNumber);
      setTotalPages(response.totalPages);
      setTotalElements(response.totalElements);
    } catch (err) {
      console.error('Failed to load exercises:', err);
      setError('Failed to load exercises. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 0 // Reset to first page when filter changes
    }));
  };

  const handlePageChange = (newPage) => {
    setFilters(prev => ({
      ...prev,
      page: newPage
    }));
  };

  const handleExerciseClick = (exerciseId) => {
    navigate(`/exercises/${exerciseId}`);
  };

  const getDifficultyColor = (level) => {
    switch (level) {
      case 'BEGINNER': return 'bg-green-500/20 text-green-400 border border-green-500/30';
      case 'INTERMEDIATE': return 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30';
      case 'ADVANCED': return 'bg-red-500/20 text-red-400 border border-red-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border border-gray-500/30';
    }
  };

  return (
    <div className="min-h-screen bg-[#0f1216] py-8">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white">
            Exercise <span className="text-[#ff6b35]">Library</span>
          </h1>
          <p className="mt-2 text-gray-400">
            Discover your next challenge from our extensive exercise catalog
          </p>
        </div>

        {/* Filters */}
        <div className="bg-[#1c222c] rounded-[20px] p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Search
              </label>
              <input
                type="text"
                placeholder="Search exercises..."
                value={filters.searchTerm}
                onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
                className="w-full px-4 py-3 bg-[#0f1216] border border-[#2a303c] text-white placeholder-gray-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ff6b35] focus:border-transparent transition"
              />
            </div>

            {/* Difficulty Level */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Difficulty
              </label>
              <select
                value={filters.difficultyLevel}
                onChange={(e) => handleFilterChange('difficultyLevel', e.target.value)}
                className="w-full px-4 py-3 bg-[#0f1216] border border-[#2a303c] text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ff6b35] focus:border-transparent transition appearance-none cursor-pointer"
              >
                <option value="">All Levels</option>
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>

            {/* Muscle Group */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Muscle Group
              </label>
              <select
                value={filters.muscleGroupId}
                onChange={(e) => handleFilterChange('muscleGroupId', e.target.value)}
                className="w-full px-4 py-3 bg-[#0f1216] border border-[#2a303c] text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ff6b35] focus:border-transparent transition appearance-none cursor-pointer"
              >
                <option value="">All Muscle Groups</option>
                {muscleGroups.map(mg => (
                  <option key={mg.id} value={mg.id}>{mg.name}</option>
                ))}
              </select>
            </div>

            {/* Equipment */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">
                Equipment
              </label>
              <select
                value={filters.equipmentId}
                onChange={(e) => handleFilterChange('equipmentId', e.target.value)}
                className="w-full px-4 py-3 bg-[#0f1216] border border-[#2a303c] text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ff6b35] focus:border-transparent transition appearance-none cursor-pointer"
              >
                <option value="">All Equipment</option>
                {equipment.map(eq => (
                  <option key={eq.id} value={eq.id}>{eq.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Results count */}
          <div className="mt-4 text-sm text-gray-400">
            Showing <span className="text-white font-semibold">{exercises.length}</span> of{' '}
            <span className="text-white font-semibold">{totalElements}</span> exercises
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl mb-6">
            {error}
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-[#ff6b35] mx-auto"></div>
              <p className="mt-6 text-white font-semibold">Loading exercises...</p>
            </div>
          </div>
        ) : (
          <>
            {/* Exercise Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {exercises.map(exercise => (
                <div
                  key={exercise.id}
                  onClick={() => handleExerciseClick(exercise.id)}
                  className="bg-[#1c222c] rounded-[20px] overflow-hidden cursor-pointer group hover:ring-1 hover:ring-[#ff6b35]/50 transition-all"
                >
                  {/* Exercise Image */}
                  {exercise.imageUrl ? (
                    <img
                      src={exercise.imageUrl}
                      alt={exercise.name}
                      className="w-full h-48 object-cover group-hover:opacity-90 transition"
                    />
                  ) : (
                    <div className="w-full h-48 bg-gradient-to-br from-[#ff6b35] to-[#e55a2d] flex items-center justify-center">
                      <span className="text-white text-5xl">💪</span>
                    </div>
                  )}

                  {/* Exercise Info */}
                  <div className="p-5">
                    <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-[#ff6b35] transition">
                      {exercise.name}
                    </h3>

                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                      {exercise.description}
                    </p>

                    {/* Difficulty Badge */}
                    <div className="mb-3">
                      <span className={`inline-block px-3 py-1 rounded-lg text-xs font-semibold ${getDifficultyColor(exercise.difficultyLevel)}`}>
                        {exercise.difficultyLevel}
                      </span>
                    </div>

                    {/* Muscle Groups */}
                    {exercise.muscleGroups && exercise.muscleGroups.length > 0 && (
                      <div className="mb-2">
                        <span className="text-xs font-medium text-gray-300">Muscles: </span>
                        <span className="text-xs text-gray-400">
                          {exercise.muscleGroups.join(', ')}
                        </span>
                      </div>
                    )}

                    {/* Equipment */}
                    {exercise.equipment && exercise.equipment.length > 0 && (
                      <div>
                        <span className="text-xs font-medium text-gray-300">Equipment: </span>
                        <span className="text-xs text-gray-400">
                          {exercise.equipment.join(', ')}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Empty State */}
            {exercises.length === 0 && (
              <div className="text-center py-12">
                <div className="text-6xl mb-6">🔍</div>
                <p className="text-gray-400 text-lg mb-2 font-semibold">No Exercises Found</p>
                <p className="text-gray-500 mb-6">Try adjusting your filters</p>
                <button
                  onClick={() => setFilters({
                    searchTerm: '',
                    difficultyLevel: '',
                    muscleGroupId: '',
                    equipmentId: '',
                    page: 0,
                    size: 12,
                    sortBy: 'name',
                    sortDirection: 'ASC'
                  })}
                  className="px-6 py-3 bg-[#ff6b35] hover:bg-[#e55a2d] text-white rounded-xl transition font-semibold"
                >
                  Clear Filters
                </button>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 flex justify-center items-center gap-4">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 0}
                  className="px-6 py-3 bg-[#1c222c] border border-[#2a303c] text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#ff6b35] hover:border-[#ff6b35] transition font-semibold"
                >
                  Previous
                </button>

                <span className="text-white font-medium">
                  Page {currentPage + 1} of {totalPages}
                </span>

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages - 1}
                  className="px-6 py-3 bg-[#1c222c] border border-[#2a303c] text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#ff6b35] hover:border-[#ff6b35] transition font-semibold"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ExerciseList;
