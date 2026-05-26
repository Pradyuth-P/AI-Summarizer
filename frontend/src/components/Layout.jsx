import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  UploadCloud,
  History,
  Settings,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  FileText,
  Lock,
  Mail,
  User as UserIcon,
  Sparkles
} from 'lucide-react';

const Layout = ({ children, pageTitle }) => {
  const { user, loading, login, register, logout, error } = useAuth();
  const { theme, toggleTheme } = useTheme();
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  
  // Auth Form State
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setAuthLoading(true);

    if (isRegister) {
      if (!username || !email || !password) {
        setFormError('All fields are required');
        setAuthLoading(false);
        return;
      }
      if (password.length < 6) {
        setFormError('Password must be at least 6 characters');
        setAuthLoading(false);
        return;
      }
      const res = await register(username, email, password);
      if (!res.success) setFormError(res.error);
    } else {
      if (!email || !password) {
        setFormError('Email and password are required');
        setAuthLoading(false);
        return;
      }
      const res = await login(email, password);
      if (!res.success) setFormError(res.error);
    }
    setAuthLoading(false);
  };

  // 1. Loading State
  if (loading) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-dark-950 text-white">
        <div className="relative flex items-center justify-center">
          <div className="h-16 w-16 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
          <Sparkles className="absolute h-6 w-6 animate-pulse text-brand-500" />
        </div>
        <p className="mt-4 text-sm font-medium tracking-wide text-dark-400">Loading your workspace...</p>
      </div>
    );
  }

  // 2. Unauthenticated Screen
  if (!user) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-dark-950 p-4 text-dark-100">
        {/* Decorative background glows */}
        <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-primary-900/20 blur-[128px]"></div>
        <div className="absolute -right-40 -bottom-40 h-96 w-96 rounded-full bg-brand-900/20 blur-[128px]"></div>

        <div className="w-full max-w-md rounded-2xl border border-dark-800 bg-dark-900/50 p-8 backdrop-blur-xl shadow-2xl animate-fade-in">
          {/* Logo */}
          <div className="mb-8 text-center">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-tr from-primary-600 to-brand-500 text-white shadow-lg">
              <Sparkles className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-white bg-gradient-to-r from-white via-dark-100 to-dark-400 bg-clip-text">
              AI Content Summarizer
            </h1>
            <p className="mt-1 text-sm text-dark-400">
              {isRegister ? 'Create an account to get started' : 'Sign in to access your dashboard'}
            </p>
          </div>

          {(formError || error) && (
            <div className="mb-4 rounded-lg bg-red-950/50 border border-red-500/30 p-3 text-xs text-red-400">
              {formError || error}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-dark-400 mb-1.5">Username</label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dark-500" />
                  <input
                    id="reg-username"
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="johndoe"
                    className="w-full rounded-lg border border-dark-800 bg-dark-950 py-2.5 pl-10 pr-4 text-sm text-white placeholder-dark-600 outline-none transition focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-dark-400 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dark-500" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-dark-800 bg-dark-950 py-2.5 pl-10 pr-4 text-sm text-white placeholder-dark-600 outline-none transition focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-dark-400 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dark-500" />
                <input
                  id="auth-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-dark-800 bg-dark-950 py-2.5 pl-10 pr-4 text-sm text-white placeholder-dark-600 outline-none transition focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                />
              </div>
            </div>

            <button
              id="auth-submit"
              type="submit"
              disabled={authLoading}
              className="mt-2 w-full rounded-lg bg-gradient-to-r from-primary-600 to-brand-600 py-3 text-sm font-semibold text-white shadow-lg transition hover:brightness-110 active:scale-[0.98] disabled:opacity-50"
            >
              {authLoading ? 'Authenticating...' : isRegister ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-dark-400">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              id="auth-toggle-mode"
              onClick={() => {
                setIsRegister(!isRegister);
                setFormError('');
              }}
              className="font-semibold text-primary-400 hover:underline"
            >
              {isRegister ? 'Sign In' : 'Sign Up'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Authenticated Dashboard Layout
  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Summarizer', path: '/upload', icon: UploadCloud },
    { name: 'History Logs', path: '/history', icon: History },
    { name: 'Preferences', path: '/settings', icon: Settings }
  ];

  return (
    <div className="flex min-h-screen bg-dark-100 text-dark-800 dark:bg-dark-950 dark:text-dark-100 transition-colors duration-200">
      {/* Sidebar - Desktop */}
      <aside className="hidden w-64 border-r border-dark-200 bg-white p-6 dark:border-dark-800 dark:bg-dark-900 md:flex md:flex-col">
        {/* Brand Logo */}
        <div className="flex items-center gap-3 mb-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-tr from-primary-600 to-brand-500 text-white shadow">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-bold text-sm leading-tight text-dark-950 dark:text-white">AI Summarizer</h2>
            <span className="text-[10px] font-medium text-dark-400 uppercase tracking-wider">Document Core</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1.5">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? 'bg-primary-50 text-primary-600 dark:bg-primary-950/30 dark:text-primary-400'
                    : 'text-dark-500 hover:bg-dark-50 hover:text-dark-950 dark:text-dark-400 dark:hover:bg-dark-800/50 dark:hover:text-white'
                }`
              }
            >
              <item.icon className="h-4.5 w-4.5" />
              {item.name}
            </NavLink>
          ))}
        </nav>

        {/* Footer Area with Theme Switcher & Logout */}
        <div className="border-t border-dark-200 pt-4 dark:border-dark-800 space-y-2">
          {/* User Profile Info */}
          <div className="flex items-center gap-3 px-2 py-1.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-600 text-white text-xs font-semibold">
              {user.username.substring(0, 2).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="truncate text-xs font-semibold text-dark-950 dark:text-white">{user.username}</p>
              <p className="truncate text-[10px] text-dark-400">{user.email}</p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              id="theme-toggle-desktop"
              onClick={toggleTheme}
              className="flex-1 flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium border border-dark-200 dark:border-dark-800 hover:bg-dark-50 dark:hover:bg-dark-800 text-dark-500 dark:text-dark-400 transition"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="h-3.5 w-3.5 text-indigo-500" />
                  <span>Dark Mode</span>
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5 text-yellow-500" />
                  <span>Light Mode</span>
                </>
              )}
            </button>
            
            <button
              id="logout-btn-desktop"
              onClick={logout}
              className="flex items-center justify-center rounded-lg p-2 border border-red-200/50 dark:border-red-950/30 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-500 transition"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Sidebar - Mobile Navigation Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden bg-dark-950/80 backdrop-blur-sm">
          <div className="w-64 bg-white p-6 dark:bg-dark-900 flex flex-col h-full animate-fade-in shadow-2xl">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary-500" />
                <span className="font-bold text-dark-950 dark:text-white">AI Summarizer</span>
              </div>
              <button
                id="close-sidebar-mobile"
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-1 text-dark-500 hover:bg-dark-50 dark:text-dark-400 dark:hover:bg-dark-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 space-y-1.5">
              {navItems.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                      isActive
                        ? 'bg-primary-50 text-primary-600 dark:bg-primary-950/30 dark:text-primary-400'
                        : 'text-dark-500 hover:bg-dark-50 hover:text-dark-950 dark:text-dark-400 dark:hover:bg-dark-800/50 dark:hover:text-white'
                    }`
                  }
                >
                  <item.icon className="h-4.5 w-4.5" />
                  {item.name}
                </NavLink>
              ))}
            </nav>

            <div className="border-t border-dark-200 pt-4 dark:border-dark-800 space-y-4">
              <div className="flex items-center gap-3 px-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-600 text-white text-xs font-semibold">
                  {user.username.substring(0, 2).toUpperCase()}
                </div>
                <div className="overflow-hidden">
                  <p className="truncate text-xs font-semibold text-dark-950 dark:text-white">{user.username}</p>
                  <p className="truncate text-[10px] text-dark-400">{user.email}</p>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  id="theme-toggle-mobile"
                  onClick={toggleTheme}
                  className="flex-1 flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-medium border border-dark-200 dark:border-dark-800 text-dark-500 dark:text-dark-400"
                >
                  {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                  <span>Theme</span>
                </button>
                <button
                  id="logout-btn-mobile"
                  onClick={logout}
                  className="flex-1 flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-medium border border-red-200/50 dark:border-red-950/30 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/10"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header bar */}
        <header className="flex h-16 items-center justify-between border-b border-dark-200 bg-white px-6 dark:border-dark-800 dark:bg-dark-900/50 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <button
              id="open-sidebar-mobile"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-1.5 text-dark-500 hover:bg-dark-50 dark:text-dark-400 dark:hover:bg-dark-800 md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-bold text-dark-950 dark:text-white leading-none">
              {pageTitle || 'AI Summarizer'}
            </h1>
          </div>

          {/* Quick status */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 rounded-full border border-dark-200 dark:border-dark-800 bg-dark-50 dark:bg-dark-900 px-3 py-1 text-xs">
              <span className="h-2 w-2 rounded-full bg-green-500 animate-ping"></span>
              <span className="font-medium text-dark-600 dark:text-dark-400">Database Online</span>
            </div>
          </div>
        </header>

        {/* Content body */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
