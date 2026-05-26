import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  Trash2,
  Eye,
  Calendar,
  Sparkles,
  Inbox,
  AlertTriangle
} from 'lucide-react';

const History = () => {
  const { token, apiUrl } = useAuth();
  const navigate = useNavigate();

  const [historyItems, setHistoryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFormat, setSelectedFormat] = useState('all');
  const [error, setError] = useState('');

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await fetch(`${apiUrl}/history`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (data.success) {
        setHistoryItems(data.data);
      } else {
        setError('Failed to fetch history logs.');
      }
    } catch (err) {
      setError('Network error. Unable to load history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [token, apiUrl]);

  // Handle Deletion
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this summary record? This will also clean up associated document files if they are not referenced elsewhere.')) {
      return;
    }

    try {
      const res = await fetch(`${apiUrl}/history/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (data.success) {
        setHistoryItems(prev => prev.filter(item => item._id !== id));
      } else {
        setError(data.error || 'Failed to delete summary record.');
      }
    } catch (err) {
      setError('Network error. Could not delete record.');
    }
  };

  // Trigger Reload / View Result
  const handleViewDetails = (item) => {
    const documentData = item.documentId || {
      _id: item.documentId?._id || 'mock-id',
      originalName: 'Deleted / Unloaded Document',
      size: 0,
      wordCount: 0,
      readingTime: 0,
      extractedText: item.summaryText
    };

    navigate('/summary-result', {
      state: {
        summary: item,
        document: documentData
      }
    });
  };

  // Filter Logic
  const filteredItems = historyItems.filter((item) => {
    const docName = item.documentId?.originalName || '';
    const matchSearch =
      docName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.summaryText.toLowerCase().includes(searchTerm.toLowerCase());

    const ext = docName.split('.').pop().toLowerCase();
    const matchFormat =
      selectedFormat === 'all' ||
      (selectedFormat === 'pdf' && ext === 'pdf') ||
      (selectedFormat === 'docx' && ext === 'docx') ||
      (selectedFormat === 'txt' && ext === 'txt');

    return matchSearch && matchFormat;
  });

  return (
    <Layout pageTitle="History & Analysis Logs">
      <div className="space-y-6 animate-slide-up">
        
        {error && (
          <div className="rounded-xl bg-red-950/40 border border-red-500/25 p-4 flex items-start gap-3 text-red-400 text-sm">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Filter Toolbar */}
        <div className="flex flex-col md:flex-row gap-4 bg-white dark:bg-dark-900 p-4 rounded-xl border border-dark-200 dark:border-dark-800">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dark-500" />
            <input
              id="history-search-input"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search history by filename or keywords..."
              className="w-full rounded-lg border border-dark-300 bg-white py-2 pl-10 pr-4 text-sm text-dark-950 outline-none focus:border-primary-500 dark:border-dark-800 dark:bg-dark-950 dark:text-white"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            {/* Format Filter */}
            <div className="flex items-center gap-1.5 bg-dark-50 dark:bg-dark-950 px-3 py-1.5 rounded-lg border border-dark-200 dark:border-dark-800">
              <Filter className="h-3.5 w-3.5 text-dark-400" />
              <select
                id="format-filter-select"
                value={selectedFormat}
                onChange={(e) => setSelectedFormat(e.target.value)}
                className="bg-transparent text-xs font-semibold text-dark-600 dark:text-dark-300 outline-none cursor-pointer"
              >
                <option value="all">All Formats</option>
                <option value="pdf">PDF files</option>
                <option value="docx">Word (DOCX)</option>
                <option value="txt">Plain Text (TXT)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Area */}
        {loading ? (
          <div className="space-y-4">
            <div className="h-20 w-full rounded-xl bg-white dark:bg-dark-900 animate-pulse shimmer"></div>
            <div className="h-20 w-full rounded-xl bg-white dark:bg-dark-900 animate-pulse shimmer"></div>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center border-2 border-dashed border-dark-200 dark:border-dark-800 rounded-2xl py-16 text-center bg-white dark:bg-dark-900/20">
            <Inbox className="h-12 w-12 text-dark-400 mb-3" />
            <h4 className="font-bold text-dark-950 dark:text-white">No analysis logs found</h4>
            <p className="text-xs text-dark-400 mt-1 max-w-[280px]">
              {searchTerm || selectedFormat !== 'all'
                ? "No logs match your filter query. Adjust filters and try searching again."
                : "You haven't run any summarizations yet. Upload a document to get started!"}
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredItems.map((item) => {
              const doc = item.documentId || {};
              const docName = doc.originalName || 'Deleted Document';
              const ext = docName.split('.').pop().toLowerCase();
              const isPdf = ext === 'pdf';
              const isDocx = ext === 'docx';
              
              return (
                <div
                  key={item._id}
                  className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-white dark:bg-dark-900 rounded-xl border border-dark-200 dark:border-dark-800 hover:border-dark-300 dark:hover:border-dark-700 shadow-sm transition"
                >
                  <div className="flex items-start gap-4 overflow-hidden">
                    {/* Document Badge */}
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border text-sm font-semibold ${
                      isPdf
                        ? 'border-red-200/50 bg-red-50 text-red-600 dark:border-red-950/20 dark:bg-red-950/20 dark:text-red-400'
                        : isDocx
                        ? 'border-blue-200/50 bg-blue-50 text-blue-600 dark:border-blue-950/20 dark:bg-blue-950/20 dark:text-blue-400'
                        : 'border-green-200/50 bg-green-50 text-green-600 dark:border-green-950/20 dark:bg-green-950/20 dark:text-green-400'
                    }`}>
                      {ext.toUpperCase()}
                    </div>

                    <div className="overflow-hidden space-y-1">
                      <h4 className="font-bold text-dark-950 dark:text-white text-sm truncate leading-snug">
                        {docName}
                      </h4>
                      
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-dark-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(item.createdAt).toLocaleDateString()}
                        </span>
                        <span>•</span>
                        <span className="capitalize">{item.mode} Mode</span>
                        <span>•</span>
                        <span className="rounded bg-dark-100 dark:bg-dark-800 px-1.5 py-0.5 border border-dark-200 dark:border-dark-700 text-[9px] font-bold text-primary-500 dark:text-primary-400 uppercase">
                          {item.provider}
                        </span>
                      </div>
                      
                      <p className="text-xs text-dark-500 truncate max-w-xl italic mt-1 leading-snug">
                        "{item.executiveSummary || item.summaryText}"
                      </p>
                    </div>
                  </div>

                  {/* Actions buttons */}
                  <div className="flex items-center gap-2 self-end sm:self-auto shrink-0 border-t border-dark-100 dark:border-dark-800 pt-3 sm:pt-0 sm:border-t-0">
                    <button
                      id={`view-details-${item._id}`}
                      onClick={() => handleViewDetails(item)}
                      className="flex items-center gap-1 text-xs font-semibold bg-dark-50 hover:bg-primary-500 hover:text-white dark:bg-dark-800 border border-dark-200 dark:border-dark-700 py-1.5 px-3 rounded-lg transition"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View analysis
                    </button>
                    <button
                      id={`delete-history-${item._id}`}
                      onClick={() => handleDelete(item._id)}
                      className="flex items-center justify-center p-2 rounded-lg border border-red-200/50 hover:bg-red-50 text-red-500 dark:border-red-950/20 dark:hover:bg-red-950/10 transition"
                      title="Delete log"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default History;
