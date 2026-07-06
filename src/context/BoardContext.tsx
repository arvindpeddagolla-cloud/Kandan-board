import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Board, Task, TaskStatus, ActivityLog } from '../types';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { logActivity } from '../utils/activity';

interface BoardContextType {
  boards: Board[];
  activeBoardId: string | null;
  activeBoard: Board | null;
  activities: ActivityLog[];
  setActiveBoardId: (id: string) => void;
  addBoard: (name: string, description: string) => void;
  deleteBoard: (boardId: string) => void;
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  updateTask: (taskId: string, updatedFields: Partial<Task>) => void;
  deleteTask: (taskId: string) => void;
  moveTask: (taskId: string, targetStatus: TaskStatus, targetIndex?: number) => void;
  exportBoardToJSON: (boardId: string) => void;
  exportBoardToCSV: (boardId: string) => void;
  importWorkspaceData: (jsonData: string) => boolean;
  refreshActivities: () => void;
  
  // Modals visibility trigger helpers (for keyboard shortcuts)
  isAddTaskOpen: boolean;
  setAddTaskOpen: (open: boolean) => void;
  isAddBoardOpen: boolean;
  setAddBoardOpen: (open: boolean) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  focusSearchTrigger: boolean;
  setFocusSearchTrigger: (trigger: boolean) => void;
}

const BoardContext = createContext<BoardContextType | undefined>(undefined);

// Default sample data
const createSampleBoards = (_userId: string): Board[] => [
  {
    id: 'board-work',
    name: '🚀 BuildFlow Core Platform',
    description: 'Main product roadmap and release backlog for the BuildFlow Kanban SaaS app.',
    tasks: [
      {
        id: 'task-1',
        title: 'Draft SaaS landing page content',
        description: 'Write engaging copy for our marketing page targeting developers and agile project managers.',
        priority: 'medium',
        dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
        tags: ['Marketing', 'Copywriting'],
        assignedUser: 'Design Team',
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
        status: 'todo',
      },
      {
        id: 'task-2',
        title: 'Design database schema',
        description: 'Define relational schema for Users, Boards, Tasks, and ActivityLogs, optimizing queries.',
        priority: 'high',
        dueDate: new Date(Date.now() + 86400000 * 4).toISOString().split('T')[0],
        tags: ['Database', 'Backend'],
        assignedUser: 'Database Architect',
        createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
        status: 'in-progress',
      },
      {
        id: 'task-3',
        title: 'Set up Tailwind CSS & styling core',
        description: 'Initialize Tailwind, customize font families (Inter, Outfit), and define variables for glassmorphism.',
        priority: 'high',
        dueDate: new Date(Date.now() - 86400000).toISOString().split('T')[0], // Overdue task
        tags: ['Setup', 'Styling'],
        assignedUser: 'Frontend Lead',
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
        status: 'todo',
      },
      {
        id: 'task-4',
        title: 'Integrate DnD Kit for drag and drop',
        description: 'Configure SortableContext and custom sensors to allow fluid, lag-free dragging between columns.',
        priority: 'high',
        dueDate: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
        tags: ['Interactive', 'Library'],
        assignedUser: 'UX Engineer',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        status: 'in-progress',
      },
      {
        id: 'task-5',
        title: 'Auth system local storage sync',
        description: 'Write authentication context managing signup and login validations using Local Storage records.',
        priority: 'medium',
        dueDate: new Date(Date.now() + 86400000 * 6).toISOString().split('T')[0],
        tags: ['Auth', 'Storage'],
        assignedUser: 'Security Specialist',
        createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
        status: 'review',
      },
      {
        id: 'task-6',
        title: 'Project environment bootstrapping',
        description: 'Initialize Vite React project using TypeScript template and clean unused assets.',
        priority: 'low',
        dueDate: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
        tags: ['Setup'],
        assignedUser: 'DevOps Lead',
        createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
        status: 'completed',
      },
    ],
  },
  {
    id: 'board-study',
    name: '📚 CS Mastery Syllabus',
    description: 'Track coding challenges, documentation reviews, and academic courses.',
    tasks: [
      {
        id: 'study-1',
        title: 'Review React 19 documentation',
        description: 'Read the official React blog on Server Components, Actions, and compiler integration.',
        priority: 'high',
        dueDate: new Date(Date.now() + 86400000 * 1).toISOString().split('T')[0],
        tags: ['React', 'Frontend'],
        assignedUser: 'Self',
        createdAt: new Date().toISOString(),
        status: 'backlog',
      },
      {
        id: 'study-2',
        title: 'Practice 5 LeetCode dynamic programming questions',
        description: 'Focus on knapsack, LCS, and grid traversal problems with top-down memoization.',
        priority: 'medium',
        dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
        tags: ['Algorithms', 'Interview'],
        assignedUser: 'Self',
        createdAt: new Date().toISOString(),
        status: 'todo',
      },
    ],
  },
  {
    id: 'board-personal',
    name: '🏠 Lifestyle & Errands',
    description: 'Keep track of fitness goals, groceries, and personal development.',
    tasks: [
      {
        id: 'pers-1',
        title: 'Cardio & weight training session',
        description: '45 mins full body workout followed by core and active stretching.',
        priority: 'low',
        dueDate: new Date().toISOString().split('T')[0],
        tags: ['Fitness'],
        assignedUser: 'Self',
        createdAt: new Date().toISOString(),
        status: 'todo',
      },
    ],
  },
];

export const BoardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const { showSuccess, showError, showWarning } = useToast();

  const [boards, setBoards] = useState<Board[]>([]);
  const [activeBoardId, setActiveBoardId] = useState<string | null>(null);
  const [activities, setActivities] = useState<ActivityLog[]>([]);

  // Keyboard shortcut triggers
  const [isAddTaskOpen, setAddTaskOpen] = useState(false);
  const [isAddBoardOpen, setAddBoardOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [focusSearchTrigger, setFocusSearchTrigger] = useState(false);

  // Load activities helper
  const refreshActivities = useCallback(() => {
    const logsJson = localStorage.getItem('buildflow_activity_logs') || '[]';
    try {
      setActivities(JSON.parse(logsJson));
    } catch (e) {
      setActivities([]);
    }
  }, []);

  // Sync to custom activity event
  useEffect(() => {
    refreshActivities();
    window.addEventListener('buildflow_activity_logs_updated', refreshActivities);
    return () => {
      window.removeEventListener('buildflow_activity_logs_updated', refreshActivities);
    };
  }, [refreshActivities]);

  // Load Boards from Local Storage or default sample boards
  useEffect(() => {
    if (!currentUser) {
      setBoards([]);
      setActiveBoardId(null);
      return;
    }

    const key = `buildflow_boards_${currentUser.id}`;
    const savedBoards = localStorage.getItem(key);
    
    if (savedBoards) {
      try {
        const parsed = JSON.parse(savedBoards);
        setBoards(parsed);
        if (parsed.length > 0) {
          // Keep active board if it still exists, else default to first
          const savedActive = localStorage.getItem(`buildflow_active_board_${currentUser.id}`);
          if (savedActive && parsed.some((b: Board) => b.id === savedActive)) {
            setActiveBoardId(savedActive);
          } else {
            setActiveBoardId(parsed[0].id);
          }
        } else {
          setActiveBoardId(null);
        }
      } catch (e) {
        const defaults = createSampleBoards(currentUser.id);
        setBoards(defaults);
        localStorage.setItem(key, JSON.stringify(defaults));
        setActiveBoardId(defaults[0].id);
      }
    } else {
      const defaults = createSampleBoards(currentUser.id);
      setBoards(defaults);
      localStorage.setItem(key, JSON.stringify(defaults));
      setActiveBoardId(defaults[0].id);
    }
  }, [currentUser]);

  // Save boards to local storage whenever state updates
  useEffect(() => {
    if (currentUser && boards.length > 0) {
      const key = `buildflow_boards_${currentUser.id}`;
      localStorage.setItem(key, JSON.stringify(boards));
    }
  }, [boards, currentUser]);

  // Save active board ID
  useEffect(() => {
    if (currentUser && activeBoardId) {
      localStorage.setItem(`buildflow_active_board_${currentUser.id}`, activeBoardId);
    }
  }, [activeBoardId, currentUser]);

  const activeBoard = boards.find(b => b.id === activeBoardId) || null;

  // Add Board
  const addBoard = (name: string, description: string) => {
    if (!currentUser) return;
    const newBoard: Board = {
      id: 'board-' + Math.random().toString(36).substring(2, 9),
      name,
      description,
      tasks: [],
    };

    setBoards(prev => [...prev, newBoard]);
    setActiveBoardId(newBoard.id);
    showSuccess(`Board "${name}" created successfully!`);

    logActivity('created', `Created a new board: ${name}`, {
      boardId: newBoard.id,
      boardName: name,
      userId: currentUser.id,
      userName: currentUser.name,
    });
  };

  // Delete Board
  const deleteBoard = (boardId: string) => {
    if (!currentUser) return;
    const boardToDelete = boards.find(b => b.id === boardId);
    if (!boardToDelete) return;

    const remaining = boards.filter(b => b.id !== boardId);
    setBoards(remaining);

    if (activeBoardId === boardId) {
      if (remaining.length > 0) {
        setActiveBoardId(remaining[0].id);
      } else {
        setActiveBoardId(null);
      }
    }

    showSuccess(`Board "${boardToDelete.name}" deleted.`);

    logActivity('deleted', `Deleted board: ${boardToDelete.name}`, {
      boardId,
      boardName: boardToDelete.name,
      userId: currentUser.id,
      userName: currentUser.name,
    });
  };

  // Add Task to Active Board
  const addTask = (taskInput: Omit<Task, 'id' | 'createdAt'>) => {
    if (!currentUser || !activeBoardId) return;

    const newTask: Task = {
      ...taskInput,
      id: 'task-' + Math.random().toString(36).substring(2, 9),
      createdAt: new Date().toISOString(),
    };

    setBoards(prevBoards =>
      prevBoards.map(board => {
        if (board.id === activeBoardId) {
          return {
            ...board,
            tasks: [...board.tasks, newTask],
          };
        }
        return board;
      })
    );

    showSuccess(`Task "${newTask.title}" added to ${newTask.status.toUpperCase()}`);

    logActivity('created', `Added task "${newTask.title}" to column ${newTask.status}`, {
      boardId: activeBoardId,
      boardName: activeBoard?.name,
      taskId: newTask.id,
      taskTitle: newTask.title,
      userId: currentUser.id,
      userName: currentUser.name,
    });
  };

  // Update Task
  const updateTask = (taskId: string, updatedFields: Partial<Task>) => {
    if (!currentUser || !activeBoardId) return;

    let oldTitle = '';
    let newTitle = updatedFields.title || '';

    setBoards(prevBoards =>
      prevBoards.map(board => {
        if (board.id === activeBoardId) {
          const updatedTasks = board.tasks.map(task => {
            if (task.id === taskId) {
              oldTitle = task.title;
              return { ...task, ...updatedFields };
            }
            return task;
          });
          return { ...board, tasks: updatedTasks };
        }
        return board;
      })
    );

    showSuccess(`Task updated successfully.`);

    logActivity('edited', `Updated task "${newTitle || oldTitle}" details`, {
      boardId: activeBoardId,
      boardName: activeBoard?.name,
      taskId,
      taskTitle: newTitle || oldTitle,
      userId: currentUser.id,
      userName: currentUser.name,
    });
  };

  // Delete Task
  const deleteTask = (taskId: string) => {
    if (!currentUser || !activeBoardId) return;

    const taskToDelete = activeBoard?.tasks.find(t => t.id === taskId);
    if (!taskToDelete) return;

    setBoards(prevBoards =>
      prevBoards.map(board => {
        if (board.id === activeBoardId) {
          return {
            ...board,
            tasks: board.tasks.filter(t => t.id !== taskId),
          };
        }
        return board;
      })
    );

    showSuccess(`Task deleted.`);

    logActivity('deleted', `Deleted task "${taskToDelete.title}"`, {
      boardId: activeBoardId,
      boardName: activeBoard?.name,
      taskId,
      taskTitle: taskToDelete.title,
      userId: currentUser.id,
      userName: currentUser.name,
    });
  };

  // Move Task (Drag & Drop & Manual Status Change)
  const moveTask = (taskId: string, targetStatus: TaskStatus, targetIndex?: number) => {
    if (!currentUser || !activeBoardId || !activeBoard) return;

    const taskIndex = activeBoard.tasks.findIndex(t => t.id === taskId);
    if (taskIndex === -1) return;

    const task = activeBoard.tasks[taskIndex];
    const sourceStatus = task.status;

    setBoards(prevBoards =>
      prevBoards.map(board => {
        if (board.id === activeBoardId) {
          // Clone the tasks
          const list = [...board.tasks];
          const [movedTask] = list.splice(taskIndex, 1);
          
          // Update status
          movedTask.status = targetStatus;

          if (targetIndex !== undefined) {
            // Find relative insertion index in the filtered column list
            // For convenience, we can reconstruct the list by splitting and inserting
            const otherTasks = list.filter(t => t.status !== targetStatus);
            const columnTasks = list.filter(t => t.status === targetStatus);
            
            columnTasks.splice(targetIndex, 0, movedTask);
            
            return {
              ...board,
              tasks: [...otherTasks, ...columnTasks],
            };
          } else {
            // Just push to end of target status
            return {
              ...board,
              tasks: [...list, movedTask],
            };
          }
        }
        return board;
      })
    );

    if (sourceStatus !== targetStatus) {
      logActivity('moved', `Moved task "${task.title}" from ${sourceStatus} to ${targetStatus}`, {
        boardId: activeBoardId,
        boardName: activeBoard.name,
        taskId,
        taskTitle: task.title,
        userId: currentUser.id,
        userName: currentUser.name,
      });
    }
  };

  // Exports & Imports
  const exportBoardToJSON = (boardId: string) => {
    const board = boards.find(b => b.id === boardId);
    if (!board) return;

    const dataStr = JSON.stringify(board, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `${board.name.replace(/\s+/g, '-').toLowerCase()}-board.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showSuccess(`Board exported as JSON.`);
  };

  const exportBoardToCSV = (boardId: string) => {
    const board = boards.find(b => b.id === boardId);
    if (!board || board.tasks.length === 0) {
      showWarning("Cannot export an empty board.");
      return;
    }

    const headers = ['Task ID', 'Title', 'Description', 'Priority', 'Due Date', 'Tags', 'Assigned User', 'Status', 'Created At'];
    const rows = board.tasks.map(t => [
      t.id,
      `"${t.title.replace(/"/g, '""')}"`,
      `"${t.description.replace(/"/g, '""')}"`,
      t.priority,
      t.dueDate,
      `"${t.tags.join(',')}"`,
      `"${(t.assignedUser || '').replace(/"/g, '""')}"`,
      t.status,
      t.createdAt
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `${board.name.replace(/\s+/g, '-').toLowerCase()}-board.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showSuccess(`Board exported as CSV.`);
  };

  const importWorkspaceData = (jsonData: string): boolean => {
    if (!currentUser) return false;
    try {
      const parsed = JSON.parse(jsonData);
      // Basic schema check
      if (Array.isArray(parsed)) {
        // Assume array of boards
        setBoards(parsed);
        if (parsed.length > 0) setActiveBoardId(parsed[0].id);
      } else if (parsed && typeof parsed === 'object' && parsed.tasks) {
        // Assume single board
        setBoards(prev => {
          const exists = prev.some(b => b.id === parsed.id);
          if (exists) {
            return prev.map(b => (b.id === parsed.id ? parsed : b));
          }
          return [...prev, parsed];
        });
        setActiveBoardId(parsed.id);
      } else {
        return false;
      }
      showSuccess(`Workspace data imported successfully.`);
      return true;
    } catch (e) {
      showError(`Import failed. Invalid JSON structure.`);
      return false;
    }
  };

  // Keyboard shortcut listener integration
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      const isInputFocused = activeEl && (
        activeEl.tagName === 'INPUT' || 
        activeEl.tagName === 'TEXTAREA' || 
        activeEl.getAttribute('contenteditable') === 'true'
      );

      if (isInputFocused) return;

      // N -> New Task
      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setAddTaskOpen(true);
        showSuccess("Keyboard Shortcut: Opening Add Task Modal");
      }
      
      // B -> New Board
      if (e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setAddBoardOpen(true);
        showSuccess("Keyboard Shortcut: Opening New Board Modal");
      }

      // F -> Search Focus
      if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setFocusSearchTrigger(true);
        showSuccess("Keyboard Shortcut: Focusing Search");
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [showSuccess]);

  return (
    <BoardContext.Provider
      value={{
        boards,
        activeBoardId,
        activeBoard,
        activities,
        setActiveBoardId,
        addBoard,
        deleteBoard,
        addTask,
        updateTask,
        deleteTask,
        moveTask,
        exportBoardToJSON,
        exportBoardToCSV,
        importWorkspaceData,
        refreshActivities,
        
        isAddTaskOpen,
        setAddTaskOpen,
        isAddBoardOpen,
        setAddBoardOpen,
        searchQuery,
        setSearchQuery,
        focusSearchTrigger,
        setFocusSearchTrigger
      }}
    >
      {children}
    </BoardContext.Provider>
  );
};

export const useBoard = () => {
  const context = useContext(BoardContext);
  if (!context) {
    throw new Error('useBoard must be used within a BoardProvider');
  }
  return context;
};
