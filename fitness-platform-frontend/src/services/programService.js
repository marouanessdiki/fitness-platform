import api from './api';

const programService = {
  /**
   * Generate a personalized workout program
   */
  generateProgram: async (programData) => {
    const response = await api.post('/programs/generate', programData);
    return response.data;
  },

  /**
   * Get user's programs
   */
  getUserPrograms: async () => {
    const response = await api.get('/programs');
    return response.data;
  },

  /**
   * Get single program by ID
   */
  getProgramById: async (id) => {
    const response = await api.get(`/programs/${id}`);
    return response.data;
  },

  /**
   * Delete program
   */
  deleteProgram: async (id) => {
    await api.delete(`/programs/${id}`);
  }
};

export default programService;
