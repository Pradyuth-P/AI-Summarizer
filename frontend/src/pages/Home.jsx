import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  Zap,
  ChevronRight,
  FileSpreadsheet,
  FileCode,
  Sparkles,
  ArrowRight
} from 'lucide-react';

const Home = () => {
  const { token, apiUrl } = useAuth();
  const [loading, setLoading] = useState(true);
  const [docs, setDocs] = useState([]);
  const [stats, setStats] = useState({
    totalDocs: 0,
    totalSummaries: 0,
    timeSaved: 0,
    fileTypes: { pdf: 0, docx: 0, txt: 0 },
    modes: { short: 0, medium: 0, detailed: 0, other: 0 }
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch Documents
        const docRes = await fetch(`${apiUrl}/documents`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const docData = await docRes.json();
        
        // Fetch Summaries
        const histRes = await fetch(`${apiUrl}/history`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const histData = await histRes.json();

        const activeDocs = docData.success ? docData.data : [];
        const activeHist = histData.success ? histData.data : [];

        setDocs(activeDocs);

        // Process File Types
        const fileTypes = { pdf: 0, docx: 0, txt: 0 };
        activeDocs.forEach((d) => {
          const ext = d.originalName.split('.').pop().toLowerCase();
          if (ext === 'pdf') fileTypes.pdf++;
          else if (ext === 'docx') fileTypes.docx++;
          else if (ext === 'txt') fileTypes.txt++;
        });

        // Process Summary Modes
        const modes = { short: 0, medium: 0, detailed: 0, other: 0 };
        activeHist.forEach((h) => {
          const m = h.mode?.toLowerCase();
          if (m === 'short') modes.short++;
          else if (m === 'medium') modes.medium++;
          else if (m === 'detailed') modes.detailed++;
          else modes.other++;
        });

        // Time saved computation
        const totalMinutesSaved = activeDocs.reduce((acc, d) => acc + (d.readingTime || 0), 0) * 0.8;
        const timeSaved = Math.ceil(totalMinutesSaved);

        setStats({
          totalDocs: activeDocs.length,
          totalSummaries: activeHist.length,
          timeSaved,
          fileTypes,
          modes
        });

      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token, apiUrl]);

  // SVG Chart Computations
  const maxFileTypeCount = Math.max(stats.fileTypes.pdf, stats.fileTypes.docx, stats.fileTypes.txt, 1);
  const totalSummaries = stats.totalSummaries || 1;

  const modePercentages = {
    short: Math.round((stats.modes.short / totalSummaries) * 100),
    medium: Math.round((stats.modes.medium / totalSummaries) * 100),
    detailed: Math.round((stats.modes.detailed / totalSummaries) * 100),
    other: Math.round((stats.modes.other / totalSummaries) * 100)
  };

  return (
    <Layout pageTitle="Analytics Dashboard">
      <div className="space-y-8 animate-slide-up">
        {/* Welcome Banner */}
        <div className="relative rounded-2xl bg-gradient-to-r from-primary-900 to-brand-900 p-6 md:p-8 text-white shadow-xl overflow-hidden">
          <div className="absolute right-0 top-0 h-64 w-64 rounded-full bg-white/5 blur-3xl"></div>
          <div className="relative z-10 max-w-lg">
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Generate Instant Insights</h2>
            <p className="mt-2 text-primary-200 text-sm md:text-base">
              Upload multi-format PDFs, DOCX files, or text, and receive structured, professional analysis in seconds.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                id="new-summary-btn"
                to="/upload"
                className="flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-primary-950 shadow transition hover:bg-primary-50 active:scale-[0.98]"
              >
                <Sparkles className="h-4 w-4 text-brand-600" />
                Start Summarizing
              </Link>
              <Link
                id="view-history-btn"
                to="/history"
                className="flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                View History Logs
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Stats Panels */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Card 1 */}
          <div className="flex items-center gap-4 rounded-xl border border-dark-200 bg-white p-6 shadow-sm dark:border-dark-800 dark:bg-dark-900">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary-100 text-primary-600 dark:bg-primary-950/40 dark:text-primary-400">
              <FileText className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs font-medium text-dark-400 uppercase tracking-wider">Total Documents</span>
              <h3 className="text-2xl font-bold text-dark-950 dark:text-white mt-0.5">{stats.totalDocs}</h3>
            </div>
          </div>

          {/* Card 2 */}
          <div className="flex items-center gap-4 rounded-xl border border-dark-200 bg-white p-6 shadow-sm dark:border-dark-800 dark:bg-dark-900">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand-100 text-brand-600 dark:bg-brand-950/40 dark:text-brand-400">
              <Zap className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs font-medium text-dark-400 uppercase tracking-wider">Summaries Created</span>
              <h3 className="text-2xl font-bold text-dark-950 dark:text-white mt-0.5">{stats.totalSummaries}</h3>
            </div>
          </div>

          {/* Card 3 */}
          <div className="flex items-center gap-4 rounded-xl border border-dark-200 bg-white p-6 shadow-sm dark:border-dark-800 dark:bg-dark-900 sm:col-span-2 lg:col-span-1">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-yellow-100 text-yellow-600 dark:bg-yellow-950/40 dark:text-yellow-400">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs font-medium text-dark-400 uppercase tracking-wider">Est. Reading Time Saved</span>
              <h3 className="text-2xl font-bold text-dark-950 dark:text-white mt-0.5">
                {stats.timeSaved} <span className="text-sm font-normal text-dark-400">mins</span>
              </h3>
            </div>
          </div>
        </div>

        {/* Analytics Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Chart 1: File Format Distribution */}
          <div className="rounded-xl border border-dark-200 bg-white p-6 shadow-sm dark:border-dark-800 dark:bg-dark-900">
            <div className="flex items-center gap-2 mb-6">
              <FileSpreadsheet className="h-5 w-5 text-primary-500" />
              <h4 className="font-bold text-dark-950 dark:text-white">Document Formats</h4>
            </div>

            {loading ? (
              <div className="h-48 w-full flex items-center justify-center text-dark-400">Loading chart data...</div>
            ) : stats.totalDocs === 0 ? (
              <div className="h-48 w-full flex items-center justify-center text-dark-500 text-sm">No documents uploaded yet</div>
            ) : (
              <div className="space-y-4">
                {/* PDF bar */}
                <div>
                  <div className="flex justify-between text-xs font-medium text-dark-500 mb-1.5">
                    <span>Portable Document Format (.pdf)</span>
                    <span>{stats.fileTypes.pdf} files</span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-dark-100 dark:bg-dark-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-red-500 to-orange-500 transition-all duration-500"
                      style={{ width: `${(stats.fileTypes.pdf / maxFileTypeCount) * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* DOCX bar */}
                <div>
                  <div className="flex justify-between text-xs font-medium text-dark-500 mb-1.5">
                    <span>Word Document (.docx)</span>
                    <span>{stats.fileTypes.docx} files</span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-dark-100 dark:bg-dark-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
                      style={{ width: `${(stats.fileTypes.docx / maxFileTypeCount) * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* TXT bar */}
                <div>
                  <div className="flex justify-between text-xs font-medium text-dark-500 mb-1.5">
                    <span>Plain Text (.txt)</span>
                    <span>{stats.fileTypes.txt} files</span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-dark-100 dark:bg-dark-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-green-500 to-teal-500 transition-all duration-500"
                      style={{ width: `${(stats.fileTypes.txt / maxFileTypeCount) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Chart 2: Summary Length / Mode Distribution */}
          <div className="rounded-xl border border-dark-200 bg-white p-6 shadow-sm dark:border-dark-800 dark:bg-dark-900">
            <div className="flex items-center gap-2 mb-6">
              <FileCode className="h-5 w-5 text-brand-500" />
              <h4 className="font-bold text-dark-950 dark:text-white">Summary Style Distribution</h4>
            </div>

            {loading ? (
              <div className="h-48 w-full flex items-center justify-center text-dark-400">Loading chart data...</div>
            ) : stats.totalSummaries === 0 ? (
              <div className="h-48 w-full flex items-center justify-center text-dark-500 text-sm">No summaries generated yet</div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center justify-around gap-6">
                {/* SVG Donut Chart */}
                <div className="relative w-36 h-36 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="15.915" fill="none" stroke="#2a3547" strokeWidth="3" />
                    
                    {/* Short segment */}
                    <circle
                      cx="18" cy="18" r="15.915" fill="none"
                      stroke="#8b5cf6" strokeWidth="3.2"
                      strokeDasharray={`${modePercentages.short} ${100 - modePercentages.short}`}
                      strokeDashoffset="0"
                    />

                    {/* Medium segment */}
                    <circle
                      cx="18" cy="18" r="15.915" fill="none"
                      stroke="#10b981" strokeWidth="3.2"
                      strokeDasharray={`${modePercentages.medium} ${100 - modePercentages.medium}`}
                      strokeDashoffset={-modePercentages.short}
                    />

                    {/* Detailed segment */}
                    <circle
                      cx="18" cy="18" r="15.915" fill="none"
                      stroke="#f59e0b" strokeWidth="3.2"
                      strokeDasharray={`${modePercentages.detailed} ${100 - modePercentages.detailed}`}
                      strokeDashoffset={-(modePercentages.short + modePercentages.medium)}
                    />

                    {/* Other segment */}
                    <circle
                      cx="18" cy="18" r="15.915" fill="none"
                      stroke="#ec4899" strokeWidth="3.2"
                      strokeDasharray={`${modePercentages.other} ${100 - modePercentages.other}`}
                      strokeDashoffset={-(modePercentages.short + modePercentages.medium + modePercentages.detailed)}
                    />
                  </svg>
                  <div className="absolute text-center flex flex-col justify-center items-center">
                    <span className="text-xs font-semibold text-dark-400">Total Run</span>
                    <span className="text-lg font-bold text-dark-950 dark:text-white leading-none mt-1">{stats.totalSummaries}</span>
                  </div>
                </div>

                {/* Legend list */}
                <div className="space-y-2 flex-1 w-full max-w-[200px]">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full bg-primary-500"></span>
                      <span className="font-semibold text-dark-900 dark:text-dark-300">Short</span>
                    </div>
                    <span className="font-bold text-dark-950 dark:text-white">{stats.modes.short} ({modePercentages.short}%)</span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full bg-emerald-500"></span>
                      <span className="font-semibold text-dark-900 dark:text-dark-300">Medium</span>
                    </div>
                    <span className="font-bold text-dark-950 dark:text-white">{stats.modes.medium} ({modePercentages.medium}%)</span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full bg-amber-500"></span>
                      <span className="font-semibold text-dark-900 dark:text-dark-300">Detailed</span>
                    </div>
                    <span className="font-bold text-dark-950 dark:text-white">{stats.modes.detailed} ({modePercentages.detailed}%)</span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full bg-pink-500"></span>
                      <span className="font-semibold text-dark-900 dark:text-dark-300">Other</span>
                    </div>
                    <span className="font-bold text-dark-950 dark:text-white">{stats.modes.other} ({modePercentages.other}%)</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Recent Documents list */}
        <div className="rounded-xl border border-dark-200 bg-white p-6 shadow-sm dark:border-dark-800 dark:bg-dark-900">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-bold text-dark-950 dark:text-white">Recent Documents</h4>
            <Link to="/history" className="text-xs font-semibold text-primary-500 hover:underline">
              Manage All Logs
            </Link>
          </div>

          {loading ? (
            <div className="space-y-2">
              <div className="h-10 w-full rounded bg-dark-800/40 animate-pulse"></div>
              <div className="h-10 w-full rounded bg-dark-800/40 animate-pulse"></div>
            </div>
          ) : docs.length === 0 ? (
            <div className="text-center py-8 text-dark-400 text-sm border-2 border-dashed border-dark-200 dark:border-dark-800 rounded-lg">
              No documents summarized yet. Upload one to start!
            </div>
          ) : (
            <div className="divide-y divide-dark-200 dark:divide-dark-800">
              {docs.slice(0, 5).map((doc) => {
                const isPdf = doc.originalName.endsWith('.pdf');
                const isDocx = doc.originalName.endsWith('.docx');
                
                return (
                  <div key={doc._id} className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-center gap-3.5 overflow-hidden">
                      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border text-sm font-semibold ${
                        isPdf
                          ? 'border-red-200/50 bg-red-50 text-red-600 dark:border-red-950/20 dark:bg-red-950/20 dark:text-red-400'
                          : isDocx
                          ? 'border-blue-200/50 bg-blue-50 text-blue-600 dark:border-blue-950/20 dark:bg-blue-950/20 dark:text-blue-400'
                          : 'border-green-200/50 bg-green-50 text-green-600 dark:border-green-950/20 dark:bg-green-950/20 dark:text-green-400'
                      }`}>
                        {doc.originalName.split('.').pop().toUpperCase()}
                      </div>
                      <div className="overflow-hidden">
                        <p className="truncate text-sm font-semibold text-dark-900 dark:text-white leading-snug">{doc.originalName}</p>
                        <div className="flex items-center gap-2 mt-0.5 text-xs text-dark-400">
                          <span>{Math.round(doc.size / 1024)} KB</span>
                          <span>•</span>
                          <span>{doc.wordCount} words</span>
                          <span>•</span>
                          <span className="flex items-center gap-0.5">
                            <Clock className="h-3 w-3" />
                            {doc.readingTime}m read
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        id={`summarize-link-${doc._id}`}
                        to="/upload"
                        state={{ selectDocId: doc._id }}
                        className="flex items-center gap-1 text-xs font-semibold bg-dark-50 dark:bg-dark-800 hover:bg-primary-500 hover:text-white dark:hover:bg-primary-600 border border-dark-200 dark:border-dark-700 py-1.5 px-3 rounded-lg transition"
                      >
                        Summarize
                        <ChevronRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Home;
