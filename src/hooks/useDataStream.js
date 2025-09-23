import { useState, useEffect, useCallback, useRef } from 'react';
import { useDataStream as useDataStreamContext } from '../context/AppContext';

const mockServers = [
  { id: 1, name: 'Web-Server-01', tags: ['web', 'production'], region: 'us-east-1', status: 'active' },
  { id: 2, name: 'API-Gateway-02', tags: ['api', 'gateway'], region: 'us-west-2', status: 'active' },
  { id: 3, name: 'Database-Main', tags: ['database', 'mysql'], region: 'eu-central-1', status: 'active' },
  { id: 4, name: 'Cache-Redis', tags: ['cache', 'redis'], region: 'asia-southeast-1', status: 'active' },
  { id: 5, name: 'Load-Balancer', tags: ['lb', 'nginx'], region: 'us-east-1', status: 'active' },
];

const generateMockData = (servers) => {
  return servers.map(server => ({
    ...server,
    cpu: Math.floor(Math.random() * 100),
    memory: Math.floor(Math.random() * 100),
    disk: Math.floor(Math.random() * 100),
    network: Math.floor(Math.random() * 1000),
    timestamp: new Date().toISOString(),
    requests: Math.floor(Math.random() * 10000),
    responseTime: Math.floor(Math.random() * 500) + 50,
  }));
};

// State persistence utilities
const saveStateToStorage = (key, state) => {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch (error) {
    console.warn('Failed to save state to localStorage:', error);
  }
};

const loadStateFromStorage = (key, defaultValue) => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch (error) {
    console.warn('Failed to load state from localStorage:', error);
    return defaultValue;
  }
};

export const useDataStream = () => {
  const [data, setData] = useState([]);
  const [error, setError] = useState(null);

  const intervalRef = useRef(null);
  const isMounted = useRef(true);

  // Use global state from AppContext
  const { dataStream, setSearchTerm, toggleDataStream } = useDataStreamContext();
  const { isRunning, searchTerm: globalSearchTerm, lastUpdate, forceRefresh } = dataStream;

  const filteredData = useCallback(() => {
    if (!globalSearchTerm.trim()) return data;

    return data.filter(item => {
      const searchLower = globalSearchTerm.toLowerCase();
      return (
        item.name.toLowerCase().includes(searchLower) ||
        item.tags.some(tag => tag.toLowerCase().includes(searchLower)) ||
        item.region.toLowerCase().includes(searchLower)
      );
    });
  }, [data, globalSearchTerm]);

  const generateNewData = useCallback(() => {
    try {
      const newData = generateMockData(mockServers);
      if (isMounted.current) {
        setData(newData);
        setLastUpdate(new Date().toISOString());
        setError(null);
      }
    } catch (err) {
      if (isMounted.current) {
        setError('数据生成失败');
        console.error('Data generation error:', err);
      }
    }
  }, []);

  // Start or stop data stream based on global state
  useEffect(() => {
    if (isRunning && !intervalRef.current) {
      // Start interval
      intervalRef.current = setInterval(() => {
        generateNewData();
      }, 2000);
    } else if (!isRunning && intervalRef.current) {
      // Stop interval
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning, generateNewData]);

  const refreshData = useCallback(() => {
    generateNewData();
  }, [generateNewData]);

  const resetData = useCallback(() => {
    // Complete data reset: clear everything
    setData([]);
    setError(null);

    // Clear any running interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    // Generate fresh data immediately
    setTimeout(() => {
      generateNewData();
    }, 100);
  }, [generateNewData]);

  const clearSearch = useCallback(() => {
    setSearchTerm('');
  }, [setSearchTerm]);

  // Handle global data reset
  const handleDataReset = useCallback(() => {
    // Complete reset: clear all data and restart fresh
    setData([]);
    setError(null);

    // Clear interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    // Generate new fresh data
    generateNewData();
  }, [generateNewData]);

  // Initial data load
  useEffect(() => {
    refreshData();
  }, []);

  // Watch for force refresh events (works even when paused)
  useEffect(() => {
    if (!forceRefresh) return;

    const now = Date.now();
    const timeSinceRefresh = now - forceRefresh;

    // If refresh was just triggered (within 1000ms), execute data reset
    if (timeSinceRefresh < 1000) {
      handleDataReset();
    }
  }, [forceRefresh, handleDataReset]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isMounted.current = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, []);

  return {
    data: filteredData(),
    isRunning,
    toggleDataStream,
    refreshData,
    resetData,
    searchTerm: globalSearchTerm,
    setSearchTerm,
    clearSearch,
    lastUpdate,
    error,
    rawServers: mockServers,
    isLoading: data.length === 0 && !error,
  };
};