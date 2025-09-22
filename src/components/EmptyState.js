import React from 'react';

const EmptyState = ({
  type = 'data',
  title,
  message,
  action,
  icon,
  className = ''
}) => {
  const getDefaultConfig = (type) => {
    const configs = {
      data: {
        icon: '📊',
        title: '暂无数据',
        message: '当前没有可显示的数据，请稍后再试或联系管理员。',
        action: { text: '刷新数据', type: 'refresh' }
      },
      tasks: {
        icon: '📋',
        title: '暂无任务',
        message: '当前没有正在运行或等待处理的任务。',
        action: { text: '创建任务', type: 'create' }
      },
      alerts: {
        icon: '🔔',
        title: '暂无告警',
        message: '系统运行正常，暂无告警信息。',
        action: null
      },
      search: {
        icon: '🔍',
        title: '未找到结果',
        message: '未找到匹配的搜索结果，请尝试其他关键词。',
        action: { text: '清除搜索', type: 'clear' }
      },
      error: {
        icon: '⚠️',
        title: '出错了',
        message: '系统遇到了一个错误，请稍后再试。',
        action: { text: '重试', type: 'retry' }
      },
      network: {
        icon: '🌐',
        title: '网络连接异常',
        message: '无法连接到服务器，请检查网络连接。',
        action: { text: '重新连接', type: 'retry' }
      },
      loading: {
        icon: '⏳',
        title: '加载中',
        message: '正在加载数据，请稍候...',
        action: null
      }
    };

    return configs[type] || configs.data;
  };

  const config = getDefaultConfig(type);
  const displayIcon = icon || config.icon;
  const displayTitle = title || config.title;
  const displayMessage = message || config.message;
  const displayAction = action || config.action;

  const handleAction = () => {
    if (!displayAction) return;

    switch (displayAction.type) {
      case 'refresh':
        window.location.reload();
        break;
      case 'create':
        // TODO: Implement create action
        console.log('Create action triggered');
        break;
      case 'clear':
        // TODO: Implement clear search
        console.log('Clear search action triggered');
        break;
      case 'retry':
        window.location.reload();
        break;
      default:
        console.log('Action triggered:', displayAction.type);
    }
  };

  return (
    <div className={`empty-state ${type} ${className}`}>
      <div className="empty-state-content">
        <div className="empty-state-icon">
          {displayIcon}
        </div>
        <h3 className="empty-state-title">
          {displayTitle}
        </h3>
        <p className="empty-state-message">
          {displayMessage}
        </p>
        {displayAction && (
          <button
            className="empty-state-action"
            onClick={handleAction}
            type="button"
          >
            {displayAction.text}
          </button>
        )}
      </div>
    </div>
  );
};

const ErrorBoundary = ({ children, fallback }) => {
  const [hasError, setHasError] = React.useState(false);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    const handleError = (event) => {
      setHasError(true);
      setError(event.error || new Error('Unknown error'));
      console.error('Error caught by boundary:', event.error);
    };

    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  if (hasError) {
    return fallback || (
      <EmptyState
        type="error"
        title="组件渲染错误"
        message={`组件遇到了一个错误: ${error?.message || '未知错误'}`}
        action={{ text: '刷新页面', type: 'refresh' }}
      />
    );
  }

  return children;
};

const LoadingState = ({
  message = '加载中...',
  size = 'medium',
  className = ''
}) => {
  const sizeClasses = {
    small: 'loading-small',
    medium: 'loading-medium',
    large: 'loading-large'
  };

  return (
    <div className={`loading-state ${sizeClasses[size]} ${className}`}>
      <div className="loading-spinner-container">
        <div className="loading-spinner" />
      </div>
      <p className="loading-message">{message}</p>
    </div>
  );
};

// Custom hook for managing loading and error states
export const useAsyncState = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  const execute = async (asyncFunction, errorMessage = '操作失败') => {
    try {
      setLoading(true);
      setError(null);
      const result = await asyncFunction();
      setData(result);
      return result;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(errorMessage);
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setLoading(false);
    setError(null);
    setData(null);
  };

  return {
    loading,
    error,
    data,
    execute,
    reset
  };
};

export { EmptyState, ErrorBoundary, LoadingState };
export default EmptyState;