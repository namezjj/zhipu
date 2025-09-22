import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';

const VirtualList = ({
  items,
  renderItem,
  itemHeight = 60,
  containerHeight = 400,
  overscan = 5,
  className = '',
  emptyMessage = '暂无数据',
  loading = false,
  error = null,
  onScrollEnd,
  threshold = 100
}) => {
  const [scrollTop, setScrollTop] = useState(0);
  const [isScrolling, setIsScrolling] = useState(false);
  const containerRef = useRef(null);
  const scrollTimeoutRef = useRef(null);
  const lastScrollTopRef = useRef(0);

  const handleScroll = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const currentScrollTop = container.scrollTop;
    setScrollTop(currentScrollTop);

    // Handle scroll end detection
    clearTimeout(scrollTimeoutRef.current);
    setIsScrolling(true);

    scrollTimeoutRef.current = setTimeout(() => {
      setIsScrolling(false);

      // Check if scrolled to bottom
      if (onScrollEnd) {
        const scrollBottom = container.scrollHeight - container.scrollTop - container.clientHeight;
        if (scrollBottom <= threshold) {
          onScrollEnd();
        }
      }
    }, 150);

    lastScrollTopRef.current = currentScrollTop;
  }, [onScrollEnd, threshold]);

  // Memoized calculations
  const { totalHeight, startIndex, endIndex, visibleItems } = useMemo(() => {
    const totalHeight = items.length * itemHeight;

    if (totalHeight === 0) {
      return { totalHeight: 0, startIndex: 0, endIndex: 0, visibleItems: [] };
    }

    const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
    const endIndex = Math.min(
      items.length - 1,
      Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan
    );

    const visibleItems = items.slice(startIndex, endIndex + 1);

    return { totalHeight, startIndex, endIndex, visibleItems };
  }, [items, itemHeight, scrollTop, containerHeight, overscan]);

  // Effect to handle scroll events
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      container.removeEventListener('scroll', handleScroll);
      clearTimeout(scrollTimeoutRef.current);
    };
  }, [handleScroll]);

  // Keyboard navigation support
  const handleKeyDown = useCallback((e) => {
    const container = containerRef.current;
    if (!container) return;

    const step = itemHeight;
    let newScrollTop = container.scrollTop;

    switch (e.key) {
      case 'ArrowUp':
        e.preventDefault();
        newScrollTop = Math.max(0, container.scrollTop - step);
        break;
      case 'ArrowDown':
        e.preventDefault();
        newScrollTop = Math.min(container.scrollHeight - container.clientHeight, container.scrollTop + step);
        break;
      case 'PageUp':
        e.preventDefault();
        newScrollTop = Math.max(0, container.scrollTop - container.clientHeight);
        break;
      case 'PageDown':
        e.preventDefault();
        newScrollTop = Math.min(container.scrollHeight - container.clientHeight, container.scrollTop + container.clientHeight);
        break;
      case 'Home':
        e.preventDefault();
        newScrollTop = 0;
        break;
      case 'End':
        e.preventDefault();
        newScrollTop = container.scrollHeight - container.clientHeight;
        break;
      default:
        return;
    }

    container.scrollTop = newScrollTop;
  }, [itemHeight]);

  // Scroll to item by index
  const scrollToIndex = useCallback((index) => {
    const container = containerRef.current;
    if (!container || index < 0 || index >= items.length) return;

    const scrollTop = index * itemHeight;
    container.scrollTop = Math.max(0, Math.min(scrollTop, container.scrollHeight - container.clientHeight));
  }, [items.length, itemHeight]);

  // Scroll to top
  const scrollToTop = useCallback(() => {
    const container = containerRef.current;
    if (container) {
      container.scrollTop = 0;
    }
  }, []);

  // Scroll to bottom
  const scrollToBottom = useCallback(() => {
    const container = containerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight - container.clientHeight;
    }
  }, []);

  // Render state
  if (loading) {
    return (
      <div className={`virtual-list loading ${className}`}>
        <div className="loading-container">
          <div className="loading-spinner" />
          <div className="loading-text">加载中...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`virtual-list error ${className}`}>
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <div className="error-message">{error}</div>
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

  if (items.length === 0) {
    return (
      <div className={`virtual-list empty ${className}`}>
        <div className="empty-container">
          <div className="empty-icon">📭</div>
          <div className="empty-message">{emptyMessage}</div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`virtual-list ${className}`}
      style={{ height: containerHeight }}
    >
      <div
        ref={containerRef}
        className="virtual-list-container"
        style={{ height: containerHeight, overflow: 'auto' }}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="list"
        aria-label="虚拟列表"
      >
        <div
          className="virtual-list-spacer"
          style={{ height: totalHeight }}
        >
          <div
            className="virtual-list-content"
            style={{
              position: 'absolute',
              top: startIndex * itemHeight,
              left: 0,
              right: 0,
              height: (endIndex - startIndex + 1) * itemHeight
            }}
          >
            {visibleItems.map((item, index) => (
              <div
                key={item.id || index}
                className="virtual-list-item"
                style={{
                  height: itemHeight,
                  opacity: isScrolling ? 0.7 : 1,
                  transition: 'opacity 0.2s ease'
                }}
                role="listitem"
                aria-rowindex={startIndex + index + 1}
              >
                {renderItem(item, startIndex + index)}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll indicators */}
      {scrollTop > 0 && (
        <button
          className="scroll-indicator scroll-top"
          onClick={scrollToTop}
          aria-label="滚动到顶部"
        >
          ↑
        </button>
      )}

      {scrollTop < totalHeight - containerHeight && (
        <button
          className="scroll-indicator scroll-bottom"
          onClick={scrollToBottom}
          aria-label="滚动到底部"
        >
          ↓
        </button>
      )}

      {/* List info */}
      <div className="virtual-list-info">
        <span className="item-count">
          显示 {startIndex + 1}-{Math.min(endIndex + 1, items.length)} / {items.length} 项
        </span>
        <span className="scroll-position">
          {Math.round((scrollTop / totalHeight) * 100)}%
        </span>
      </div>
    </div>
  );
};

// Hook for virtual list
export const useVirtualList = (items = [], options = {}) => {
  const {
    itemHeight = 60,
    containerHeight = 400,
    overscan = 5,
    pageSize = 50
  } = options;

  const [visibleItems, setVisibleItems] = useState(items.slice(0, pageSize));
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(items.length > pageSize);

  const loadMore = useCallback(() => {
    if (loading || !hasMore) return;

    setLoading(true);

    // Simulate loading delay
    setTimeout(() => {
      const currentLength = visibleItems.length;
      const newItems = items.slice(currentLength, currentLength + pageSize);

      setVisibleItems(prev => [...prev, ...newItems]);
      setHasMore(currentLength + pageSize < items.length);
      setLoading(false);
    }, 300);
  }, [loading, hasMore, visibleItems.length, items, pageSize]);

  const reset = useCallback(() => {
    setVisibleItems(items.slice(0, pageSize));
    setHasMore(items.length > pageSize);
    setLoading(false);
  }, [items, pageSize]);

  return {
    items: visibleItems,
    loading,
    hasMore,
    loadMore,
    reset,
    totalItems: items.length
  };
};

export default VirtualList;