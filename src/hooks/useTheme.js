import { useState, useEffect } from 'react';

const themes = {
  dark: {
    '--primary-bg': '#0a0e27',
    '--secondary-bg': '#1a1d3e',
    '--tertiary-bg': '#2a2f55',
    '--hover-bg': '#3a4066',
    '--accent-blue': '#00d4ff',
    '--accent-blue-light': '#00e5ff',
    '--accent-blue-hover': '#00f0ff',
    '--success-green': '#00ff88',
    '--warning-yellow': '#ffb800',
    '--error-red': '#ff4757',
    '--text-primary': '#e6eef9',
    '--text-secondary': '#9aa5b1',
    '--text-tertiary': '#7a8694',
    '--border-color': '#2a2f55',
    '--shadow-color': 'rgba(0, 0, 0, 0.5)',
  },
  light: {
    '--primary-bg': '#f8f9fa',
    '--secondary-bg': '#ffffff',
    '--tertiary-bg': '#e9ecef',
    '--hover-bg': '#dee2e6',
    '--accent-blue': '#0066cc',
    '--accent-blue-light': '#0080ff',
    '--accent-blue-hover': '#0099ff',
    '--success-green': '#28a745',
    '--warning-yellow': '#ffc107',
    '--error-red': '#dc3545',
    '--text-primary': '#212529',
    '--text-secondary': '#6c757d',
    '--text-tertiary': '#adb5bd',
    '--border-color': '#dee2e6',
    '--shadow-color': 'rgba(0, 0, 0, 0.1)',
  },
};

export const useTheme = () => {
  const [currentTheme, setCurrentTheme] = useState('dark');

  const toggleTheme = () => {
    setCurrentTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  useEffect(() => {
    const root = document.documentElement;
    const theme = themes[currentTheme];

    Object.entries(theme).forEach(([property, value]) => {
      root.style.setProperty(property, value);
    });
  }, [currentTheme]);

  return {
    theme: currentTheme,
    toggleTheme,
  };
};