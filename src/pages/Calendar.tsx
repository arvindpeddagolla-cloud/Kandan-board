import React, { useState, useMemo } from 'react';
import { useBoard } from '../context/BoardContext';
import type { Task } from '../types';
import { TaskModal } from '../components/TaskModal';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalIcon
} from 'lucide-react';

export const Calendar: React.FC = () => {
  const { boards, updateTask } = useBoard();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);

  // Collate all tasks from all boards
  const allTasks = useMemo(() => {
    const tasks: Task[] = [];
    boards.forEach(b => tasks.push(...b.tasks));
    return tasks;
  }, [boards]);

  // Navigate months
  const prevMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  // Month breakdown calculation
  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const prevMonthTotalDays = new Date(year, month, 0).getDate();

    const days: { dateStr: string; dayNum: number; isCurrentMonth: boolean; isToday: boolean }[] = [];

    const todayStr = new Date().toISOString().split('T')[0];

    // Padding from previous month
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const dayNum = prevMonthTotalDays - i;
      const m = month === 0 ? 11 : month - 1;
      const y = month === 0 ? year - 1 : year;
      const dateStr = `${y}-${(m + 1).toString().padStart(2, '0')}-${dayNum.toString().padStart(2, '0')}`;
      days.push({
        dateStr,
        dayNum,
        isCurrentMonth: false,
        isToday: dateStr === todayStr,
      });
    }

    // Days of current month
    for (let i = 1; i <= totalDays; i++) {
      const dateStr = `${year}-${(month + 1).toString().padStart(2, '0')}-${i.toString().padStart(2, '0')}`;
      days.push({
        dateStr,
        dayNum: i,
        isCurrentMonth: true,
        isToday: dateStr === todayStr,
      });
    }

    // Padding for next month to complete the 6-week grid (42 cells)
    const remainingCells = 42 - days.length;
    for (let i = 1; i <= remainingCells; i++) {
      const m = month === 11 ? 0 : month + 1;
      const y = month === 11 ? year + 1 : year;
      const dateStr = `${y}-${(m + 1).toString().padStart(2, '0')}-${i.toString().padStart(2, '0')}`;
      days.push({
        dateStr,
        dayNum: i,
        isCurrentMonth: false,
        isToday: dateStr === todayStr,
      });
    }

    return days;
  }, [currentDate]);

  const monthYearLabel = currentDate.toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });

  // Group tasks by due date
  const tasksByDate = useMemo(() => {
    const groups: Record<string, Task[]> = {};
    allTasks.forEach(task => {
      if (task.dueDate) {
        if (!groups[task.dueDate]) {
          groups[task.dueDate] = [];
        }
        groups[task.dueDate].push(task);
      }
    });
    return groups;
  }, [allTasks]);

  const getPriorityBorder = (priority: string) => {
    if (priority === 'high') return 'border-l-red-500';
    if (priority === 'medium') return 'border-l-amber-500';
    return 'border-l-emerald-500';
  };

  const handleSaveEditedTask = (taskData: Omit<Task, 'id' | 'createdAt'> & { id?: string }) => {
    if (taskData.id) {
      updateTask(taskData.id, taskData);
    }
    setTaskToEdit(null);
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      {/* HEADER CONTROL ACTIONS */}
      <div className="flex justify-between items-center pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <CalIcon className="w-5 h-5 text-primary-500" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white font-display">Calendar Schedule View</h2>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={prevMonth}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-bold text-sm text-slate-800 dark:text-slate-200 font-display select-none min-w-[120px] text-center">
            {monthYearLabel}
          </span>
          <button
            onClick={nextMonth}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* CALENDAR MONTH GRID */}
      <div className="flex-1 bg-white dark:bg-slate-900/40 border border-slate-200/85 dark:border-slate-800/40 rounded-3xl overflow-hidden flex flex-col shadow-sm">
        
        {/* Days of Week Headers */}
        <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-center text-xs font-bold text-slate-500 dark:text-slate-400 py-3">
          <div>Sun</div>
          <div>Mon</div>
          <div>Tue</div>
          <div>Wed</div>
          <div>Thu</div>
          <div>Fri</div>
          <div>Sat</div>
        </div>

        {/* Days cells */}
        <div className="flex-1 grid grid-cols-7 grid-rows-6 divide-x divide-y divide-slate-100 dark:divide-slate-850">
          {calendarDays.map((day, idx) => {
            const dayTasks = tasksByDate[day.dateStr] || [];
            
            return (
              <div
                key={idx}
                className={`p-2 flex flex-col justify-between min-h-[85px] transition-all relative ${
                  day.isCurrentMonth
                    ? 'bg-transparent text-slate-900 dark:text-slate-100'
                    : 'bg-slate-50/20 text-slate-400 dark:text-slate-600'
                } ${day.isToday ? 'bg-primary-500/5 dark:bg-primary-500/5 ring-1 ring-inset ring-primary-500/20' : ''}`}
              >
                {/* Date Number Label */}
                <div className="flex justify-between items-center mb-1.5">
                  <span className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                    day.isToday 
                      ? 'bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-sm'
                      : ''
                  }`}>
                    {day.dayNum}
                  </span>
                  
                  {dayTasks.length > 0 && (
                    <span className="text-[9px] font-extrabold text-slate-400">
                      {dayTasks.length} {dayTasks.length === 1 ? 'Task' : 'Tasks'}
                    </span>
                  )}
                </div>

                {/* Day tasks lists */}
                <div className="flex-1 overflow-y-auto space-y-1 pr-0.5">
                  {dayTasks.map(task => (
                    <div
                      key={task.id}
                      onClick={() => setTaskToEdit(task)}
                      className={`text-[9px] font-semibold py-1 px-1.5 rounded-md border-l-2 bg-slate-50 dark:bg-slate-800 border border-slate-200/55 dark:border-slate-700/60 truncate cursor-pointer hover:border-primary-500 hover:text-primary-500 dark:hover:text-primary-400 transition-all ${getPriorityBorder(task.priority)}`}
                      title={task.title}
                    >
                      {task.title}
                    </div>
                  ))}
                </div>

              </div>
            );
          })}
        </div>

      </div>

      {/* Task Modal for Editing when clicked */}
      <TaskModal
        isOpen={!!taskToEdit}
        onClose={() => setTaskToEdit(null)}
        onSave={handleSaveEditedTask}
        taskToEdit={taskToEdit}
      />
    </div>
  );
};
