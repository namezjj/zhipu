import { useState, useEffect, useCallback } from 'react';
import { useDataStream as useDataStreamContext } from '../context/AppContext';

const mockServers = [
  { id: 1, name: 'Web-Server-01', region: 'us-east-1', type: 'web' },
  { id: 2, name: 'API-Gateway-02', region: 'us-west-2', type: 'api' },
  { id: 3, name: 'Database-Main', region: 'eu-central-1', type: 'database' },
  { id: 4, name: 'Cache-Redis', region: 'asia-southeast-1', type: 'cache' },
  { id: 5, name: 'Load-Balancer', region: 'us-east-1', type: 'load-balancer' },
];

const generateHistoricalData = (minutes = 15) => {
  const data = [];
  const now = Date.now();
  const interval = 30000; // 30 seconds intervals

  for (let i = minutes * 60; i >= 0; i -= 0.5) {
    const timestamp = now - (i * 1000);
    const timeEntry = {
      timestamp,
      time: new Date(timestamp).toISOString(),
      servers: []
    };

    mockServers.forEach(server => {
      const baseLoad = Math.sin(i * 0.1) * 20 + 40;
      const noise = (Math.random() - 0.5) * 10;

      timeEntry.servers.push({
        ...server,
        cpu: Math.max(0, Math.min(100, baseLoad + noise + (Math.random() * 30))),
        memory: Math.max(0, Math.min(100, baseLoad + noise + (Math.random() * 25))),
        disk: Math.max(0, Math.min(100, 10 + Math.random() * 20)),
        netIn: Math.max(0, Math.floor(Math.random() * 1000)),
        netOut: Math.max(0, Math.floor(Math.random() * 1000)),
        load1m: Math.max(0, Math.min(10, (baseLoad + noise) / 10 + Math.random() * 2)),
        responseTime: Math.max(0, Math.floor(Math.random() * 500)),
        throughput: Math.max(0, Math.floor(Math.random() * 10000)),
      });
    });

    data.push(timeEntry);
  }

  return data;
};

const aggregateDataByDimension = (historicalData, dimension, timestamp) => {
  const relevantData = historicalData.filter(entry => entry.timestamp <= timestamp);

  if (dimension === 'server') {
    const latestEntry = relevantData[relevantData.length - 1];
    return latestEntry ? latestEntry.servers : [];
  }

  if (dimension === 'region') {
    const latestEntry = relevantData[relevantData.length - 1];
    if (!latestEntry) return [];

    const regions = {};
    latestEntry.servers.forEach(server => {
      if (!regions[server.region]) {
        regions[server.region] = {
          region: server.region,
          servers: [],
          cpu: 0,
          memory: 0,
          disk: 0,
          netIn: 0,
          netOut: 0,
          load1m: 0,
          count: 0
        };
      }
      regions[server.region].servers.push(server);
      regions[server.region].cpu += server.cpu;
      regions[server.region].memory += server.memory;
      regions[server.region].disk += server.disk;
      regions[server.region].netIn += server.netIn;
      regions[server.region].netOut += server.netOut;
      regions[server.region].load1m += server.load1m;
      regions[server.region].count++;
    });

    return Object.values(regions).map(region => ({
      ...region,
      cpu: Math.round(region.cpu / region.count),
      memory: Math.round(region.memory / region.count),
      disk: Math.round(region.disk / region.count),
      load1m: parseFloat((region.load1m / region.count).toFixed(2)),
    }));
  }

  if (dimension === 'type') {
    const latestEntry = relevantData[relevantData.length - 1];
    if (!latestEntry) return [];

    const types = {};
    latestEntry.servers.forEach(server => {
      if (!types[server.type]) {
        types[server.type] = {
          type: server.type,
          servers: [],
          cpu: 0,
          memory: 0,
          disk: 0,
          netIn: 0,
          netOut: 0,
          load1m: 0,
          count: 0
        };
      }
      types[server.type].servers.push(server);
      types[server.type].cpu += server.cpu;
      types[server.type].memory += server.memory;
      types[server.type].disk += server.disk;
      types[server.type].netIn += server.netIn;
      types[server.type].netOut += server.netOut;
      types[server.type].load1m += server.load1m;
      types[server.type].count++;
    });

    return Object.values(types).map(type => ({
      ...type,
      cpu: Math.round(type.cpu / type.count),
      memory: Math.round(type.memory / type.count),
      disk: Math.round(type.disk / type.count),
      load1m: parseFloat((type.load1m / type.count).toFixed(2)),
    }));
  }

  return [];
};

const getTimeSeriesData = (historicalData, dimension, metric, timestamp) => {
  const relevantData = historicalData.filter(entry => entry.timestamp <= timestamp);

  if (dimension === 'server') {
    const series = {};
    relevantData.forEach(entry => {
      entry.servers.forEach(server => {
        if (!series[server.name]) {
          series[server.name] = [];
        }
        series[server.name].push({
          timestamp: entry.timestamp,
          time: entry.time,
          value: server[metric]
        });
      });
    });
    return series;
  }

  if (dimension === 'region') {
    const series = {};
    relevantData.forEach(entry => {
      const regions = {};
      entry.servers.forEach(server => {
        if (!regions[server.region]) {
          regions[server.region] = { total: 0, count: 0 };
        }
        regions[server.region].total += server[metric];
        regions[server.region].count++;
      });

      Object.entries(regions).forEach(([region, data]) => {
        if (!series[region]) {
          series[region] = [];
        }
        series[region].push({
          timestamp: entry.timestamp,
          time: entry.time,
          value: metric === 'load1m' ? parseFloat((data.total / data.count).toFixed(2)) : Math.round(data.total / data.count)
        });
      });
    });
    return series;
  }

  if (dimension === 'type') {
    const series = {};
    relevantData.forEach(entry => {
      const types = {};
      entry.servers.forEach(server => {
        if (!types[server.type]) {
          types[server.type] = { total: 0, count: 0 };
        }
        types[server.type].total += server[metric];
        types[server.type].count++;
      });

      Object.entries(types).forEach(([type, data]) => {
        if (!series[type]) {
          series[type] = [];
        }
        series[type].push({
          timestamp: entry.timestamp,
          time: entry.time,
          value: metric === 'load1m' ? parseFloat((data.total / data.count).toFixed(2)) : Math.round(data.total / data.count)
        });
      });
    });
    return series;
  }

  return {};
};

export const useVisualizationData = (refreshInterval = 2000) => {
  const [historicalData, setHistoricalData] = useState([]);
  const [currentDimension, setCurrentDimension] = useState('server');
  const [currentMetric, setCurrentMetric] = useState('cpu');
  const [playbackTimestamp, setPlaybackTimestamp] = useState(Date.now());
  const [isLoading, setIsLoading] = useState(true);

  // Use global pause state instead of local isPlaying
  const { dataStream } = useDataStreamContext();
  const { isRunning, forceRefresh } = dataStream;

  const generateNewData = useCallback(() => {
    const newData = generateHistoricalData(15);
    setHistoricalData(newData);
    setPlaybackTimestamp(Date.now());
    setIsLoading(false);
  }, []);

  // Complete data reset function
  const resetVisualizationData = useCallback(() => {
    // Clear all historical data
    setHistoricalData([]);
    setIsLoading(true);

    // Reset timestamp to now
    setPlaybackTimestamp(Date.now());

    // Generate fresh data after a short delay
    setTimeout(() => {
      const newData = generateHistoricalData(15);
      setHistoricalData(newData);
      setIsLoading(false);
    }, 100);
  }, []);

  const getCurrentData = useCallback(() => {
    return aggregateDataByDimension(historicalData, currentDimension, playbackTimestamp);
  }, [historicalData, currentDimension, playbackTimestamp]);

  const getTimeSeries = useCallback(() => {
    return getTimeSeriesData(historicalData, currentDimension, currentMetric, playbackTimestamp);
  }, [historicalData, currentDimension, currentMetric, playbackTimestamp]);

  const getAggregatedMetrics = useCallback(() => {
    const currentData = getCurrentData();
    if (currentData.length === 0) return null;

    const total = currentData.reduce((acc, item) => ({
      cpu: acc.cpu + item.cpu,
      memory: acc.memory + item.memory,
      disk: acc.disk + item.disk,
      netIn: acc.netIn + item.netIn,
      netOut: acc.netOut + item.netOut,
      load1m: acc.load1m + item.load1m,
      responseTime: acc.responseTime + (item.responseTime || 0),
      throughput: acc.throughput + (item.throughput || 0),
      count: acc.count + 1
    }), { cpu: 0, memory: 0, disk: 0, netIn: 0, netOut: 0, load1m: 0, responseTime: 0, throughput: 0, count: 0 });

    return {
      cpu: Math.round(total.cpu / total.count),
      memory: Math.round(total.memory / total.count),
      disk: Math.round(total.disk / total.count),
      netIn: total.netIn,
      netOut: total.netOut,
      load1m: parseFloat((total.load1m / total.count).toFixed(2)),
      responseTime: Math.round(total.responseTime / total.count),
      throughput: Math.round(total.throughput / total.count),
    };
  }, [getCurrentData]);

  const togglePlayback = useCallback(() => {
    // This will now delegate to the global toggle
    // But we keep this for backward compatibility
  }, []);

  const setPlaybackTime = useCallback((timestamp) => {
    setPlaybackTimestamp(timestamp);
  }, []);

  // Initialize data
  useEffect(() => {
    generateNewData();
  }, [generateNewData]);

  // Watch for force refresh events (works even when paused)
  useEffect(() => {
    if (!forceRefresh) return;

    const now = Date.now();
    const timeSinceRefresh = now - forceRefresh;

    // If refresh was just triggered (within 1000ms), execute data reset
    if (timeSinceRefresh < 1000) {
      resetVisualizationData();
    }
  }, [forceRefresh, resetVisualizationData]);

  // Auto-refresh respects global pause state
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      generateNewData();
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [isRunning, refreshInterval, generateNewData]);

  return {
    historicalData,
    currentDimension,
    currentMetric,
    playbackTimestamp,
    isPlaying: isRunning, // Map global state to expected interface
    isLoading,
    getCurrentData,
    getTimeSeries,
    getAggregatedMetrics,
    setCurrentDimension,
    setCurrentMetric,
    togglePlayback,
    setPlaybackTime,
    generateNewData,
  };
};