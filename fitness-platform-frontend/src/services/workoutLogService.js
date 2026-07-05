import api from './api';

const workoutLogService = {
    // Log a single workout exercise
    logWorkout: async (workoutData) => {
        const response = await api.post('/workout-logs', workoutData);
        return response.data;
    },

    // Log multiple exercises at once (batch)
    logWorkoutBatch: async (workouts) => {
        const response = await api.post('/workout-logs/batch', workouts);
        return response.data;
    },

    // Get all user's workout logs
    getMyWorkouts: async () => {
        const response = await api.get('/workout-logs');
        return response.data;
    },

    // Get workouts by date range
    getWorkoutsByRange: async (start, end) => {
        const response = await api.get('/workout-logs/range', {
            params: { start, end }
        });
        return response.data;
    },

    // Get progress statistics
    getProgressStats: async () => {
        const response = await api.get('/workout-logs/stats');
        return response.data;
    },

    // Delete a workout log
    deleteWorkout: async (id) => {
        const response = await api.delete(`/workout-logs/${id}`);
        return response.data;
    }
};

export default workoutLogService;
