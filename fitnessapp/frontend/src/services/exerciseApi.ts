import api from './api';

export interface Exercise {
  id: string;
  name: string;
  description: string;
  difficultyLevel: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  instructions: string;
  imageUrl?: string;
  videoUrl?: string;
  muscleGroups: string[];
  equipment: string[];
  isActive: boolean;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export const exerciseApi = {
  getAll: async (page = 0, size = 20): Promise<PageResponse<Exercise>> => {
    const response = await api.get(`/api/exercises?page=${page}&size=${size}`);
    return response.data;
  },

  getById: async (id: string): Promise<Exercise> => {
    const response = await api.get(`/api/exercises/${id}`);
    return response.data;
  },

  getByMuscleGroup: async (muscleGroup: string, page = 0, size = 20): Promise<PageResponse<Exercise>> => {
    const response = await api.get(`/api/exercises/muscle-group/${muscleGroup}?page=${page}&size=${size}`);
    return response.data;
  },

  getByDifficulty: async (difficultyLevel: string): Promise<Exercise[]> => {
    const response = await api.get(`/api/exercises/difficulty/${difficultyLevel}`);
    return response.data;
  },

  search: async (keyword: string, page = 0, size = 20): Promise<PageResponse<Exercise>> => {
    const response = await api.get(`/api/exercises/search?keyword=${keyword}&page=${page}&size=${size}`);
    return response.data;
  },
};
