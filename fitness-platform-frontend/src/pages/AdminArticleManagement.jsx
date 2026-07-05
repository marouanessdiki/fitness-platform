import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import articleService from '../services/articleService';
import AdminLayout from '../components/AdminLayout';

const AdminArticleManagement = () => {
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [processingIds, setProcessingIds] = useState(new Set());

  useEffect(() => {
    loadArticles();
  }, [page, filterCategory, filterStatus]);

  const loadArticles = async () => {
    try {
      setLoading(true);
      let response;

      if (filterCategory !== 'all') {
        response = await articleService.getArticlesByCategory(filterCategory, page, 20);
      } else {
        response = await articleService.getAllArticles(page, 20);
      }

      setArticles(response.content);
      setTotalPages(response.totalPages);
      setError(null);
    } catch (err) {
      setError('Failed to load articles: ' + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchKeyword.trim()) {
      loadArticles();
      return;
    }

    try {
      setLoading(true);
      const response = await articleService.searchArticles(searchKeyword, page, 20);
      setArticles(response.content);
      setTotalPages(response.totalPages);
      setError(null);
    } catch (err) {
      setError('Search failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePublished = async (id) => {
    if (processingIds.has(id)) return;

    try {
      setProcessingIds(prev => new Set(prev).add(id));
      await articleService.togglePublished(id);
      await loadArticles();
    } catch (err) {
      setError('Failed to toggle published status: ' + err.message);
    } finally {
      setProcessingIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleToggleFeatured = async (id) => {
    if (processingIds.has(id)) return;

    try {
      setProcessingIds(prev => new Set(prev).add(id));
      await articleService.toggleFeatured(id);
      await loadArticles();
    } catch (err) {
      setError('Failed to toggle featured status: ' + err.message);
    } finally {
      setProcessingIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleDelete = async (id) => {
    if (processingIds.has(id)) return;

    if (!window.confirm('Are you sure you want to delete this article?')) {
      return;
    }

    try {
      setProcessingIds(prev => new Set(prev).add(id));
      await articleService.deleteArticle(id);
      await loadArticles();
    } catch (err) {
      setError('Failed to delete article: ' + err.message);
    } finally {
      setProcessingIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleViewArticle = (id) => {
    navigate(`/articles/${id}`);
  };

  const filteredArticles = filterStatus === 'all'
    ? articles
    : articles.filter(article => {
      if (filterStatus === 'published') return article.isPublished === true;
      if (filterStatus === 'unpublished') return article.isPublished === false;
      if (filterStatus === 'featured') return article.isFeatured === true;
      return true;
    });

  const stats = {
    total: articles.length,
    published: articles.filter(a => a.isPublished).length,
    featured: articles.filter(a => a.isFeatured).length,
    draft: articles.filter(a => !a.isPublished).length
  };

  if (loading && articles.length === 0) {
    return (
      <AdminLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-gray-400">Loading articles...</div>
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
            <h1 className="text-3xl font-bold text-white">Article Management</h1>
            <p className="mt-2 text-gray-400">Manage fitness articles and content</p>
          </div>
          <button
            onClick={async () => {
              try {
                setError(null);
                await articleService.manualScrape();
                alert('Article scraping initiated!');
                await loadArticles();
              } catch (err) {
                setError('Failed to trigger scraping: ' + err.message);
              }
            }}
            className="mt-4 md:mt-0 px-6 py-3 bg-[#ff6b35] text-white rounded-xl font-medium hover:bg-[#e55a2d] transition-colors flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Trigger Scraping
          </button>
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
            <p className="text-gray-400 text-sm">Total</p>
            <p className="text-3xl font-bold text-white mt-1">{stats.total}</p>
          </div>
          <div className="bg-[#1c222c] rounded-[20px] p-5">
            <p className="text-gray-400 text-sm">Published</p>
            <p className="text-3xl font-bold text-green-400 mt-1">{stats.published}</p>
          </div>
          <div className="bg-[#1c222c] rounded-[20px] p-5">
            <p className="text-gray-400 text-sm">Featured</p>
            <p className="text-3xl font-bold text-yellow-400 mt-1">{stats.featured}</p>
          </div>
          <div className="bg-[#1c222c] rounded-[20px] p-5">
            <p className="text-gray-400 text-sm">Draft</p>
            <p className="text-3xl font-bold text-gray-400 mt-1">{stats.draft}</p>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-[#1c222c] rounded-[20px] p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="md:col-span-2">
              <label className="block text-gray-400 mb-2 text-sm">Search</label>
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    placeholder="Search articles..."
                    className="w-full bg-[#0f1216] border border-[#2a303c] rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-[#ff6b35] transition-colors"
                  />
                </div>
                <button
                  onClick={handleSearch}
                  className="px-6 py-3 bg-[#ff6b35] text-white rounded-xl font-medium hover:bg-[#e55a2d] transition-colors"
                >
                  Search
                </button>
              </div>
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-gray-400 mb-2 text-sm">Category</label>
              <select
                value={filterCategory}
                onChange={(e) => {
                  setFilterCategory(e.target.value);
                  setPage(0);
                }}
                className="w-full bg-[#0f1216] border border-[#2a303c] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#ff6b35] transition-colors"
              >
                <option value="all">All Categories</option>
                <option value="Fitness">Fitness</option>
                <option value="Nutrition">Nutrition</option>
                <option value="Training">Training</option>
                <option value="Wellness">Wellness</option>
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label className="block text-gray-400 mb-2 text-sm">Status</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full bg-[#0f1216] border border-[#2a303c] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#ff6b35] transition-colors"
              >
                <option value="all">All Status</option>
                <option value="published">Published</option>
                <option value="unpublished">Draft</option>
                <option value="featured">Featured</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <p className="text-gray-400 text-sm mb-4">
          Showing {filteredArticles.length} articles
        </p>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-400 bg-[#1c222c] rounded-[20px]">
              No articles found. {searchKeyword && 'Try a different search term.'}
            </div>
          ) : (
            filteredArticles.map((article) => (
              <div
                key={article.id}
                className="bg-[#1c222c] rounded-[20px] overflow-hidden hover:shadow-lg hover:shadow-[#ff6b35]/10 transition-all group"
              >
                {article.imageUrl && (
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={article.imageUrl}
                      alt={article.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => e.target.parentElement.style.display = 'none'}
                    />
                    {article.isFeatured && (
                      <div className="absolute top-3 right-3 px-2 py-1 bg-yellow-500 text-black text-xs font-bold rounded-lg">
                        ⭐ Featured
                      </div>
                    )}
                  </div>
                )}
                <div className="p-5">
                  <h3 className="text-lg font-bold text-white mb-2 line-clamp-2">{article.title}</h3>
                  <p className="text-gray-400 text-sm mb-3 line-clamp-2">{article.summary}</p>

                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="px-2.5 py-1 bg-[#ff6b35]/20 text-[#ff6b35] rounded-lg text-xs font-medium">
                      {article.category}
                    </span>
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${article.isPublished
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-gray-500/20 text-gray-400'
                      }`}>
                      {article.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                    <span>{article.author || 'Unknown'}</span>
                    <span>{article.viewsCount || 0} views</span>
                  </div>

                  <div className="flex gap-2 pt-4 border-t border-[#2a303c]">
                    <button
                      onClick={() => handleViewArticle(article.id)}
                      className="flex-1 px-3 py-2 bg-[#2a303c] text-white rounded-lg hover:bg-[#3a404c] transition-colors text-sm font-medium"
                      disabled={processingIds.has(article.id)}
                    >
                      View
                    </button>
                    <button
                      onClick={() => handleTogglePublished(article.id)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${article.isPublished
                          ? 'bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30'
                          : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                        }`}
                      disabled={processingIds.has(article.id)}
                    >
                      {processingIds.has(article.id) ? '...' : (article.isPublished ? 'Unpublish' : 'Publish')}
                    </button>
                    <button
                      onClick={() => handleDelete(article.id)}
                      className="px-3 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors text-sm font-medium"
                      disabled={processingIds.has(article.id)}
                    >
                      {processingIds.has(article.id) ? '...' : 'Delete'}
                    </button>
                  </div>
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
            <span className="text-gray-400">
              Page {page + 1} of {totalPages}
            </span>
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

export default AdminArticleManagement;
