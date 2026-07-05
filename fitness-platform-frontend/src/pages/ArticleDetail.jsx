import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import articleService from '../services/articleService';

const ArticleDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const [article, setArticle] = useState(null);
  const [relatedArticles, setRelatedArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadArticle();
    loadRelatedArticles();
  }, [id]);

  const loadArticle = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await articleService.getArticleById(id);
      setArticle(data);
    } catch (err) {
      console.error('Failed to load article:', err);
      setError('Failed to load article. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadRelatedArticles = async () => {
    try {
      // Load popular articles as "related"
      const popular = await articleService.getPopularArticles();
      // Filter out current article
      setRelatedArticles(popular.filter(a => a.id !== id).slice(0, 3));
    } catch (err) {
      console.error('Failed to load related articles:', err);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleRelatedClick = (articleId) => {
    navigate(`/articles/${articleId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-[#d32f2f] mx-auto"></div>
          <p className="mt-6 text-white font-bold text-lg uppercase tracking-wide">Loading Article...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-red-900/20 border border-red-800 text-red-400 px-6 py-4 rounded-lg">
            {error}
          </div>
          <button
            onClick={() => navigate(isAdmin ? '/admin/articles' : '/articles')}
            className="mt-4 px-6 py-3 bg-[#d32f2f] text-white rounded-lg hover:bg-[#b71c1c] transition font-bold uppercase"
          >
            ← Back to {isAdmin ? 'Article Management' : 'Articles'}
          </button>
        </div>
      </div>
    );
  }

  if (!article) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(isAdmin ? '/admin/articles' : '/articles')}
          className="mb-6 px-4 py-2 bg-[#2a2a2a] text-white rounded-lg hover:bg-[#d32f2f] transition font-bold uppercase text-sm border border-gray-800"
        >
          ← Back to {isAdmin ? 'Article Management' : 'Articles'}
        </button>

        {/* Article Header */}
        <div className="bg-[#1e1e1e] rounded-lg shadow-lg border border-gray-800 overflow-hidden mb-8">
          {/* Featured Image */}
          {article.imageUrl ? (
            <img
              src={article.imageUrl}
              alt={article.title}
              className="w-full h-96 object-cover"
            />
          ) : (
            <div className="w-full h-96 bg-gradient-to-br from-[#d32f2f] to-[#b71c1c] flex items-center justify-center">
              <span className="text-white text-9xl">📰</span>
            </div>
          )}

          <div className="p-8">
            {/* Category Badge */}
            {article.category && (
              <span className="inline-block px-3 py-1 bg-[#d32f2f]/20 text-[#d32f2f] border border-[#d32f2f]/50 rounded text-sm font-bold uppercase mb-4">
                {article.category}
              </span>
            )}

            {/* Title */}
            <h1 className="text-3xl md:text-4xl font-black text-white mb-4 uppercase leading-tight">
              {article.title}
            </h1>

            {/* Meta Info */}
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400 pb-6 border-b border-gray-800">
              {article.author && (
                <div className="flex items-center">
                  <span className="font-bold text-white">By {article.author}</span>
                </div>
              )}
              <div>📅 {formatDate(article.publishedDate || article.createdAt)}</div>
              {article.readTimeMinutes && (
                <div>⏱️ {article.readTimeMinutes} min read</div>
              )}
              <div>👁️ {article.viewsCount} views</div>
            </div>

            {/* Tags */}
            {article.tags && article.tags.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {article.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-[#2a2a2a] text-gray-400 border border-gray-700 rounded text-xs font-bold uppercase"
                  >
                    #{tag.trim()}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Article Content */}
        <div className="bg-[#1e1e1e] rounded-lg shadow-lg border border-gray-800 p-8 mb-8">
          <div className="prose prose-invert max-w-none">
            <div className="text-gray-300 leading-relaxed whitespace-pre-wrap text-lg">
              {article.content}
            </div>
          </div>

          {/* Source Link */}
          {article.sourceUrl && (
            <div className="mt-8 pt-6 border-t border-gray-800">
              <p className="text-sm text-gray-400 mb-2 font-bold uppercase">Source:</p>
              <a
                href={article.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#d32f2f] hover:text-white transition text-sm break-all"
              >
                {article.sourceUrl}
              </a>
            </div>
          )}
        </div>

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <div className="bg-[#1e1e1e] rounded-lg shadow-lg border border-gray-800 p-8">
            <h2 className="text-2xl font-black text-white uppercase mb-6">
              Related <span className="text-[#d32f2f]">Articles</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedArticles.map(relatedArticle => (
                <div
                  key={relatedArticle.id}
                  onClick={() => handleRelatedClick(relatedArticle.id)}
                  className="bg-[#2a2a2a] rounded-lg border border-gray-700 hover:border-[#d32f2f] transition-all cursor-pointer overflow-hidden group"
                >
                  {relatedArticle.imageUrl ? (
                    <img
                      src={relatedArticle.imageUrl}
                      alt={relatedArticle.title}
                      className="w-full h-32 object-cover group-hover:opacity-80 transition"
                    />
                  ) : (
                    <div className="w-full h-32 bg-gradient-to-br from-[#d32f2f] to-[#b71c1c] flex items-center justify-center">
                      <span className="text-white text-3xl">📰</span>
                    </div>
                  )}

                  <div className="p-4">
                    <h3 className="text-sm font-bold text-white mb-2 line-clamp-2 group-hover:text-[#d32f2f] transition">
                      {relatedArticle.title}
                    </h3>
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span>{relatedArticle.viewsCount} views</span>
                      {relatedArticle.category && (
                        <span className="text-[#d32f2f]">{relatedArticle.category}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ArticleDetail;
