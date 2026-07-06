import React, { useState, useMemo } from 'react';
import { useBoard } from '../context/BoardContext';
import type { Task, TaskStatus, Priority } from '../types';
import { TaskCard } from '../components/TaskCard';
import { TaskModal } from '../components/TaskModal';
import { DeleteConfirmationModal } from '../components/DeleteConfirmationModal';
import { BoardModal } from '../components/BoardModal';
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  closestCorners
} from '@dnd-kit/core';
import type {
  DragEndEvent,
  DragStartEvent
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import {
  Plus,
  Trash2,
  Filter,
  Calendar,
  ChevronDown,
  FileSpreadsheet,
  FileCode,
  FolderOpen
} from 'lucide-react';

const COLUMNS: { id: TaskStatus; title: string; color: string }[] = [
  { id: 'backlog', title: '💡 Backlog', color: 'border-t-slate-400 bg-slate-100/30 dark:bg-slate-900/10' },
  { id: 'todo', title: '📋 To Do', color: 'border-t-indigo-500 bg-indigo-50/10 dark:bg-indigo-500/5' },
  { id: 'in-progress', title: '⚡️ In Progress', color: 'border-t-amber-500 bg-amber-50/10 dark:bg-amber-500/5' },
  { id: 'review', title: '🔍 Review', color: 'border-t-blue-500 bg-blue-50/10 dark:bg-blue-500/5' },
  { id: 'completed', title: '✅ Completed', color: 'border-t-emerald-500 bg-emerald-50/10 dark:bg-emerald-500/5' },
];

export const Kanban: React.FC = () => {
  const {
    boards,
    activeBoardId,
    activeBoard,
    setActiveBoardId,
    deleteBoard,
    addTask,
    updateTask,
    deleteTask,
    moveTask,
    exportBoardToCSV,
    exportBoardToJSON,
    isAddTaskOpen,
    setAddTaskOpen,
    isAddBoardOpen,
    setAddBoardOpen,
    addBoard,
    searchQuery
  } = useBoard();


  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [taskToDeleteId, setTaskToDeleteId] = useState<string | null>(null);
  const [defaultColumnForNewTask, setDefaultColumnForNewTask] = useState<TaskStatus>('todo');
  const [isDeleteBoardOpen, setIsDeleteBoardOpen] = useState(false);

  // Filters State
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'week' | 'overdue'>('all');

  // Drag sensors configuration
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5, // permits clicking edit/delete buttons without triggering drag
      },
    })
  );

  // Filter and Search Tasks
  const filteredTasks = useMemo(() => {
    if (!activeBoard) return [];
    let list = [...activeBoard.tasks];

    // Search query matching title, description, or tags
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          (t.description && t.description.toLowerCase().includes(q)) ||
          t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    }

    // Priority filter
    if (priorityFilter !== 'all') {
      list = list.filter((t) => t.priority === priorityFilter);
    }

    // Due date filter
    if (dateFilter !== 'all') {
      const today = new Date().toISOString().split('T')[0];
      const nextWeek = new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0];

      list = list.filter((t) => {
        if (!t.dueDate) return false;
        if (dateFilter === 'today') return t.dueDate === today;
        if (dateFilter === 'overdue') return t.dueDate < today && t.status !== 'completed';
        if (dateFilter === 'week') return t.dueDate >= today && t.dueDate <= nextWeek;
        return true;
      });
    }

    return list;
  }, [activeBoard, searchQuery, priorityFilter, dateFilter]);

  // Group tasks by their column status
  const tasksByColumn = useMemo(() => {
    const grouped: Record<TaskStatus, Task[]> = {
      backlog: [],
      todo: [],
      'in-progress': [],
      review: [],
      completed: [],
    };
    filteredTasks.forEach((task) => {
      grouped[task.status].push(task);
    });
    return grouped;
  }, [filteredTasks]);

  // Drag Handlers
  const handleDragStart = (e: DragStartEvent) => {
    setActiveDragId(e.active.id as string);
  };

  const handleDragEnd = (e: DragEndEvent) => {
    setActiveDragId(null);
    const { active, over } = e;
    if (!over || !activeBoard) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Check if target is a column status container ID
    const isColumn = COLUMNS.some((col) => col.id === overId);

    if (isColumn) {
      moveTask(activeId, overId as TaskStatus);
    } else {
      // Dragged over another card. Locate target card container status & position
      const overTaskIndex = activeBoard.tasks.findIndex((t) => t.id === overId);
      if (overTaskIndex !== -1) {
        const overTask = activeBoard.tasks[overTaskIndex];
        
        // Find how many tasks of this status exist before it to derive relative index
        const statusTasks = activeBoard.tasks.filter((t) => t.status === overTask.status);
        const relativeIndex = statusTasks.findIndex((t) => t.id === overId);

        moveTask(activeId, overTask.status, relativeIndex);
      }
    }
  };

  const activeDraggedTask = useMemo(() => {
    if (!activeDragId || !activeBoard) return null;
    return activeBoard.tasks.find((t) => t.id === activeDragId) || null;
  }, [activeDragId, activeBoard]);

  const handleOpenAddTask = (status: TaskStatus) => {
    setDefaultColumnForNewTask(status);
    setAddTaskOpen(true);
  };

  const handleSaveTask = (taskData: Omit<Task, 'id' | 'createdAt'> & { id?: string }) => {
    if (taskData.id) {
      updateTask(taskData.id, taskData);
    } else {
      addTask(taskData);
    }
    setTaskToEdit(null);
  };

  const handleEditClick = (task: Task) => {
    setTaskToEdit(task);
    setAddTaskOpen(true);
  };

  const handleConfirmDeleteBoard = () => {
    if (activeBoardId) {
      deleteBoard(activeBoardId);
    }
    setIsDeleteBoardOpen(false);
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      {/* KANBAN BOARD HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800/40">
        
        {/* Board switcher and board manipulation actions */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <select
              value={activeBoardId || ''}
              onChange={(e) => setActiveBoardId(e.target.value)}
              className="pl-9 pr-8 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 appearance-none cursor-pointer"
            >
              {boards.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <FolderOpen className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-3 pointer-events-none" />
          </div>

          <button
            onClick={() => setAddBoardOpen(true)}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Create New Board"
          >
            <Plus className="w-4.5 h-4.5" />
          </button>

          {boards.length > 1 && (
            <button
              onClick={() => setIsDeleteBoardOpen(true)}
              className="p-2.5 rounded-xl border border-red-200 dark:border-red-950/40 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
              title="Delete Current Board"
            >
              <Trash2 className="w-4.5 h-4.5" />
            </button>
          )}
        </div>

        {/* Board Operations: Export & Filters */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Priority filter */}
          <div className="flex items-center gap-1 bg-white/50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-400 font-semibold mr-1">Priority:</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as Priority | 'all')}
              className="bg-transparent font-medium focus:outline-none cursor-pointer"
            >
              <option value="all">All</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          {/* Date filter */}
          <div className="flex items-center gap-1 bg-white/50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-400 font-semibold mr-1">Due Date:</span>
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value as any)}
              className="bg-transparent font-medium focus:outline-none cursor-pointer"
            >
              <option value="all">All Dates</option>
              <option value="today">Due Today</option>
              <option value="week">Due This Week</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>

          {/* Export Actions */}
          <div className="flex gap-2">
            <button
              onClick={() => activeBoardId && exportBoardToCSV(activeBoardId)}
              className="flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-500" />
              CSV
            </button>
            <button
              onClick={() => activeBoardId && exportBoardToJSON(activeBoardId)}
              className="flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
            >
              <FileCode className="w-3.5 h-3.5 text-blue-500" />
              JSON
            </button>
          </div>

        </div>

      </div>

      {/* DRAG AND DROP KANBAN BOARD VIEWS */}
      {activeBoard ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex-1 flex overflow-x-auto gap-4 pb-4 select-none min-h-[500px]">
            {COLUMNS.map((col) => {
              const colTasks = tasksByColumn[col.id];
              return (
                <div
                  key={col.id}
                  className={`w-72 shrink-0 flex flex-col h-[calc(100vh-290px)] rounded-2xl border border-slate-200/60 dark:border-slate-800/40 p-4 ${col.color}`}
                >
                  {/* Column Header */}
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 font-display flex items-center gap-2">
                      <span>{col.title}</span>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-200/50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-400">
                        {colTasks.length}
                      </span>
                    </h3>
                    <button
                      onClick={() => handleOpenAddTask(col.id)}
                      className="p-1 rounded-md text-slate-400 hover:text-primary-500 hover:bg-white dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Column Task Drop Zone / Sortable Context */}
                  <SortableContext
                    items={colTasks.map((t) => t.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div 
                      id={col.id} 
                      className="flex-1 overflow-y-auto space-y-3.5 min-h-[300px] pr-1.5"
                    >
                      {colTasks.length > 0 ? (
                        colTasks.map((task) => (
                          <TaskCard
                            key={task.id}
                            task={task}
                            onEdit={handleEditClick}
                            onDelete={(id) => setTaskToDeleteId(id)}
                          />
                        ))
                      ) : (
                        <div className="h-full flex items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-800/60 rounded-2xl p-4">
                          <p className="text-[10px] text-slate-400 text-center uppercase tracking-wider font-semibold">
                            Drag tasks here
                          </p>
                        </div>
                      )}
                    </div>
                  </SortableContext>
                </div>
              );
            })}
          </div>

          {/* DRAG OVERLAY MECHANICS FOR GORGEOUS FLOATING PREVIEW */}
          <DragOverlay>
            {activeDraggedTask ? (
              <div className="rotate-2 opacity-90 shadow-2xl scale-105 pointer-events-none">
                <TaskCard
                  task={activeDraggedTask}
                  onEdit={() => {}}
                  onDelete={() => {}}
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
          <p className="text-slate-500">No board selected. Please create one to begin.</p>
          <button
            onClick={() => setAddBoardOpen(true)}
            className="mt-4 flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-xl text-sm font-semibold hover:bg-primary-600 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Board
          </button>
        </div>
      )}

      {/* TASK CREATE & EDIT MODAL */}
      <TaskModal
        isOpen={isAddTaskOpen || !!taskToEdit}
        onClose={() => {
          setAddTaskOpen(false);
          setTaskToEdit(null);
        }}
        onSave={handleSaveTask}
        taskToEdit={taskToEdit}
        defaultStatus={defaultColumnForNewTask}
      />

      {/* TASK DELETE CONFIRMATION MODAL */}
      <DeleteConfirmationModal
        isOpen={!!taskToDeleteId}
        onClose={() => setTaskToDeleteId(null)}
        onConfirm={() => {
          if (taskToDeleteId) deleteTask(taskToDeleteId);
          setTaskToDeleteId(null);
        }}
      />

      {/* NEW BOARD MODAL */}
      <BoardModal
        isOpen={isAddBoardOpen}
        onClose={() => setAddBoardOpen(false)}
        onSave={addBoard}
      />

      {/* BOARD DELETE CONFIRMATION MODAL */}
      <DeleteConfirmationModal
        isOpen={isDeleteBoardOpen}
        onClose={() => setIsDeleteBoardOpen(false)}
        onConfirm={handleConfirmDeleteBoard}
        title="Delete Kanban Board"
        message={`Are you sure you want to delete the board "${activeBoard?.name}"? All associated tasks will be permanently removed. This action is irreversible.`}
      />
    </div>
  );
};
