import React, { useState, useRef, useEffect } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useBoard } from '../context/BoardContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Logo } from './Logo';
import { 
  LayoutDashboard, 
  KanbanSquare, 
  BarChart3, 
  History, 
  User, 
  Settings, 
  Timer, 
  Calendar, 
  LogOut, 
  Menu, 
  ChevronLeft, 
  ChevronRight, 
  Sun, 
  Moon, 
  Search, 
  Bell, 
  X, 
  Sparkles,
  Command
} from 'lucide-react';

export const Layout: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { 
    searchQuery, 
    setSearchQuery, 
    focusSearchTrigger, 
    setFocusSearchTrigger,
    boards,
    activeBoardId,
    activities
  } = useBoard();

  const navigate = useNavigate();
  const location = useLocation();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(3);

  // Trigger search focus on keyboard shortcut 'F'
  useEffect(() => {
    if (focusSearchTrigger && searchInputRef.current) {
      searchInputRef.current.focus();
      setFocusSearchTrigger(false);
    }
  }, [focusSearchTrigger, setFocusSearchTrigger]);

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Kanban Boards', path: '/kanban', icon: KanbanSquare },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 },
    { name: 'Activity History', path: '/activity', icon: History },
    { name: 'Calendar View', path: '/calendar', icon: Calendar },
    { name: 'Pomodoro Timer', path: '/pomodoro', icon: Timer },
    { name: 'Profile', path: '/profile', icon: User },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getPageTitle = () => {
    const current = menuItems.find(item => item.path === location.pathname);
    if (location.pathname.startsWith('/kanban') && boards.length > 0) {
      const activeBoard = boards.find(b => b.id === activeBoardId);
      return activeBoard ? activeBoard.name : 'Kanban Board';
    }
    return current ? current.name : 'BuildFlow Kanban';
  };

  // Mock Notification logs
  const getMockNotifications = () => {
    // Filter auth / created task activities
    return activities
      .slice(0, 5)
      .map(log => ({
        id: log.id,
        title: log.action.charAt(0).toUpperCase() + log.action.slice(1),
        message: log.details,
        time: new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }));
  };

  const mockNotifs = getMockNotifications();

  return (
    <div className={`min-h-screen flex transition-colors duration-300 ${theme === 'dark' ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-800'}`}>
      
      {/* BACKGROUND GRAPHICS (DARK MODE ONLY) */}
      <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-indigo-600/5 rounded-full blur-3xl pointer-events-none -z-10 dark:block hidden" />
      <div className="absolute bottom-0 left-0 w-[30rem] h-[30rem] bg-violet-600/5 rounded-full blur-3xl pointer-events-none -z-10 dark:block hidden" />

      {/* MOBILE HEADER */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md z-30 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Logo size={32} />
          <span className="font-bold text-lg text-slate-950 dark:text-white font-display">BuildFlow</span>
        </div>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* MOBILE DRAWER SIDEBAR */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black z-40 lg:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 bottom-0 left-0 w-72 bg-white dark:bg-slate-900 z-50 p-6 flex flex-col justify-between border-r border-slate-200 dark:border-slate-800 lg:hidden"
            >
              <div>
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-2">
                    <Logo size={36} />
                    <span className="font-bold text-xl text-slate-955 dark:text-white font-display">BuildFlow</span>
                  </div>
                  <button onClick={() => setIsMobileMenuOpen(false)} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="space-y-1.5">
                  {menuItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                      <Link
                        key={item.name}
                        to={item.path}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                          isActive
                            ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-md shadow-primary-500/25'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-950 dark:hover:text-slate-200'
                        }`}
                      >
                        <item.icon className="w-5 h-5" />
                        {item.name}
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all"
                >
                  <LogOut className="w-5 h-5" />
                  Logout
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* DESKTOP SIDEBAR */}
      <motion.aside
        animate={{ width: isSidebarCollapsed ? '5rem' : '16rem' }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="hidden lg:flex flex-col justify-between border-r border-slate-200/80 dark:border-slate-800/50 bg-white/60 dark:bg-slate-900/40 backdrop-blur-lg relative z-20 shrink-0 select-none"
      >
        <div>
          {/* Logo Section */}
          <div className={`h-20 flex items-center px-6 ${isSidebarCollapsed ? 'justify-center' : 'justify-between'}`}>
            <Link to="/dashboard" className="flex items-center gap-3 overflow-hidden">
              <Logo size={36} className="shrink-0" />
              {!isSidebarCollapsed && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  className="font-bold text-xl text-slate-950 dark:text-white tracking-wide font-display shrink-0"
                >
                  BuildFlow
                </motion.span>
              )}
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="px-3 space-y-1">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path || (item.path === '/kanban' && location.pathname.startsWith('/kanban'));
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`flex items-center rounded-xl text-sm font-medium transition-all duration-200 ${
                    isSidebarCollapsed ? 'justify-center p-3.5' : 'px-4 py-3 gap-3'
                  } ${
                    isActive
                      ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-lg shadow-primary-500/20'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/40 hover:text-slate-950 dark:hover:text-slate-200'
                  }`}
                >
                  <item.icon className="w-5 h-5 shrink-0" />
                  {!isSidebarCollapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="whitespace-nowrap"
                    >
                      {item.name}
                    </motion.span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Collapsible toggle & Logout */}
        <div className="p-3 space-y-1">
          <button
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className={`w-full flex items-center rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/40 transition-colors ${
              isSidebarCollapsed ? 'justify-center p-3.5' : 'px-4 py-3 gap-3'
            }`}
          >
            {isSidebarCollapsed ? <ChevronRight className="w-5 h-5" /> : (
              <>
                <ChevronLeft className="w-5 h-5" />
                <span className="text-sm font-medium">Collapse</span>
              </>
            )}
          </button>
          
          <button
            onClick={handleLogout}
            className={`w-full flex items-center rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all ${
              isSidebarCollapsed ? 'justify-center p-3.5' : 'px-4 py-3 gap-3'
            }`}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {!isSidebarCollapsed && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>
      </motion.aside>

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0 pt-16 lg:pt-0">
        
        {/* TOP HEADER / NAVBAR */}
        <header className="h-20 border-b border-slate-200/80 dark:border-slate-800/50 bg-white/40 dark:bg-slate-950/20 backdrop-blur-lg flex items-center justify-between px-6 lg:px-8 select-none relative z-10">
          <div>
            <h1 className="text-xl lg:text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-display">
              {getPageTitle()}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            
            {/* SEARCH BAR (Desktop) */}
            <div className="hidden md:flex items-center relative w-64 lg:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks, descriptions..."
                className="w-full pl-10 pr-12 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              />
              <div className="absolute right-2 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-400 font-semibold flex items-center gap-0.5">
                <Command className="w-2.5 h-2.5" />
                <span>F</span>
              </div>
            </div>

            {/* DARK MODE SWITCHER */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/40 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-all shrink-0"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* NOTIFICATIONS DROPDOWN */}
            <div className="relative shrink-0">
              <button
                onClick={() => {
                  setIsNotificationsOpen(!isNotificationsOpen);
                  setIsProfileOpen(false);
                  setUnreadNotifications(0);
                }}
                className="p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/40 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-all relative"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifications > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 animate-ping" />
                )}
              </button>

              <AnimatePresence>
                {isNotificationsOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsNotificationsOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2.5 w-80 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl p-4 z-50 glass"
                    >
                      <div className="flex justify-between items-center pb-2.5 mb-2.5 border-b border-slate-100 dark:border-slate-800">
                        <span className="font-semibold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-primary-500" />
                          Notifications
                        </span>
                        <span className="text-[10px] text-primary-500 font-semibold px-2 py-0.5 bg-primary-50 dark:bg-primary-500/10 rounded-full">
                          Recent Logs
                        </span>
                      </div>
                      <div className="space-y-3 max-h-64 overflow-y-auto">
                        {mockNotifs.length > 0 ? (
                          mockNotifs.map((notif) => (
                            <div key={notif.id} className="text-xs p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-800/50">
                              <div className="flex justify-between font-semibold text-slate-800 dark:text-slate-200">
                                <span>{notif.title}</span>
                                <span className="text-[10px] text-slate-400 font-normal">{notif.time}</span>
                              </div>
                              <p className="text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed truncate">{notif.message}</p>
                            </div>
                          ))
                        ) : (
                          <p className="text-xs text-center text-slate-400 py-4">No recent activity logs.</p>
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* PROFILE DROPDOWN */}
            <div className="relative shrink-0">
              <button
                onClick={() => {
                  setIsProfileOpen(!isProfileOpen);
                  setIsNotificationsOpen(false);
                }}
                className="flex items-center gap-2.5 p-1.5 pr-3 rounded-xl border border-slate-200/80 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/40 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-all"
              >
                <img
                  src={currentUser?.avatar || 'https://api.dicebear.com/7.x/avataaars/svg'}
                  alt="avatar"
                  className="w-8 h-8 rounded-lg object-cover ring-2 ring-primary-500/20"
                />
                <span className="hidden sm:inline text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {currentUser?.name.split(' ')[0]}
                </span>
              </button>

              <AnimatePresence>
                {isProfileOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2.5 w-60 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl p-4 z-50 glass"
                    >
                      <div className="flex items-center gap-3 pb-3 mb-3 border-b border-slate-100 dark:border-slate-800">
                        <img
                          src={currentUser?.avatar}
                          alt="avatar"
                          className="w-10 h-10 rounded-xl"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{currentUser?.name}</p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{currentUser?.email}</p>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Link
                          to="/profile"
                          onClick={() => setIsProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <User className="w-4 h-4 text-slate-400" />
                          View Profile
                        </Link>
                        <Link
                          to="/settings"
                          onClick={() => setIsProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <Settings className="w-4 h-4 text-slate-400" />
                          Account Settings
                        </Link>
                        <button
                          onClick={() => {
                            setIsProfileOpen(false);
                            handleLogout();
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors text-left"
                        >
                          <LogOut className="w-4 h-4" />
                          Logout
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

          </div>
        </header>

        {/* PAGE CONTENT CONTAINER */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 relative">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
