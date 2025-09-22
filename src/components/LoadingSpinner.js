import React from 'react';

const LoadingSpinner = ({
  size = 'medium',
  variant = 'spinner',
  text,
  overlay = false,
  className = ''
}) => {
  const sizeClasses = {
    small: 'loading-small',
    medium: 'loading-medium',
    large: 'loading-large'
  };

  const getSpinnerSize = () => {
    switch (size) {
      case 'small': return 20;
      case 'medium': return 32;
      case 'large': return 48;
      default: return 32;
    }
  };

  const renderSpinner = () => {
    const spinnerSize = getSpinnerSize();

    switch (variant) {
      case 'dots':
        return (
          <div className="loading-dots">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="dot"
                style={{
                  width: spinnerSize / 4,
                  height: spinnerSize / 4,
                  animationDelay: `${i * 0.2}s`
                }}
              />
            ))}
          </div>
        );

      case 'pulse':
        return (
          <div className="loading-pulse">
            <div
              className="pulse-circle"
              style={{
                width: spinnerSize,
                height: spinnerSize
              }}
            />
          </div>
        );

      case 'bars':
        return (
          <div className="loading-bars">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="bar"
                style={{
                  width: spinnerSize / 8,
                  height: spinnerSize,
                  animationDelay: `${i * 0.1}s`
                }}
              />
            ))}
          </div>
        );

      case 'spinner':
      default:
        return (
          <div
            className="loading-spinner-circle"
            style={{
              width: spinnerSize,
              height: spinnerSize,
              borderWidth: spinnerSize / 8
            }}
          />
        );
    }
  };

  const spinnerContent = (
    <div className={`loading-spinner ${sizeClasses[size]} ${variant} ${className}`}>
      {renderSpinner()}
      {text && <div className="loading-text">{text}</div>}
    </div>
  );

  if (overlay) {
    return (
      <div className="loading-overlay">
        {spinnerContent}
      </div>
    );
  }

  return spinnerContent;
};

// Skeleton loading component
const Skeleton = ({
  lines = 3,
  width = '100%',
  height = '20px',
  className = ''
}) => {
  return (
    <div className={`skeleton-loader ${className}`}>
      {[...Array(lines)].map((_, i) => (
        <div
          key={i}
          className="skeleton-line"
          style={{
            width: i === lines - 1 ? '80%' : width,
            height,
            animationDelay: `${i * 0.1}s`
          }}
        />
      ))}
    </div>
  );
};

// Card skeleton
const CardSkeleton = ({ count = 1 }) => {
  return (
    <div className="skeleton-cards">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="skeleton-card">
          <div className="skeleton-header">
            <div className="skeleton-avatar" />
            <div className="skeleton-title">
              <Skeleton lines={1} width="60%" height="16px" />
            </div>
          </div>
          <div className="skeleton-content">
            <Skeleton lines={3} />
          </div>
        </div>
      ))}
    </div>
  );
};

// List skeleton
const ListSkeleton = ({ count = 5 }) => {
  return (
    <div className="skeleton-list">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="skeleton-list-item">
          <div className="skeleton-list-icon" />
          <div className="skeleton-list-content">
            <Skeleton lines={1} width="70%" height="16px" />
            <Skeleton lines={1} width="50%" height="14px" />
          </div>
        </div>
      ))}
    </div>
  );
};

// Loading wrapper component
const LoadingWrapper = ({
  loading,
  error,
  children,
  loadingComponent,
  errorComponent,
  emptyComponent,
  isEmpty,
  className = ''
}) => {
  if (loading) {
    return loadingComponent || (
      <div className={`loading-wrapper ${className}`}>
        <LoadingSpinner text="加载中..." overlay={false} />
      </div>
    );
  }

  if (error) {
    return errorComponent || (
      <div className={`error-wrapper ${className}`}>
        <div className="error-content">
          <div className="error-icon">⚠️</div>
          <div className="error-message">加载失败，请稍后重试</div>
          <button
            className="error-retry"
            onClick={() => window.location.reload()}
          >
            重试
          </button>
        </div>
      </div>
    );
  }

  if (isEmpty) {
    return emptyComponent || (
      <div className={`empty-wrapper ${className}`}>
        <div className="empty-content">
          <div className="empty-icon">📭</div>
          <div className="empty-message">暂无数据</div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

LoadingSpinner.Skeleton = Skeleton;
LoadingSpinner.CardSkeleton = CardSkeleton;
LoadingSpinner.ListSkeleton = ListSkeleton;
LoadingSpinner.Wrapper = LoadingWrapper;

export default LoadingSpinner;