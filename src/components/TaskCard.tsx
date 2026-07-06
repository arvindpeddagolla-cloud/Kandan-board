import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Task, Priority } from '../types';
import { Calendar, Tag, AlertTriangle, Edit2, Trash2, UserCheck } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onEdit, onDelete }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
    zIndex: isDragging ? 50 : 1,
  };

  const getPriorityStyles = (p: Priority) => {
    switch (p) {
      case 'high':
        return 'text-red-500 bg-red-500/10 dark:text-red-400 dark:bg-red-500/20';
      case 'medium':
        return 'text-amber-500 bg-amber-500/10 dark:text-amber-400 dark:bg-amber-500/20';
      case 'low':
        return 'text-emerald-500 bg-emerald-500/10 dark:text-emerald-400 dark:bg-emerald-500/20';
      default:
        return 'text-slate-500 bg-slate-500/10';
    }
  };

  const isOverdue = () => {
    if (!task.dueDate || task.status === 'completed') return false;
    const today = new Date().toISOString().split('T')[0];
    return task.dueDate < today;
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/40 hover:border-primary-500/40 dark:hover:border-primary-500/45 hover:shadow-md dark:hover:shadow-primary-500/5 transition-all select-none`}
    >
      {/* DRAG HANDLE OVERLAY */}
      <div 
        {...attributes} 
        {...listeners} 
        className="absolute inset-0 cursor-grab active:cursor-grabbing rounded-2xl z-10" 
      />

      <div className="relative z-20 pointer-events-none">
        
        {/* CARD HEADER - PRIORITY & ACTIONS */}
        <div className="flex justify-between items-center mb-2">
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${getPriorityStyles(task.priority)}`}>
            {task.priority}
          </span>
          
          <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-auto">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(task);
              }}
              className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(task.id);
              }}
              className="p-1 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* TASK TITLE */}
        <h4 className="font-semibold text-slate-900 dark:text-white text-sm line-clamp-1 leading-snug group-hover:text-primary-500 dark:group-hover:text-primary-400 transition-colors duration-200">
          {task.title}
        </h4>

        {/* TASK DESCRIPTION */}
        <p className="text-slate-500 dark:text-slate-400 text-xs mt-1 line-clamp-2 leading-relaxed">
          {task.description || 'No description provided.'}
        </p>

        {/* TAGS */}
        {task.tags && task.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {task.tags.map((tag, idx) => (
              <span 
                key={idx} 
                className="inline-flex items-center gap-0.5 px-2 py-0.5 text-[9px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-md border border-slate-200/20"
              >
                <Tag className="w-2.5 h-2.5 opacity-60" />
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* CARD FOOTER - DUE DATE & ASSIGNEE */}
        <div className="flex justify-between items-center mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/60 text-[10px] text-slate-400 font-medium">
          
          {/* Due date status */}
          <div className={`flex items-center gap-1.5 ${isOverdue() ? 'text-red-500 font-bold dark:text-red-400' : ''}`}>
            {isOverdue() ? <AlertTriangle className="w-3 h-3 text-red-500 animate-pulse" /> : <Calendar className="w-3 h-3" />}
            <span>{task.dueDate ? formatDate(task.dueDate) : 'No due date'}</span>
          </div>

          {/* Assigned User */}
          {task.assignedUser && (
            <div className="flex items-center gap-1 text-slate-500 dark:text-slate-300">
              <UserCheck className="w-3 h-3 text-primary-500/80" />
              <span className="truncate max-w-[80px]">{task.assignedUser}</span>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
