import React, { useMemo } from 'react';

const BarChart = ({ data, width = 800, height = 400, margin = { top: 20, right: 30, bottom: 60, left: 50 } }) => {
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;

  const { processedData, xScale, yScale, colors } = useMemo(() => {
    if (!data || data.length === 0) {
      return { processedData: [], xScale: null, yScale: null, colors: [] };
    }

    const values = data.map(item => item.value || 0);
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);

    const padding = (maxValue - minValue) * 0.1;
    const yMin = Math.max(0, minValue - padding);
    const yMax = maxValue + padding;

    const barWidth = chartWidth / data.length * 0.8;
    const barSpacing = chartWidth / data.length * 0.2;

    const xScale = (index) =>
      margin.left + (index * (barWidth + barSpacing)) + barSpacing / 2;

    const yScale = (value) =>
      margin.top + (1 - (value - yMin) / (yMax - yMin)) * chartHeight;

    const colorPalette = [
      '#00d4ff', '#00ff88', '#ffb800', '#ff4757', '#a55eea',
      '#26de81', '#fc5c65', '#45aaf2', '#fd79a8', '#fdcb6e'
    ];

    const processedData = data.map((item, index) => ({
      ...item,
      x: xScale(index),
      y: yScale(item.value || 0),
      width: barWidth,
      height: chartHeight - yScale(item.value || 0),
      color: colorPalette[index % colorPalette.length],
      label: item.name || item.region || item.type || `Item ${index + 1}`
    }));

    return { processedData, xScale, yScale, colors: colorPalette };
  }, [data, chartWidth, chartHeight, margin]);

  if (!data || data.length === 0) {
    return (
      <div className="bar-chart empty">
        <div className="empty-message">暂无数据</div>
      </div>
    );
  }

  return (
    <div className="bar-chart">
      <svg width={width} height={height} className="chart-svg">
        {/* Grid lines */}
        {yScale && (
          <>
            {/* Horizontal grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
              <line
                key={`grid-${ratio}`}
                x1={margin.left}
                y1={margin.top + ratio * chartHeight}
                x2={margin.left + chartWidth}
                y2={margin.top + ratio * chartHeight}
                stroke="#2a2f55"
                strokeWidth="1"
                strokeDasharray="2,2"
              />
            ))}
          </>
        )}

        {/* Axes */}
        <line
          x1={margin.left}
          y1={margin.top}
          x2={margin.left}
          y2={margin.top + chartHeight}
          stroke="#9aa5b1"
          strokeWidth="2"
        />
        <line
          x1={margin.left}
          y1={margin.top + chartHeight}
          x2={margin.left + chartWidth}
          y2={margin.top + chartHeight}
          stroke="#9aa5b1"
          strokeWidth="2"
        />

        {/* Y-axis labels */}
        {yScale && (
          <>
            <text
              x={margin.left - 10}
              y={margin.top + 5}
              textAnchor="end"
              fill="#9aa5b1"
              fontSize="12"
            >
              100%
            </text>
            <text
              x={margin.left - 10}
              y={margin.top + chartHeight / 2}
              textAnchor="end"
              fill="#9aa5b1"
              fontSize="12"
            >
              50%
            </text>
            <text
              x={margin.left - 10}
              y={margin.top + chartHeight - 5}
              textAnchor="end"
              fill="#9aa5b1"
              fontSize="12"
            >
              0%
            </text>
          </>
        )}

        {/* Bars */}
        {processedData.map((item, index) => (
          <g key={index}>
            <rect
              x={item.x}
              y={item.y}
              width={item.width}
              height={item.height}
              fill={item.color}
              className="bar-rect"
            />

            {/* Value labels on top of bars */}
            <text
              x={item.x + item.width / 2}
              y={item.y - 5}
              textAnchor="middle"
              fill="#e6eef9"
              fontSize="12"
              fontWeight="bold"
              className="bar-value"
            >
              {Math.round(item.value)}
            </text>

            {/* X-axis labels */}
            <text
              x={item.x + item.width / 2}
              y={margin.top + chartHeight + 20}
              textAnchor="middle"
              fill="#9aa5b1"
              fontSize="11"
              className="bar-label"
              transform={`rotate(-45 ${item.x + item.width / 2} ${margin.top + chartHeight + 20})`}
            >
              {item.label}
            </text>
          </g>
        ))}

        {/* Title */}
        <text
          x={width / 2}
          y={15}
          textAnchor="middle"
          fill="#e6eef9"
          fontSize="14"
          fontWeight="bold"
        >
          资源使用率分布
        </text>
      </svg>
    </div>
  );
};

const BarChartPanel = ({ data, dimension }) => {
  const processedData = useMemo(() => {
    if (!data || data.length === 0) return [];

    return data.map(item => ({
      name: item.name || item.region || item.type || 'Unknown',
      value: item.value || item.cpu || 0,
      memory: item.memory || 0,
      disk: item.disk || 0,
      netIn: item.netIn || 0,
      netOut: item.netOut || 0
    }));
  }, [data]);

  const getDimensionLabel = () => {
    switch (dimension) {
      case 'server': return '服务器';
      case 'region': return '区域';
      case 'type': return '服务类型';
      default: return '维度';
    }
  };

  return (
    <div className="bar-chart-panel">
      <h3>{getDimensionLabel()}资源使用率</h3>
      <div className="chart-container">
        <BarChart
          data={processedData}
          width={700}
          height={350}
        />
      </div>

      {/* Summary statistics */}
      {processedData.length > 0 && (
        <div className="bar-chart-summary">
          <div className="summary-stats">
            <div className="stat-item">
              <span className="stat-label">平均使用率</span>
              <span className="stat-value">
                {Math.round(processedData.reduce((sum, item) => sum + item.value, 0) / processedData.length)}%
              </span>
            </div>
            <div className="stat-item">
              <span className="stat-label">最高使用率</span>
              <span className="stat-value">
                {Math.round(Math.max(...processedData.map(item => item.value)))}%
              </span>
            </div>
            <div className="stat-item">
              <span className="stat-label">最低使用率</span>
              <span className="stat-value">
                {Math.round(Math.min(...processedData.map(item => item.value)))}%
              </span>
            </div>
            <div className="stat-item">
              <span className="stat-label">总数量</span>
              <span className="stat-value">{processedData.length}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BarChartPanel;