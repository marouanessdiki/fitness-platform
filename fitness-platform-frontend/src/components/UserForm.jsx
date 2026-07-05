import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import userService from '../services/userService';
import AdminLayout from './AdminLayout';

const UserForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    birthDate: '',
    gender: 'MALE',
    weight: '',
    height: '',
    experienceLevel: 'BEGINNER',
    primaryGoal: 'GENERAL_FITNESS',
    role: 'USER',
    isActive: true,
    emailVerified: false
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEditMode) {
      fetchUser();
    }
  }, [id]);

  const fetchUser = async () => {
    try {
      setLoading(true);
      const user = await userService.getById(id);
      setFormData({
        ...user,
        password: '',
      });
    } catch (err) {
      setError('Failed to fetch user details');
      console.error('Error fetching user:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setErrors({});

    try {
      const dataToSend = { ...formData };
      if (isEditMode && !dataToSend.password) {
        delete dataToSend.password;
      }

      if (dataToSend.weight) dataToSend.weight = parseFloat(dataToSend.weight);
      if (dataToSend.height) dataToSend.height = parseFloat(dataToSend.height);

      if (isEditMode) {
        await userService.update(id, dataToSend);
      } else {
        await userService.create(dataToSend);
      }

      navigate('/admin/users');
    } catch (err) {
      console.error('Error saving user:', err);

      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors);
      } else {
        setError(err.response?.data?.message || 'Failed to save user');
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full bg-[#0f1216] border border-[#2a303c] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#ff6b35] transition-colors";
  const labelClass = "block text-gray-300 mb-2 text-sm font-medium";
  const errorInputClass = "border-red-500";

  if (loading && isEditMode) {
    return (
      <AdminLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-gray-400">Loading...</div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="p-8 max-w-3xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">
            {isEditMode ? 'Edit User' : 'Create New User'}
          </h1>
          <p className="mt-2 text-gray-400">
            {isEditMode ? 'Update user information' : 'Add a new user to the platform'}
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl flex justify-between items-center">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="text-red-300 hover:text-red-200">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-[#1c222c] rounded-[20px] p-6 space-y-6">
          {/* Email */}
          <div>
            <label className={labelClass} htmlFor="email">Email *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className={`${inputClass} ${errors.email ? errorInputClass : ''}`}
              placeholder="user@example.com"
            />
            {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
          </div>

          {/* Password */}
          <div>
            <label className={labelClass} htmlFor="password">
              Password {!isEditMode && '*'}
              {isEditMode && <span className="text-gray-500 font-normal"> (leave empty to keep current)</span>}
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required={!isEditMode}
              className={`${inputClass} ${errors.password ? errorInputClass : ''}`}
              placeholder={isEditMode ? '••••••••' : 'Enter password'}
            />
            {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
            <p className="text-gray-500 text-xs mt-1">Min 8 characters, uppercase, lowercase, and digit</p>
          </div>

          {/* First & Last Name */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass} htmlFor="firstName">First Name *</label>
              <input
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                required
                className={`${inputClass} ${errors.firstName ? errorInputClass : ''}`}
                placeholder="John"
              />
              {errors.firstName && <p className="text-red-400 text-xs mt-1">{errors.firstName}</p>}
            </div>
            <div>
              <label className={labelClass} htmlFor="lastName">Last Name *</label>
              <input
                type="text"
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                required
                className={`${inputClass} ${errors.lastName ? errorInputClass : ''}`}
                placeholder="Doe"
              />
              {errors.lastName && <p className="text-red-400 text-xs mt-1">{errors.lastName}</p>}
            </div>
          </div>

          {/* Birth Date & Gender */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass} htmlFor="birthDate">Birth Date</label>
              <input
                type="date"
                id="birthDate"
                name="birthDate"
                value={formData.birthDate}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="gender">Gender</label>
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
              </select>
            </div>
          </div>

          {/* Weight & Height */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass} htmlFor="weight">Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                id="weight"
                name="weight"
                value={formData.weight}
                onChange={handleChange}
                className={`${inputClass} ${errors.weight ? errorInputClass : ''}`}
                placeholder="70"
              />
              {errors.weight && <p className="text-red-400 text-xs mt-1">{errors.weight}</p>}
            </div>
            <div>
              <label className={labelClass} htmlFor="height">Height (cm)</label>
              <input
                type="number"
                step="0.1"
                id="height"
                name="height"
                value={formData.height}
                onChange={handleChange}
                className={`${inputClass} ${errors.height ? errorInputClass : ''}`}
                placeholder="175"
              />
              {errors.height && <p className="text-red-400 text-xs mt-1">{errors.height}</p>}
            </div>
          </div>

          {/* Experience & Goal */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass} htmlFor="experienceLevel">Experience Level</label>
              <select
                id="experienceLevel"
                name="experienceLevel"
                value={formData.experienceLevel}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>
            <div>
              <label className={labelClass} htmlFor="primaryGoal">Primary Goal</label>
              <select
                id="primaryGoal"
                name="primaryGoal"
                value={formData.primaryGoal}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="MUSCLE_GAIN">Muscle Gain</option>
                <option value="FAT_LOSS">Fat Loss</option>
                <option value="STRENGTH">Strength</option>
                <option value="ENDURANCE">Endurance</option>
                <option value="GENERAL_FITNESS">General Fitness</option>
              </select>
            </div>
          </div>

          {isEditMode && (
            <>
              {/* Role */}
              <div>
                <label className={labelClass} htmlFor="role">Role</label>
                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="USER">User</option>
                  <option value="ADMIN">Admin</option>
                  <option value="PREMIUM">Premium</option>
                </select>
              </div>

              {/* Checkboxes */}
              <div className="flex gap-6">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleChange}
                    className="w-5 h-5 rounded bg-[#0f1216] border-[#2a303c] text-[#ff6b35] focus:ring-[#ff6b35]"
                  />
                  <span className="text-gray-300">Active</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="emailVerified"
                    checked={formData.emailVerified}
                    onChange={handleChange}
                    className="w-5 h-5 rounded bg-[#0f1216] border-[#2a303c] text-[#ff6b35] focus:ring-[#ff6b35]"
                  />
                  <span className="text-gray-300">Email Verified</span>
                </label>
              </div>
            </>
          )}

          {/* Buttons */}
          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-[#ff6b35] text-white rounded-xl font-medium hover:bg-[#e55a2d] transition-colors disabled:opacity-50"
            >
              {loading ? 'Saving...' : (isEditMode ? 'Update User' : 'Create User')}
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin/users')}
              className="px-6 py-3 bg-[#2a303c] text-white rounded-xl font-medium hover:bg-[#3a404c] transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
};

export default UserForm;
