import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from './store/index';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Dashboard from './pages/Dashboard';
import ExerciseList from './pages/Exercises/ExerciseList';
import ArticleList from './pages/Articles/ArticleList';
import ProgramGenerator from './pages/Programs/ProgramGenerator';
import ProtectedRoute from './components/common/ProtectedRoute';

function App() {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="login" element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />
        } />
        <Route path="register" element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />
        } />
        <Route path="dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="exercises" element={<ExerciseList />} />
        <Route path="articles" element={<ArticleList />} />
        <Route path="programs/generate" element={
          <ProtectedRoute>
            <ProgramGenerator />
          </ProtectedRoute>
        } />
      </Route>
    </Routes>
  );
}

export default App;