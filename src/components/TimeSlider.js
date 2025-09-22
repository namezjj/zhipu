import React, { useState, useEffect } from 'react';

const TimeSlider = ({
  playbackTimestamp,
  isPlaying,
  onTimeChange,
  onTogglePlayback,
  historicalData
}) => {
  const [currentTime, setCurrentTime] = useState(playbackTimestamp);
  const [isDragging, setIsDragging] = useState(false);

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getRelativeTime = (timestamp) => {
    const now = Date.now();
    const diff = now - timestamp;
    const seconds = Math.floor(diff / 1000);

    if (seconds < 60) return `${seconds}秒前`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}分钟前`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}小时前`;
    return `${Math.floor(seconds / 86400)}天前`;
  };

  useEffect(() => {
    if (!isDragging) {
      setCurrentTime(playbackTimestamp);
    }
  }, [playbackTimestamp, isDragging]);

  const handleSliderChange = (e) => {
    const value = parseInt(e.target.value);
    setCurrentTime(value);
    onTimeChange(value);
  };

  const handleMouseDown = () => {
    setIsDragging(true);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const getMaxTime = () => {
    return Date.now();
  };

  const getMinTime = () => {
    const fifteenMinutesAgo = Date.now() - (15 * 60 * 1000);
    return fifteenMinutesAgo;
  };

  const jumpToTime = (minutesAgo) => {
    const targetTime = Date.now() - (minutesAgo * 60 * 1000);
    setCurrentTime(targetTime);
    onTimeChange(targetTime);
  };

  const getPercentage = () => {
    const minTime = getMinTime();
    const maxTime = getMaxTime();
    const percentage = ((currentTime - minTime) / (maxTime - minTime)) * 100;
    return Math.max(0, Math.min(100, percentage));
  };

  return (
    <div className="time-slider">
      <div className="time-controls">
        <div className="playback-controls">
          <button
            className={`play-btn ${isPlaying ? 'playing' : 'paused'}`}
            onClick={onTogglePlayback}
            title={isPlaying ? '暂停播放' : '开始播放'}
          >
            {isPlaying ? '⏸️' : '▶️'}
          </button>

          <div className="time-display">
            <span className="current-time">
              {formatTime(currentTime)}
            </span>
            <span className="relative-time">
              ({getRelativeTime(currentTime)})
            </span>
          </div>
        </div>

        <div className="quick-jump">
          <button
            className="jump-btn"
            onClick={() => jumpToTime(1)}
            title="1分钟前"
          >
            1分钟
          </button>
          <button
            className="jump-btn"
            onClick={() => jumpToTime(5)}
            title="5分钟前"
          >
            5分钟
          </button>
          <button
            className="jump-btn"
            onClick={() => jumpToTime(10)}
            title="10分钟前"
          >
            10分钟
          </button>
          <button
            className="jump-btn"
            onClick={() => jumpToTime(15)}
            title="15分钟前"
          >
            15分钟
          </button>
        </div>
      </div>

      <div className="slider-container">
        <div className="slider-track">
          <div
            className="slider-progress"
            style={{ width: `${getPercentage()}%` }}
          />
          <input
            type="range"
            min={getMinTime()}
            max={getMaxTime()}
            value={currentTime}
            onChange={handleSliderChange}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            onTouchStart={handleMouseDown}
            onTouchEnd={handleMouseUp}
            className="time-range-slider"
          />
        </div>

        <div className="time-labels">
          <span className="time-label start">
            {formatTime(getMinTime())}
          </span>
          <span className="time-label current">
            {formatTime(currentTime)}
          </span>
          <span className="time-label end">
            {formatTime(getMaxTime())}
          </span>
        </div>
      </div>

      <div className="time-info">
        <div className="info-item">
          <span className="info-label">数据点数量</span>
          <span className="info-value">
            {historicalData ? historicalData.length : 0}
          </span>
        </div>
        <div className="info-item">
          <span className="info-label">时间范围</span>
          <span className="info-value">15分钟</span>
        </div>
        <div className="info-item">
          <span className="info-label">刷新间隔</span>
          <span className="info-value">30秒</span>
        </div>
        <div className="info-item">
          <span className="info-label">播放状态</span>
          <span className={`info-value ${isPlaying ? 'playing' : 'paused'}`}>
            {isPlaying ? '▶️ 播放中' : '⏸️ 已暂停'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default TimeSlider;