import React from 'react';
import { useDataStream } from '../hooks/useDataStream';
import { useSystemMonitor } from '../hooks/useSystemMonitor';
import SystemMetrics from './SystemMetrics';
import HealthIndicator from './HealthIndicator';

const SystemStatus = () => {
  const { data, isRunning: dataStreamRunning } = useDataStream();
  const {
    metrics,
    health,
    isRefreshing,
    lastRefresh,
    refreshMetrics,
    formatUptime,
    getMetricColor,
    getLoadBalanceColor,
  } = useSystemMonitor(1500); // 1.5 second refresh interval

  const getRecentAlerts = () => {
    if (!health) {
      return [
        { type: 'info', message: 'Initializing system monitoring...' },
      ];
    }

    const alerts = [];

    // Add health condition alerts
    health.criticalConditions.forEach(condition => {
      alerts.push({ type: 'error', message: condition });
    });

    health.warningConditions.forEach(condition => {
      alerts.push({ type: 'warning', message: condition });
    });

    // Add data stream alerts
    data.forEach(item => {
      if (item.cpu > 80) {
        alerts.push({ type: 'warning', message: `${item.name}: CPU使用率过高 (${item.cpu}%)` });
      }
      if (item.memory > 80) {
        alerts.push({ type: 'warning', message: `${item.name}: 内存使用率过高 (${item.memory}%)` });
      }
    });

    // Check load balance issues
    if (metrics && !metrics.loadBalance.isBalanced) {
      alerts.push({
        type: 'warning',
        message: '负载分布不均衡，请检查服务器配置'
      });
    }

    if (alerts.length === 0) {
      alerts.push({ type: 'success', message: '所有系统运行正常' });
    }

    return alerts.slice(0, 5); // Show latest 5 alerts
  };

  const alerts = getRecentAlerts();

  return (
    <div className="system-status enhanced">
      <div className="status-header">
        <h3>系统状态监控</h3>
        <div className="header-controls">
          <span className={`data-stream-status ${dataStreamRunning ? 'running' : 'paused'}`}>
            {dataStreamRunning ? '🔴 数据流' : '⏸️ 已暂停'}
          </span>
          <span className={`monitor-status ${isRefreshing ? 'refreshing' : 'active'}`}>
            {isRefreshing ? '🔄 刷新中' : '📊 监控中'}
          </span>
        </div>
      </div>

      {/* Health Indicator */}
      <div className="health-section">
        <HealthIndicator
          health={health}
          isRefreshing={isRefreshing}
          lastRefresh={lastRefresh}
          formatUptime={formatUptime}
          onRefresh={refreshMetrics}
        />
      </div>

      {/* System Metrics */}
      <div className="metrics-section">
        <SystemMetrics
          metrics={metrics}
          health={health}
          getMetricColor={getMetricColor}
          getLoadBalanceColor={getLoadBalanceColor}
        />
      </div>

      {/* Quick Status Overview */}
      <div className="quick-status">
        <h4>快速状态</h4>
        <div className="quick-grid">
          <div className="quick-item">
            <span className="quick-label">数据流</span>
            <span className={`quick-value ${dataStreamRunning ? 'active' : 'inactive'}`}>
              {dataStreamRunning ? '🟢 运行中' : '🟡 已暂停'}
            </span>
          </div>
          <div className="quick-item">
            <span className="quick-label">监控刷新</span>
            <span className="quick-value">
              {isRefreshing ? '🔄 刷新中' : `🕐 ${formatUptime(lastRefresh)}`}
            </span>
          </div>
          <div className="quick-item">
            <span className="quick-label">服务器</span>
            <span className="quick-value">
              🖥️ {data.length} 台
            </span>
          </div>
          <div className="quick-item">
            <span className="quick-label">健康度</span>
            <span className="quick-value" style={{ color: health?.color }}>
              {health?.icon} {health?.score}%
            </span>
          </div>
        </div>
      </div>

      {/* Recent Alerts */}
      <div className="alerts-section">
        <div className="alerts-header">
          <h4>最近告警</h4>
          <span className="alerts-count">{alerts.length} 条</span>
        </div>
        <div className="alerts-list">
          {alerts.map((alert, index) => (
            <div key={index} className={`alert-item enhanced ${alert.type}`}>
              <div className="alert-content">
                <span className={`alert-icon ${alert.type}`}>
                  {alert.type === 'error' ? '🚨' :
                   alert.type === 'warning' ? '⚠️' :
                   alert.type === 'success' ? '✅' : 'ℹ️'}
                </span>
                <span className="alert-message">{alert.message}</span>
              </div>
              <span className="alert-time">{formatUptime(lastRefresh)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SystemStatus;