import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import userService from '../services/userService';
import AdminLayout from '../components/AdminLayout';

const AdminUserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const size = 10;

    useEffect(() => {
        fetchUsers();
    }, [page]);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await userService.getAll(page, size);
            setUsers(data.content);
            setTotalPages(data.totalPages);
            setTotalElements(data.totalElements);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch users');
            console.error('Error fetching users:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, email) => {
        if (window.confirm(`Are you sure you want to delete ${email}?`)) {
            try {
                await userService.delete(id);
                fetchUsers();
            } catch (err) {
                setError('Failed to delete user: ' + (err.response?.data?.message || err.message));
            }
        }
    };

    const filteredUsers = searchTerm
        ? users.filter(u =>
            u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.lastName?.toLowerCase().includes(searchTerm.toLowerCase())
        )
        : users;

    const stats = {
        total: totalElements,
        active: users.filter(u => u.isActive).length,
        admins: users.filter(u => u.role === 'ADMIN').length,
        completed: users.filter(u => u.profileCompleted).length
    };

    if (loading && users.length === 0) {
        return (
            <AdminLayout>
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-gray-400">Loading users...</div>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="p-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-white">User Management</h1>
                        <p className="mt-2 text-gray-400">Manage platform users and accounts</p>
                    </div>
                    <Link
                        to="/users/new"
                        className="mt-4 md:mt-0 px-6 py-3 bg-[#ff6b35] text-white rounded-xl font-medium hover:bg-[#e55a2d] transition-colors flex items-center gap-2 w-fit"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Add User
                    </Link>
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

                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    <div className="bg-[#1c222c] rounded-[20px] p-5">
                        <p className="text-gray-400 text-sm">Total Users</p>
                        <p className="text-3xl font-bold text-white mt-1">{stats.total}</p>
                    </div>
                    <div className="bg-[#1c222c] rounded-[20px] p-5">
                        <p className="text-gray-400 text-sm">Active</p>
                        <p className="text-3xl font-bold text-green-400 mt-1">{stats.active}</p>
                    </div>
                    <div className="bg-[#1c222c] rounded-[20px] p-5">
                        <p className="text-gray-400 text-sm">Admins</p>
                        <p className="text-3xl font-bold text-[#ff6b35] mt-1">{stats.admins}</p>
                    </div>
                    <div className="bg-[#1c222c] rounded-[20px] p-5">
                        <p className="text-gray-400 text-sm">Completed Profile</p>
                        <p className="text-3xl font-bold text-blue-400 mt-1">{stats.completed}</p>
                    </div>
                </div>

                {/* Search */}
                <div className="bg-[#1c222c] rounded-[20px] p-6 mb-6">
                    <div className="relative">
                        <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search users by name or email..."
                            className="w-full bg-[#0f1216] border border-[#2a303c] rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-[#ff6b35] transition-colors"
                        />
                    </div>
                </div>

                {/* Results Count */}
                <p className="text-gray-400 text-sm mb-4">
                    Showing {filteredUsers.length} users on page {page + 1} of {totalPages}
                </p>

                {/* Users Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredUsers.length === 0 ? (
                        <div className="col-span-full text-center py-12 text-gray-400 bg-[#1c222c] rounded-[20px]">
                            No users found.
                        </div>
                    ) : (
                        filteredUsers.map((user) => (
                            <div
                                key={user.id}
                                className="bg-[#1c222c] rounded-[20px] p-5 hover:shadow-lg hover:shadow-[#ff6b35]/10 transition-all"
                            >
                                <div className="flex items-start gap-4 mb-4">
                                    <div className="w-12 h-12 bg-[#ff6b35]/20 rounded-full flex items-center justify-center flex-shrink-0">
                                        <span className="text-[#ff6b35] font-bold text-lg">
                                            {user.firstName?.[0]}{user.lastName?.[0]}
                                        </span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-lg font-bold text-white truncate">
                                            {user.firstName} {user.lastName}
                                        </h3>
                                        <p className="text-gray-500 text-sm truncate">{user.email}</p>
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-2 mb-4">
                                    <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${user.role === 'ADMIN'
                                            ? 'bg-[#ff6b35]/20 text-[#ff6b35]'
                                            : 'bg-blue-500/20 text-blue-400'
                                        }`}>
                                        {user.role}
                                    </span>
                                    <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${user.isActive
                                            ? 'bg-green-500/20 text-green-400'
                                            : 'bg-red-500/20 text-red-400'
                                        }`}>
                                        {user.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                    {user.profileCompleted && (
                                        <span className="px-2.5 py-1 bg-purple-500/20 text-purple-400 rounded-lg text-xs font-medium">
                                            Complete
                                        </span>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                                    <div>
                                        <p className="text-gray-500 text-xs">Experience</p>
                                        <p className="text-gray-300">{user.experienceLevel || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500 text-xs">Goal</p>
                                        <p className="text-gray-300 truncate">{user.primaryGoal?.replace('_', ' ') || 'N/A'}</p>
                                    </div>
                                </div>

                                <div className="flex gap-2 pt-4 border-t border-[#2a303c]">
                                    <Link
                                        to={`/users/${user.id}`}
                                        className="flex-1 px-3 py-2 bg-[#2a303c] text-white rounded-lg hover:bg-[#3a404c] transition-colors text-sm font-medium text-center"
                                    >
                                        View
                                    </Link>
                                    <Link
                                        to={`/users/${user.id}/edit`}
                                        className="flex-1 px-3 py-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors text-sm font-medium text-center"
                                    >
                                        Edit
                                    </Link>
                                    <button
                                        onClick={() => handleDelete(user.id, user.email)}
                                        className="px-3 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors text-sm font-medium"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="mt-8 flex justify-center items-center gap-4">
                        <button
                            onClick={() => setPage(Math.max(0, page - 1))}
                            disabled={page === 0}
                            className="px-6 py-3 bg-[#2a303c] text-white rounded-xl font-medium hover:bg-[#3a404c] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Previous
                        </button>
                        <div className="flex gap-2">
                            {[...Array(Math.min(5, totalPages))].map((_, idx) => {
                                const pageNum = Math.max(0, Math.min(page - 2 + idx, totalPages - 1));
                                return (
                                    <button
                                        key={pageNum}
                                        onClick={() => setPage(pageNum)}
                                        className={`w-10 h-10 rounded-xl font-medium transition-colors ${page === pageNum
                                                ? 'bg-[#ff6b35] text-white'
                                                : 'bg-[#2a303c] text-gray-400 hover:bg-[#3a404c]'
                                            }`}
                                    >
                                        {pageNum + 1}
                                    </button>
                                );
                            })}
                        </div>
                        <button
                            onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                            disabled={page >= totalPages - 1}
                            className="px-6 py-3 bg-[#2a303c] text-white rounded-xl font-medium hover:bg-[#3a404c] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
};

export default AdminUserManagement;
