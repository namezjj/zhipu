import React, { Component } from 'react';
import { EmptyState } from './EmptyState';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      error
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    this.setState({
      error,
      errorInfo
    });
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary-fallback">
          <EmptyState
            type="error"
            title="组件渲染错误"
            message={
              this.state.error?.message ||
              '应用遇到了一个错误，请刷新页面或联系技术支持。'
            }
            action={{ text: '重试', type: 'retry' }}
          />
          {process.env.NODE_ENV === 'development' && this.state.errorInfo && (
            <details className="error-details">
              <summary>错误详情 (开发模式)</summary>
              <pre className="error-stack">
                {this.state.error?.stack}
                {this.state.errorInfo?.componentStack}
              </pre>
            </details>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

// Hook-based error boundary for functional components
export const useErrorHandler = () => {
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    const handleError = (event) => {
      setError(event.error || new Error('Unknown error'));
      console.error('Error caught by hook:', event.error);
    };

    const handleUnhandledRejection = (event) => {
      setError(event.reason || new Error('Unhandled promise rejection'));
      console.error('Unhandled rejection:', event.reason);
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, []);

  const clearError = () => setError(null);

  return { error, clearError };
};

// Higher-order component for error boundaries
export const withErrorBoundary = (WrappedComponent, fallbackProps = {}) => {
  return function WithErrorBoundary(props) {
    return (
      <ErrorBoundary>
        <WrappedComponent {...props} />
      </ErrorBoundary>
    );
  };
};

export default ErrorBoundary;