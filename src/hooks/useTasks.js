import { useState, useEffect, useCallback } from 'react';
import { useDataStream as useDataStreamContext } from '../context/AppContext';

const mockTasks = [
  {
    id: 1,
    name: '数据库备份任务',
    targetCluster: 'Cluster-A',
    status: 'running',
    progress: 75,
    priority: 'high',
    startTime: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    endTime: null,
    description: '定期备份主数据库到远程存储',
    type: 'backup',
    logs: [
      { time: new Date(Date.now() - 1000 * 60 * 2).toISOString(), level: 'info', message: '开始数据库备份' },
      { time: new Date(Date.now() - 1000 * 60 * 1).toISOString(), level: 'info', message: '备份数据: 2.3GB' },
      { time: new Date(Date.now() - 1000 * 30).toISOString(), level: 'warning', message: '备份速度较慢' },
    ]
  },
  {
    id: 2,
    name: '应用部署',
    targetCluster: 'Cluster-B',
    status: 'completed',
    progress: 100,
    priority: 'medium',
    startTime: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    endTime: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    description: '部署最新版本应用到生产环境',
    type: 'deployment',
    logs: [
      { time: new Date(Date.now() - 1000 * 60 * 120).toISOString(), level: 'info', message: '开始部署应用' },
      { time: new Date(Date.now() - 1000 * 60 * 100).toISOString(), level: 'info', message: '代码编译完成' },
      { time: new Date(Date.now() - 1000 * 60 * 80).toISOString(), level: 'info', message: '容器构建完成' },
      { time: new Date(Date.now() - 1000 * 60 * 60).toISOString(), level: 'success', message: '部署成功' },
    ]
  },
  {
    id: 3,
    name: '系统监控检查',
    targetCluster: 'Cluster-C',
    status: 'pending',
    progress: 0,
    priority: 'low',
    startTime: null,
    endTime: null,
    description: '检查系统健康状态和性能指标',
    type: 'monitoring',
    logs: []
  },
  {
    id: 4,
    name: '日志清理任务',
    targetCluster: 'Cluster-A',
    status: 'failed',
    progress: 45,
    priority: 'high',
    startTime: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    endTime: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    description: '清理过期日志文件释放存储空间',
    type: 'cleanup',
    logs: [
      { time: new Date(Date.now() - 1000 * 60 * 15).toISOString(), level: 'info', message: '开始清理日志' },
      { time: new Date(Date.now() - 1000 * 60 * 10).toISOString(), level: 'info', message: '已清理: 1.2GB' },
      { time: new Date(Date.now() - 1000 * 60 * 5).toISOString(), level: 'error', message: '权限不足，无法删除系统日志' },
    ]
  },
  {
    id: 5,
    name: '性能测试',
    targetCluster: 'Cluster-B',
    status: 'running',
    progress: 30,
    priority: 'medium',
    startTime: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    endTime: null,
    description: '执行负载测试和性能基准测试',
    type: 'testing',
    logs: [
      { time: new Date(Date.now() - 1000 * 60 * 45).toISOString(), level: 'info', message: '开始性能测试' },
      { time: new Date(Date.now() - 1000 * 60 * 30).toISOString(), level: 'info', message: '配置测试参数' },
      { time: new Date(Date.now() - 1000 * 60 * 15).toISOString(), level: 'info', message: '正在执行压力测试' },
    ]
  },
];

const mockAlerts = [
  {
    id: 1,
    taskId: 4,
    taskName: '日志清理任务',
    type: 'error',
    message: '权限不足，无法删除系统日志',
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    severity: 'critical',
    resolved: false,
  },
  {
    id: 2,
    taskId: 1,
    taskName: '数据库备份任务',
    type: 'warning',
    message: '备份速度较慢，预计延迟30分钟',
    timestamp: new Date(Date.now() - 1000 * 30).toISOString(),
    severity: 'warning',
    resolved: false,
  },
  {
    id: 3,
    taskId: 2,
    taskName: '应用部署',
    type: 'success',
    message: '应用部署成功，所有服务正常运行',
    timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    severity: 'info',
    resolved: true,
  },
  {
    id: 4,
    taskId: 5,
    taskName: '性能测试',
    type: 'warning',
    message: '检测到高内存使用率',
    timestamp: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
    severity: 'warning',
    resolved: false,
  },
];

export const useTasks = () => {
  const [tasks, setTasks] = useState(mockTasks);
  const [alerts, setAlerts] = useState(mockAlerts);
  const [selectedTask, setSelectedTask] = useState(null);
  const [filter, setFilter] = useState('all'); // all, running, completed, failed, pending

  // Get global search term and refresh state
  const { dataStream } = useDataStreamContext();
  const { searchTerm, forceRefresh } = dataStream;

  const filteredTasks = useCallback(() => {
    let filtered = tasks;

    // Apply status filter
    if (filter !== 'all') {
      filtered = filtered.filter(task => task.status === filter);
    }

    // Apply search filter
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(task =>
        task.name.toLowerCase().includes(searchLower) ||
        task.targetCluster.toLowerCase().includes(searchLower) ||
        task.description.toLowerCase().includes(searchLower) ||
        task.type.toLowerCase().includes(searchLower)
      );
    }

    return filtered;
  }, [tasks, filter, searchTerm]);

  const updateTaskProgress = useCallback((taskId, progress) => {
    setTasks(prev => prev.map(task =>
      task.id === taskId ? { ...task, progress } : task
    ));
  }, []);

  const updateTaskStatus = useCallback((taskId, status, endTime = null) => {
    setTasks(prev => prev.map(task =>
      task.id === taskId ? {
        ...task,
        status,
        endTime: endTime || new Date().toISOString(),
        progress: status === 'completed' ? 100 : progress
      } : task
    ));

    // Generate alert for status changes
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      const newAlert = {
        id: alerts.length + 1,
        taskId,
        taskName: task.name,
        type: status === 'completed' ? 'success' : status === 'failed' ? 'error' : 'info',
        message: `任务状态更新为: ${getStatusText(status)}`,
        timestamp: new Date().toISOString(),
        severity: status === 'failed' ? 'critical' : 'info',
        resolved: false,
      };
      setAlerts(prev => [newAlert, ...prev]);
    }
  }, [tasks, alerts]);

  const addTaskLog = useCallback((taskId, level, message) => {
    setTasks(prev => prev.map(task =>
      task.id === taskId ? {
        ...task,
        logs: [
          ...task.logs,
          {
            time: new Date().toISOString(),
            level,
            message
          }
        ]
      } : task
    ));
  }, []);

  const getStatusText = (status) => {
    const statusMap = {
      running: '运行中',
      completed: '已完成',
      failed: '失败',
      pending: '等待中'
    };
    return statusMap[status] || status;
  };

  const getStatusColor = (status) => {
    const colorMap = {
      running: 'var(--warning-yellow)',
      completed: 'var(--success-green)',
      failed: 'var(--error-red)',
      pending: 'var(--text-secondary)'
    };
    return colorMap[status] || 'var(--text-secondary)';
  };

  const getPriorityColor = (priority) => {
    const colorMap = {
      high: 'var(--error-red)',
      medium: 'var(--warning-yellow)',
      low: 'var(--accent-blue)'
    };
    return colorMap[priority] || 'var(--text-secondary)';
  };

  const getSeverityColor = (severity) => {
    const colorMap = {
      critical: 'var(--error-red)',
      warning: 'var(--warning-yellow)',
      info: 'var(--accent-blue)'
    };
    return colorMap[severity] || 'var(--text-secondary)';
  };

  // Complete data reset function
  const resetTasksData = useCallback(() => {
    // Reset all tasks to initial state
    setTasks(mockTasks);
    setAlerts(mockAlerts);
    setSelectedTask(null);
    setFilter('all');
  }, []);

  // Watch for force refresh events (works even when paused)
  useEffect(() => {
    if (!forceRefresh) return;

    const now = Date.now();
    const timeSinceRefresh = now - forceRefresh;

    // If refresh was just triggered (within 1000ms), execute data reset
    if (timeSinceRefresh < 1000) {
      resetTasksData();
    }
  }, [forceRefresh, resetTasksData]);

  // Simulate task progress updates - respect global pause state
  useEffect(() => {
    if (!dataStream.isRunning) return; // Don't update when paused

    const interval = setInterval(() => {
      setTasks(prev => prev.map(task => {
        if (task.status === 'running' && task.progress < 100) {
          const increment = Math.random() * 5;
          const newProgress = Math.min(100, task.progress + increment);

          // Check if task should complete
          if (newProgress >= 100) {
            setTimeout(() => {
              updateTaskStatus(task.id, 'completed');
            }, 1000);
          }

          // Random chance to fail
          if (Math.random() < 0.001) {
            setTimeout(() => {
              updateTaskStatus(task.id, 'failed');
              addTaskLog(task.id, 'error', '任务执行失败');
            }, 1000);
          }

          return { ...task, progress: newProgress };
        }
        return task;
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, [updateTaskStatus, addTaskLog, dataStream.isRunning]);

  return {
    tasks: filteredTasks(),
    alerts,
    selectedTask,
    setSelectedTask,
    filter,
    setFilter,
    updateTaskProgress,
    updateTaskStatus,
    addTaskLog,
    getStatusText,
    getStatusColor,
    getPriorityColor,
    getSeverityColor,
  };
};