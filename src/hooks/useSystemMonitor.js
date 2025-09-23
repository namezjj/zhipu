import { useState, useEffect, useCallback } from 'react';
import { useDataStream as useDataStreamContext } from '../context/AppContext';

const mockServers = [
  { id: 1, name: 'Web-Server-01', region: 'us-east-1' },
  { id: 2, name: 'API-Gateway-02', region: 'us-west-2' },
  { id: 3, name: 'Database-Main', region: 'eu-central-1' },
  { id: 4, name: 'Cache-Redis', region: 'asia-southeast-1' },
  { id: 5, name: 'Load-Balancer', region: 'us-east-1' },
];

const generateSystemMetrics = () => {
  const serverMetrics = mockServers.map(server => ({
    ...server,
    cpu: Math.floor(Math.random() * 100),
    memory: Math.floor(Math.random() * 100),
    disk: Math.floor(Math.random() * 100),
    netIn: Math.floor(Math.random() * 1000), // Mbps
    netOut: Math.floor(Math.random() * 1000), // Mbps
    load1m: parseFloat((Math.random() * 8).toFixed(2)),
    load5m: parseFloat((Math.random() * 6).toFixed(2)),
    load15m: parseFloat((Math.random() * 4).toFixed(2)),
    timestamp: new Date().toISOString(),
  }));

  // Calculate system averages
  const avgCpu = Math.round(serverMetrics.reduce((sum, s) => sum + s.cpu, 0) / serverMetrics.length);
  const avgMemory = Math.round(serverMetrics.reduce((sum, s) => sum + s.memory, 0) / serverMetrics.length);
  const avgDisk = Math.round(serverMetrics.reduce((sum, s) => sum + s.disk, 0) / serverMetrics.length);
  const avgLoad1m = parseFloat((serverMetrics.reduce((sum, s) => sum + s.load1m, 0) / serverMetrics.length).toFixed(2));

  const totalNetIn = serverMetrics.reduce((sum, s) => sum + s.netIn, 0);
  const totalNetOut = serverMetrics.reduce((sum, s) => sum + s.netOut, 0);

  // Calculate load balance metrics
  const maxNetIn = Math.max(...serverMetrics.map(s => s.netIn));
  const minNetIn = Math.min(...serverMetrics.map(s => s.netIn));
  const maxNetOut = Math.max(...serverMetrics.map(s => s.netOut));
  const minNetOut = Math.min(...serverMetrics.map(s => s.netOut));

  const netInRatio = maxNetIn / (minNetIn || 1);
  const netOutRatio = maxNetOut / (minNetOut || 1);

  return {
    serverMetrics,
    systemMetrics: {
      cpu: avgCpu,
      memory: avgMemory,
      disk: avgDisk,
      netIn: totalNetIn,
      netOut: totalNetOut,
      load1m: avgLoad1m,
    },
    loadBalance: {
      netInRatio,
      netOutRatio,
      maxNetIn,
      minNetIn,
      maxNetOut,
      minNetOut,
      isBalanced: netInRatio <= 3 && netOutRatio <= 3,
    },
    timestamp: new Date().toISOString(),
  };
};

const evaluateHealthStatus = (metrics) => {
  const { cpu, memory, load1m } = metrics.systemMetrics;
  const { isBalanced } = metrics.loadBalance;

  const criticalConditions = [];
  const warningConditions = [];

  // Check critical conditions
  if (cpu > 90) criticalConditions.push('CPU严重过载');
  if (memory > 95) criticalConditions.push('内存严重不足');
  if (load1m > 8) criticalConditions.push('负载极高');

  // Check warning conditions
  if (cpu > 85) warningConditions.push('CPU使用率偏高');
  if (memory > 90) warningConditions.push('内存使用率偏高');
  if (load1m > 5) warningConditions.push('负载偏高');
  if (!isBalanced) warningConditions.push('负载分布不均');

  // Determine overall health status
  let healthStatus = 'healthy';
  let healthColor = 'var(--success-green)';
  let healthText = '健康';
  let healthIcon = '✅';

  if (criticalConditions.length > 0) {
    healthStatus = 'critical';
    healthColor = 'var(--error-red)';
    healthText = '严重';
    healthIcon = '🚨';
  } else if (warningConditions.length > 0) {
    healthStatus = 'warning';
    healthColor = 'var(--warning-yellow)';
    healthText = '警告';
    healthIcon = '⚠️';
  }

  // Calculate health score (0-100)
  let healthScore = 100;
  healthScore -= Math.max(0, cpu - 70) * 2; // Lose 2 points per % over 70%
  healthScore -= Math.max(0, memory - 80) * 2; // Lose 2 points per % over 80%
  healthScore -= Math.max(0, load1m - 2) * 10; // Lose 10 points per load unit over 2
  if (!isBalanced) healthScore -= 15; // Lose 15 points for unbalanced load

  healthScore = Math.max(0, Math.min(100, Math.round(healthScore)));

  return {
    status: healthStatus,
    color: healthColor,
    text: healthText,
    icon: healthIcon,
    score: healthScore,
    criticalConditions,
    warningConditions,
  };
};

export const useSystemMonitor = (refreshInterval = 1500) => {
  const [metrics, setMetrics] = useState(null);
  const [health, setHealth] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(null);

  // Use global pause state
  const { dataStream } = useDataStreamContext();
  const { isRunning, forceRefresh } = dataStream;

  const refreshMetrics = useCallback(() => {
    setIsRefreshing(true);

    const newMetrics = generateSystemMetrics();
    const healthEvaluation = evaluateHealthStatus(newMetrics);

    setMetrics(newMetrics);
    setHealth(healthEvaluation);
    setLastRefresh(new Date());
    setIsRefreshing(false);
  }, []);

  // Complete data reset function
  const resetSystemMetrics = useCallback(() => {
    // Clear all metrics and health data
    setMetrics(null);
    setHealth(null);
    setIsRefreshing(true);

    // Generate fresh data after a short delay
    setTimeout(() => {
      const newMetrics = generateSystemMetrics();
      const healthEvaluation = evaluateHealthStatus(newMetrics);

      setMetrics(newMetrics);
      setHealth(healthEvaluation);
      setLastRefresh(new Date());
      setIsRefreshing(false);
    }, 100);
  }, []);

  // Initialize metrics
  useEffect(() => {
    refreshMetrics();
  }, [refreshMetrics]);

  // Watch for force refresh events (works even when paused)
  useEffect(() => {
    if (!forceRefresh) return;

    const now = Date.now();
    const timeSinceRefresh = now - forceRefresh;

    // If refresh was just triggered (within 1000ms), execute data reset
    if (timeSinceRefresh < 1000) {
      resetSystemMetrics();
    }
  }, [forceRefresh, resetSystemMetrics]);

  // Set up auto-refresh that respects global pause state
  useEffect(() => {
    if (!isRunning) return; // Don't refresh when paused

    const interval = setInterval(() => {
      refreshMetrics();
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [refreshInterval, refreshMetrics, isRunning]);

  const formatUptime = (timestamp) => {
    if (!timestamp) return '--';
    const now = new Date();
    const refreshTime = new Date(timestamp);
    const diff = now - refreshTime;
    const seconds = Math.floor(diff / 1000);

    if (seconds < 60) return `${seconds}秒前`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}分钟前`;
    return `${Math.floor(seconds / 3600)}小时前`;
  };

  const getMetricColor = (value, type) => {
    if (type === 'cpu' || type === 'memory') {
      if (value > 90) return 'var(--error-red)';
      if (value > 85) return 'var(--warning-yellow)';
      return 'var(--success-green)';
    }
    if (type === 'disk') {
      if (value > 95) return 'var(--error-red)';
      if (value > 90) return 'var(--warning-yellow)';
      return 'var(--success-green)';
    }
    if (type === 'load') {
      if (value > 8) return 'var(--error-red)';
      if (value > 5) return 'var(--warning-yellow)';
      return 'var(--success-green)';
    }
    return 'var(--text-primary)';
  };

  const getLoadBalanceColor = (ratio) => {
    if (ratio > 5) return 'var(--error-red)';
    if (ratio > 3) return 'var(--warning-yellow)';
    return 'var(--success-green)';
  };

  return {
    metrics,
    health,
    isRefreshing,
    lastRefresh,
    refreshMetrics,
    formatUptime,
    getMetricColor,
    getLoadBalanceColor,
  };
};