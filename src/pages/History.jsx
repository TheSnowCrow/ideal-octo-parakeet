import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllSermons, deleteSermon, searchSermons } from '../utils/database';
import {
  Search,
  Calendar,
  Trash2,
  ChevronRight,
  BookOpen,
  AlertCircle,
  Youtube,
  FileText
} from 'lucide-react';

function History() {
  const [sermons, setSermons] = useState([]);
  const [filteredSermons, setFilteredSermons] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    loadSermons();
  }, []);

  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = sermons.filter(sermon =>
        sermon.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sermon.analysis?.some(theme =>
          theme.theme.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
      setFilteredSermons(filtered);
    } else {
      setFilteredSermons(sermons);
    }
  }, [searchQuery, sermons]);

  const loadSermons = async () => {
    setIsLoading(true);
    try {
      const data = await getAllSermons();
      setSermons(data);
      setFilteredSermons(data);
    } catch (err) {
      console.error('Failed to load sermons:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteSermon(id);
      setSermons(prev => prev.filter(s => s.id !== id));
      setDeleteConfirm(null);
    } catch (err) {
      console.error('Failed to delete sermon:', err);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getThemeCount = (sermon) => {
    return sermon.analysis?.length || 0;
  };

  const getPassageCount = (sermon) => {
    return sermon.analysis?.reduce((sum, theme) => sum + (theme.passages?.length || 0), 0) || 0;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Sermon History</h1>
          <p className="text-slate-500 dark:text-slate-400">
            {sermons.length} saved sermon{sermons.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Link to="/" className="btn-primary">
          New Analysis
        </Link>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by title or theme..."
          className="input-field pl-10"
        />
      </div>

      {/* Sermon List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="card p-4 animate-pulse">
              <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded w-3/4 mb-3"></div>
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2 mb-2"></div>
              <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/4"></div>
            </div>
          ))}
        </div>
      ) : filteredSermons.length === 0 ? (
        <div className="card p-8 text-center">
          {searchQuery ? (
            <>
              <Search className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                No results found
              </h3>
              <p className="text-slate-500 dark:text-slate-400">
                Try a different search term
              </p>
            </>
          ) : (
            <>
              <BookOpen className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                No sermons yet
              </h3>
              <p className="text-slate-500 dark:text-slate-400 mb-4">
                Start by analyzing your first sermon
              </p>
              <Link to="/" className="btn-primary inline-flex">
                Analyze Sermon
              </Link>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredSermons.map(sermon => (
            <div key={sermon.id} className="card overflow-hidden">
              <div className="flex items-stretch">
                {/* Main Content - Clickable */}
                <Link
                  to={`/sermon/${sermon.id}`}
                  className="flex-1 p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {sermon.url ? (
                          <Youtube className="w-4 h-4 text-red-500 flex-shrink-0" />
                        ) : (
                          <FileText className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        )}
                        <h3 className="font-semibold text-slate-900 dark:text-white truncate">
                          {sermon.title || 'Untitled Sermon'}
                        </h3>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {formatDate(sermon.date)}
                        </span>
                        <span>{getThemeCount(sermon)} themes</span>
                        <span>{getPassageCount(sermon)} passages</span>
                      </div>
                      {sermon.analysis && sermon.analysis.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {sermon.analysis.slice(0, 3).map((theme, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 bg-primary-100 dark:bg-primary-900/50 text-primary-700 dark:text-primary-300 text-xs rounded-full"
                            >
                              {theme.theme}
                            </span>
                          ))}
                          {sermon.analysis.length > 3 && (
                            <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 text-xs rounded-full">
                              +{sermon.analysis.length - 3} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-400 flex-shrink-0 mt-1" />
                  </div>
                </Link>

                {/* Delete Button */}
                <div className="flex items-center border-l border-slate-200 dark:border-slate-700">
                  {deleteConfirm === sermon.id ? (
                    <div className="flex flex-col gap-1 p-2">
                      <button
                        onClick={() => handleDelete(sermon.id)}
                        className="px-3 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(null)}
                        className="px-3 py-1 text-xs bg-slate-200 dark:bg-slate-600 text-slate-700 dark:text-slate-200 rounded hover:bg-slate-300 dark:hover:bg-slate-500"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setDeleteConfirm(sermon.id)}
                      className="p-4 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      title="Delete sermon"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default History;
