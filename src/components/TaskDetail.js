import React, { useMemo } from 'react';
import TaskProgress from './TaskProgress';

const TaskDetail = ({ task, getStatusText, getStatusColor, getPriorityColor }) => {
  if (!task) {
    return (
      <div className="task-detail empty">
        <div className="empty-content">
          <div className="empty-icon">📋</div>
          <div className="empty-text">选择任务查看详情</div>
        </div>
      </div>
    );
  }

  const formatTime = (timeString) => {
    if (!timeString) return '--';
    const date = new Date(timeString);
    return date.toLocaleString('zh-CN');
  };

  const formatDuration = (startTime, endTime) => {
    if (!startTime) return '--';
    const start = new Date(startTime);
    const end = endTime ? new Date(endTime) : new Date();
    const diff = end - start;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}天 ${hours % 24}小时`;
    if (hours > 0) return `${hours}小时 ${minutes % 60}分钟`;
    return `${minutes}分钟`;
  };

  const sortedLogs = useMemo(() => {
    return [...task.logs].sort((a, b) => new Date(b.time) - new Date(a.time));
  }, [task.logs]);

  const getLogLevelIcon = (level) => {
    const icons = {
      info: 'ℹ️',
      warning: '⚠️',
      error: '❌',
      success: '✅'
    };
    return icons[level] || '📝';
  };

  const getLogLevelColor = (level) => {
    const colors = {
      info: 'var(--accent-blue)',
      warning: 'var(--warning-yellow)',
      error: 'var(--error-red)',
      success: 'var(--success-green)'
    };
    return colors[level] || 'var(--text-secondary)';
  };

  return (
    <div className="task-detail">
      <div className="task-detail-header">
        <div className="task-title">
          <h3>{task.name}</h3>
          <span
            className="status-badge"
            style={{ backgroundColor: getStatusColor(task.status) }}
          >
            {getStatusText(task.status)}
          </span>
        </div>
        <div className="task-description">{task.description}</div>
      </div>

      <div className="task-info-grid">
        <div className="info-item">
          <span className="info-label">目标集群</span>
          <span className="info-value">🖥️ {task.targetCluster}</span>
        </div>
        <div className="info-item">
          <span className="info-label">优先级</span>
          <span
            className="info-value"
            style={{ color: getPriorityColor(task.priority) }}
          >
            {task.priority === 'high' ? '🔴 高' : task.priority === 'medium' ? '🟡 中' : '🔵 低'}
          </span>
        </div>
        <div className="info-item">
          <span className="info-label">任务类型</span>
          <span className="info-value">
            {getTaskTypeIcon(task.type)} {getTaskTypeText(task.type)}
          </span>
        </div>
        <div className="info-item">
          <span className="info-label">进度</span>
          <div className="progress-detail">
            <TaskProgress progress={task.progress} status={task.status} />
          </div>
        </div>
        <div className="info-item">
          <span className="info-label">开始时间</span>
          <span className="info-value">{formatTime(task.startTime)}</span>
        </div>
        <div className="info-item">
          <span className="info-label">结束时间</span>
          <span className="info-value">{formatTime(task.endTime)}</span>
        </div>
        <div className="info-item">
          <span className="info-label">持续时间</span>
          <span className="info-value">{formatDuration(task.startTime, task.endTime)}</span>
        </div>
        <div className="info-item">
          <span className="info-label">日志数量</span>
          <span className="info-value">{task.logs.length} 条</span>
        </div>
      </div>

      <div className="task-actions">
        {task.status === 'running' && (
          <button className="action-btn warning">⏸️ 暂停</button>
        )}
        {task.status === 'pending' && (
          <button className="action-btn primary">▶️ 启动</button>
        )}
        {task.status === 'failed' && (
          <button className="action-btn primary">🔄 重试</button>
        )}
        <button className="action-btn secondary">📝 编辑</button>
        <button className="action-btn danger">🗑️ 删除</button>
      </div>

      <div className="task-logs">
        <div className="logs-header">
          <h4>执行日志</h4>
          <span className="logs-count">{task.logs.length} 条记录</span>
        </div>
        <div className="logs-content">
          {sortedLogs.length > 0 ? (
            sortedLogs.map((log, index) => (
              <div key={index} className="log-item">
                <div className="log-header">
                  <span className="log-time">{formatTime(log.time)}</span>
                  <span
                    className="log-level"
                    style={{ color: getLogLevelColor(log.level) }}
                  >
                    {getLogLevelIcon(log.level)} {log.level.toUpperCase()}
                  </span>
                </div>
                <div className="log-message">{log.message}</div>
              </div>
            ))
          ) : (
            <div className="empty-logs">
              <div className="empty-icon">📄</div>
              <div className="empty-text">暂无日志记录</div>
            </div>
          )}
        </div>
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

export default TaskDetail;