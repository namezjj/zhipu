import React, { useMemo } from 'react';

const AlertList = ({ alerts, getSeverityColor }) => {
  const sortedAlerts = useMemo(() => {
    return [...alerts].sort((a, b) => {
      // Sort by severity first, then by timestamp
      const severityOrder = { critical: 0, warning: 1, info: 2 };
      if (severityOrder[a.severity] !== severityOrder[b.severity]) {
        return severityOrder[a.severity] - severityOrder[b.severity];
      }
      return new Date(b.timestamp) - new Date(a.timestamp);
    }).slice(0, 10); // Show only latest 10 alerts
  }, [alerts]);

  const formatTime = (timeString) => {
    const date = new Date(timeString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);

    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}小时前`;
    return `${Math.floor(minutes / 1440)}天前`;
  };

  const getSeverityIcon = (severity) => {
    const icons = {
      critical: '🚨',
      warning: '⚠️',
      info: 'ℹ️'
    };
    return icons[severity] || '📢';
  };

  const getSeverityText = (severity) => {
    const texts = {
      critical: '严重',
      warning: '警告',
      info: '信息'
    };
    return texts[severity] || severity;
  };

  return (
    <div className="alert-list">
      <div className="alert-list-header">
        <h3>异常告警</h3>
        <div className="alert-stats">
          <span className="stat-item critical">
            <span className="stat-value">{alerts.filter(a => a.severity === 'critical').length}</span>
          </span>
          <span className="stat-item warning">
            <span className="stat-value">{alerts.filter(a => a.severity === 'warning').length}</span>
          </span>
        </div>
      </div>

      <div className="alert-list-content">
        {sortedAlerts.map(alert => (
          <div
            key={alert.id}
            className={`alert-item ${alert.severity} ${alert.resolved ? 'resolved' : ''}`}
          >
            <div className="alert-header">
              <div className="alert-main">
                <div className="alert-severity">
                  <span className="severity-icon">{getSeverityIcon(alert.severity)}</span>
                  <span
                    className="severity-text"
                    style={{ color: getSeverityColor(alert.severity) }}
                  >
                    {getSeverityText(alert.severity)}
                  </span>
                </div>
                <div className="alert-time">{formatTime(alert.timestamp)}</div>
              </div>
              {alert.resolved && (
                <span className="resolved-badge">✅ 已解决</span>
              )}
            </div>

            <div className="alert-content">
              <div className="alert-task">{alert.taskName}</div>
              <div className="alert-message">{alert.message}</div>
            </div>

            <div className="alert-footer">
              <span className="alert-type">{alert.type}</span>
              <button className="alert-action">
                {alert.resolved ? '查看详情' : '处理'}
              </button>
            </div>
          </div>
        ))}

        {alerts.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">✅</div>
            <div className="empty-text">暂无告警</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AlertList;