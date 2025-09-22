import React from 'react';

const DimensionSwitcher = ({ currentDimension, currentMetric, onDimensionChange, onMetricChange }) => {
  const dimensions = [
    { id: 'server', label: '服务器', icon: '🖥️' },
    { id: 'region', label: '区域', icon: '🌍' },
    { id: 'type', label: '服务类型', icon: '🏷️' }
  ];

  const metrics = [
    { id: 'cpu', label: 'CPU使用率', unit: '%' },
    { id: 'memory', label: '内存使用率', unit: '%' },
    { id: 'disk', label: '磁盘使用率', unit: '%' },
    { id: 'load1m', label: '平均负载', unit: '' },
    { id: 'netIn', label: '网络入站', unit: 'Mbps' },
    { id: 'netOut', label: '网络出站', unit: 'Mbps' },
    { id: 'responseTime', label: '响应时间', unit: 'ms' },
    { id: 'throughput', label: '吞吐量', unit: 'req/s' }
  ];

  return (
    <div className="dimension-switcher">
      <div className="switcher-section">
        <h4>数据维度</h4>
        <div className="dimension-buttons">
          {dimensions.map((dimension) => (
            <button
              key={dimension.id}
              className={`dimension-btn ${currentDimension === dimension.id ? 'active' : ''}`}
              onClick={() => onDimensionChange(dimension.id)}
              title={dimension.label}
            >
              <span className="dimension-icon">{dimension.icon}</span>
              <span className="dimension-label">{dimension.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="switcher-section">
        <h4>监控指标</h4>
        <div className="metric-selector">
          <select
            value={currentMetric}
            onChange={(e) => onMetricChange(e.target.value)}
            className="metric-select"
          >
            {metrics.map((metric) => (
              <option key={metric.id} value={metric.id}>
                {metric.label} {metric.unit && `(${metric.unit})`}
              </option>
            ))}
          </select>
        </div>

        {/* Quick metric buttons */}
        <div className="quick-metrics">
          {metrics.slice(0, 4).map((metric) => (
            <button
              key={metric.id}
              className={`quick-metric-btn ${currentMetric === metric.id ? 'active' : ''}`}
              onClick={() => onMetricChange(metric.id)}
              title={metric.label}
            >
              {metric.label.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="switcher-section">
        <h4>视图选项</h4>
        <div className="view-options">
          <button className="view-btn active" title="实时数据">
            📊 实时视图
          </button>
          <button className="view-btn" title="历史数据">
            📈 历史视图
          </button>
          <button className="view-btn" title="对比视图">
            🔄 对比视图
          </button>
        </div>
      </div>
    </div>
  );
};

export default DimensionSwitcher;