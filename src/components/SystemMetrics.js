import React from 'react';

const SystemMetrics = ({ metrics, health, getMetricColor, getLoadBalanceColor }) => {
  if (!metrics || !health) {
    return (
      <div className="system-metrics loading">
        <div className="loading-text">加载系统指标...</div>
      </div>
    );
  }

  const { systemMetrics, loadBalance } = metrics;

  const formatNetworkSpeed = (speed) => {
    if (speed >= 1000) {
      return `${(speed / 1000).toFixed(1)} Gbps`;
    }
    return `${speed} Mbps`;
  };

  const getMetricIcon = (type) => {
    const icons = {
      cpu: '🖥️',
      memory: '💾',
      disk: '💿',
      network: '🌐',
      load: '⚖️',
    };
    return icons[type] || '📊';
  };

  return (
    <div className="system-metrics">
      <div className="metrics-header">
        <h3>系统指标</h3>
        <div className="health-indicator">
          <div className="health-score" style={{ color: health.color }}>
            {health.icon} {health.score}%
          </div>
          <div className="health-status" style={{ backgroundColor: health.color }}>
            {health.text}
          </div>
        </div>
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-icon">{getMetricIcon('cpu')}</span>
            <span className="metric-label">CPU</span>
          </div>
          <div className="metric-value" style={{ color: getMetricColor(systemMetrics.cpu, 'cpu') }}>
            {systemMetrics.cpu}%
          </div>
          <div className="metric-bar">
            <div
              className="metric-fill"
              style={{
                width: `${systemMetrics.cpu}%`,
                backgroundColor: getMetricColor(systemMetrics.cpu, 'cpu'),
              }}
            />
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-icon">{getMetricIcon('memory')}</span>
            <span className="metric-label">内存</span>
          </div>
          <div className="metric-value" style={{ color: getMetricColor(systemMetrics.memory, 'memory') }}>
            {systemMetrics.memory}%
          </div>
          <div className="metric-bar">
            <div
              className="metric-fill"
              style={{
                width: `${systemMetrics.memory}%`,
                backgroundColor: getMetricColor(systemMetrics.memory, 'memory'),
              }}
            />
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-icon">{getMetricIcon('disk')}</span>
            <span className="metric-label">磁盘</span>
          </div>
          <div className="metric-value" style={{ color: getMetricColor(systemMetrics.disk, 'disk') }}>
            {systemMetrics.disk}%
          </div>
          <div className="metric-bar">
            <div
              className="metric-fill"
              style={{
                width: `${systemMetrics.disk}%`,
                backgroundColor: getMetricColor(systemMetrics.disk, 'disk'),
              }}
            />
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-icon">{getMetricIcon('network')}</span>
            <span className="metric-label">网络I/O</span>
          </div>
          <div className="metric-value network">
            <div className="network-direction">
              <span className="direction-label">入:</span>
              <span>{formatNetworkSpeed(systemMetrics.netIn)}</span>
            </div>
            <div className="network-direction">
              <span className="direction-label">出:</span>
              <span>{formatNetworkSpeed(systemMetrics.netOut)}</span>
            </div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <span className="metric-icon">{getMetricIcon('load')}</span>
            <span className="metric-label">平均负载</span>
          </div>
          <div className="metric-value load" style={{ color: getMetricColor(systemMetrics.load1m, 'load') }}>
            {systemMetrics.load1m}
          </div>
          <div className="load-details">
            <span className="load-period">1分钟</span>
          </div>
        </div>
      </div>

      <div className="load-balance-section">
        <h4>负载均衡摘要</h4>
        <div className="balance-metrics">
          <div className="balance-item">
            <span className="balance-label">入站分布</span>
            <div className="balance-value">
              <span style={{ color: getLoadBalanceColor(loadBalance.netInRatio) }}>
                {loadBalance.netInRatio.toFixed(1)}:1
              </span>
              <span className="balance-range">
                ({loadBalance.minNetIn}-{loadBalance.maxNetIn} Mbps)
              </span>
            </div>
            <div className="balance-status">
              {loadBalance.netInRatio > 3 ? '⚠️ 不均衡' : '✅ 均衡'}
            </div>
          </div>

          <div className="balance-item">
            <span className="balance-label">出站分布</span>
            <div className="balance-value">
              <span style={{ color: getLoadBalanceColor(loadBalance.netOutRatio) }}>
                {loadBalance.netOutRatio.toFixed(1)}:1
              </span>
              <span className="balance-range">
                ({loadBalance.minNetOut}-{loadBalance.maxNetOut} Mbps)
              </span>
            </div>
            <div className="balance-status">
              {loadBalance.netOutRatio > 3 ? '⚠️ 不均衡' : '✅ 均衡'}
            </div>
          </div>
        </div>
      </div>

      {(health.criticalConditions.length > 0 || health.warningConditions.length > 0) && (
        <div className="health-issues">
          <h4>健康问题</h4>
          <div className="issues-list">
            {health.criticalConditions.map((condition, index) => (
              <div key={index} className="issue-item critical">
                <span className="issue-icon">🚨</span>
                <span className="issue-text">{condition}</span>
              </div>
            ))}
            {health.warningConditions.map((condition, index) => (
              <div key={index} className="issue-item warning">
                <span className="issue-icon">⚠️</span>
                <span className="issue-text">{condition}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SystemMetrics;