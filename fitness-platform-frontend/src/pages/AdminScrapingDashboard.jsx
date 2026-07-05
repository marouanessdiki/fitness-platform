import { useState, useEffect } from 'react';
import scrapingService from '../services/scrapingService';
import AdminLayout from '../components/AdminLayout';

const AdminScrapingDashboard = () => {
  const [sources, setSources] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingSource, setEditingSource] = useState(null);
  const [scrapingInProgress, setScrapingInProgress] = useState(false);
  const [activeTab, setActiveTab] = useState('sources');

  const [formData, setFormData] = useState({
    name: '',
    baseUrl: '',
    articleListSelector: '',
    articleUrlPattern: '',
    category: 'Fitness',
    isActive: true,
    maxArticlesPerRun: 5,
    scrapingIntervalHours: 24
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [sourcesData, logsData] = await Promise.all([
        scrapingService.getAllSources(),
        scrapingService.getRecentLogs()
      ]);
      setSources(sourcesData);
      setLogs(logsData);
      setError(null);
    } catch (err) {
      setError('Failed to load data: ' + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingSource) {
        await scrapingService.updateSource(editingSource.id, formData);
      } else {
        await scrapingService.createSource(formData);
      }
      await loadData();
      resetForm();
    } catch (err) {
      setError('Failed to save source: ' + err.message);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      baseUrl: '',
      articleListSelector: '',
      articleUrlPattern: '',
      category: 'Fitness',
      isActive: true,
      maxArticlesPerRun: 5,
      scrapingIntervalHours: 24
    });
    setShowAddForm(false);
    setEditingSource(null);
  };

  const handleEdit = (source) => {
    setFormData({
      name: source.name,
      baseUrl: source.baseUrl,
      articleListSelector: source.articleListSelector,
      articleUrlPattern: source.articleUrlPattern || '',
      category: source.category,
      isActive: source.isActive,
      maxArticlesPerRun: source.maxArticlesPerRun,
      scrapingIntervalHours: source.scrapingIntervalHours
    });
    setEditingSource(source);
    setShowAddForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this source?')) {
      try {
        await scrapingService.deleteSource(id);
        await loadData();
      } catch (err) {
        setError('Failed to delete source: ' + err.message);
      }
    }
  };

  const handleToggleActive = async (id) => {
    try {
      await scrapingService.toggleSourceActive(id);
      await loadData();
    } catch (err) {
      setError('Failed to toggle source: ' + err.message);
    }
  };

  const handleScrapeSource = async (id) => {
    try {
      setScrapingInProgress(true);
      const result = await scrapingService.scrapeSource(id);
      alert(`Scraping completed!\nStatus: ${result.status}\nArticles Found: ${result.articlesFound}\nArticles Saved: ${result.articlesSaved}`);
      await loadData();
    } catch (err) {
      setError('Failed to scrape source: ' + err.message);
    } finally {
      setScrapingInProgress(false);
    }
  };

  const handleScrapeAll = async () => {
    if (!window.confirm('Scrape all active sources? This may take a few minutes.')) {
      return;
    }
    try {
      setScrapingInProgress(true);
      const result = await scrapingService.scrapeAllActiveSources();
      alert(`Scraping completed!\nSources Processed: ${result.sourcesProcessed}\nTotal Articles: ${result.totalArticlesSaved}`);
      await loadData();
    } catch (err) {
      setError('Failed to scrape: ' + err.message);
    } finally {
      setScrapingInProgress(false);
    }
  };

  const handleInitializeDefaults = async () => {
    if (!window.confirm('Initialize default scraping sources?')) {
      return;
    }
    try {
      await scrapingService.initializeDefaultSources();
      await loadData();
      alert('Default sources initialized!');
    } catch (err) {
      setError('Failed to initialize: ' + err.message);
    }
  };

  const stats = {
    total: sources.length,
    active: sources.filter(s => s.isActive).length,
    totalArticles: sources.reduce((sum, s) => sum + (s.totalArticlesScraped || 0), 0),
    recentLogs: logs.length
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

  return (
    <AdminLayout>
      <div className="p-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Scraping Management</h1>
            <p className="mt-2 text-gray-400">Manage web scraping sources and logs</p>
          </div>
          <div className="mt-4 md:mt-0 flex gap-3">
            <button
              onClick={handleScrapeAll}
              disabled={scrapingInProgress}
              className="px-6 py-3 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {scrapingInProgress ? (
                <>
                  <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Scraping...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Scrape All
                </>
              )}
            </button>
            <button
              onClick={() => setShowAddForm(true)}
              className="px-6 py-3 bg-[#ff6b35] text-white rounded-xl font-medium hover:bg-[#e55a2d] transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Source
            </button>
          </div>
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
            <p className="text-gray-400 text-sm">Total Sources</p>
            <p className="text-3xl font-bold text-white mt-1">{stats.total}</p>
          </div>
          <div className heif="bg-[#1c222c] rounded-[20px] p-5">
            <p className="text-gray-400 text-sm">Active</p>
            <p className="text-3xl font-bold text-green-400 mt-1">{stats.active}</p>
          </div>
          <div className="bg-[#1c222c] rounded-[20px] p-5">
            <p className="text-gray-400 text-sm">Total Scraped</p>
            <p className="text-3xl font-bold text-[#ff6b35] mt-1">{stats.totalArticles}</p>
          </div>
          <div className="bg-[#1c222c] rounded-[20px] p-5">
            <p className="text-gray-400 text-sm">Recent Logs</p>
            <p className="text-3xl font-bold text-purple-400 mt-1">{stats.recentLogs}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('sources')}
            className={`px-6 py-3 rounded-xl font-medium transition-all ${activeTab === 'sources'
                ? 'bg-[#ff6b35] text-white'
                : 'bg-[#1c222c] text-gray-400 hover:text-white'
              }`}
          >
            Sources
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`px-6 py-3 rounded-xl font-medium transition-all ${activeTab === 'logs'
                ? 'bg-[#ff6b35] text-white'
                : 'bg-[#1c222c] text-gray-400 hover:text-white'
              }`}
          >
            Logs
          </button>
          <button
            onClick={handleInitializeDefaults}
            className="ml-auto px-4 py-2 bg-[#2a303c] text-gray-300 rounded-xl font-medium hover:bg-[#3a404c] transition-colors text-sm"
          >
            Initialize Defaults
          </button>
        </div>

        {/* Add/Edit Form Modal */}
        {showAddForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-[#1c222c] rounded-[20px] p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-white">
                  {editingSource ? 'Edit Source' : 'Add New Source'}
                </h2>
                <button onClick={resetForm} className="text-gray-400 hover:text-white">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-300 mb-2 text-sm">Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="w-full bg-[#0f1216] border border-[#2a303c] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#ff6b35] transition-colors"
                      placeholder="e.g., Men's Health"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 text-sm">Base URL *</label>
                    <input
                      type="url"
                      name="baseUrl"
                      value={formData.baseUrl}
                      onChange={handleInputChange}
                      required
                      className="w-full bg-[#0f1216] border border-[#2a303c] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#ff6b35] transition-colors"
                      placeholder="https://example.com/articles"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 text-sm">Article Selector *</label>
                    <input
                      type="text"
                      name="articleListSelector"
                      value={formData.articleListSelector}
                      onChange={handleInputChange}
                      required
                      className="w-full bg-[#0f1216] border border-[#2a303c] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#ff6b35] transition-colors"
                      placeholder="a.article-link"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 text-sm">URL Pattern</label>
                    <input
                      type="text"
                      name="articleUrlPattern"
                      value={formData.articleUrlPattern}
                      onChange={handleInputChange}
                      className="w-full bg-[#0f1216] border border-[#2a303c] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#ff6b35] transition-colors"
                      placeholder="/articles/"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 text-sm">Category *</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      required
                      className="w-full bg-[#0f1216] border border-[#2a303c] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#ff6b35] transition-colors"
                    >
                      <option value="Fitness">Fitness</option>
                      <option value="Nutrition">Nutrition</option>
                      <option value="Training">Training</option>
                      <option value="Wellness">Wellness</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-300 mb-2 text-sm">Max Articles</label>
                    <input
                      type="number"
                      name="maxArticlesPerRun"
                      value={formData.maxArticlesPerRun}
                      onChange={handleInputChange}
                      min="1"
                      className="w-full bg-[#0f1216] border border-[#2a303c] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#ff6b35] transition-colors"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      name="isActive"
                      checked={formData.isActive}
                      onChange={handleInputChange}
                      className="w-5 h-5 rounded bg-[#0f1216] border-[#2a303c] text-[#ff6b35] focus:ring-[#ff6b35]"
                    />
                    <label className="text-gray-300">Active</label>
                  </div>
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-[#ff6b35] text-white rounded-xl font-medium hover:bg-[#e55a2d] transition-colors"
                  >
                    {editingSource ? 'Update' : 'Create'}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-6 py-3 bg-[#2a303c] text-white rounded-xl font-medium hover:bg-[#3a404c] transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Sources Tab */}
        {activeTab === 'sources' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sources.length === 0 ? (
              <div className="col-span-full text-center py-12 text-gray-400 bg-[#1c222c] rounded-[20px]">
                No sources found. Click "Add Source" or "Initialize Defaults" to get started.
              </div>
            ) : (
              sources.map((source) => (
                <div
                  key={source.id}
                  className="bg-[#1c222c] rounded-[20px] p-5 hover:shadow-lg hover:shadow-[#ff6b35]/10 transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-white">{source.name}</h3>
                      <p className="text-gray-500 text-xs truncate max-w-[200px]">{source.baseUrl}</p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${source.isActive
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-gray-500/20 text-gray-400'
                      }`}>
                      {source.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-gray-500 text-xs">Category</p>
                      <p className="text-gray-300 font-medium">{source.category}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs">Total Scraped</p>
                      <p className="text-[#ff6b35] font-bold">{source.totalArticlesScraped || 0}</p>
                    </div>
                  </div>

                  <p className="text-gray-500 text-xs mb-4">
                    Last scraped: {source.lastScrapedAt ? new Date(source.lastScrapedAt).toLocaleString() : 'Never'}
                  </p>

                  <div className="flex gap-2 pt-4 border-t border-[#2a303c]">
                    <button
                      onClick={() => handleScrapeSource(source.id)}
                      disabled={scrapingInProgress}
                      className="flex-1 px-3 py-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-colors text-sm font-medium disabled:opacity-50"
                    >
                      Scrape
                    </button>
                    <button
                      onClick={() => handleEdit(source)}
                      className="px-3 py-2 bg-[#2a303c] text-white rounded-lg hover:bg-[#3a404c] transition-colors text-sm font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(source.id)}
                      className="px-3 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors text-sm font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Logs Tab */}
        {activeTab === 'logs' && (
          <div className="bg-[#1c222c] rounded-[20px] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[#0f1216] border-b border-[#2a303c]">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Source</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Status</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Found</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Saved</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Time</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2a303c]">
                  {logs.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-8 text-center text-gray-400">
                        No logs found. Run a scraping operation to see logs.
                      </td>
                    </tr>
                  ) : (
                    logs.map((log) => (
                      <tr key={log.id} className="hover:bg-[#0f1216] transition-colors">
                        <td className="px-6 py-4 text-white font-medium">{log.sourceName}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${log.status === 'SUCCESS'
                              ? 'bg-green-500/20 text-green-400'
                              : log.status === 'FAILED'
                                ? 'bg-red-500/20 text-red-400'
                                : 'bg-yellow-500/20 text-yellow-400'
                            }`}>
                            {log.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-300">{log.articlesFound || 0}</td>
                        <td className="px-6 py-4 text-green-400 font-medium">{log.articlesSaved || 0}</td>
                        <td className="px-6 py-4 text-gray-400">{log.executionTimeSeconds}s</td>
                        <td className="px-6 py-4 text-gray-500 text-sm">
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminScrapingDashboard;
