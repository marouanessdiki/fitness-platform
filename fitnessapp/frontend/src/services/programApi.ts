import api from './api';

export interface ProgramGenerationRequest {
  objective: 'MUSCLE_GAIN' | 'FAT_LOSS' | 'STRENGTH' | 'ENDURANCE' | 'GENERAL_FITNESS';
  experienceLevel: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  daysPerWeek: number;
  weeksDuration?: number;
  availableEquipment?: string[];
  focusMuscleGroups?: string[];
}

export interface SessionExercise {
  id: string;
  exerciseId: string;
  exerciseName: string;
  orderIndex: number;
  sets: number;
  reps: number;
  restSeconds: number;
  notes?: string;
}

export interface WorkoutSession {
  id: string;
  name: string;
  dayOfWeek: number;
  sessionType: string;
  exercises: SessionExercise[];
}

export interface WorkoutProgram {
  id: string;
  userId: string;
  name: string;
  description: string;
  objective: string;
  experienceLevel: string;
  weeksDuration: number;
  daysPerWeek: number;
  isActive: boolean;
  isTemplate: boolean;
  workoutSessions: WorkoutSession[];
  createdAt: string;
  updatedAt: string;
}

export const programApi = {
  generate: async (request: ProgramGenerationRequest): Promise<WorkoutProgram> => {
    const response = await api.post('/api/programs/generate', request);
    return response.data;
  },

  getMyPrograms: async (): Promise<WorkoutProgram[]> => {
    const response = await api.get('/api/programs/my-programs');
    return response.data;
  },

  getMyActivePrograms: async (): Promise<WorkoutProgram[]> => {
    const response = await api.get('/api/programs/my-programs/active');
    return response.data;
  },

  getById: async (programId: string): Promise<WorkoutProgram> => {
    const response = await api.get(`/api/programs/${programId}`);
    return response.data;
  },

  getTemplates: async (): Promise<WorkoutProgram[]> => {
    const response = await api.get('/api/programs/templates');
    return response.data;
  },

  delete: async (programId: string): Promise<void> => {
    await api.delete(`/api/programs/${programId}`);
  },

  deactivate: async (programId: string): Promise<WorkoutProgram> => {
    const response = await api.patch(`/api/programs/${programId}/deactivate`);
    return response.data;
  },
};
