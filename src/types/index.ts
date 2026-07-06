export type Priority = 'low' | 'medium' | 'high';

export type TaskStatus = 'backlog' | 'todo' | 'in-progress' | 'review' | 'completed';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string; // URL or emoji/icon code
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  dueDate: string;
  tags: string[];
  assignedUser?: string; // name or email of user
  createdAt: string;
  status: TaskStatus;
}

export interface Board {
  id: string;
  name: string;
  description: string;
  icon?: string; // Lucide icon name
  tasks: Task[];
}

export type ActivityAction = 'created' | 'edited' | 'deleted' | 'moved' | 'auth';

export interface ActivityLog {
  id: string;
  boardId?: string;
  boardName?: string;
  taskId?: string;
  taskTitle?: string;
  action: ActivityAction;
  details: string;
  timestamp: string;
  userId?: string;
  userName?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  message: string;
}
