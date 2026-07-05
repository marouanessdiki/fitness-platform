import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import exerciseService from '../services/exerciseService';
import AdminLayout from '../components/AdminLayout';

const AdminExerciseManagement = () => {
  const navigate = useNavigate();
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingExercise, setEditingExercise] = useState(null);
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterDifficulty, setFilterDifficulty] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'Strength',
    difficulty: 'BEGINNER',
    musclesTargeted: '',
    equipment: '',
    instructions: '',
    videoUrl: '',
    imageUrl: ''
  });

  useEffect(() => {
    loadExercises();
  }, []);

  const loadExercises = async () => {
    try {
      setLoading(true);
      const data = await exerciseService.getExercises({ size: 1000 });
      setExercises(data.content || data);
      setError(null);
    } catch (err) {
      setError('Failed to load exercises: ' + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const exerciseData = {
        ...formData,
        musclesTargeted: formData.musclesTargeted.split(',').map(m => m.trim()).filter(m => m)
      };

      if (editingExercise) {
        await exerciseService.updateExercise(editingExercise.id, exerciseData);
      } else {
        await exerciseService.createExercise(exerciseData);
      }
      await loadExercises();
      resetForm();
    } catch (err) {
      setError('Failed to save exercise: ' + err.message);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      category: 'Strength',
      difficulty: 'BEGINNER',
      musclesTargeted: '',
      equipment: '',
      instructions: '',
      videoUrl: '',
      imageUrl: ''
    });
    setShowAddForm(false);
    setEditingExercise(null);
  };

  const handleEdit = (exercise) => {
    setFormData({
      name: exercise.name,
      description: exercise.description,
      category: exercise.category,
      difficulty: exercise.difficulty,
      musclesTargeted: exercise.musclesTargeted ? exercise.musclesTargeted.join(', ') : '',
      equipment: exercise.equipment || '',
      instructions: exercise.instructions || '',
      videoUrl: exercise.videoUrl || '',
      imageUrl: exercise.imageUrl || ''
    });
    setEditingExercise(exercise);
    setShowAddForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this exercise?')) {
      return;
    }

    try {
      await exerciseService.deleteExercise(id);
      await loadExercises();
    } catch (err) {
      setError('Failed to delete exercise: ' + err.message);
    }
  };

  const handleViewExercise = (id) => {
    navigate(`/exercises/${id}`);
  };

  const filteredExercises = exercises.filter(exercise => {
    if (filterCategory !== 'all' && exercise.category !== filterCategory) return false;
    if (filterDifficulty !== 'all' && exercise.difficulty !== filterDifficulty) return false;
    if (searchTerm && !exercise.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const stats = {
    total: exercises.length,
    strength: exercises.filter(e => e.category === 'Strength').length,
    cardio: exercises.filter(e => e.category === 'Cardio').length,
    flexibility: exercises.filter(e => e.category === 'Flexibility').length
  };

  if (loading && exercises.length === 0) {
    return (
      <AdminLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-gray-400">Loading exercises...</div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="p-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Exercise Management</h1>
            <p className="mt-2 text-gray-400">Manage your exercise library</p>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="mt-4 md:mt-0 px-6 py-3 bg-[#ff6b35] text-white rounded-xl font-medium hover:bg-[#e55a2d] transition-colors flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Exercise
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl flex justify-between items-center">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="text-red-300 hover:text-red-200">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-[#1c222c] rounded-[20px] p-5">
            <p className="text-gray-400 text-sm">Total</p>
            <p className="text-3xl font-bold text-white mt-1">{stats.total}</p>
          </div>
          <div className="bg-[#1c222c] rounded-[20px] p-5">
            <p className="text-gray-400 text-sm">Strength</p>
            <p className="text-3xl font-bold text-[#ff6b35] mt-1">{stats.strength}</p>
          </div>
          <div className="bg-[#1c222c] rounded-[20px] p-5">
            <p className="text-gray-400 text-sm">Cardio</p>
            <p className="text-3xl font-bold text-blue-400 mt-1">{stats.cardio}</p>
          </div>
          <div className="bg-[#1c222c] rounded-[20px] p-5">
            <p className="text-gray-400 text-sm">Flexibility</p>
            <p className="text-3xl font-bold text-green-400 mt-1">{stats.flexibility}</p>
          </div>
        </div>

        {/* Add/Edit Form Modal */}
        {showAddForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-[#1c222c] rounded-[20px] p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-white">
                  {editingExercise ? 'Edit Exercise' : 'Add New Exercise'}
                </h2>
                <button onClick={resetForm} className="text-gray-400 hover:text-white">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-gray-300 mb-2 text-sm">Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="w-full bg-[#0f1216] border border-[#2a303c] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#ff6b35] transition-colors"
                      placeholder="e.g., Barbell Bench Press"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-gray-300 mb-2 text-sm">Description *</label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      required
                      rows="3"
                      className="w-full bg-[#0f1216] border border-[#2a303c] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#ff6b35] transition-colors resize-none"
                      placeholder="Brief description of the exercise"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 text-sm">Category *</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      required
                      className="w-full bg-[#0f1216] border border-[#2a303c] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#ff6b35] transition-colors"
                    >
                      <option value="Strength">Strength</option>
                      <option value="Cardio">Cardio</option>
                      <option value="Flexibility">Flexibility</option>
                      <option value="Balance">Balance</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 text-sm">Difficulty *</label>
                    <select
                      name="difficulty"
                      value={formData.difficulty}
                      onChange={handleInputChange}
                      required
                      className="w-full bg-[#0f1216] border border-[#2a303c] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#ff6b35] transition-colors"
                    >
                      <option value="BEGINNER">Beginner</option>
                      <option value="INTERMEDIATE">Intermediate</option>
                      <option value="ADVANCED">Advanced</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 text-sm">Muscles Targeted</label>
                    <input
                      type="text"
                      name="musclesTargeted"
                      value={formData.musclesTargeted}
                      onChange={handleInputChange}
                      className="w-full bg-[#0f1216] border border-[#2a303c] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#ff6b35] transition-colors"
                      placeholder="Chest, Triceps, Shoulders"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 text-sm">Equipment</label>
                    <input
                      type="text"
                      name="equipment"
                      value={formData.equipment}
                      onChange={handleInputChange}
                      className="w-full bg-[#0f1216] border border-[#2a303c] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#ff6b35] transition-colors"
                      placeholder="Barbell, Bench"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-gray-300 mb-2 text-sm">Instructions</label>
                    <textarea
                      name="instructions"
                      value={formData.instructions}
                      onChange={handleInputChange}
                      rows="4"
                      className="w-full bg-[#0f1216] border border-[#2a303c] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#ff6b35] transition-colors resize-none"
                      placeholder="Step-by-step instructions..."
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 text-sm">Video URL</label>
                    <input
                      type="url"
                      name="videoUrl"
                      value={formData.videoUrl}
                      onChange={handleInputChange}
                      className="w-full bg-[#0f1216] border border-[#2a303c] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#ff6b35] transition-colors"
                      placeholder="https://youtube.com/..."
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 text-sm">Image URL</label>
                    <input
                      type="url"
                      name="imageUrl"
                      value={formData.imageUrl}
                      onChange={handleInputChange}
                      className="w-full bg-[#0f1216] border border-[#2a303c] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#ff6b35] transition-colors"
                      placeholder="https://..."
                    />
                  </div>
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-[#ff6b35] text-white rounded-xl font-medium hover:bg-[#e55a2d] transition-colors"
                  >
                    {editingExercise ? 'Update Exercise' : 'Create Exercise'}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-6 py-3 bg-[#2a303c] text-white rounded-xl font-medium hover:bg-[#3a404c] transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Search and Filters */}
        <div className="bg-[#1c222c] rounded-[20px] p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-gray-400 mb-2 text-sm">Search</label>
              <div className="relative">
                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search exercises..."
                  className="w-full bg-[#0f1216] border border-[#2a303c] rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-[#ff6b35] transition-colors"
                />
              </div>
            </div>
            <div>
              <label className="block text-gray-400 mb-2 text-sm">Category</label>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-full bg-[#0f1216] border border-[#2a303c] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#ff6b35] transition-colors"
              >
                <option value="all">All Categories</option>
                <option value="Strength">Strength</option>
                <option value="Cardio">Cardio</option>
                <option value="Flexibility">Flexibility</option>
                <option value="Balance">Balance</option>
              </select>
            </div>
            <div>
              <label className="block text-gray-400 mb-2 text-sm">Difficulty</label>
              <select
                value={filterDifficulty}
                onChange={(e) => setFilterDifficulty(e.target.value)}
                className="w-full bg-[#0f1216] border border-[#2a303c] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#ff6b35] transition-colors"
              >
                <option value="all">All Difficulties</option>
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <p className="text-gray-400 text-sm mb-4">
          Showing {filteredExercises.length} of {exercises.length} exercises
        </p>

        {/* Exercises Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredExercises.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-400 bg-[#1c222c] rounded-[20px]">
              No exercises found. Try adjusting your filters or add a new exercise.
            </div>
          ) : (
            filteredExercises.slice(0, 30).map((exercise) => (
              <div
                key={exercise.id}
                className="bg-[#1c222c] rounded-[20px] overflow-hidden hover:shadow-lg hover:shadow-[#ff6b35]/10 transition-all group"
              >
                {exercise.imageUrl && (
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={exercise.imageUrl}
                      alt={exercise.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => e.target.parentElement.style.display = 'none'}
                    />
                  </div>
                )}
                <div className="p-5">
                  <h3 className="text-lg font-bold text-white mb-2 line-clamp-1">{exercise.name}</h3>
                  <p className="text-gray-400 text-sm mb-3 line-clamp-2">{exercise.description}</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="px-2.5 py-1 bg-[#ff6b35]/20 text-[#ff6b35] rounded-lg text-xs font-medium">
                      {exercise.category}
                    </span>
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${exercise.difficulty === 'BEGINNER' ? 'bg-green-500/20 text-green-400' :
                      exercise.difficulty === 'INTERMEDIATE' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                      {exercise.difficulty}
                    </span>
                  </div>
                  {exercise.musclesTargeted && exercise.musclesTargeted.length > 0 && (
                    <p className="text-gray-500 text-xs mb-4 line-clamp-1">
                      <span className="text-gray-400">Targets:</span> {exercise.musclesTargeted.join(', ')}
                    </p>
                  )}
                  <div className="flex gap-2 pt-4 border-t border-[#2a303c]">
                    <button
                      onClick={() => handleEdit(exercise)}
                      className="flex-1 px-3 py-2 bg-[#2a303c] text-white rounded-lg hover:bg-[#3a404c] transition-colors text-sm font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(exercise.id)}
                      className="px-3 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors text-sm font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminExerciseManagement;
