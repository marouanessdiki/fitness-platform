import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import scrapingService from '../services/scrapingService';
import AdminLayout from '../components/AdminLayout';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    completedProfiles: 0,
    articleSources: 0,
    activeArticleSources: 0,
    exerciseSources: 0,
    activeExerciseSources: 0,
    recentArticleLogs: [],
    recentExerciseLogs: []
  });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [usersRes, articleSourcesData, articleLogsData] = await Promise.all([
        api.get('/users'),
        scrapingService.getAllSources().catch(() => []),
        scrapingService.getRecentLogs().catch(() => [])
      ]);

      const userData = usersRes.data.content || [];
      setUsers(userData.slice(0, 5));

      setStats({
        totalUsers: userData.length,
        activeUsers: userData.filter(u => u.isActive).length,
        completedProfiles: userData.filter(u => u.profileCompleted).length,
        articleSources: articleSourcesData.length,
        activeArticleSources: articleSourcesData.filter(s => s.isActive).length,
        exerciseSources: 0,
        activeExerciseSources: 0,
        recentArticleLogs: articleLogsData.slice(0, 5),
        recentExerciseLogs: []
      });

      setError('');
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-gray-400">Loading dashboard...</div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="mt-2 text-gray-400">
            Welcome back, {user?.firstName}! Here's your platform overview.
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl">
            {error}
            <button onClick={() => setError('')} className="ml-4 underline">Dismiss</button>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Users */}
          <div className="bg-[#1c222c] rounded-[20px] p-6 hover:shadow-lg hover:shadow-[#ff6b35]/5 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm font-medium">Total Users</p>
                <p className="mt-2 text-3xl font-bold text-white">{stats.totalUsers}</p>
                <p className="mt-1 text-sm text-green-400">
                  <span className="inline-flex items-center">
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                    </svg>
                    {stats.activeUsers} active
                  </span>
                </p>
              </div>
              <div className="w-14 h-14 bg-blue-500/20 rounded-2xl flex items-center justify-center">
                <svg className="w-7 h-7 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Active Users */}
          <div className="bg-[#1c222c] rounded-[20px] p-6 hover:shadow-lg hover:shadow-[#ff6b35]/5 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm font-medium">Profile Completion</p>
                <p className="mt-2 text-3xl font-bold text-white">
                  {stats.totalUsers > 0 ? Math.round((stats.completedProfiles / stats.totalUsers) * 100) : 0}%
                </p>
                <p className="mt-1 text-sm text-gray-500">{stats.completedProfiles} completed</p>
              </div>
              <div className="w-14 h-14 bg-green-500/20 rounded-2xl flex items-center justify-center">
                <svg className="w-7 h-7 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Article Sources */}
          <div className="bg-[#1c222c] rounded-[20px] p-6 hover:shadow-lg hover:shadow-[#ff6b35]/5 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm font-medium">Article Sources</p>
                <p className="mt-2 text-3xl font-bold text-white">{stats.articleSources}</p>
                <p className="mt-1 text-sm text-[#ff6b35]">{stats.activeArticleSources} active</p>
              </div>
              <div className="w-14 h-14 bg-[#ff6b35]/20 rounded-2xl flex items-center justify-center">
                <svg className="w-7 h-7 text-[#ff6b35]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Scraping Status */}
          <div className="bg-[#1c222c] rounded-[20px] p-6 hover:shadow-lg hover:shadow-[#ff6b35]/5 transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm font-medium">Active Sources</p>
                <p className="mt-2 text-3xl font-bold text-white">
                  {stats.articleSources > 0 ? Math.round((stats.activeArticleSources / stats.articleSources) * 100) : 0}%
                </p>
                <p className="mt-1 text-sm text-purple-400">Scraping enabled</p>
              </div>
              <div className="w-14 h-14 bg-purple-500/20 rounded-2xl flex items-center justify-center">
                <svg className="w-7 h-7 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Recent Users */}
          <div className="bg-[#1c222c] rounded-[20px] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#2a303c] flex justify-between items-center">
              <h2 className="text-lg font-semibold text-white">Recent Users</h2>
              <Link to="/admin/users" className="text-sm text-[#ff6b35] hover:text-[#e55a2d] font-medium">
                View All →
              </Link>
            </div>
            <div className="p-4">
              {users.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No users found</p>
              ) : (
                <div className="space-y-3">
                  {users.map((u) => (
                    <div key={u.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-[#2a303c] transition-colors">
                      <div className="w-10 h-10 bg-[#ff6b35]/20 rounded-full flex items-center justify-center">
                        <span className="text-[#ff6b35] font-semibold text-sm">
                          {u.firstName?.[0]}{u.lastName?.[0]}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium truncate">
                          {u.firstName} {u.lastName}
                        </p>
                        <p className="text-gray-500 text-sm truncate">{u.email}</p>
                      </div>
                      <span className={`px-2.5 py-1 text-xs font-medium rounded-lg ${u.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                        }`}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent Scraping Logs */}
          <div className="bg-[#1c222c] rounded-[20px] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#2a303c] flex justify-between items-center">
              <h2 className="text-lg font-semibold text-white">Scraping Activity</h2>
              <Link to="/admin/scraping" className="text-sm text-[#ff6b35] hover:text-[#e55a2d] font-medium">
                Manage →
              </Link>
            </div>
            <div className="p-4">
              {stats.recentArticleLogs.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No recent scraping activity</p>
              ) : (
                <div className="space-y-3">
                  {stats.recentArticleLogs.map((log) => (
                    <div key={log.id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-[#2a303c] transition-colors">
                      <div className={`mt-1 w-2.5 h-2.5 rounded-full ${log.status === 'SUCCESS' ? 'bg-green-400' :
                          log.status === 'FAILED' ? 'bg-red-400' : 'bg-yellow-400'
                        }`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium truncate">{log.sourceName}</p>
                        <p className="text-gray-500 text-xs mt-1">
                          {log.articlesFound} found • {log.articlesSaved} saved
                        </p>
                        <p className="text-gray-600 text-xs mt-1">
                          {new Date(log.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-lg ${log.status === 'SUCCESS' ? 'bg-green-500/20 text-green-400' :
                          log.status === 'FAILED' ? 'bg-red-500/20 text-red-400' :
                            'bg-yellow-500/20 text-yellow-400'
                        }`}>
                        {log.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-[#1c222c] rounded-[20px] p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link
              to="/admin/users"
              className="flex flex-col items-center gap-3 p-4 rounded-xl bg-[#0f1216] hover:bg-[#2a303c] transition-colors group"
            >
              <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center group-hover:bg-blue-500/30 transition-colors">
                <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <span className="text-sm text-gray-300 font-medium">Manage Users</span>
            </Link>

            <Link
              to="/admin/exercises"
              className="flex flex-col items-center gap-3 p-4 rounded-xl bg-[#0f1216] hover:bg-[#2a303c] transition-colors group"
            >
              <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center group-hover:bg-green-500/30 transition-colors">
                <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
              </div>
              <span className="text-sm text-gray-300 font-medium">Exercises</span>
            </Link>

            <Link
              to="/admin/articles"
              className="flex flex-col items-center gap-3 p-4 rounded-xl bg-[#0f1216] hover:bg-[#2a303c] transition-colors group"
            >
              <div className="w-12 h-12 bg-[#ff6b35]/20 rounded-xl flex items-center justify-center group-hover:bg-[#ff6b35]/30 transition-colors">
                <svg className="w-6 h-6 text-[#ff6b35]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                </svg>
              </div>
              <span className="text-sm text-gray-300 font-medium">Articles</span>
            </Link>

            <Link
              to="/admin/scraping"
              className="flex flex-col items-center gap-3 p-4 rounded-xl bg-[#0f1216] hover:bg-[#2a303c] transition-colors group"
            >
              <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center group-hover:bg-purple-500/30 transition-colors">
                <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                </svg>
              </div>
              <span className="text-sm text-gray-300 font-medium">Scraping</span>
            </Link>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
