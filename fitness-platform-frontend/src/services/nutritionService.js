import api from './api';

/**
 * Service for nutrition-related API calls
 */

/**
 * Calculate personalized nutrition plan for the authenticated user
 * @returns {Promise} Nutrition plan with TDEE and macros
 */
export const calculateNutrition = async () => {
  try {
    const response = await api.get('/nutrition/calculate');
    return response.data;
  } catch (error) {
    console.error('Error calculating nutrition:', error);
    throw error;
  }
};

/**
 * Get detailed nutrition recommendations for the authenticated user
 * @returns {Promise} Detailed nutrition recommendations with tips
 */
export const getNutritionRecommendations = async () => {
  try {
    const response = await api.get('/nutrition/recommend');
    return response.data;
  } catch (error) {
    console.error('Error getting nutrition recommendations:', error);
    throw error;
  }
};

/**
 * Check ML service health status
 * @returns {Promise} ML service availability status
 */
export const checkMLServiceHealth = async () => {
  try {
    const response = await api.get('/nutrition/health');
    return response.data;
  } catch (error) {
    console.error('Error checking ML service health:', error);
    throw error;
  }
};

/**
 * Search for foods in the nutrition database
 * @param {string} query - Search query
 * @param {number} limit - Maximum number of results (default: 10)
 * @returns {Promise} Search results with foods array
 */
export const searchFoods = async (query, limit = 10) => {
  try {
    const response = await api.get('/nutrition/foods/search', {
      params: { q: query, limit }
    });
    return response.data;
  } catch (error) {
    console.error('Error searching foods:', error);
    throw error;
  }
};

/**
 * Get meal suggestions based on remaining macros
 * @returns {Promise} Meal suggestions
 */
export const getMealSuggestions = async () => {
  try {
    const response = await api.get('/nutrition/meal-suggestions');
    return response.data;
  } catch (error) {
    console.error('Error getting meal suggestions:', error);
    throw error;
  }
};

/**
 * Chat with the nutrition AI assistant
 * @param {string} message - User's question
 * @returns {Promise} AI response
 */
export const chatWithNutritionBot = async (message) => {
  try {
    const response = await api.post('/nutrition/chat', { message });
    return response.data;
  } catch (error) {
    console.error('Error chatting with nutrition bot:', error);
    throw error;
  }
};

export default {
  calculateNutrition,
  getNutritionRecommendations,
  checkMLServiceHealth,
  searchFoods,
  getMealSuggestions,
  chatWithNutritionBot,
};
