import { useState, useEffect, useRef, useCallback } from 'react';

export const usePerformance = (options = {}) => {
  const {
    enablePerformanceMonitoring = false,
    enableFrameRateMonitoring = false,
    enableMemoryMonitoring = false
  } = options;

  const [metrics, setMetrics] = useState({
    fps: 0,
    memory: {
      used: 0,
      total: 0,
      percentage: 0
    },
    renderTime: 0,
    componentRenders: 0
  });

  const frameCountRef = useRef(0);
  const lastFrameTimeRef = useRef(0);
  const renderCountRef = useRef(0);
  const lastRenderTimeRef = useRef(0);

  // FPS monitoring
  useEffect(() => {
    if (!enableFrameRateMonitoring) return;

    let animationFrameId;

    const measureFPS = (timestamp) => {
      if (lastFrameTimeRef.current) {
        const delta = timestamp - lastFrameTimeRef.current;
        frameCountRef.current++;

        if (frameCountRef.current >= 60) {
          const fps = Math.round(1000 / (delta / frameCountRef.current));
          setMetrics(prev => ({ ...prev, fps }));
          frameCountRef.current = 0;
        }
      }

      lastFrameTimeRef.current = timestamp;
      animationFrameId = requestAnimationFrame(measureFPS);
    };

    animationFrameId = requestAnimationFrame(measureFPS);

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [enableFrameRateMonitoring]);

  // Memory monitoring
  useEffect(() => {
    if (!enableMemoryMonitoring || !('memory' in performance)) return;

    const intervalId = setInterval(() => {
      if (performance.memory) {
        const { usedJSHeapSize, totalJSHeapSize } = performance.memory;
        const percentage = Math.round((usedJSHeapSize / totalJSHeapSize) * 100);

        setMetrics(prev => ({
          ...prev,
          memory: {
            used: Math.round(usedJSHeapSize / 1024 / 1024), // MB
            total: Math.round(totalJSHeapSize / 1024 / 1024), // MB
            percentage
          }
        }));
      }
    }, 5000);

    return () => {
      clearInterval(intervalId);
    };
  }, [enableMemoryMonitoring]);

  // Component render time tracking
  const trackRender = useCallback(() => {
    const now = performance.now();
    renderCountRef.current++;

    if (lastRenderTimeRef.current) {
      const renderTime = now - lastRenderTimeRef.current;
      setMetrics(prev => ({
        ...prev,
        renderTime,
        componentRenders: renderCountRef.current
      }));
    }

    lastRenderTimeRef.current = now;
  }, []);

  // Performance optimization utilities
  const useCallbackWithTracking = useCallback((callback, deps) => {
    const wrappedCallback = useCallback((...args) => {
      const start = performance.now();
      const result = callback(...args);
      const end = performance.now();
      const duration = end - start;

      if (duration > 16) { // Log slow operations
        console.warn(`Slow operation detected: ${duration.toFixed(2)}ms`, callback);
      }

      return result;
    }, deps);

    return wrappedCallback;
  }, []);

  const useMemoWithTracking = useCallback((factory, deps) => {
    const start = performance.now();
    const result = factory();
    const end = performance.now();
    const duration = end - start;

    if (duration > 16) { // Log slow computations
      console.warn(`Slow computation detected: ${duration.toFixed(2)}ms`, factory);
    }

    return result;
  }, []);

  // Debounce utility
  const useDebouncedCallback = useCallback((callback, delay) => {
    const timeoutRef = useRef();

    return useCallback((...args) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        callback(...args);
      }, delay);
    }, [callback, delay]);
  }, []);

  // Throttle utility
  const useThrottledCallback = useCallback((callback, delay) => {
    const lastCallRef = useRef(0);

    return useCallback((...args) => {
      const now = Date.now();
      if (now - lastCallRef.current >= delay) {
        callback(...args);
        lastCallRef.current = now;
      }
    }, [callback, delay]);
  }, []);

  return {
    metrics,
    trackRender,
    useCallbackWithTracking,
    useMemoWithTracking,
    useDebouncedCallback,
    useThrottledCallback
  };
};

// Hook for measuring component render time
export const useRenderTime = (componentName) => {
  const renderTimesRef = useRef([]);
  const lastRenderTimeRef = useRef(null);

  useEffect(() => {
    const now = performance.now();

    if (lastRenderTimeRef.current) {
      const renderTime = now - lastRenderTimeRef.current;
      renderTimesRef.current.push(renderTime);

      // Keep only last 100 renders
      if (renderTimesRef.current.length > 100) {
        renderTimesRef.current.shift();
      }

      // Log slow renders
      if (renderTime > 16) {
        console.warn(`Slow render in ${componentName}: ${renderTime.toFixed(2)}ms`);
      }
    }

    lastRenderTimeRef.current = now;
  });

  const getAverageRenderTime = useCallback(() => {
    if (renderTimesRef.current.length === 0) return 0;
    const sum = renderTimesRef.current.reduce((a, b) => a + b, 0);
    return sum / renderTimesRef.current.length;
  }, []);

  const getMaxRenderTime = useCallback(() => {
    return renderTimesRef.current.length > 0
      ? Math.max(...renderTimesRef.current)
      : 0;
  }, []);

  return {
    averageRenderTime: getAverageRenderTime(),
    maxRenderTime: getMaxRenderTime(),
    renderCount: renderTimesRef.current.length
  };
};

// Hook for intersection observer (lazy loading)
export const useIntersectionObserver = (
  targetRef,
  options = {
    threshold: 0.1,
    root: null,
    rootMargin: '0px'
  }
) => {
  const [isIntersecting, setIsIntersecting] = useState(false);

  useEffect(() => {
    const target = targetRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsIntersecting(entry.isIntersecting);
    }, options);

    observer.observe(target);

    return () => {
      observer.unobserve(target);
    };
  }, [targetRef, options]);

  return isIntersecting;
};

// Hook for window size monitoring
export const useWindowSize = () => {
  const [windowSize, setWindowSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };

    const debouncedResize = debounce(handleResize, 100);
    window.addEventListener('resize', debouncedResize);

    return () => {
      window.removeEventListener('resize', debouncedResize);
    };
  }, []);

  return windowSize;
};

// Debounce utility
const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

export default usePerformance;