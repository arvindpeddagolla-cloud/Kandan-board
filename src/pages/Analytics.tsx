import React, { useMemo } from 'react';
import { useBoard } from '../context/BoardContext';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Pie, Bar, Line } from 'react-chartjs-2';
import { 
  CheckCircle2, 
  Hourglass, 
  CalendarRange, 
  Flame, 
  BarChart3, 
  PieChart as PieIcon, 
  LineChart as LineIcon,
  Sparkles
} from 'lucide-react';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const Analytics: React.FC = () => {
  const { boards, activities } = useBoard();
  const { theme } = useTheme();

  const isDark = theme === 'dark';

  // Compute metrics
  const dataMetrics = useMemo(() => {
    let total = 0;
    let backlog = 0;
    let todo = 0;
    let inProgress = 0;
    let review = 0;
    let completed = 0;

    let low = 0;
    let medium = 0;
    let high = 0;

    let overdue = 0;
    const todayStr = new Date().toISOString().split('T')[0];

    boards.forEach(board => {
      board.tasks.forEach(task => {
        total += 1;
        
        // Priority
        if (task.priority === 'low') low += 1;
        if (task.priority === 'medium') medium += 1;
        if (task.priority === 'high') high += 1;

        // Status
        if (task.status === 'backlog') backlog += 1;
        if (task.status === 'todo') todo += 1;
        if (task.status === 'in-progress') inProgress += 1;
        if (task.status === 'review') review += 1;
        if (task.status === 'completed') completed += 1;

        // Overdue
        if (task.status !== 'completed' && task.dueDate && task.dueDate < todayStr) {
          overdue += 1;
        }
      });
    });

    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    const activeTasks = total - completed;

    return {
      total,
      backlog,
      todo,
      inProgress,
      review,
      completed,
      low,
      medium,
      high,
      overdue,
      activeTasks,
      completionRate,
    };
  }, [boards]);

  // Group activities and tasks for live charts
  const weeklyData = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return {
        dateStr: d.toISOString().split('T')[0],
        dayName: days[d.getDay()],
        completedCount: 0,
        cumulativeCount: 0,
      };
    });

    // Populate completed counts from actual tasks
    boards.forEach(board => {
      board.tasks.forEach(task => {
        if (task.status === 'completed') {
          const completionLog = activities.find(
            log => log.taskId === task.id && log.action === 'moved' && log.details.includes('completed')
          );
          
          const completionDate = completionLog 
            ? completionLog.timestamp.split('T')[0] 
            : task.dueDate || task.createdAt.split('T')[0];

          const matchIndex = last7Days.findIndex(d => d.dateStr === completionDate);
          if (matchIndex !== -1) {
            last7Days[matchIndex].completedCount += 1;
          }
        }
      });
    });

    // Calculate cumulative count of completed tasks
    let totalCompleted = 0;
    
    // Count tasks completed before the start of this 7-day range
    boards.forEach(board => {
      board.tasks.forEach(task => {
        if (task.status === 'completed') {
          const completionLog = activities.find(
            log => log.taskId === task.id && log.action === 'moved' && log.details.includes('completed')
          );
          const completionDate = completionLog 
            ? completionLog.timestamp.split('T')[0] 
            : task.dueDate || task.createdAt.split('T')[0];
            
          if (completionDate < last7Days[0].dateStr) {
            totalCompleted += 1;
          }
        }
      });
    });

    last7Days.forEach(d => {
      totalCompleted += d.completedCount;
      d.cumulativeCount = totalCompleted;
    });

    return last7Days;
  }, [boards, activities]);

  // Chart styling constants based on light/dark mode
  const textColor = isDark ? '#9ca3af' : '#4b5563';
  const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';

  // 1. Pie Chart: Task Distribution
  const pieData = {
    labels: ['Backlog', 'To Do', 'In Progress', 'Review', 'Completed'],
    datasets: [
      {
        data: [
          dataMetrics.backlog,
          dataMetrics.todo,
          dataMetrics.inProgress,
          dataMetrics.review,
          dataMetrics.completed,
        ],
        backgroundColor: [
          'rgba(148, 163, 184, 0.7)', // Backlog - slate
          'rgba(79, 70, 229, 0.7)',  // Todo - indigo
          'rgba(245, 158, 11, 0.7)',  // In-progress - amber
          'rgba(37, 99, 235, 0.7)',   // Review - blue
          'rgba(16, 185, 129, 0.7)',  // Completed - emerald
        ],
        borderColor: isDark ? '#1e293b' : '#ffffff',
        borderWidth: 2,
      },
    ],
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: textColor,
          font: { family: 'Inter', size: 11 },
          padding: 15,
        },
      },
      tooltip: {
        backgroundColor: isDark ? '#0f172a' : '#ffffff',
        titleColor: isDark ? '#ffffff' : '#0f172a',
        bodyColor: textColor,
        borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
        borderWidth: 1,
      },
    },
  };

  // 2. Bar Chart: Priority Analysis
  const barData = {
    labels: ['Low Priority', 'Medium Priority', 'High Priority'],
    datasets: [
      {
        label: 'Task Count',
        data: [dataMetrics.low, dataMetrics.medium, dataMetrics.high],
        backgroundColor: [
          'rgba(16, 185, 129, 0.75)', // low - emerald
          'rgba(245, 158, 11, 0.75)', // medium - amber
          'rgba(239, 68, 68, 0.75)',  // high - red
        ],
        borderRadius: 8,
        borderWidth: 0,
        maxBarThickness: 35,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: isDark ? '#0f172a' : '#ffffff',
        titleColor: isDark ? '#ffffff' : '#0f172a',
        bodyColor: textColor,
        borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: textColor, font: { family: 'Inter' } },
      },
      y: {
        grid: { color: gridColor },
        ticks: { color: textColor, stepSize: 1 },
      },
    },
  };

  // 3. Line Chart: Weekly Productivity
  const lineData = {
    labels: weeklyData.map(d => d.dayName),
    datasets: [
      {
        label: 'Tasks Completed',
        data: weeklyData.map(d => d.completedCount),
        borderColor: '#7c3aed',
        backgroundColor: 'rgba(124, 58, 237, 0.05)',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#7c3aed',
        pointHoverRadius: 6,
      },
    ],
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: isDark ? '#0f172a' : '#ffffff',
        titleColor: isDark ? '#ffffff' : '#0f172a',
        bodyColor: textColor,
        borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: textColor, font: { family: 'Inter' } },
      },
      y: {
        grid: { color: gridColor },
        ticks: { color: textColor, stepSize: 1 },
      },
    },
  };

  // 4. Area Chart: Task Completion Trend
  const areaData = {
    labels: weeklyData.map(d => d.dateStr.split('-').slice(1).join('/')),
    datasets: [
      {
        label: 'Cumulative Progress',
        data: weeklyData.map(d => d.cumulativeCount),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.15)',
        tension: 0.35,
        fill: true,
        pointBackgroundColor: '#10b981',
      },
    ],
  };

  const areaOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: isDark ? '#0f172a' : '#ffffff',
        titleColor: isDark ? '#ffffff' : '#0f172a',
        bodyColor: textColor,
        borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: textColor, font: { family: 'Inter' } },
      },
      y: {
        grid: { color: gridColor },
        ticks: { color: textColor, stepSize: 2 },
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 100, damping: 15 } }
  };

  return (
    <motion.div
      initial="hidden"
      animate="show"
      variants={{ show: { transition: { staggerChildren: 0.05 } } }}
      className="space-y-8"
    >
      {/* STATS SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        
        {/* TOTAL TASKS */}
        <motion.div variants={cardVariants} className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/40 bg-white dark:bg-slate-900/40 backdrop-blur-lg flex items-center justify-between shadow-sm relative overflow-hidden group">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Tasks</span>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white font-display">{dataMetrics.total}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
            <BarChart3 className="w-5 h-5" />
          </div>
        </motion.div>

        {/* COMPLETED TASKS */}
        <motion.div variants={cardVariants} className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/40 bg-white dark:bg-slate-900/40 backdrop-blur-lg flex items-center justify-between shadow-sm relative overflow-hidden group">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Completed Tasks</span>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white font-display">{dataMetrics.completed}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </motion.div>

        {/* PENDING TASKS */}
        <motion.div variants={cardVariants} className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/40 bg-white dark:bg-slate-900/40 backdrop-blur-lg flex items-center justify-between shadow-sm relative overflow-hidden group">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Pending Tasks</span>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white font-display">{dataMetrics.activeTasks}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-500 flex items-center justify-center">
            <Hourglass className="w-5 h-5" />
          </div>
        </motion.div>

        {/* OVERDUE TASKS */}
        <motion.div variants={cardVariants} className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/40 bg-white dark:bg-slate-900/40 backdrop-blur-lg flex items-center justify-between shadow-sm relative overflow-hidden group">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Overdue Tasks</span>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white font-display text-red-500">{dataMetrics.overdue}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-500/10 text-red-500 flex items-center justify-center">
            <CalendarRange className="w-5 h-5" />
          </div>
        </motion.div>

        {/* PRODUCTIVITY RATING */}
        <motion.div variants={cardVariants} className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/40 bg-white dark:bg-slate-900/40 backdrop-blur-lg flex items-center justify-between shadow-sm relative overflow-hidden group">
          <div className="space-y-1">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Productivity Score</span>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white font-display text-violet-500">{dataMetrics.completionRate}%</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-500/10 text-violet-500 flex items-center justify-center">
            <Flame className="w-5 h-5" />
          </div>
        </motion.div>

      </div>

      {/* CHARTS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* PIE CHART: TASK DISTRIBUTION */}
        <motion.div variants={cardVariants} className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/40 bg-white dark:bg-slate-900/40 backdrop-blur-lg shadow-sm flex flex-col justify-between">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center mb-4">
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <PieIcon className="w-4 h-4 text-primary-500" />
              Task Status Distribution
            </h4>
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Status Flow</span>
          </div>
          <div className="h-64 relative">
            <Pie data={pieData} options={pieOptions} />
          </div>
        </motion.div>

        {/* BAR CHART: PRIORITY ANALYSIS */}
        <motion.div variants={cardVariants} className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/40 bg-white dark:bg-slate-900/40 backdrop-blur-lg shadow-sm flex flex-col justify-between">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center mb-4">
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-emerald-500" />
              Priority Analysis
            </h4>
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Task Weight</span>
          </div>
          <div className="h-64 relative">
            <Bar data={barData} options={barOptions} />
          </div>
        </motion.div>

        {/* LINE CHART: WEEKLY PRODUCTIVITY */}
        <motion.div variants={cardVariants} className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/40 bg-white dark:bg-slate-900/40 backdrop-blur-lg shadow-sm flex flex-col justify-between">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center mb-4">
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <LineIcon className="w-4 h-4 text-violet-500" />
              Weekly Productivity
            </h4>
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Completion velocity</span>
          </div>
          <div className="h-64 relative">
            <Line data={lineData} options={lineOptions} />
          </div>
        </motion.div>

        {/* AREA CHART: TASK COMPLETION TREND */}
        <motion.div variants={cardVariants} className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800/40 bg-white dark:bg-slate-900/40 backdrop-blur-lg shadow-sm flex flex-col justify-between">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center mb-4">
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Task Completion Trend
            </h4>
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Cumulative</span>
          </div>
          <div className="h-64 relative">
            <Line data={areaData} options={areaOptions} />
          </div>
        </motion.div>

      </div>
    </motion.div>
  );
};
