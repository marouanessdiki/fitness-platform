import api from './api';
import { PageResponse } from './exerciseApi';

export interface Article {
  id: string;
  title: string;
  content: string;
  summary: string;
  author: string;
  sourceUrl?: string;
  imageUrl?: string;
  categoryName: string;
  isPublished: boolean;
  isFeatured: boolean;
  readingTimeMinutes: number;
  viewCount: number;
  tags: string[];
  publishedAt: string;
  createdAt: string;
}

export const articleApi = {
  getAll: async (page = 0, size = 20): Promise<PageResponse<Article>> => {
    const response = await api.get(`/api/articles?page=${page}&size=${size}`);
    return response.data;
  },

  getById: async (id: string): Promise<Article> => {
    const response = await api.get(`/api/articles/${id}`);
    return response.data;
  },

  getFeatured: async (page = 0, size = 10): Promise<PageResponse<Article>> => {
    const response = await api.get(`/api/articles/featured?page=${page}&size=${size}`);
    return response.data;
  },

  getPopular: async (): Promise<Article[]> => {
    const response = await api.get(`/api/articles/popular`);
    return response.data;
  },

  getByCategory: async (categoryName: string, page = 0, size = 20): Promise<PageResponse<Article>> => {
    const response = await api.get(`/api/articles/category/${categoryName}?page=${page}&size=${size}`);
    return response.data;
  },

  getByTag: async (tagName: string, page = 0, size = 20): Promise<PageResponse<Article>> => {
    const response = await api.get(`/api/articles/tag/${tagName}?page=${page}&size=${size}`);
    return response.data;
  },

  search: async (keyword: string, page = 0, size = 20): Promise<PageResponse<Article>> => {
    const response = await api.get(`/api/articles/search?keyword=${keyword}&page=${page}&size=${size}`);
    return response.data;
  },
};
