import React, { useState, useRef, useEffect } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  UploadCloud,
  FileText,
  Clock,
  Sparkles,
  AlignLeft,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Settings,
  BrainCircuit,
  FileCheck
} from 'lucide-react';

const Upload = () => {
  const { token, apiUrl, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef(null);

  // App States
  const [selectedFile, setSelectedFile] = useState(null);
  const [directText, setDirectText] = useState('');
  const [uploadMode, setUploadMode] = useState('file'); // 'file' or 'text'
  
  // Document status
  const [docData, setDocData] = useState(null); // Extracted document from backend
  const [previewOpen, setPreviewOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [summarizing, setSummarizing] = useState(false);
  const [error, setError] = useState('');

  // AI Configurations
  const [summaryMode, setSummaryMode] = useState('detailed');
  const [aiProvider, setAiProvider] = useState('auto');

  // Handle passed document from Dashboard
  useEffect(() => {
    if (location.state?.selectDocId) {
      const fetchDocDetails = async () => {
        try {
          setUploading(true);
          const res = await fetch(`${apiUrl}/documents`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          const data = await res.json();
          if (data.success) {
            const found = data.data.find(d => d._id === location.state.selectDocId);
            if (found) {
              setDocData(found);
            }
          }
        } catch (err) {
          console.error(err);
        } finally {
          setUploading(false);
        }
      };
      fetchDocDetails();
    }
  }, [location.state, token, apiUrl]);

  // Set user preference defaults
  useEffect(() => {
    if (user?.settings) {
      setSummaryMode(user.settings.preferredSummaryMode || 'detailed');
      setAiProvider(user.settings.preferredProvider || 'auto');
    }
  }, [user]);

  // Drag & Drop Handlers
  const [dragActive, setDragActive] = useState(false);
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file) => {
    setError('');
    const ext = file.name.split('.').pop().toLowerCase();
    const allowed = ['pdf', 'docx', 'txt'];
    
    if (!allowed.includes(ext)) {
      setError('Unsupported file type. Please upload a PDF, DOCX, or TXT file.');
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      setError('File is too large. Maximum allowed size is 100 MB.');
      return;
    }

    setSelectedFile(file);
    // Auto trigger upload
    uploadFile(file);
  };

  const handleDirectTextSubmit = () => {
    if (!directText.trim()) {
      setError('Please type or paste some text content.');
      return;
    }

    // Convert typed text to plain TXT file and run upload
    const blob = new Blob([directText], { type: 'text/plain' });
    const file = new File([blob], 'DirectInputText-' + Date.now().toString().slice(-4) + '.txt', {
      type: 'text/plain'
    });
    
    setSelectedFile(file);
    uploadFile(file);
  };

  // Upload to backend
  const uploadFile = async (file) => {
    setUploading(true);
    setError('');
    setDocData(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch(`${apiUrl}/upload`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      const data = await res.json();
      if (data.success) {
        setDocData(data.data);
      } else {
        setError(data.error || 'Upload and text extraction failed.');
      }
    } catch (err) {
      setError('Network error. Failed to communicate with upload server.');
    } finally {
      setUploading(false);
    }
  };

  // Summarize extracted text
  const handleSummarize = async () => {
    if (!docData) return;

    setSummarizing(true);
    setError('');

    // Fetch custom override keys from local storage
    const customGroq = localStorage.getItem('custom_groq_key') || '';

    try {
      const res = await fetch(`${apiUrl}/summarize`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'x-groq-key': customGroq
        },
        body: JSON.stringify({
          documentId: docData._id,
          mode: summaryMode
        })
      });

      const data = await res.json();
      if (data.success) {
        // Redirect to summary results view
        navigate('/summary-result', { state: { summary: data.data, document: docData } });
      } else {
        setError(data.error || 'Summarization processing failed.');
      }
    } catch (err) {
      setError('Network error. Failed to request summary.');
    } finally {
      setSummarizing(false);
    }
  };

  const triggerUploadClick = () => {
    fileInputRef.current.click();
  };

  return (
    <Layout pageTitle="Document Summarizer">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {error && (
          <div className="rounded-xl bg-red-950/40 border border-red-500/25 p-4 flex items-start gap-3 text-red-400 text-sm animate-fade-in">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <div>
              <p className="font-semibold">Action Failed</p>
              <p className="mt-0.5 text-xs text-red-400/90">{error}</p>
            </div>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-3">
          {/* Main Upload Column */}
          <div className="md:col-span-2 space-y-6">
            {/* Input Selection Tab */}
            <div className="flex border-b border-dark-200 dark:border-dark-800">
              <button
                id="tab-file-mode"
                onClick={() => {
                  setUploadMode('file');
                  setError('');
                }}
                className={`py-2.5 px-5 font-semibold text-sm border-b-2 transition ${
                  uploadMode === 'file'
                    ? 'border-primary-500 text-primary-500'
                    : 'border-transparent text-dark-400 hover:text-dark-900 dark:hover:text-white'
                }`}
              >
                Upload File
              </button>
              <button
                id="tab-text-mode"
                onClick={() => {
                  setUploadMode('text');
                  setError('');
                }}
                className={`py-2.5 px-5 font-semibold text-sm border-b-2 transition ${
                  uploadMode === 'text'
                    ? 'border-primary-500 text-primary-500'
                    : 'border-transparent text-dark-400 hover:text-dark-900 dark:hover:text-white'
                }`}
              >
                Direct Text Input
              </button>
            </div>

            {/* Content Area */}
            {uploadMode === 'file' ? (
              /* Drag & Drop Box */
              <div
                id="dropzone"
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={triggerUploadClick}
                className={`group flex flex-col items-center justify-center border-2 border-dashed rounded-2xl py-12 px-6 text-center cursor-pointer transition ${
                  dragActive
                    ? 'border-primary-500 bg-primary-950/20'
                    : 'border-dark-300 bg-white hover:border-primary-500 dark:border-dark-800 dark:bg-dark-900 dark:hover:border-dark-700'
                }`}
              >
                <input
                  id="file-upload-input"
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileChange}
                  accept=".pdf,.docx,.txt"
                  className="hidden"
                />
                
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary-100 text-primary-600 dark:bg-primary-950/30 dark:text-primary-400 group-hover:scale-105 transition duration-300">
                  <UploadCloud className="h-7 w-7" />
                </div>
                
                <h3 className="mt-4 font-bold text-dark-950 dark:text-white">
                  Drag & Drop Document Here
                </h3>
                <p className="mt-1 text-xs text-dark-400">
                  Supports PDF, Word (DOCX), or Plain Text (TXT) files up to 100 MB.
                </p>
                <button
                  id="browse-btn"
                  type="button"
                  className="mt-6 rounded-lg bg-dark-950 border border-dark-800 text-white px-4 py-2 text-xs font-semibold hover:bg-dark-900 dark:bg-dark-800 dark:hover:bg-dark-700 transition"
                >
                  Browse Files
                </button>
              </div>
            ) : (
              /* Direct Text Editor */
              <div className="space-y-4">
                <textarea
                  id="direct-text-editor"
                  value={directText}
                  onChange={(e) => setDirectText(e.target.value)}
                  placeholder="Paste or write your raw document text here..."
                  rows={8}
                  className="w-full rounded-2xl border border-dark-300 bg-white p-4 text-sm text-dark-950 outline-none transition focus:border-primary-500 dark:border-dark-800 dark:bg-dark-900 dark:text-white"
                />
                <button
                  id="process-text-btn"
                  onClick={handleDirectTextSubmit}
                  disabled={uploading}
                  className="flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-primary-600 to-brand-600 py-2.5 px-5 text-sm font-semibold text-white shadow transition hover:brightness-105 active:scale-[0.98] disabled:opacity-50"
                >
                  <FileCheck className="h-4 w-4" />
                  Process Input Text
                </button>
              </div>
            )}

            {/* Uploading progress */}
            {uploading && (
              <div className="rounded-2xl border border-dark-200 bg-white p-6 dark:border-dark-800 dark:bg-dark-900 flex items-center gap-4">
                <div className="h-10 w-10 shrink-0 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
                <div>
                  <h4 className="font-semibold text-dark-950 dark:text-white text-sm">Extracting document text</h4>
                  <p className="text-xs text-dark-400 mt-0.5">Please wait, parsing structures and words...</p>
                </div>
              </div>
            )}

            {/* Document Extracted Metadata & Preview */}
            {docData && !uploading && (
              <div className="rounded-2xl border border-dark-200 bg-white p-6 dark:border-dark-800 dark:bg-dark-900 space-y-5 animate-fade-in">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                    <FileCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-dark-950 dark:text-white text-sm leading-tight">
                      {docData.originalName}
                    </h4>
                    <span className="text-xs text-dark-400">Parsed successfully</span>
                  </div>
                </div>

                <div className="grid gap-3 grid-cols-3 bg-dark-50 dark:bg-dark-950/50 p-4 rounded-xl text-center">
                  <div>
                    <span className="text-[10px] text-dark-400 uppercase tracking-wider font-semibold">Size</span>
                    <p className="text-sm font-bold text-dark-950 dark:text-white mt-0.5">
                      {Math.round(docData.size / 1024)} KB
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] text-dark-400 uppercase tracking-wider font-semibold">Word Count</span>
                    <p className="text-sm font-bold text-dark-950 dark:text-white mt-0.5">{docData.wordCount}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-dark-400 uppercase tracking-wider font-semibold">Read Time</span>
                    <p className="text-sm font-bold text-dark-950 dark:text-white mt-0.5">{docData.readingTime} min</p>
                  </div>
                </div>

                {/* Collapsible Text Preview */}
                <div className="border border-dark-200 dark:border-dark-800 rounded-xl overflow-hidden">
                  <button
                    id="toggle-preview-btn"
                    onClick={() => setPreviewOpen(!previewOpen)}
                    className="w-full flex items-center justify-between px-4 py-3 bg-dark-50 dark:bg-dark-800/40 text-xs font-semibold text-dark-500 hover:text-dark-900 dark:hover:text-white transition"
                  >
                    <span className="flex items-center gap-1.5">
                      <AlignLeft className="h-4 w-4" />
                      Extracted Text Preview
                    </span>
                    {previewOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                  {previewOpen && (
                    <div className="p-4 max-h-48 overflow-y-auto bg-dark-50/50 dark:bg-dark-950/20 text-xs text-dark-400 font-mono leading-relaxed border-t border-dark-200 dark:border-dark-800 whitespace-pre-wrap">
                      {docData.extractedText}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* AI Settings Column */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-dark-200 bg-white p-6 shadow-sm dark:border-dark-800 dark:bg-dark-900 space-y-5">
              <div className="flex items-center gap-2 pb-3 border-b border-dark-100 dark:border-dark-800">
                <Settings className="h-4.5 w-4.5 text-primary-500" />
                <h4 className="font-bold text-dark-950 dark:text-white text-sm">Summary Configuration</h4>
              </div>

              {/* 1. Summary Mode selector */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-dark-400 mb-2">Summary Format</label>
                <select
                  id="summary-mode-select"
                  value={summaryMode}
                  onChange={(e) => setSummaryMode(e.target.value)}
                  className="w-full rounded-lg border border-dark-300 bg-white px-3 py-2 text-sm text-dark-800 outline-none focus:border-primary-500 dark:border-dark-800 dark:bg-dark-950 dark:text-dark-200"
                >
                  <option value="short">Short Summary (2-3 sentences)</option>
                  <option value="medium">Medium Summary (2-3 paragraphs)</option>
                  <option value="detailed">Detailed Summary (Comprehensive)</option>
                  <option value="bullet">Bullet Points List</option>
                  <option value="executive">Executive Summary</option>
                  <option value="key-insights">Key Insights & Takeaways</option>
                </select>
              </div>

              {/* Active AI engine is Groq */}
              <div className="bg-dark-50 dark:bg-dark-950/30 border border-dark-200 dark:border-dark-800 rounded-xl p-3 text-center">
                <span className="text-[10px] uppercase font-bold text-dark-400">Active AI Engine</span>
                <p className="text-xs font-bold text-primary-500 mt-0.5">Groq (Llama 3.3 70B)</p>
              </div>

              {/* Action Button */}
              <button
                id="summarize-btn"
                onClick={handleSummarize}
                disabled={!docData || summarizing}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-primary-600 to-brand-600 py-3 text-sm font-semibold text-white shadow-lg transition hover:brightness-105 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
              >
                <Sparkles className="h-4.5 w-4.5" />
                {summarizing ? 'Running AI Engine...' : 'Run Summary Engine'}
              </button>
            </div>

            {/* Info Tip */}
            <div className="rounded-xl border border-dark-200 bg-dark-50 p-4 dark:border-dark-800 dark:bg-dark-900/40 text-xs text-dark-400 space-y-1">
              <p className="font-semibold text-dark-600 dark:text-dark-300">How chunking works:</p>
              <p>For texts larger than 25,000 characters, our engine automatically maps overlapping blocks, extracts individual segment summaries, and merges them using the Reduce method to preserve full document context.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Full Screen Summarizing Loader Overlay */}
      {summarizing && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-dark-950/80 backdrop-blur-md text-white">
          <div className="relative flex items-center justify-center mb-6">
            <div className="h-20 w-20 animate-spin rounded-full border-4 border-t-primary-500 border-r-brand-500 border-b-transparent border-l-transparent"></div>
            <BrainCircuit className="absolute h-8 w-8 text-brand-400 animate-pulse" />
          </div>
          <h3 className="text-lg font-bold tracking-wide">Processing AI Synthesis</h3>
          <p className="text-xs text-dark-400 mt-1 max-w-[280px] text-center leading-normal">
            Executing mapping models, analyzing keywords, sentiment trends, and assembling your structured layout...
          </p>
        </div>
      )}
    </Layout>
  );
};

export default Upload;
