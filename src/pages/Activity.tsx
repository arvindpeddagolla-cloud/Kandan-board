import React, { useMemo } from 'react';
import { useBoard } from '../context/BoardContext';
import { motion } from 'framer-motion';
import { 
  PlusCircle, 
  Edit3, 
  Trash2, 
  Move, 
  Key, 
  History,
  Calendar,
  User,
  Trash
} from 'lucide-react';

export const Activity: React.FC = () => {
  const { activities, refreshActivities } = useBoard();

  const getActionStyles = (action: string) => {
    switch (action) {
      case 'created':
        return {
          icon: PlusCircle,
          color: 'text-emerald-500 bg-emerald-500/10 dark:bg-emerald-500/20 border-emerald-500/30',
        };
      case 'edited':
        return {
          icon: Edit3,
          color: 'text-blue-500 bg-blue-500/10 dark:bg-blue-500/20 border-blue-500/30',
        };
      case 'deleted':
        return {
          icon: Trash2,
          color: 'text-red-500 bg-red-500/10 dark:bg-red-500/20 border-red-500/30',
        };
      case 'moved':
        return {
          icon: Move,
          color: 'text-amber-500 bg-amber-500/10 dark:bg-amber-500/20 border-amber-500/30',
        };
      case 'auth':
        return {
          icon: Key,
          color: 'text-violet-500 bg-violet-500/10 dark:bg-violet-500/20 border-violet-500/30',
        };
      default:
        return {
          icon: History,
          color: 'text-slate-500 bg-slate-500/10 border-slate-500/30',
        };
    }
  };

  const handleClearHistory = () => {
    if (window.confirm("Are you sure you want to clear all activity logs? This cannot be undone.")) {
      localStorage.setItem('buildflow_activity_logs', '[]');
      refreshActivities();
    }
  };

  const formattedActivities = useMemo(() => {
    return activities.map(act => {
      const styles = getActionStyles(act.action);
      const date = new Date(act.timestamp);
      return {
        ...act,
        icon: styles.icon,
        colorClass: styles.color,
        formattedTime: date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
        formattedDate: date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
      };
    });
  }, [activities]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-3xl mx-auto space-y-6"
    >
      {/* Title Header */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white font-display">Timeline Activity Feed</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Audit log of board and task manipulations across your workspace.</p>
        </div>
        {activities.length > 0 && (
          <button
            onClick={handleClearHistory}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-500 border border-red-200 dark:border-red-950/40 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-colors"
          >
            <Trash className="w-3.5 h-3.5" />
            Clear Logs
          </button>
        )}
      </div>

      {/* TIMELINE LIST */}
      <div className="relative pl-6 space-y-6 border-l-2 border-slate-200/80 dark:border-slate-800/60 ml-3">
        {formattedActivities.length > 0 ? (
          formattedActivities.map((act, index) => {
            const Icon = act.icon;
            return (
              <motion.div
                key={act.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: Math.min(index * 0.05, 0.4) }}
                className="relative space-y-1.5"
              >
                {/* Timeline dot icon */}
                <div className={`absolute -left-[37px] top-0 w-8 h-8 rounded-full border-2 flex items-center justify-center bg-white dark:bg-slate-900 shadow-sm ${act.colorClass} shrink-0`}>
                  <Icon className="w-4 h-4" />
                </div>

                <div className="bg-white dark:bg-slate-900/40 border border-slate-200/60 dark:border-slate-800/40 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-slate-850 dark:text-slate-200 leading-normal">
                      {act.details}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-400 font-medium">
                      {act.userName && (
                        <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <User className="w-3 h-3 text-primary-500/80" />
                          {act.userName}
                        </span>
                      )}
                      {act.boardName && (
                        <span>Board: <span className="font-semibold text-slate-700 dark:text-slate-300">{act.boardName}</span></span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-semibold shrink-0 uppercase tracking-wider">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{act.formattedDate} at {act.formattedTime}</span>
                  </div>
                </div>
              </motion.div>
            );
          })
        ) : (
          <div className="text-center py-12 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
            <History className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 text-sm">No activity recorded yet.</p>
            <p className="text-[10px] text-slate-400 mt-1 uppercase font-semibold">Perform actions on your boards to see them logged here</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};
