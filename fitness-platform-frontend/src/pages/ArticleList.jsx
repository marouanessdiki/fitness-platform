import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import articleService from '../services/articleService';

const ArticleList = () => {
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [popularArticles, setPopularArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  // Filter state
  const [filters, setFilters] = useState({
    searchTerm: '',
    category: '',
    page: 0,
    size: 9,
    sortBy: 'createdAt'
  });

  const categories = [
    'Fitness',
    'Nutrition',
    'Training',
    'Wellness',
    'Recovery',
    'Supplements',
    'Motivation',
    'Lifestyle'
  ];

  useEffect(() => {
    const timer = setTimeout(() => {
      loadArticles();
    }, filters.searchTerm ? 500 : 0);

    return () => clearTimeout(timer);
  }, [filters]);

  useEffect(() => {
    loadPopularArticles();
  }, []);

  const loadArticles = async () => {
    try {
      setLoading(true);
      setError('');

      let response;
      if (filters.searchTerm) {
        response = await articleService.searchArticles(
          filters.searchTerm,
          filters.page,
          filters.size
        );
      } else if (filters.category) {
        response = await articleService.getArticlesByCategory(
          filters.category,
          filters.page,
          filters.size
        );
      } else {
        response = await articleService.getArticles(filters);
      }

      setArticles(response.content);
      setCurrentPage(response.pageable.pageNumber);
      setTotalPages(response.totalPages);
      setTotalElements(response.totalElements);
    } catch (err) {
      console.error('Failed to load articles:', err);
      setError('Failed to load articles. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadPopularArticles = async () => {
    try {
      const popular = await articleService.getPopularArticles();
      setPopularArticles(popular);
    } catch (err) {
      console.error('Failed to load popular articles:', err);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 0
    }));
  };

  const handlePageChange = (newPage) => {
    setFilters(prev => ({
      ...prev,
      page: newPage
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleArticleClick = (articleId) => {
    navigate(`/articles/${articleId}`);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const clearFilters = () => {
    setFilters({
      searchTerm: '',
      category: '',
      page: 0,
      size: 9,
      sortBy: 'createdAt'
    });
  };

  const inputClass = "w-full px-4 py-3 bg-[#0f1216] border border-[#2a303c] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#ff6b35] focus:border-transparent transition appearance-none";

  return (
    <div className="min-h-screen bg-[#0f1216] py-8">
      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white">
            Fitness <span className="text-[#ff6b35]">Articles</span>
          </h1>
          <p className="mt-2 text-gray-400">
            Expert insights & training tips to level up your fitness journey
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-[#1c222c] rounded-[20px] p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Search articles..."
                  value={filters.searchTerm}
                  onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
                  className={`${inputClass} pl-12`}
                />
              </div>
            </div>

            {/* Category Filter */}
            <div className="md:w-48">
              <select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className={`${inputClass} cursor-pointer`}
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <div className="md:w-40">
              <select
                value={filters.sortBy}
                onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                className={`${inputClass} cursor-pointer`}
              >
                <option value="createdAt">Latest</option>
                <option value="viewsCount">Popular</option>
                <option value="title">A-Z</option>
              </select>
            </div>

            {/* Clear */}
            {(filters.searchTerm || filters.category) && (
              <button
                onClick={clearFilters}
                className="px-5 py-3 bg-[#ff6b35] hover:bg-[#e55a2d] text-white rounded-xl font-semibold transition whitespace-nowrap"
              >
                Clear
              </button>
            )}
          </div>

          {/* Results count */}
          <div className="mt-4 pt-4 border-t border-[#2a303c]">
            <span className="text-gray-400 text-sm">
              Showing <span className="text-[#ff6b35] font-semibold">{articles.length}</span> of <span className="text-white font-semibold">{totalElements}</span> articles
            </span>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#ff6b35] mx-auto"></div>
              <p className="mt-4 text-gray-400">Loading articles...</p>
            </div>
          </div>
        ) : (
          <>
            {/* Trending Section */}
            {popularArticles.length > 0 && !filters.searchTerm && !filters.category && (
              <div className="mb-8">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <span className="text-2xl">🔥</span> Trending
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {popularArticles.slice(0, 4).map(article => (
                    <div
                      key={article.id}
                      onClick={() => handleArticleClick(article.id)}
                      className="bg-[#1c222c] rounded-xl p-4 cursor-pointer hover:bg-[#2a303c] border border-transparent hover:border-[#ff6b35]/50 transition group"
                    >
                      <h3 className="text-sm font-semibold text-white mb-2 line-clamp-2 group-hover:text-[#ff6b35] transition">
                        {article.title}
                      </h3>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>{article.viewsCount || 0} views</span>
                        {article.category && (
                          <span className="text-[#ff6b35] font-medium">{article.category}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Articles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map(article => (
                <div
                  key={article.id}
                  onClick={() => handleArticleClick(article.id)}
                  className="bg-[#1c222c] rounded-[20px] overflow-hidden cursor-pointer group hover:ring-2 hover:ring-[#ff6b35]/50 transition-all"
                >
                  {/* Image */}
                  <div className="relative h-48 bg-gradient-to-br from-[#ff6b35]/20 to-[#ff6b35]/5">
                    {article.imageUrl ? (
                      <img
                        src={article.imageUrl}
                        alt={article.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <svg className="w-16 h-16 text-[#ff6b35]/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                        </svg>
                      </div>
                    )}

                    {/* Category Badge */}
                    {article.category && (
                      <div className="absolute top-3 left-3">
                        <span className="px-3 py-1 bg-[#ff6b35] text-white text-xs font-semibold rounded-lg">
                          {article.category}
                        </span>
                      </div>
                    )}

                    {/* Featured Badge */}
                    {article.isFeatured && (
                      <div className="absolute top-3 right-3">
                        <span className="px-2 py-1 bg-yellow-500 text-black text-xs font-bold rounded-lg">
                          ⭐ Featured
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <h3 className="text-lg font-bold text-white mb-2 line-clamp-2 group-hover:text-[#ff6b35] transition">
                      {article.title}
                    </h3>
                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                      {article.summary || (article.content ? article.content.substring(0, 100) + '...' : '')}
                    </p>

                    {/* Meta */}
                    <div className="flex items-center justify-between text-xs text-gray-500 pt-3 border-t border-[#2a303c]">
                      <div className="flex items-center gap-3">
                        {article.readTimeMinutes && (
                          <span className="flex items-center gap-1">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {article.readTimeMinutes} min
                          </span>
                        )}
                        <span>{article.viewsCount || 0} views</span>
                      </div>
                      <span>{formatDate(article.createdAt)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Empty State */}
            {articles.length === 0 && (
              <div className="text-center py-16 bg-[#1c222c] rounded-[20px]">
                <svg className="w-16 h-16 text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-gray-300 text-xl mb-2 font-semibold">No articles found</p>
                <p className="text-gray-500 mb-6">Try adjusting your search or filters</p>
                {(filters.searchTerm || filters.category) && (
                  <button
                    onClick={clearFilters}
                    className="px-6 py-3 bg-[#ff6b35] hover:bg-[#e55a2d] text-white rounded-xl font-semibold transition"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 flex justify-center gap-3">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 0}
                  className="px-5 py-2.5 bg-[#1c222c] border border-[#2a303c] text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:border-[#ff6b35] transition font-semibold"
                >
                  Previous
                </button>
                <span className="px-4 py-2.5 text-gray-400 font-medium">
                  Page {currentPage + 1} of {totalPages}
                </span>
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages - 1}
                  className="px-5 py-2.5 bg-[#1c222c] border border-[#2a303c] text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:border-[#ff6b35] transition font-semibold"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ArticleList;
