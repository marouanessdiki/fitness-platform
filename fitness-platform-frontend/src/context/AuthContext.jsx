import { createContext, useState, useContext, useEffect } from 'react';
import authService from '../services/authService';
import userService from '../services/userService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in on mount and fetch full profile
    const initializeAuth = async () => {
      const currentUser = authService.getCurrentUser();
      if (currentUser && authService.isAuthenticated()) {
        try {
          // Fetch full user profile from backend
          const fullProfile = await userService.getCurrentUserProfile();
          // Merge auth data with full profile
          const enrichedUser = {
            ...currentUser,
            ...fullProfile
          };
          setUser(enrichedUser);
          // Update localStorage with enriched data
          localStorage.setItem('user', JSON.stringify(enrichedUser));
        } catch (error) {
          console.error('Failed to fetch user profile:', error);
          // Fall back to basic user data
          setUser(currentUser);
        }
      } else {
        setUser(currentUser);
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (credentials) => {
    const userData = await authService.login(credentials);
    try {
      // Fetch full user profile after login
      const fullProfile = await userService.getCurrentUserProfile();
      const enrichedUser = {
        ...userData,
        ...fullProfile
      };
      setUser(enrichedUser);
      localStorage.setItem('user', JSON.stringify(enrichedUser));
      return enrichedUser;
    } catch (error) {
      console.error('Failed to fetch full profile after login:', error);
      setUser(userData);
      return userData;
    }
  };

  const register = async (userData) => {
    const newUser = await authService.register(userData);
    setUser(newUser);
    return newUser;
  };

  const completeProfile = async (userId, profileData) => {
    await authService.completeProfile(userId, profileData);
    try {
      // Fetch full user profile after completing profile
      const fullProfile = await userService.getCurrentUserProfile();
      const enrichedUser = {
        ...user,
        ...fullProfile,
        profileCompleted: true
      };
      setUser(enrichedUser);
      localStorage.setItem('user', JSON.stringify(enrichedUser));
    } catch (error) {
      console.error('Failed to fetch full profile after completion:', error);
      const updatedUser = { ...user, profileCompleted: true };
      setUser(updatedUser);
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const refreshUserProfile = async () => {
    try {
      const fullProfile = await userService.getCurrentUserProfile();
      const enrichedUser = {
        ...user,
        ...fullProfile
      };
      setUser(enrichedUser);
      localStorage.setItem('user', JSON.stringify(enrichedUser));
      return enrichedUser;
    } catch (error) {
      console.error('Failed to refresh user profile:', error);
      throw error;
    }
  };

  const value = {
    user,
    login,
    register,
    completeProfile,
    logout,
    refreshUserProfile,
    isAuthenticated: !!user,
    isProfileCompleted: user?.profileCompleted || false,
    loading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
