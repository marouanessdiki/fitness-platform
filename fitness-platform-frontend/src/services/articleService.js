import api from './api';

const articleService = {
  /**
   * Get all published articles with pagination
   */
  getArticles: async (params = {}) => {
    const { page = 0, size = 10, sortBy = 'createdAt' } = params;
    const response = await api.get('/articles', {
      params: { page, size, sortBy }
    });
    return response.data;
  },

  /**
   * Get all articles with pagination (including unpublished) - Admin only
   */
  getAllArticles: async (page = 0, size = 20, sortBy = 'createdAt') => {
    const response = await api.get('/articles/all', {
      params: { page, size, sortBy }
    });
    return response.data;
  },

  /**
   * Get articles by category
   */
  getArticlesByCategory: async (category, page = 0, size = 10) => {
    const response = await api.get(`/articles/category/${category}`, {
      params: { page, size }
    });
    return response.data;
  },

  /**
   * Get featured articles
   */
  getFeaturedArticles: async (page = 0, size = 10) => {
    const response = await api.get('/articles/featured', {
      params: { page, size }
    });
    return response.data;
  },

  /**
   * Get popular articles
   */
  getPopularArticles: async () => {
    const response = await api.get('/articles/popular');
    return response.data;
  },

  /**
   * Search articles by keyword
   */
  searchArticles: async (keyword, page = 0, size = 10) => {
    const response = await api.get('/articles/search', {
      params: { keyword, page, size }
    });
    return response.data;
  },

  /**
   * Get single article by ID
   */
  getArticleById: async (id) => {
    const response = await api.get(`/articles/${id}`);
    return response.data;
  },

  /**
   * Create new article
   */
  createArticle: async (articleData) => {
    const response = await api.post('/articles', articleData);
    return response.data;
  },

  /**
   * Update article
   */
  updateArticle: async (id, articleData) => {
    const response = await api.put(`/articles/${id}`, articleData);
    return response.data;
  },

  /**
   * Delete article
   */
  deleteArticle: async (id) => {
    await api.delete(`/articles/${id}`);
  },

  /**
   * Toggle featured status
   */
  toggleFeatured: async (id) => {
    const response = await api.patch(`/articles/${id}/featured`);
    return response.data;
  },

  /**
   * Toggle published status
   */
  togglePublished: async (id) => {
    const response = await api.patch(`/articles/${id}/published`);
    return response.data;
  },

  /**
   * Manually trigger article scraping - Admin only
   */
  manualScrape: async () => {
    const response = await api.post('/articles/scrape');
    return response.data;
  }
};

export default articleService;
