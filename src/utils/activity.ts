import type { ActivityLog, ActivityAction } from '../types';

export const logActivity = (
  action: ActivityAction,
  details: string,
  extra?: { 
    boardId?: string; 
    boardName?: string; 
    taskId?: string; 
    taskTitle?: string; 
    userId?: string; 
    userName?: string; 
  }
): ActivityLog => {
  const logsJson = localStorage.getItem('buildflow_activity_logs') || '[]';
  let logs: ActivityLog[] = [];
  try {
    logs = JSON.parse(logsJson);
  } catch (e) {
    logs = [];
  }
  
  const newLog: ActivityLog = {
    id: Math.random().toString(36).substring(2, 9),
    action,
    details,
    timestamp: new Date().toISOString(),
    ...extra
  };

  // Keep a maximum of 100 logs to prevent Local Storage bloat
  const updatedLogs = [newLog, ...logs].slice(0, 100);
  localStorage.setItem('buildflow_activity_logs', JSON.stringify(updatedLogs));
  
  // Dispatch a custom event to notify other contexts or components that logs have changed
  window.dispatchEvent(new Event('buildflow_activity_logs_updated'));
  
  return newLog;
};
