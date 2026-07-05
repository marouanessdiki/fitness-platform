import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import userService from '../services/userService';
import AdminLayout from './AdminLayout';

const UserDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchUser();
  }, [id]);

  const fetchUser = async () => {
    try {
      setLoading(true);
      const data = await userService.getById(id);
      setUser(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch user details');
      console.error('Error fetching user:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm(`Are you sure you want to delete ${user.email}?`)) {
      try {
        await userService.delete(id);
        navigate('/admin/users');
      } catch (err) {
        alert('Failed to delete user: ' + (err.response?.data?.message || err.message));
      }
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-gray-400">Loading...</div>
        </div>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout>
        <div className="p-8">
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl">
            {error}
          </div>
          <Link to="/admin/users" className="text-[#ff6b35] hover:underline mt-4 inline-block">
            ← Back to Users
          </Link>
        </div>
      </AdminLayout>
    );
  }

  if (!user) {
    return (
      <AdminLayout>
        <div className="p-8">
          <div className="text-gray-400">User not found</div>
          <Link to="/admin/users" className="text-[#ff6b35] hover:underline mt-4 inline-block">
            ← Back to Users
          </Link>
        </div>
      </AdminLayout>
    );
  }

  const bmi = user.weight && user.height
    ? (user.weight / Math.pow(user.height / 100, 2)).toFixed(1)
    : null;

  const getBmiCategory = (bmi) => {
    if (bmi < 18.5) return { label: 'Underweight', color: 'text-yellow-400' };
    if (bmi < 25) return { label: 'Normal', color: 'text-green-400' };
    if (bmi < 30) return { label: 'Overweight', color: 'text-orange-400' };
    return { label: 'Obese', color: 'text-red-400' };
  };

  return (
    <AdminLayout>
      <div className="p-8">
        {/* Back Link */}
        <Link to="/admin/users" className="text-gray-400 hover:text-[#ff6b35] transition-colors mb-6 inline-flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Users
        </Link>

        {/* Header Card */}
        <div className="bg-gradient-to-r from-[#ff6b35] to-[#ff8f5a] rounded-[20px] p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-2xl">
                  {user.firstName?.[0]}{user.lastName?.[0]}
                </span>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">{user.firstName} {user.lastName}</h1>
                <p className="text-white/80">{user.email}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Link
                to={`/users/${user.id}/edit`}
                className="px-4 py-2 bg-white text-[#ff6b35] rounded-xl font-medium hover:bg-white/90 transition-colors"
              >
                Edit
              </Link>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Personal Info */}
          <div className="bg-[#1c222c] rounded-[20px] p-6">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-[#ff6b35]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Personal Info
            </h2>
            <div className="space-y-3">
              <div>
                <p className="text-gray-500 text-xs uppercase">Birth Date</p>
                <p className="text-white">{user.birthDate ? new Date(user.birthDate).toLocaleDateString() : 'Not set'}</p>
              </div>
              <div>
                <p className="text-gray-500 text-xs uppercase">Gender</p>
                <p className="text-white">{user.gender || 'Not set'}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-500 text-xs uppercase">Weight</p>
                  <p className="text-white">{user.weight ? `${user.weight} kg` : 'N/A'}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-xs uppercase">Height</p>
                  <p className="text-white">{user.height ? `${user.height} cm` : 'N/A'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Fitness Info */}
          <div className="bg-[#1c222c] rounded-[20px] p-6">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-[#ff6b35]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Fitness Profile
            </h2>
            <div className="space-y-3">
              <div>
                <p className="text-gray-500 text-xs uppercase">Experience</p>
                <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-sm font-medium">
                  {user.experienceLevel || 'N/A'}
                </span>
              </div>
              <div>
                <p className="text-gray-500 text-xs uppercase">Primary Goal</p>
                <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-lg text-sm font-medium">
                  {user.primaryGoal?.replace(/_/g, ' ') || 'N/A'}
                </span>
              </div>
              <div>
                <p className="text-gray-500 text-xs uppercase">Role</p>
                <span className={`px-3 py-1 rounded-lg text-sm font-medium ${user.role === 'ADMIN'
                    ? 'bg-[#ff6b35]/20 text-[#ff6b35]'
                    : 'bg-purple-500/20 text-purple-400'
                  }`}>
                  {user.role}
                </span>
              </div>
            </div>
          </div>

          {/* Account Status */}
          <div className="bg-[#1c222c] rounded-[20px] p-6">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-[#ff6b35]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              Account Status
            </h2>
            <div className="space-y-3">
              <div>
                <p className="text-gray-500 text-xs uppercase">Status</p>
                <span className={`px-3 py-1 rounded-lg text-sm font-medium ${user.isActive
                    ? 'bg-green-500/20 text-green-400'
                    : 'bg-red-500/20 text-red-400'
                  }`}>
                  {user.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div>
                <p className="text-gray-500 text-xs uppercase">Email</p>
                <span className={`px-3 py-1 rounded-lg text-sm font-medium ${user.emailVerified
                    ? 'bg-green-500/20 text-green-400'
                    : 'bg-yellow-500/20 text-yellow-400'
                  }`}>
                  {user.emailVerified ? 'Verified' : 'Not Verified'}
                </span>
              </div>
              <div>
                <p className="text-gray-500 text-xs uppercase">Profile</p>
                <span className={`px-3 py-1 rounded-lg text-sm font-medium ${user.profileCompleted
                    ? 'bg-green-500/20 text-green-400'
                    : 'bg-gray-500/20 text-gray-400'
                  }`}>
                  {user.profileCompleted ? 'Complete' : 'Incomplete'}
                </span>
              </div>
            </div>
          </div>

          {/* BMI Card */}
          {bmi && (
            <div className="bg-[#1c222c] rounded-[20px] p-6 md:col-span-2 lg:col-span-3">
              <h2 className="text-lg font-bold text-white mb-4">Body Mass Index (BMI)</h2>
              <div className="flex items-center gap-6">
                <div className="text-5xl font-bold text-[#ff6b35]">{bmi}</div>
                <div>
                  <p className={`text-lg font-medium ${getBmiCategory(parseFloat(bmi)).color}`}>
                    {getBmiCategory(parseFloat(bmi)).label}
                  </p>
                  <p className="text-gray-500 text-sm">Based on {user.weight}kg and {user.height}cm</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default UserDetails;
