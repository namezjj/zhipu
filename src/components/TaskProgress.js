import React from 'react';

const TaskProgress = ({ progress, status }) => {
  const getProgressColor = () => {
    if (status === 'failed') return 'var(--error-red)';
    if (status === 'completed') return 'var(--success-green)';
    if (status === 'running') return 'var(--accent-blue)';
    return 'var(--text-secondary)';
  };

  const getProgressWidth = () => {
    return `${Math.min(100, Math.max(0, progress))}%`;
  };

  return (
    <div className="task-progress">
      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{
            width: getProgressWidth(),
            backgroundColor: getProgressColor(),
          }}
        />
      </div>
      <div className="progress-text">{Math.round(progress)}%</div>
    </div>
  );
};

export default TaskProgress;