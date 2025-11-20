import api from './api';

const userService = {
  // Get current authenticated user's full profile
  getCurrentUserProfile: async () => {
    const response = await api.get('/users/me');
    return response.data;
  },

  // Get all users with pagination
  getAll: async (page = 0, size = 20) => {
    const response = await api.get('/users', {
      params: { page, size }
    });
    return response.data;
  },

  // Get user by ID
  getById: async (id) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  // Create new user
  create: async (userData) => {
    const response = await api.post('/users', userData);
    return response.data;
  },

  // Update user
  update: async (id, userData) => {
    const response = await api.put(`/users/${id}`, userData);
    return response.data;
  },

  // Delete user
  delete: async (id) => {
    await api.delete(`/users/${id}`);
  },

  // Check health
  checkHealth: async () => {
    const response = await api.get('/actuator/health', {
      baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:9090'
    });
    return response.data;
  }
};

export default userService;
