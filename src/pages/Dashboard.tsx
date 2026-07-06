import React, { useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useBoard } from '../context/BoardContext';
import { motion } from 'framer-motion';
import { 
  Trophy, 
  ListTodo, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  TrendingUp,
  ArrowRight,
  Plus,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react';


export const Dashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { boards, activities, setActiveBoardId, setAddBoardOpen } = useBoard();
  const navigate = useNavigate();

  // Pomodoro quick-timer local state (convenient widget on Dashboard)
  const [timerTime, setTimerTime] = React.useState(1500); // 25 mins in seconds
  const [timerActive, setTimerActive] = React.useState(false);
  const timerRef = React.useRef<any>(null);

  React.useEffect(() => {
    if (timerActive) {
      timerRef.current = setInterval(() => {
        setTimerTime(prev => {
          if (prev <= 1) {
            setTimerActive(false);
            if (timerRef.current) clearInterval(timerRef.current);
            // Play alert sound if available
            try {
              const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-84.wav');
              audio.volume = 0.3;
              audio.play();
            } catch (e) {}
            return 1500;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerActive]);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  // Compile calculations across all boards
  const stats = useMemo(() => {
    let total = 0;
    let completed = 0;
    let pending = 0;
    let overdue = 0;

    const todayStr = new Date().toISOString().split('T')[0];

    boards.forEach(board => {
      board.tasks.forEach(task => {
        total += 1;
        if (task.status === 'completed') {
          completed += 1;
        } else {
          pending += 1;
          // Check if overdue
          if (task.dueDate && task.dueDate < todayStr) {
            overdue += 1;
          }
        }
      });
    });

    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    // Productivity Score calculation
    // base completion score + (100 - overdue penalty)
    const activePenalty = total > 0 ? (overdue / total) * 30 : 0;
    const productivityScore = total > 0 ? Math.max(0, Math.min(100, Math.round(completionRate * 0.7 + (70 - activePenalty)))) : 0;

    return { total, completed, pending, overdue, completionRate, productivityScore };
  }, [boards]);

  const recentLogs = useMemo(() => {
    return activities.slice(0, 4);
  }, [activities]);

  const handleQuickBoardClick = (boardId: string) => {
    setActiveBoardId(boardId);
    navigate('/kanban');
  };

  // Time-based custom greeting
  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return 'Good morning';
    if (hours < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08 }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 100, damping: 15 } }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      {/* GREETING HEADER */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight font-display text-slate-900 dark:text-white">
            {getGreeting()}, {currentUser?.name.split(' ')[0]}! ⚡️
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Here's a snapshot of your project flow today. Organize. Track. Achieve.
          </p>
        </div>
        
        {/* Call to action */}
        <div className="flex gap-3">
          <button
            onClick={() => setAddBoardOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-primary-500 to-accent-500 hover:from-primary-600 hover:to-accent-600 shadow-md shadow-primary-500/25 transition-all"
          >
            <Plus className="w-4 h-4" />
            New Board
          </button>
          <Link
            to="/kanban"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-slate-700 dark:text-slate-300"
          >
            View Kanban
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        
        {/* TOTAL TASKS */}
        <motion.div variants={cardVariants} className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/40 bg-white dark:bg-slate-900/40 backdrop-blur-lg flex items-center justify-between shadow-sm relative overflow-hidden group">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Tasks</span>
            <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white font-display group-hover:scale-105 transition-transform origin-left">{stats.total}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-primary-50 dark:bg-primary-500/10 text-primary-500 flex items-center justify-center shadow-inner">
            <ListTodo className="w-6 h-6" />
          </div>
        </motion.div>

        {/* COMPLETED */}
        <motion.div variants={cardVariants} className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/40 bg-white dark:bg-slate-900/40 backdrop-blur-lg flex items-center justify-between shadow-sm relative overflow-hidden group">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Completed</span>
            <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white font-display group-hover:scale-105 transition-transform origin-left">{stats.completed}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
            <CheckCircle className="w-6 h-6" />
          </div>
        </motion.div>

        {/* PENDING */}
        <motion.div variants={cardVariants} className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/40 bg-white dark:bg-slate-900/40 backdrop-blur-lg flex items-center justify-between shadow-sm relative overflow-hidden group">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Pending</span>
            <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white font-display group-hover:scale-105 transition-transform origin-left">{stats.pending}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-500 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </motion.div>

        {/* OVERDUE */}
        <motion.div variants={cardVariants} className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/40 bg-white dark:bg-slate-900/40 backdrop-blur-lg flex items-center justify-between shadow-sm relative overflow-hidden group">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Overdue</span>
            <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white font-display group-hover:scale-105 transition-transform origin-left">{stats.overdue}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-red-50 dark:bg-red-500/10 text-red-500 flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
        </motion.div>

        {/* PRODUCTIVITY SCORE */}
        <motion.div variants={cardVariants} className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/40 bg-white dark:bg-slate-900/40 backdrop-blur-lg flex items-center justify-between shadow-sm relative overflow-hidden group">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Productivity</span>
            <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white font-display group-hover:scale-105 transition-transform origin-left">{stats.productivityScore}%</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-violet-50 dark:bg-violet-500/10 text-violet-500 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </motion.div>

      </div>

      {/* OVERALL COMPLETION METER */}
      <motion.div variants={cardVariants} className="p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/40 bg-white dark:bg-slate-900/40 backdrop-blur-lg shadow-sm">
        <div className="flex justify-between items-center mb-3">
          <div>
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-wider">Workspace Completion Progress</h3>
            <p className="text-xs text-slate-400 mt-0.5">Calculated across tasks in all boards.</p>
          </div>
          <span className="text-xl font-bold font-display text-primary-500">{stats.completionRate}%</span>
        </div>
        <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${stats.completionRate}%` }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-primary-500 via-accent-500 to-emerald-500 rounded-full"
          />
        </div>
      </motion.div>

      {/* MAIN TWO COLUMN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* BOARDS DIRECTORY (2 Columns) */}
        <motion.div variants={cardVariants} className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white font-display flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              Active Boards
            </h3>
            <span className="text-xs text-slate-400">{boards.length} Boards</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {boards.map(board => {
              const bStats = {
                total: board.tasks.length,
                completed: board.tasks.filter(t => t.status === 'completed').length,
              };
              const percentage = bStats.total > 0 ? Math.round((bStats.completed / bStats.total) * 100) : 0;

              return (
                <div 
                  key={board.id}
                  onClick={() => handleQuickBoardClick(board.id)}
                  className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/40 bg-white/40 dark:bg-slate-900/20 hover:bg-slate-100 dark:hover:bg-slate-800/30 hover:border-slate-300 dark:hover:border-slate-700/80 transition-all cursor-pointer shadow-sm flex flex-col justify-between group h-44"
                >
                  <div>
                    <h4 className="font-bold text-base text-slate-900 dark:text-white font-display group-hover:text-primary-500 transition-colors">{board.name}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">{board.description || 'No description provided.'}</p>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/50 space-y-2">
                    <div className="flex justify-between items-center text-xs text-slate-400">
                      <span>{bStats.completed}/{bStats.total} Tasks Completed</span>
                      <span className="font-semibold text-slate-900 dark:text-slate-200">{percentage}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-primary-500 rounded-full" style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* SIDEBAR WIDGETS (1 Column) */}
        <div className="space-y-6">
          
          {/* POMODORO TIMER WIDGET */}
          <motion.div variants={cardVariants} className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/40 bg-white dark:bg-slate-900/40 backdrop-blur-lg shadow-sm text-center">
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-4 flex items-center justify-center gap-2">
              <Clock className="w-4 h-4 text-primary-500" />
              Focus Timer
            </h3>
            <div className="text-4xl font-black font-display text-slate-900 dark:text-white mb-4 tracking-wider">
              {formatTime(timerTime)}
            </div>
            
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setTimerActive(!timerActive)}
                className={`p-2.5 rounded-full text-white ${
                  timerActive ? 'bg-amber-500 hover:bg-amber-600' : 'bg-primary-500 hover:bg-primary-600'
                } transition-all shadow-md shadow-primary-500/25`}
              >
                {timerActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button
                onClick={() => {
                  setTimerActive(false);
                  setTimerTime(1500);
                }}
                className="p-2.5 rounded-full border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[10px] text-slate-400 mt-3">25-minute study/work session.</p>
          </motion.div>

          {/* RECENT ACTIVITIES TIMELINE */}
          <motion.div variants={cardVariants} className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/40 bg-white dark:bg-slate-900/40 backdrop-blur-lg shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-wider">Recent Activity</h3>
              <Link to="/activity" className="text-xs text-primary-500 font-semibold hover:underline">View All</Link>
            </div>
            <div className="space-y-4">
              {recentLogs.length > 0 ? (
                recentLogs.map((log) => {
                  let indicatorColor = 'bg-primary-500';
                  if (log.action === 'created') indicatorColor = 'bg-emerald-500';
                  if (log.action === 'deleted') indicatorColor = 'bg-red-500';
                  if (log.action === 'moved') indicatorColor = 'bg-amber-500';

                  return (
                    <div key={log.id} className="flex gap-3 relative pb-1">
                      <div className="w-2.5 h-2.5 rounded-full shrink-0 mt-1 shadow-md bg-opacity-80 border border-white dark:border-slate-900 ring-2 ring-slate-100 dark:ring-slate-800/50 block bg-slate-400 select-none">
                        <span className={`block w-full h-full rounded-full ${indicatorColor}`} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-normal line-clamp-2">
                          {log.details}
                        </p>
                        <span className="text-[9px] text-slate-400 block mt-0.5">
                          {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-xs text-center text-slate-400 py-6">No recent actions logged.</p>
              )}
            </div>
          </motion.div>

        </div>

      </div>

    </motion.div>
  );
};
