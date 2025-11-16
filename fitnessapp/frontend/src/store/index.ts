import { configureStore } from '@reduxjs/toolkit';
import authSlice from './slices/authSlice';
import exerciseSlice from './slices/exerciseSlice';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    exercise: exerciseSlice,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;