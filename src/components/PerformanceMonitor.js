import React, { useState, useEffect } from 'react';
import { usePerformance } from '../hooks/usePerformance';

export const PerformanceMonitor = ({ isVisible = false }) => {
  const { metrics, trackRender, useCallbackWithTracking } = usePerformance({
    enablePerformanceMonitoring: true,
    enableFrameRateMonitoring: true,
    enableMemoryMonitoring: true
  });

  const [isVisibleState, setIsVisible] = useState(isVisible);
  const [isExpanded, setIsExpanded] = useState(false);

  // Toggle visibility with keyboard shortcut
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'P') {
        e.preventDefault();
        setIsVisibleState(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  if (!isVisibleState) return null;

  const formatMemory = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatTime = (ms) => {
    if (ms < 1) return `${ms.toFixed(2)}ms`;
    return `${ms.toFixed(1)}ms`;
  };

  const getPerformanceStatus = () => {
    if (metrics.fps < 30) return { status: 'poor', color: 'var(--error-red)' };
    if (metrics.fps < 50) return { status: 'fair', color: 'var(--warning-yellow)' };
    return { status: 'good', color: 'var(--success-green)' };
  };

  const performanceStatus = getPerformanceStatus();

  return (
    <div className="performance-monitor" style={{
      position: 'fixed',
      top: '10px',
      right: '10px',
      background: 'rgba(26, 29, 62, 0.95)',
      backdropFilter: 'blur(8px)',
      border: '1px solid var(--border-color)',
      borderRadius: '8px',
      padding: '12px',
      minWidth: '200px',
      zIndex: 9999,
      fontSize: '12px',
      fontFamily: 'monospace',
      color: 'var(--text-primary)',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: isExpanded ? '8px' : '0'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: performanceStatus.color,
            animation: 'pulse 2s infinite'
          }} />
          <span style={{ fontWeight: 'bold' }}>Performance</span>
        </div>
        <div style={{ display: 'flex', gap: '4px' }}>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              padding: '2px',
              fontSize: '14px'
            }}
          >
            {isExpanded ? '−' : '+'}
          </button>
          <button
            onClick={() => setIsVisibleState(false)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              padding: '2px',
              fontSize: '14px'
            }}
          >
            ×
          </button>
        </div>
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '4px'
      }}>
        <span>FPS:</span>
        <span style={{
          color: performanceStatus.color,
          fontWeight: 'bold'
        }}>
          {metrics.fps}
        </span>
      </div>

      {isExpanded && (
        <div style={{
          borderTop: '1px solid var(--border-color)',
          paddingTop: '8px',
          marginTop: '8px'
        }}>
          <div style={{ marginBottom: '4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Memory:</span>
              <span>{metrics.memory.used}MB / {metrics.memory.total}MB</span>
            </div>
            <div style={{
              width: '100%',
              height: '4px',
              background: 'var(--bg-3)',
              borderRadius: '2px',
              overflow: 'hidden',
              marginTop: '2px'
            }}>
              <div style={{
                width: `${metrics.memory.percentage}%`,
                height: '100%',
                background: metrics.memory.percentage > 80 ? 'var(--error-red)' :
                           metrics.memory.percentage > 60 ? 'var(--warning-yellow)' :
                           'var(--success-green)',
                transition: 'all 0.3s ease'
              }} />
            </div>
          </div>

          <div style={{ marginBottom: '4px' }}>
            <span>Render Time:</span>
            <span style={{ float: 'right' }}>
              {formatTime(metrics.renderTime)}
            </span>
          </div>

          <div style={{ marginBottom: '4px' }}>
            <span>Component Renders:</span>
            <span style={{ float: 'right' }}>
              {metrics.componentRenders}
            </span>
          </div>

          <div style={{
            fontSize: '10px',
            color: 'var(--text-secondary)',
            marginTop: '8px',
            textAlign: 'center'
          }}>
            Press Ctrl+Shift+P to toggle
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.5; }
          100% { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default PerformanceMonitor;