import React, { useMemo } from 'react';

const LineChart = ({ data, width = 800, height = 400, margin = { top: 20, right: 30, bottom: 40, left: 50 } }) => {
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;

  const { processedData, xScale, yScale, colors } = useMemo(() => {
    if (!data || Object.keys(data).length === 0) {
      return { processedData: [], xScale: null, yScale: null, colors: [] };
    }

    // Flatten all data points
    const allPoints = Object.entries(data).flatMap(([series, points]) =>
      points.map(point => ({ series, ...point }))
    );

    if (allPoints.length === 0) {
      return { processedData: [], xScale: null, yScale: null, colors: [] };
    }

    const timestamps = allPoints.map(p => p.timestamp);
    const values = allPoints.map(p => p.value);

    const minTimestamp = Math.min(...timestamps);
    const maxTimestamp = Math.max(...timestamps);
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);

    const padding = (maxValue - minValue) * 0.1;
    const yMin = Math.max(0, minValue - padding);
    const yMax = maxValue + padding;

    const xScale = (timestamp) =>
      margin.left + ((timestamp - minTimestamp) / (maxTimestamp - minTimestamp)) * chartWidth;

    const yScale = (value) =>
      margin.top + (1 - (value - yMin) / (yMax - yMin)) * chartHeight;

    const colorPalette = [
      '#00d4ff', '#00ff88', '#ffb800', '#ff4757', '#a55eea',
      '#26de81', '#fc5c65', '#45aaf2', '#fd79a8', '#fdcb6e'
    ];

    const processedData = Object.entries(data).map(([series, points], index) => ({
      series,
      color: colorPalette[index % colorPalette.length],
      points: points.map(point => ({
        ...point,
        x: xScale(point.timestamp),
        y: yScale(point.value)
      }))
    }));

    return { processedData, xScale, yScale, colors };
  }, [data, chartWidth, chartHeight, margin]);

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const createPath = (points) => {
    if (points.length === 0) return '';

    const path = points.map((point, index) =>
      `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
    ).join(' ');

    return path;
  };

  if (!data || Object.keys(data).length === 0) {
    return (
      <div className="line-chart empty">
        <div className="empty-message">暂无数据</div>
      </div>
    );
  }

  return (
    <div className="line-chart">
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

            {/* Vertical grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
              <line
                key={`vgrid-${ratio}`}
                x1={margin.left + ratio * chartWidth}
                y1={margin.top}
                x2={margin.left + ratio * chartWidth}
                y2={margin.top + chartHeight}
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
              y={margin.top + chartHeight - 5}
              textAnchor="end"
              fill="#9aa5b1"
              fontSize="12"
            >
              0%
            </text>
          </>
        )}

        {/* X-axis labels */}
        {xScale && processedData.length > 0 && processedData[0].points.length > 0 && (
          <>
            <text
              x={margin.left}
              y={margin.top + chartHeight + 20}
              textAnchor="middle"
              fill="#9aa5b1"
              fontSize="12"
            >
              {formatTime(processedData[0].points[0].timestamp)}
            </text>
            <text
              x={margin.left + chartWidth}
              y={margin.top + chartHeight + 20}
              textAnchor="middle"
              fill="#9aa5b1"
              fontSize="12"
            >
              {formatTime(processedData[0].points[processedData[0].points.length - 1].timestamp)}
            </text>
          </>
        )}

        {/* Line paths */}
        {processedData.map(({ series, color, points }) => (
          <g key={series}>
            <path
              d={createPath(points)}
              stroke={color}
              strokeWidth="2"
              fill="none"
              className="line-path"
            />

            {/* Data points */}
            {points.map((point, index) => (
              <circle
                key={`${series}-${index}`}
                cx={point.x}
                cy={point.y}
                r="3"
                fill={color}
                stroke="#0a0e27"
                strokeWidth="1"
                className="data-point"
              />
            ))}
          </g>
        ))}

        {/* Legend */}
        {processedData.map(({ series, color }, index) => (
          <g key={`legend-${series}`} transform={`translate(${margin.left + index * 120}, ${margin.top - 10})`}>
            <rect
              x="0"
              y="0"
              width="12"
              height="12"
              fill={color}
            />
            <text
              x="18"
              y="10"
              fill="#e6eef9"
              fontSize="12"
              className="legend-text"
            >
              {series}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};

export default LineChart;