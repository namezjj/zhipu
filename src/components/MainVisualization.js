import React, { useState } from 'react';
import { useVisualizationData } from '../hooks/useVisualizationData';
import LineChart from './LineChart';
import GaugeChartPanel from './GaugeChart';
import BarChartPanel from './BarChart';
import DimensionSwitcher from './DimensionSwitcher';
import TimeSlider from './TimeSlider';

const MainVisualization = () => {
  const [viewMode, setViewMode] = useState('dashboard'); // dashboard, timeline, analysis

  const {
    historicalData,
    currentDimension,
    currentMetric,
    playbackTimestamp,
    isPlaying,
    isLoading,
    getCurrentData,
    getTimeSeries,
    getAggregatedMetrics,
    setCurrentDimension,
    setCurrentMetric,
    togglePlayback,
    setPlaybackTime,
    generateNewData,
  } = useVisualizationData();

  const currentData = getCurrentData();
  const timeSeriesData = getTimeSeries();
  const aggregatedMetrics = getAggregatedMetrics();

  const formatMetricLabel = (metric) => {
    const labels = {
      cpu: 'CPU使用率',
      memory: '内存使用率',
      disk: '磁盘使用率',
      load1m: '平均负载',
      netIn: '网络入站',
      netOut: '网络出站',
      responseTime: '响应时间',
      throughput: '吞吐量'
    };
    return labels[metric] || metric;
  };

  const formatMetricUnit = (metric) => {
    const units = {
      cpu: '%',
      memory: '%',
      disk: '%',
      load1m: '',
      netIn: 'Mbps',
      netOut: 'Mbps',
      responseTime: 'ms',
      throughput: 'req/s'
    };
    return units[metric] || '';
  };

  if (isLoading) {
    return (
      <div className="main-visualization loading">
        <div className="loading-spinner">⏳</div>
        <div className="loading-text">加载可视化数据...</div>
      </div>
    );
  }

  return (
    <main className="main-visualization enhanced">
      <div className="visualization-content">
        <div className="visualization-header">
          <h2>数据可视化中心</h2>
          <div className="visualization-meta">
            <span className={`data-status ${isPlaying ? 'running' : 'paused'}`}>
              {isPlaying ? '🔴 实时数据' : '⏸️ 已暂停'}
            </span>
            <span className="data-info">
              {currentDimension === 'server' ? '服务器' :
               currentDimension === 'region' ? '区域' : '服务类型'} 视图
            </span>
            <button
              className="refresh-btn"
              onClick={generateNewData}
              title="刷新数据"
            >
              🔄 刷新
            </button>
          </div>
        </div>

        {/* Controls Panel */}
        <div className="controls-panel">
          <DimensionSwitcher
            currentDimension={currentDimension}
            currentMetric={currentMetric}
            onDimensionChange={setCurrentDimension}
            onMetricChange={setCurrentMetric}
          />
        </div>

        {/* Time Slider */}
        <div className="time-slider-panel">
          <TimeSlider
            playbackTimestamp={playbackTimestamp}
            isPlaying={isPlaying}
            onTimeChange={setPlaybackTime}
            onTogglePlayback={togglePlayback}
            historicalData={historicalData}
          />
        </div>

        {/* View Mode Tabs */}
        <div className="view-tabs">
          <button
            className={`tab-btn ${viewMode === 'dashboard' ? 'active' : ''}`}
            onClick={() => setViewMode('dashboard')}
          >
            📊 仪表盘
          </button>
          <button
            className={`tab-btn ${viewMode === 'timeline' ? 'active' : ''}`}
            onClick={() => setViewMode('timeline')}
          >
            📈 时序分析
          </button>
          <button
            className={`tab-btn ${viewMode === 'analysis' ? 'active' : ''}`}
            onClick={() => setViewMode('analysis')}
          >
            🔍 详细分析
          </button>
        </div>

        {/* Visualization Content */}
        <div className="visualization-content">
          {viewMode === 'dashboard' && (
            <div className="dashboard-view">
              <div className="dashboard-row">
                <div className="dashboard-col">
                  <GaugeChartPanel data={aggregatedMetrics} />
                </div>
                <div className="dashboard-col">
                  <BarChartPanel data={currentData} dimension={currentDimension} />
                </div>
              </div>
            </div>
          )}

          {viewMode === 'timeline' && (
            <div className="timeline-view">
              <div className="timeline-header">
                <h3>{formatMetricLabel(currentMetric)} 时序趋势</h3>
                <div className="timeline-meta">
                  <span className="dimension-info">
                    {currentDimension === 'server' ? '服务器' :
                     currentDimension === 'region' ? '区域' : '服务类型'} 维度
                  </span>
                  <span className="metric-info">
                    {formatMetricLabel(currentMetric)} ({formatMetricUnit(currentMetric)})
                  </span>
                </div>
              </div>
              <div className="timeline-chart">
                <div className="chart-container">
                  <LineChart
                    data={timeSeriesData}
                    width={800}
                    height={400}
                  />
                </div>
              </div>
            </div>
          )}

          {viewMode === 'analysis' && (
            <div className="analysis-view">
              <div className="analysis-grid">
                <div className="analysis-card">
                  <h4>当前数据概览</h4>
                  <div className="analysis-summary">
                    {currentData.slice(0, 5).map((item, index) => (
                      <div key={index} className="summary-item">
                        <span className="item-name">
                          {item.name || item.region || item.type}
                        </span>
                        <span className="item-metrics">
                          <span className="metric">CPU: {item.cpu || 0}%</span>
                          <span className="metric">内存: {item.memory || 0}%</span>
                          <span className="metric">负载: {item.load1m || 0}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="analysis-card">
                  <h4>性能统计</h4>
                  <div className="performance-stats">
                    <div className="stat-row">
                      <span className="stat-label">平均CPU使用率</span>
                      <span className="stat-value">
                        {aggregatedMetrics?.cpu || 0}%
                      </span>
                    </div>
                    <div className="stat-row">
                      <span className="stat-label">平均内存使用率</span>
                      <span className="stat-value">
                        {aggregatedMetrics?.memory || 0}%
                      </span>
                    </div>
                    <div className="stat-row">
                      <span className="stat-label">总网络流量</span>
                      <span className="stat-value">
                        {(aggregatedMetrics?.netIn || 0) + (aggregatedMetrics?.netOut || 0)} Mbps
                      </span>
                    </div>
                    <div className="stat-row">
                      <span className="stat-label">平均响应时间</span>
                      <span className="stat-value">
                        {aggregatedMetrics?.responseTime || 0}ms
                      </span>
                    </div>
                  </div>
                </div>

                <div className="analysis-card">
                  <h4>实时趋势</h4>
                  <div className="mini-timeline">
                    <div className="chart-container small">
                      <LineChart
                        data={timeSeriesData}
                        width={400}
                        height={200}
                      />
                    </div>
                  </div>
                </div>

                <div className="analysis-card">
                  <h4>数据分布</h4>
                  <BarChartPanel data={currentData} dimension={currentDimension} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default MainVisualization;