import api from './api';

const BASE_PATH = '/admin/scraping';

const scrapingService = {
  // ========== SOURCE MANAGEMENT ==========

  /**
   * Get all scraping sources
   */
  getAllSources: async () => {
    try {
      const response = await api.get(`${BASE_PATH}/sources`);
      return response.data;
    } catch (error) {
      console.error('Error fetching sources:', error);
      throw error;
    }
  },

  /**
   * Get active sources only
   */
  getActiveSources: async () => {
    try {
      const response = await api.get(`${BASE_PATH}/sources/active`);
      return response.data;
    } catch (error) {
      console.error('Error fetching active sources:', error);
      throw error;
    }
  },

  /**
   * Get single source by ID
   */
  getSourceById: async (id) => {
    try {
      const response = await api.get(`${BASE_PATH}/sources/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching source:', error);
      throw error;
    }
  },

  /**
   * Create new scraping source
   */
  createSource: async (sourceData) => {
    try {
      const response = await api.post(`${BASE_PATH}/sources`, sourceData);
      return response.data;
    } catch (error) {
      console.error('Error creating source:', error);
      throw error;
    }
  },

  /**
   * Update existing scraping source
   */
  updateSource: async (id, sourceData) => {
    try {
      const response = await api.put(`${BASE_PATH}/sources/${id}`, sourceData);
      return response.data;
    } catch (error) {
      console.error('Error updating source:', error);
      throw error;
    }
  },

  /**
   * Delete scraping source
   */
  deleteSource: async (id) => {
    try {
      await api.delete(`${BASE_PATH}/sources/${id}`);
    } catch (error) {
      console.error('Error deleting source:', error);
      throw error;
    }
  },

  /**
   * Toggle source active status
   */
  toggleSourceActive: async (id) => {
    try {
      const response = await api.patch(`${BASE_PATH}/sources/${id}/toggle`);
      return response.data;
    } catch (error) {
      console.error('Error toggling source:', error);
      throw error;
    }
  },

  // ========== SCRAPING OPERATIONS ==========

  /**
   * Manually trigger scraping from specific source
   */
  scrapeSource: async (id) => {
    try {
      const response = await api.post(`${BASE_PATH}/sources/${id}/scrape`);
      return response.data;
    } catch (error) {
      console.error('Error scraping source:', error);
      throw error;
    }
  },

  /**
   * Manually trigger scraping from all active sources
   */
  scrapeAllActiveSources: async () => {
    try {
      const response = await api.post(`${BASE_PATH}/scrape-all`);
      return response.data;
    } catch (error) {
      console.error('Error scraping all sources:', error);
      throw error;
    }
  },

  // ========== LOGS ==========

  /**
   * Get scraping logs with pagination
   */
  getScrapingLogs: async (page = 0, size = 20) => {
    try {
      const response = await api.get(`${BASE_PATH}/logs`, {
        params: { page, size }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching logs:', error);
      throw error;
    }
  },

  /**
   * Get recent logs (last 10)
   */
  getRecentLogs: async () => {
    try {
      const response = await api.get(`${BASE_PATH}/logs/recent`);
      return response.data;
    } catch (error) {
      console.error('Error fetching recent logs:', error);
      throw error;
    }
  },

  /**
   * Get logs for specific source
   */
  getLogsForSource: async (sourceId) => {
    try {
      const response = await api.get(`${BASE_PATH}/sources/${sourceId}/logs`);
      return response.data;
    } catch (error) {
      console.error('Error fetching source logs:', error);
      throw error;
    }
  },

  /**
   * Initialize default sources (one-time setup)
   */
  initializeDefaultSources: async () => {
    try {
      const response = await api.post(`${BASE_PATH}/initialize`);
      return response.data;
    } catch (error) {
      console.error('Error initializing sources:', error);
      throw error;
    }
  }
};

export default scrapingService;
