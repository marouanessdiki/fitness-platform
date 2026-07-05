import api from './api';

const settingsService = {
    /**
     * Get public settings (maintenance mode, chatbot enabled)
     * No auth required
     */
    getPublicSettings: async () => {
        const response = await api.get('/settings/public');
        return response.data;
    },

    /**
     * Get all settings (ADMIN only)
     */
    getAllSettings: async () => {
        const response = await api.get('/settings');
        return response.data;
    },

    /**
     * Update a single setting (ADMIN only)
     */
    updateSetting: async (key, value) => {
        const response = await api.put(`/settings/${key}`, { value });
        return response.data;
    },

    /**
     * Update multiple settings at once (ADMIN only)
     */
    updateSettings: async (settings) => {
        const response = await api.put('/settings', settings);
        return response.data;
    }
};

export default settingsService;
