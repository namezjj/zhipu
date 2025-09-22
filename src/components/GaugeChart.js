import React, { useMemo } from 'react';

const GaugeChart = ({ value, label, size = 200, maxValue = 100 }) => {
  const { normalizedValue, color, arcPath, needleAngle, centerX, centerY } = useMemo(() => {
    const normalized = Math.max(0, Math.min(maxValue, value)) / maxValue;

    let color = '#00ff88'; // success green
    if (normalized > 0.85) color = '#ff4757'; // error red
    else if (normalized > 0.7) color = '#ffb800'; // warning yellow

    const radius = size / 2 - 20;
    const centerX = size / 2;
    const centerY = size / 2;

    // Create arc path (180 degrees)
    const startAngle = -135; // degrees
    const endAngle = 45; // degrees

    const startAngleRad = (startAngle * Math.PI) / 180;
    const endAngleRad = (endAngle * Math.PI) / 180;

    const startX = centerX + radius * Math.cos(startAngleRad);
    const startY = centerY + radius * Math.sin(startAngleRad);
    const endX = centerX + radius * Math.cos(endAngleRad);
    const endY = centerY + radius * Math.sin(endAngleRad);

    const largeArcFlag = endAngleRad - startAngleRad > Math.PI ? 1 : 0;

    const arcPath = `M ${startX} ${startY} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX} ${endY}`;

    // Calculate needle angle
    const needleAngleRad = startAngleRad + (normalized * (endAngleRad - startAngleRad));

    return {
      normalizedValue: normalized,
      color,
      arcPath,
      needleAngle: needleAngleRad,
      centerX,
      centerY,
      radius
    };
  }, [value, maxValue, size]);

  const createTicks = () => {
    const ticks = [];
    const tickCount = 11; // 0, 10, 20, ..., 100
    const radius = size / 2 - 20;
    const centerX = size / 2;
    const centerY = size / 2;

    for (let i = 0; i <= tickCount; i++) {
      const ratio = i / tickCount;
      const angle = -135 + (ratio * 180); // -135 to 45 degrees
      const angleRad = (angle * Math.PI) / 180;

      const innerRadius = radius - 10;
      const outerRadius = radius;

      const x1 = centerX + innerRadius * Math.cos(angleRad);
      const y1 = centerY + innerRadius * Math.sin(angleRad);
      const x2 = centerX + outerRadius * Math.cos(angleRad);
      const y2 = centerY + outerRadius * Math.sin(angleRad);

      const textRadius = radius + 15;
      const textX = centerX + textRadius * Math.cos(angleRad);
      const textY = centerY + textRadius * Math.sin(angleRad);

      ticks.push({
        x1, y1, x2, y2,
        textX, textY,
        value: i * 10
      });
    }

    return ticks;
  };

  const ticks = createTicks();

  return (
    <div className="gauge-chart">
      <svg width={size} height={size} className="gauge-svg">
        {/* Background arc */}
        <path
          d={arcPath}
          stroke="#2a2f55"
          strokeWidth="20"
          fill="none"
          strokeLinecap="round"
        />

        {/* Colored arc */}
        <path
          d={arcPath}
          stroke={color}
          strokeWidth="20"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${normalizedValue * 314.16} 314.16`}
          className="gauge-arc"
        />

        {/* Tick marks */}
        {ticks.map((tick, index) => (
          <g key={index}>
            <line
              x1={tick.x1}
              y1={tick.y1}
              x2={tick.x2}
              y2={tick.y2}
              stroke="#9aa5b1"
              strokeWidth="2"
            />
            <text
              x={tick.textX}
              y={tick.textY + 4}
              textAnchor="middle"
              fill="#9aa5b1"
              fontSize="10"
              className="tick-label"
            >
              {tick.value}
            </text>
          </g>
        ))}

        {/* Needle */}
        <line
          x1={centerX}
          y1={centerY}
          x2={centerX + (size / 2 - 40) * Math.cos(needleAngle)}
          y2={centerY + (size / 2 - 40) * Math.sin(needleAngle)}
          stroke="#e6eef9"
          strokeWidth="3"
          strokeLinecap="round"
          className="gauge-needle"
        />

        {/* Center circle */}
        <circle
          cx={centerX}
          cy={centerY}
          r="8"
          fill="#e6eef9"
          className="gauge-center"
        />

        {/* Value text */}
        <text
          x={centerX}
          y={centerY + 40}
          textAnchor="middle"
          fill="#e6eef9"
          fontSize="24"
          fontWeight="bold"
          className="gauge-value"
        >
          {Math.round(value)}
        </text>

        {/* Label text */}
        <text
          x={centerX}
          y={centerY + 60}
          textAnchor="middle"
          fill="#9aa5b1"
          fontSize="14"
          className="gauge-label"
        >
          {label}
        </text>
      </svg>
    </div>
  );
};

const GaugeChartPanel = ({ data }) => {
  if (!data) {
    return (
      <div className="gauge-panel loading">
        <div className="loading-text">加载指标...</div>
      </div>
    );
  }

  const metrics = [
    { label: 'CPU使用率', value: data.cpu, maxValue: 100 },
    { label: '内存使用率', value: data.memory, maxValue: 100 },
    { label: '磁盘使用率', value: data.disk, maxValue: 100 },
    { label: '平均负载', value: data.load1m, maxValue: 10 },
  ];

  return (
    <div className="gauge-panel">
      <h3>系统指标仪表盘</h3>
      <div className="gauges-grid">
        {metrics.map((metric, index) => (
          <div key={index} className="gauge-item">
            <GaugeChart
              value={metric.value}
              label={metric.label}
              size={150}
              maxValue={metric.maxValue}
            />
          </div>
        ))}
      </div>

      {/* Additional metrics */}
      <div className="metrics-summary">
        <div className="summary-item">
          <span className="summary-label">网络入站</span>
          <span className="summary-value">{data.netIn || 0} Mbps</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">网络出站</span>
          <span className="summary-value">{data.netOut || 0} Mbps</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">响应时间</span>
          <span className="summary-value">{data.responseTime || 0} ms</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">吞吐量</span>
          <span className="summary-value">{data.throughput || 0} req/s</span>
        </div>
      </div>
    </div>
  );
};

export default GaugeChartPanel;