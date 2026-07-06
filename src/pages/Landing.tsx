import React from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/Logo';
import { 
  KanbanSquare, 
  BarChart3, 
  Timer, 
  Zap, 
  ArrowRight,
  Sun,
  Moon
} from 'lucide-react';
import { motion } from 'framer-motion';

export const Landing: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated } = useAuth();

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 100, damping: 15 } }
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${
      theme === 'dark' ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-800'
    }`}>
      
      {/* Background blobs for premium glow (Dark theme only) */}
      <div className="absolute top-0 right-0 w-[45rem] h-[45rem] bg-indigo-600/5 rounded-full blur-3xl pointer-events-none -z-10 dark:block hidden" />
      <div className="absolute top-1/3 left-0 w-[30rem] h-[30rem] bg-violet-600/5 rounded-full blur-3xl pointer-events-none -z-10 dark:block hidden" />

      {/* TOP HEADER */}
      <header className="h-20 border-b border-slate-200/60 dark:border-slate-850/40 bg-white/50 dark:bg-slate-950/20 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-6 lg:px-12 select-none">
        <div className="flex items-center gap-3">
          <Logo size={36} />
          <span className="font-bold text-xl font-display text-slate-905 dark:text-white tracking-wide">
            BuildFlow <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-accent-500">Kanban</span>
          </span>
        </div>

        <div className="flex items-center gap-4">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/40 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-all"
          >
            {theme === 'dark' ? <Sun className="w-4.5 h-4.5 text-amber-400" /> : <Moon className="w-4.5 h-4.5" />}
          </button>

          {/* Nav Buttons */}
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="flex items-center gap-1.5 px-4.5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-primary-500 to-accent-500 hover:from-primary-600 hover:to-accent-600 shadow-md shadow-primary-500/20 transition-all"
            >
              Go to Dashboard
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <div className="flex gap-2">
              <Link
                to="/login"
                className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-700 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-primary-500 to-accent-500 hover:from-primary-600 hover:to-accent-600 shadow-md shadow-primary-500/20 transition-all"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="py-20 lg:py-28 px-6 max-w-6xl mx-auto w-full text-center relative z-10 flex-1 flex flex-col justify-center">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="space-y-6 max-w-3xl mx-auto"
        >
          {/* Welcome Badge */}
          <motion.div variants={itemVariants} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-primary-500/20 bg-primary-500/5 text-[11px] font-bold text-primary-500 tracking-wide uppercase">
            <Zap className="w-3.5 h-3.5 text-accent-500 animate-pulse" />
            Introducing BuildFlow 1.0
          </motion.div>

          {/* Hero Headline */}
          <motion.h1 variants={itemVariants} className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight font-display leading-[1.1] text-slate-900 dark:text-white">
            The Premium Kanban Workspace for{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 via-accent-500 to-blue-500">
              Modern Startups
            </span>
          </motion.h1>

          {/* Hero Subhead */}
          <motion.p variants={itemVariants} className="text-sm sm:text-base lg:text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Organize. Track. Achieve. The ultimate productivity hub that combines professional drag-and-drop boards, analytics metrics, calendar planners, and deep focus Pomodoro tools.
          </motion.p>

          {/* CTA Group */}
          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <Link
              to="/signup"
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-primary-500 to-accent-500 hover:from-primary-600 hover:to-accent-600 shadow-xl shadow-primary-500/20 transition-all hover:scale-102"
            >
              Get Started Free
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-sm font-semibold border border-slate-250 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-300 transition-colors"
            >
              Sign In to Workspace
            </Link>
          </motion.div>
        </motion.div>

        {/* HERO INTERACTIVE SCREEN MOCKUP */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, type: 'spring', stiffness: 80, damping: 15 }}
          className="mt-16 max-w-4xl mx-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/10 p-4 shadow-2xl glass relative overflow-hidden"
        >
          {/* Glass header elements */}
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200/50 dark:border-slate-800/40 text-xs text-slate-400 select-none">
            <div className="flex gap-1.5">
              <span className="w-3 h-3 rounded-full bg-red-400/80" />
              <span className="w-3 h-3 rounded-full bg-amber-400/80" />
              <span className="w-3 h-3 rounded-full bg-emerald-400/80" />
            </div>
            <div className="px-10 py-1 bg-white/40 dark:bg-slate-900/40 rounded-lg border border-slate-200/20 max-w-[200px] truncate">
              buildflow.com/workspace
            </div>
            <div className="w-12" />
          </div>

          {/* Board columns mockup grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
            {/* Column 1 */}
            <div className="p-3.5 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-800/50 space-y-3">
              <div className="flex justify-between items-center text-xs font-bold text-slate-400 uppercase tracking-wide">
                <span>📋 To Do</span>
                <span className="px-1.5 py-0.5 rounded bg-slate-200/60 dark:bg-slate-800 text-[10px]">2</span>
              </div>
              
              {/* Task 1 */}
              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/50 dark:border-slate-800/50 shadow-sm space-y-2">
                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold text-amber-500 bg-amber-500/10 uppercase tracking-wide">Medium</span>
                <h5 className="font-semibold text-xs text-slate-850 dark:text-slate-200 leading-snug">Design landing page assets</h5>
                <p className="text-[10px] text-slate-400 line-clamp-2">Sketch layout models and build vector SVG components.</p>
              </div>

              {/* Task 2 */}
              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/50 dark:border-slate-800/50 shadow-sm space-y-2">
                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold text-emerald-500 bg-emerald-500/10 uppercase tracking-wide">Low</span>
                <h5 className="font-semibold text-xs text-slate-850 dark:text-slate-200 leading-snug">Review routing layout</h5>
                <p className="text-[10px] text-slate-400 line-clamp-2">Verify protected route interceptors and navigation actions.</p>
              </div>
            </div>

            {/* Column 2 */}
            <div className="p-3.5 rounded-2xl bg-indigo-50/5 dark:bg-indigo-500/5 border border-indigo-200/10 space-y-3">
              <div className="flex justify-between items-center text-xs font-bold text-indigo-500/80 uppercase tracking-wide">
                <span>⚡️ In Progress</span>
                <span className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-[10px] text-indigo-500">1</span>
              </div>
              {/* Task 3 */}
              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-primary-500/20 dark:border-slate-800 shadow-sm space-y-2 ring-1 ring-primary-500/10">
                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold text-red-500 bg-red-500/10 uppercase tracking-wide">High</span>
                <h5 className="font-semibold text-xs text-slate-850 dark:text-slate-200 leading-snug">Integrate DnD Kit</h5>
                <p className="text-[10px] text-slate-400 line-clamp-2">Set up PointerSensors and configure layout transitions.</p>
              </div>
            </div>

            {/* Column 3 */}
            <div className="p-3.5 rounded-2xl bg-emerald-50/5 dark:bg-emerald-500/5 border border-emerald-200/10 space-y-3">
              <div className="flex justify-between items-center text-xs font-bold text-emerald-500/80 uppercase tracking-wide">
                <span>✅ Completed</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-[10px] text-emerald-500">1</span>
              </div>
              {/* Task 4 */}
              <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/50 dark:border-slate-800/50 shadow-sm space-y-2 opacity-75">
                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold text-emerald-500 bg-emerald-500/10 uppercase tracking-wide">Low</span>
                <h5 className="font-semibold text-xs text-slate-850 dark:text-slate-200 leading-snug">Bootstrap Vite sandbox</h5>
                <p className="text-[10px] text-slate-400 line-clamp-2">Initialize project directories and clean boilerplate assets.</p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* CORE FEATURES SECTION */}
      <section className="py-20 border-t border-slate-200/60 dark:border-slate-850/40 bg-white/20 dark:bg-slate-950/20 backdrop-blur-md relative z-10 px-6">
        <div className="max-w-5xl mx-auto space-y-12">
          
          <div className="text-center space-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold font-display text-slate-900 dark:text-white">Productivity at its Absolute Peak</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto">Everything you need to collaborate and monitor tasks is integrated natively into one workspace.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Feature 1 */}
            <div className="p-6 rounded-3xl border border-slate-200/85 dark:border-slate-850/50 bg-white dark:bg-slate-900/30 shadow-sm space-y-4 hover:border-primary-500/30 transition-all">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-500 flex items-center justify-center shadow-inner">
                <KanbanSquare className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white font-display">Drag & Drop Simplicity</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Trello-inspired columns (Backlog, Todo, In Progress, Review, Completed) allow you to rearrange cards and update tasks status seamlessly.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-3xl border border-slate-200/85 dark:border-slate-850/50 bg-white dark:bg-slate-900/30 shadow-sm space-y-4 hover:border-emerald-500/30 transition-all">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 flex items-center justify-center shadow-inner">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white font-display">Rich Charts & Analytics</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Track completion metrics, priority analysis, weekly performance, and task distribution trends using interactive Chart.js widgets.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-3xl border border-slate-200/85 dark:border-slate-850/50 bg-white dark:bg-slate-900/30 shadow-sm space-y-4 hover:border-violet-500/30 transition-all">
              <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-500/10 text-violet-500 flex items-center justify-center shadow-inner">
                <Timer className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white font-display">Focus Pomodoro Clock</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Work in structured intervals using our customizable Focus, Short Break, and Long Break intervals. Includes dynamic dial rings.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-8 border-t border-slate-200/60 dark:border-slate-850/40 text-center select-none text-xs text-slate-500 dark:text-slate-500 relative z-10 px-6">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Logo size={24} />
            <span className="font-bold text-slate-900 dark:text-white font-display">BuildFlow Kanban</span>
          </div>
          <div>
            &copy; {new Date().getFullYear()} BuildFlow. All rights reserved. Organize. Track. Achieve.
          </div>
          <div className="flex gap-3">
            <span className="hover:text-primary-500 cursor-pointer">Terms</span>
            <span className="hover:text-primary-500 cursor-pointer">Privacy</span>
          </div>
        </div>
      </footer>

    </div>
  );
};
