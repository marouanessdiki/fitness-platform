import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import userService from '../services/userService';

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
    if (window.confirm(`Are you sure you want to delete user ${user.email}?`)) {
      try {
        await userService.delete(id);
        navigate('/');
      } catch (err) {
        alert('Failed to delete user: ' + (err.response?.data?.message || err.message));
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
        <Link to="/" className="text-blue-600 hover:text-blue-900 mt-4 inline-block">
          ← Back to Users
        </Link>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div>User not found</div>
        <Link to="/" className="text-blue-600 hover:text-blue-900 mt-4 inline-block">
          ← Back to Users
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-6">
        <Link to="/" className="text-blue-600 hover:text-blue-900">
          ← Back to Users
        </Link>
      </div>

      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-8 text-white">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold mb-2">
                {user.firstName} {user.lastName}
              </h1>
              <p className="text-blue-100">{user.email}</p>
            </div>
            <div className="flex gap-2">
              <Link
                to={`/users/${user.id}/edit`}
                className="bg-white text-blue-600 px-4 py-2 rounded hover:bg-blue-50 transition"
              >
                Edit
              </Link>
              <button
                onClick={handleDelete}
                className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Personal Information */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-800 border-b pb-2">
                Personal Information
              </h2>

              <div>
                <label className="text-sm font-medium text-gray-500">Birth Date</label>
                <p className="text-gray-900">
                  {user.birthDate ? new Date(user.birthDate).toLocaleDateString() : 'Not provided'}
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Gender</label>
                <p className="text-gray-900">{user.gender || 'Not provided'}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Weight</label>
                <p className="text-gray-900">
                  {user.weight ? `${user.weight} kg` : 'Not provided'}
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Height</label>
                <p className="text-gray-900">
                  {user.height ? `${user.height} cm` : 'Not provided'}
                </p>
              </div>
            </div>

            {/* Fitness Information */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-800 border-b pb-2">
                Fitness Information
              </h2>

              <div>
                <label className="text-sm font-medium text-gray-500">Experience Level</label>
                <p className="text-gray-900">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    {user.experienceLevel || 'Not provided'}
                  </span>
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Primary Goal</label>
                <p className="text-gray-900">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                    {user.primaryGoal ? user.primaryGoal.replace(/_/g, ' ') : 'Not provided'}
                  </span>
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-500">Role</label>
                <p className="text-gray-900">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800">
                    {user.role}
                  </span>
                </p>
              </div>
            </div>

            {/* Account Status */}
            <div className="space-y-4 md:col-span-2">
              <h2 className="text-xl font-semibold text-gray-800 border-b pb-2">
                Account Status
              </h2>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Status</label>
                  <p className="text-gray-900">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                      user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500">Email Verified</label>
                  <p className="text-gray-900">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                      user.emailVerified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {user.emailVerified ? 'Verified' : 'Not Verified'}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* BMI Calculation (if weight and height available) */}
            {user.weight && user.height && (
              <div className="md:col-span-2 bg-blue-50 p-4 rounded-lg">
                <h2 className="text-xl font-semibold text-gray-800 mb-2">
                  Body Mass Index (BMI)
                </h2>
                <p className="text-3xl font-bold text-blue-600">
                  {(user.weight / Math.pow(user.height / 100, 2)).toFixed(1)}
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  {(() => {
                    const bmi = user.weight / Math.pow(user.height / 100, 2);
                    if (bmi < 18.5) return 'Underweight';
                    if (bmi < 25) return 'Normal weight';
                    if (bmi < 30) return 'Overweight';
                    return 'Obese';
                  })()}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDetails;
