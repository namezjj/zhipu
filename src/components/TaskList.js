import React, { useMemo } from 'react';
import TaskProgress from './TaskProgress';

const TaskList = ({ tasks, selectedTask, onTaskSelect, getStatusText, getStatusColor, getPriorityColor }) => {
  const sortedTasks = useMemo(() => {
    return [...tasks].sort((a, b) => {
      // Sort by priority first, then by status
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      const statusOrder = { running: 0, pending: 1, failed: 2, completed: 3 };

      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }

      return statusOrder[a.status] - statusOrder[b.status];
    });
  }, [tasks]);

  const formatTime = (timeString) => {
    if (!timeString) return '--';
    const date = new Date(timeString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);

    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}小时前`;
    return `${Math.floor(minutes / 1440)}天前`;
  };

  return (
    <div className="task-list">
      <div className="task-list-header">
        <h3>任务列表</h3>
        <div className="task-stats">
          <span className="stat-item">
            <span className="stat-label">总计:</span>
            <span className="stat-value">{tasks.length}</span>
          </span>
          <span className="stat-item running">
            <span className="stat-label">运行中:</span>
            <span className="stat-value">{tasks.filter(t => t.status === 'running').length}</span>
          </span>
        </div>
      </div>

      <div className="task-list-content">
        {sortedTasks.map(task => (
          <div
            key={task.id}
            className={`task-item ${selectedTask?.id === task.id ? 'selected' : ''} ${task.status}`}
            onClick={() => onTaskSelect(task)}
          >
            <div className="task-header">
              <div className="task-main-info">
                <h4 className="task-name">{task.name}</h4>
                <div className="task-meta">
                  <span className="task-cluster" title={`目标集群: ${task.targetCluster}`}>
                    🖥️ {task.targetCluster}
                  </span>
                  <span
                    className="task-priority"
                    style={{ color: getPriorityColor(task.priority) }}
                    title={`优先级: ${task.priority}`}
                  >
                    {task.priority === 'high' ? '🔴' : task.priority === 'medium' ? '🟡' : '🔵'}
                  </span>
                </div>
              </div>
              <div className="task-status">
                <span
                  className="status-badge"
                  style={{ backgroundColor: getStatusColor(task.status) }}
                >
                  {getStatusText(task.status)}
                </span>
              </div>
            </div>

            <div className="task-progress-container">
              <TaskProgress progress={task.progress} status={task.status} />
            </div>

            <div className="task-footer">
              <span className="task-time">
                {task.startTime ? `开始: ${formatTime(task.startTime)}` : '等待中'}
              </span>
              <span className="task-type">
                {getTaskTypeIcon(task.type)} {getTaskTypeText(task.type)}
              </span>
            </div>
          </div>
        ))}

        {tasks.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <div className="empty-text">暂无任务</div>
          </div>
        )}
      </div>
    </div>
  );
};

const getTaskTypeIcon = (type) => {
  const icons = {
    backup: '💾',
    deployment: '🚀',
    monitoring: '📊',
    cleanup: '🧹',
    testing: '🧪',
  };
  return icons[type] || '📝';
};

const getTaskTypeText = (type) => {
  const texts = {
    backup: '备份',
    deployment: '部署',
    monitoring: '监控',
    cleanup: '清理',
    testing: '测试',
  };
  return texts[type] || type;
};

export default TaskList;