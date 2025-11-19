import api from './api';

const exerciseService = {
  /**
   * Get paginated and filtered list of exercises
   */
  getExercises: async (filters = {}) => {
    const params = new URLSearchParams();

    if (filters.searchTerm) params.append('searchTerm', filters.searchTerm);
    if (filters.difficultyLevel) params.append('difficultyLevel', filters.difficultyLevel);
    if (filters.muscleGroupId) params.append('muscleGroupId', filters.muscleGroupId);
    if (filters.equipmentId) params.append('equipmentId', filters.equipmentId);
    if (filters.isActive !== undefined) params.append('isActive', filters.isActive);
    if (filters.page !== undefined) params.append('page', filters.page);
    if (filters.size !== undefined) params.append('size', filters.size);
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.sortDirection) params.append('sortDirection', filters.sortDirection);

    const response = await api.get(`/exercises?${params.toString()}`);
    return response.data;
  },

  /**
   * Get single exercise by ID
   */
  getExerciseById: async (id) => {
    const response = await api.get(`/exercises/${id}`);
    return response.data;
  },

  /**
   * Create new exercise (Admin only)
   */
  createExercise: async (exerciseData) => {
    const response = await api.post('/exercises', exerciseData);
    return response.data;
  },

  /**
   * Update existing exercise (Admin only)
   */
  updateExercise: async (id, exerciseData) => {
    const response = await api.put(`/exercises/${id}`, exerciseData);
    return response.data;
  },

  /**
   * Delete exercise (Admin only)
   */
  deleteExercise: async (id) => {
    await api.delete(`/exercises/${id}`);
  },

  /**
   * Get all muscle groups
   */
  getMuscleGroups: async () => {
    const response = await api.get('/exercises/muscle-groups');
    return response.data;
  },

  /**
   * Get all equipment
   */
  getEquipment: async () => {
    const response = await api.get('/exercises/equipment');
    return response.data;
  },

  /**
   * Get exercise statistics
   */
  getStats: async () => {
    const response = await api.get('/exercises/stats');
    return response.data;
  }
};

export default exerciseService;
