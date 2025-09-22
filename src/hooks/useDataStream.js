import { useState, useEffect, useCallback, useRef } from 'react';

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
  const [isRunning, setIsRunning] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [lastUpdate, setLastUpdate] = useState(null);
  const [error, setError] = useState(null);

  const intervalRef = useRef(null);
  const isMounted = useRef(true);

  // Load persisted state on mount
  useEffect(() => {
    const persistedState = loadStateFromStorage('dataStreamState', {
      isRunning: false,
      searchTerm: '',
      lastUpdate: null
    });

    setIsRunning(persistedState.isRunning);
    setSearchTerm(persistedState.searchTerm);
    setLastUpdate(persistedState.lastUpdate);

    // Initial data load
    refreshData();

    return () => {
      isMounted.current = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Save state to localStorage when important values change
  useEffect(() => {
    const stateToSave = {
      isRunning,
      searchTerm,
      lastUpdate
    };
    saveStateToStorage('dataStreamState', stateToSave);
  }, [isRunning, searchTerm, lastUpdate]);

  const filteredData = useCallback(() => {
    if (!searchTerm.trim()) return data;

    return data.filter(item => {
      const searchLower = searchTerm.toLowerCase();
      return (
        item.name.toLowerCase().includes(searchLower) ||
        item.tags.some(tag => tag.toLowerCase().includes(searchLower)) ||
        item.region.toLowerCase().includes(searchLower)
      );
    });
  }, [data, searchTerm]);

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

  const startDataStream = useCallback(() => {
    if (isRunning) return;

    setIsRunning(true);
    setError(null);

    // Start interval if not already running
    if (!intervalRef.current) {
      intervalRef.current = setInterval(() => {
        generateNewData();
      }, 2000);
    }
  }, [isRunning, generateNewData]);

  const stopDataStream = useCallback(() => {
    if (!isRunning) return;

    setIsRunning(false);

    // Clear interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, [isRunning]);

  const refreshData = useCallback(() => {
    generateNewData();
  }, [generateNewData]);

  const toggleDataStream = useCallback(() => {
    if (isRunning) {
      stopDataStream();
    } else {
      startDataStream();
    }
  }, [isRunning, startDataStream, stopDataStream]);

  const resetData = useCallback(() => {
    setData([]);
    setSearchTerm('');
    setError(null);
    setLastUpdate(null);
    stopDataStream();
  }, [stopDataStream]);

  const clearSearch = useCallback(() => {
    setSearchTerm('');
  }, []);

  // Auto-start if was running before
  useEffect(() => {
    if (isRunning && !intervalRef.current) {
      startDataStream();
    }
  }, [isRunning, startDataStream]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isMounted.current = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return {
    data: filteredData(),
    isRunning,
    toggleDataStream,
    startDataStream,
    stopDataStream,
    refreshData,
    resetData,
    searchTerm,
    setSearchTerm,
    clearSearch,
    lastUpdate,
    error,
    rawServers: mockServers,
    isLoading: data.length === 0 && !error,
  };
};