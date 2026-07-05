import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const CompleteProfile = () => {
  const navigate = useNavigate();
  const { user, completeProfile } = useAuth();
  const [formData, setFormData] = useState({
    birthDate: '',
    gender: '',
    weight: '',
    height: '',
    experienceLevel: '',
    primaryGoal: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Convert userId from the token
      const userId = user.userId;

      await completeProfile(userId, {
        ...formData,
        weight: parseFloat(formData.weight),
        height: parseFloat(formData.height)
      });

      // Redirect to home page after profile completion
      navigate('/');
    } catch (err) {
      const errorMessage = err.response?.data?.message ||
        err.response?.data?.errors ||
        'Failed to complete profile. Please try again.';
      setError(typeof errorMessage === 'object' ? JSON.stringify(errorMessage) : errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full px-4 py-3 bg-[#0f1216] border border-[#2a303c] rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#ff6b35] focus:border-transparent transition";
  const labelClass = "block text-sm font-medium text-gray-300 mb-2";

  return (
    <div className="min-h-screen bg-[#0f1216] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-12 h-12 bg-[#ff6b35] rounded-xl flex items-center justify-center">
              <span className="text-white font-black text-2xl">H</span>
            </div>
          </div>
          <h2 className="text-3xl font-bold text-white">Complete Your Profile</h2>
          <p className="mt-3 text-gray-400">
            Let's personalize your fitness journey
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-[#1c222c] rounded-[20px] p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="birthDate" className={labelClass}>
                  Birth Date <span className="text-[#ff6b35]">*</span>
                </label>
                <input
                  type="date"
                  id="birthDate"
                  name="birthDate"
                  required
                  className={inputClass}
                  value={formData.birthDate}
                  onChange={handleChange}
                  max={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div>
                <label htmlFor="gender" className={labelClass}>
                  Gender <span className="text-[#ff6b35]">*</span>
                </label>
                <select
                  id="gender"
                  name="gender"
                  required
                  className={`${inputClass} appearance-none cursor-pointer`}
                  value={formData.gender}
                  onChange={handleChange}
                >
                  <option value="">Select gender</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                </select>
              </div>

              <div>
                <label htmlFor="weight" className={labelClass}>
                  Weight (kg) <span className="text-[#ff6b35]">*</span>
                </label>
                <input
                  type="number"
                  id="weight"
                  name="weight"
                  required
                  min="20"
                  step="0.1"
                  className={inputClass}
                  placeholder="70.5"
                  value={formData.weight}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label htmlFor="height" className={labelClass}>
                  Height (cm) <span className="text-[#ff6b35]">*</span>
                </label>
                <input
                  type="number"
                  id="height"
                  name="height"
                  required
                  min="50"
                  step="0.1"
                  className={inputClass}
                  placeholder="175"
                  value={formData.height}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label htmlFor="experienceLevel" className={labelClass}>
                  Experience Level <span className="text-[#ff6b35]">*</span>
                </label>
                <select
                  id="experienceLevel"
                  name="experienceLevel"
                  required
                  className={`${inputClass} appearance-none cursor-pointer`}
                  value={formData.experienceLevel}
                  onChange={handleChange}
                >
                  <option value="">Select experience level</option>
                  <option value="BEGINNER">Beginner</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="ADVANCED">Advanced</option>
                  <option value="PROFESSIONAL">Professional</option>
                </select>
              </div>

              <div>
                <label htmlFor="primaryGoal" className={labelClass}>
                  Primary Goal <span className="text-[#ff6b35]">*</span>
                </label>
                <select
                  id="primaryGoal"
                  name="primaryGoal"
                  required
                  className={`${inputClass} appearance-none cursor-pointer`}
                  value={formData.primaryGoal}
                  onChange={handleChange}
                >
                  <option value="">Select your goal</option>
                  <option value="WEIGHT_LOSS">Weight Loss</option>
                  <option value="MUSCLE_GAIN">Muscle Gain</option>
                  <option value="STRENGTH">Strength</option>
                  <option value="ENDURANCE">Endurance</option>
                  <option value="FLEXIBILITY">Flexibility</option>
                  <option value="GENERAL_FITNESS">General Fitness</option>
                  <option value="SPORTS_PERFORMANCE">Sports Performance</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#ff6b35] hover:bg-[#e55a2d] text-white rounded-xl font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Saving...
                </span>
              ) : (
                'Complete Profile'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CompleteProfile;
