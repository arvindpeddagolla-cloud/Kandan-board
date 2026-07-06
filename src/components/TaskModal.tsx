import React, { useState, useEffect } from 'react';
import type { Task, Priority, TaskStatus } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, AlertTriangle, User, Tag, PlusCircle } from 'lucide-react';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Omit<Task, 'id' | 'createdAt'> & { id?: string }) => void;
  taskToEdit?: Task | null;
  defaultStatus?: TaskStatus;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  onSave,
  taskToEdit,
  defaultStatus = 'todo',
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [assignedUser, setAssignedUser] = useState('');
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Sync state on taskToEdit changes
  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title);
      setDescription(taskToEdit.description);
      setPriority(taskToEdit.priority);
      setDueDate(taskToEdit.dueDate);
      setTagInput(taskToEdit.tags.join(', '));
      setAssignedUser(taskToEdit.assignedUser || '');
      setStatus(taskToEdit.status);
    } else {
      // Clear fields for new task
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDueDate('');
      setTagInput('');
      setAssignedUser('');
      setStatus(defaultStatus);
    }
    setErrors({});
  }, [taskToEdit, defaultStatus, isOpen]);

  const validate = () => {
    const temp: Record<string, string> = {};
    if (!title.trim()) temp.title = 'Title is required';
    if (!dueDate) temp.dueDate = 'Due Date is required';
    setErrors(temp);
    return Object.keys(temp).length === 0;
  };

  const handleFormSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    // Process tags
    const tags = tagInput
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t !== '');

    onSave({
      id: taskToEdit?.id,
      title,
      description,
      priority,
      dueDate,
      tags,
      assignedUser: assignedUser.trim() || undefined,
      status,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950"
          />

          {/* Modal Box */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl relative z-10 glass overflow-hidden"
          >
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold font-display text-slate-900 dark:text-white">
                {taskToEdit ? '✏️ Edit Task Details' : '➕ Create New Task'}
              </h3>
              <button
                onClick={onClose}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSave} className="space-y-4">
              {/* Task Title */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wider uppercase">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Review Tailwind Configuration..."
                  className={`w-full px-4 py-2.5 rounded-xl border bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all ${
                    errors.title ? 'border-red-500 ring-2 ring-red-500/10' : 'border-slate-200 dark:border-slate-800'
                  }`}
                />
                {errors.title && <p className="text-xs text-red-500 font-medium">{errors.title}</p>}
              </div>

              {/* Task Description */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wider uppercase">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Details and implementation steps..."
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                />
              </div>

              {/* Grid: Priority & Due Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Priority Selection */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wider uppercase flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Priority)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                  >
                    <option value="low" className="text-slate-900 dark:text-slate-950">Low</option>
                    <option value="medium" className="text-slate-900 dark:text-slate-950">Medium</option>
                    <option value="high" className="text-slate-900 dark:text-slate-950">High</option>
                  </select>
                </div>

                {/* Due Date */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wider uppercase flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className={`w-full px-4 py-2.5 rounded-xl border bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all ${
                      errors.dueDate ? 'border-red-500 ring-2 ring-red-500/10' : 'border-slate-200 dark:border-slate-800'
                    }`}
                  />
                  {errors.dueDate && <p className="text-xs text-red-500 font-medium">{errors.dueDate}</p>}
                </div>
              </div>

              {/* Grid: Assignee & Tags */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Assigned User */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wider uppercase flex items-center gap-1">
                    <User className="w-3.5 h-3.5" />
                    Assigned User
                  </label>
                  <input
                    type="text"
                    value={assignedUser}
                    onChange={(e) => setAssignedUser(e.target.value)}
                    placeholder="e.g. Frontend Team"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                  />
                </div>

                {/* Tags input */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wider uppercase flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5" />
                    Tags
                  </label>
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    placeholder="e.g. Design, Frontend"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                  />
                  <p className="text-[10px] text-slate-400">Separate values with commas.</p>
                </div>
              </div>

              {/* Status input (Shown only during edits) */}
              {taskToEdit && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wider uppercase">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as TaskStatus)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                  >
                    <option value="backlog" className="text-slate-950">Backlog</option>
                    <option value="todo" className="text-slate-950">To Do</option>
                    <option value="in-progress" className="text-slate-950">In Progress</option>
                    <option value="review" className="text-slate-950">Review</option>
                    <option value="completed" className="text-slate-950">Completed</option>
                  </select>
                </div>
              )}

              {/* Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800/60">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-primary-500 to-accent-500 hover:from-primary-600 hover:to-accent-600 shadow-md shadow-primary-500/25 transition-all flex items-center gap-1.5"
                >
                  <PlusCircle className="w-4 h-4" />
                  {taskToEdit ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
