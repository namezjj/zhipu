import React from 'react';

const HealthIndicator = ({ health, isRefreshing, lastRefresh, formatUptime, onRefresh }) => {
  if (!health) {
    return (
      <div className="health-indicator loading">
        <div className="loading-spinner">⏳</div>
      </div>
    );
  }

  const getHealthAnimation = () => {
    if (isRefreshing) return 'pulse';
    if (health.status === 'critical') return 'shake';
    if (health.status === 'warning') return 'glow';
    return 'steady';
  };

  return (
    <div className={`health-indicator ${health.status} ${getHealthAnimation()}`}>
      <div className="health-display">
        <div className="health-circle" style={{
          backgroundColor: health.color,
          boxShadow: `0 0 20px ${health.color}40`
        }}>
          <div className="health-icon">{health.icon}</div>
          <div className="health-percentage">{health.score}%</div>
        </div>
        <div className="health-info">
          <div className="health-title">系统健康度</div>
          <div className="health-status-text" style={{ color: health.color }}>
            {health.text}
          </div>
          <div className="health-details">
            <div className="refresh-info">
              {isRefreshing ? '🔄 刷新中...' : `🕐 ${formatUptime(lastRefresh)}`}
            </div>
            <button
              className="refresh-btn"
              onClick={onRefresh}
              disabled={isRefreshing}
              title="手动刷新"
            >
              {isRefreshing ? '⏳' : '🔄'}
            </button>
          </div>
        </div>
      </div>

      <div className="health-breakdown">
        <div className="breakdown-item">
          <span className="breakdown-label">严重问题</span>
          <span className="breakdown-value critical">
            {health.criticalConditions.length}
          </span>
        </div>
        <div className="breakdown-item">
          <span className="breakdown-label">警告</span>
          <span className="breakdown-value warning">
            {health.warningConditions.length}
          </span>
        </div>
        <div className="breakdown-item">
          <span className="breakdown-label">服务器</span>
          <span className="breakdown-value normal">
            5
          </span>
        </div>
      </div>

      <div className="health-trend">
        <div className="trend-title">健康趋势</div>
        <div className="trend-chart">
          {/* Simple trend visualization */}
          <div className="trend-bars">
            {[...Array(10)].map((_, i) => {
              const height = 20 + Math.random() * 60;
              const color = height > 70 ? 'var(--error-red)' :
                           height > 40 ? 'var(--warning-yellow)' : 'var(--success-green)';
              return (
                <div
                  key={i}
                  className="trend-bar"
                  style={{
                    height: `${height}%`,
                    backgroundColor: color,
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HealthIndicator;