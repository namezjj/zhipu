import React, { createContext, useContext, useReducer, useEffect } from 'react';

// Action types
const ACTIONS = {
  SET_THEME: 'SET_THEME',
  TOGGLE_THEME: 'TOGGLE_THEME',
  SET_DATA_STREAM: 'SET_DATA_STREAM',
  SET_SEARCH_TERM: 'SET_SEARCH_TERM',
  SET_VISUALIZATION: 'SET_VISUALIZATION',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  ADD_NOTIFICATION: 'ADD_NOTIFICATION',
  REMOVE_NOTIFICATION: 'REMOVE_NOTIFICATION',
  CLEAR_NOTIFICATIONS: 'CLEAR_NOTIFICATIONS',
  SET_DIMENSION: 'SET_DIMENSION',
  SET_METRIC: 'SET_METRIC',
  SET_PLAYBACK: 'SET_PLAYBACK',
  RESET_STATE: 'RESET_STATE',
  TOGGLE_DATA_STREAM: 'TOGGLE_DATA_STREAM',
  FORCE_REFRESH: 'FORCE_REFRESH'
};

// Initial state
const initialState = {
  theme: 'dark',
  dataStream: {
    isRunning: false,
    searchTerm: '',
    lastUpdate: null,
    error: null
  },
  visualization: {
    currentDimension: 'server',
    currentMetric: 'cpu',
    playbackTimestamp: Date.now(),
    isPlaying: true,
    viewMode: 'dashboard'
  },
  ui: {
    loading: false,
    error: null,
    notifications: []
  },
  preferences: {
    autoRefresh: true,
    refreshInterval: 2000,
    density: 'normal'
  }
};

// Reducer
const appReducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.SET_THEME:
      return {
        ...state,
        theme: action.payload
      };

    case ACTIONS.TOGGLE_THEME:
      return {
        ...state,
        theme: state.theme === 'dark' ? 'light' : 'dark'
      };

    case ACTIONS.SET_DATA_STREAM:
      return {
        ...state,
        dataStream: {
          ...state.dataStream,
          ...action.payload
        }
      };

    case ACTIONS.SET_SEARCH_TERM:
      return {
        ...state,
        dataStream: {
          ...state.dataStream,
          searchTerm: action.payload
        }
      };

    case ACTIONS.SET_VISUALIZATION:
      return {
        ...state,
        visualization: {
          ...state.visualization,
          ...action.payload
        }
      };

    case ACTIONS.SET_DIMENSION:
      return {
        ...state,
        visualization: {
          ...state.visualization,
          currentDimension: action.payload
        }
      };

    case ACTIONS.SET_METRIC:
      return {
        ...state,
        visualization: {
          ...state.visualization,
          currentMetric: action.payload
        }
      };

    case ACTIONS.SET_PLAYBACK:
      return {
        ...state,
        visualization: {
          ...state.visualization,
          playbackTimestamp: action.payload
        }
      };

    case ACTIONS.SET_LOADING:
      return {
        ...state,
        ui: {
          ...state.ui,
          loading: action.payload
        }
      };

    case ACTIONS.SET_ERROR:
      return {
        ...state,
        ui: {
          ...state.ui,
          error: action.payload
        }
      };

    case ACTIONS.ADD_NOTIFICATION:
      return {
        ...state,
        ui: {
          ...state.ui,
          notifications: [
            ...state.ui.notifications,
            {
              id: Date.now(),
              timestamp: new Date(),
              ...action.payload
            }
          ]
        }
      };

    case ACTIONS.REMOVE_NOTIFICATION:
      return {
        ...state,
        ui: {
          ...state.ui,
          notifications: state.ui.notifications.filter(
            notification => notification.id !== action.payload
          )
        }
      };

    case ACTIONS.CLEAR_NOTIFICATIONS:
      return {
        ...state,
        ui: {
          ...state.ui,
          notifications: []
        }
      };

    case ACTIONS.RESET_STATE:
      return {
        ...initialState,
        theme: state.theme // Preserve theme preference
      };

    case ACTIONS.TOGGLE_DATA_STREAM:
      return {
        ...state,
        dataStream: {
          ...state.dataStream,
          isRunning: !state.dataStream.isRunning,
          lastUpdate: !state.dataStream.isRunning ? Date.now() : state.dataStream.lastUpdate
        }
      };

    case ACTIONS.FORCE_REFRESH:
      return {
        ...state,
        dataStream: {
          ...state.dataStream,
          forceRefresh: Date.now(), // Timestamp for force refresh
          lastUpdate: Date.now()
        }
      };

    default:
      return state;
  }
};

// Context
const AppContext = createContext();

// Provider component
export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load saved preferences from localStorage
  useEffect(() => {
    const savedPreferences = localStorage.getItem('appPreferences');
    if (savedPreferences) {
      try {
        const preferences = JSON.parse(savedPreferences);
        dispatch({ type: ACTIONS.SET_THEME, payload: preferences.theme || 'dark' });
      } catch (error) {
        console.error('Failed to load preferences:', error);
      }
    }

    // Load data stream state
    const dataStreamState = localStorage.getItem('dataStreamState');
    if (dataStreamState) {
      try {
        const dataStream = JSON.parse(dataStreamState);
        dispatch({ type: ACTIONS.SET_DATA_STREAM, payload: dataStream });
      } catch (error) {
        console.error('Failed to load data stream state:', error);
      }
    }
  }, []);

  // Save preferences to localStorage when they change
  useEffect(() => {
    const preferences = {
      theme: state.theme,
      preferences: state.preferences
    };
    localStorage.setItem('appPreferences', JSON.stringify(preferences));
  }, [state.theme, state.preferences]);

  // Save data stream state
  useEffect(() => {
    localStorage.setItem('dataStreamState', JSON.stringify(state.dataStream));
  }, [state.dataStream]);

  // Auto-dismiss notifications
  useEffect(() => {
    const timeouts = state.ui.notifications.map(notification => {
      if (notification.autoDismiss !== false) {
        return setTimeout(() => {
          dispatch({
            type: ACTIONS.REMOVE_NOTIFICATION,
            payload: notification.id
          });
        }, notification.duration || 5000);
      }
      return null;
    });

    return () => {
      timeouts.forEach(timeout => {
        if (timeout) clearTimeout(timeout);
      });
    };
  }, [state.ui.notifications]);

  // Action creators
  const actions = {
    setTheme: (theme) => dispatch({ type: ACTIONS.SET_THEME, payload: theme }),
    toggleTheme: () => dispatch({ type: ACTIONS.TOGGLE_THEME }),
    setDataStream: (data) => dispatch({ type: ACTIONS.SET_DATA_STREAM, payload: data }),
    setSearchTerm: (term) => dispatch({ type: ACTIONS.SET_SEARCH_TERM, payload: term }),
    setVisualization: (config) => dispatch({ type: ACTIONS.SET_VISUALIZATION, payload: config }),
    setDimension: (dimension) => dispatch({ type: ACTIONS.SET_DIMENSION, payload: dimension }),
    setMetric: (metric) => dispatch({ type: ACTIONS.SET_METRIC, payload: metric }),
    setPlayback: (timestamp) => dispatch({ type: ACTIONS.SET_PLAYBACK, payload: timestamp }),
    setLoading: (loading) => dispatch({ type: ACTIONS.SET_LOADING, payload: loading }),
    setError: (error) => dispatch({ type: ACTIONS.SET_ERROR, payload: error }),
    addNotification: (notification) => dispatch({ type: ACTIONS.ADD_NOTIFICATION, payload: notification }),
    removeNotification: (id) => dispatch({ type: ACTIONS.REMOVE_NOTIFICATION, payload: id }),
    clearNotifications: () => dispatch({ type: ACTIONS.CLEAR_NOTIFICATIONS }),
    resetState: () => dispatch({ type: ACTIONS.RESET_STATE }),
    toggleDataStream: () => dispatch({ type: ACTIONS.TOGGLE_DATA_STREAM }),
    refreshAllData: () => {
      // Force refresh that works even when paused
      dispatch({ type: ACTIONS.FORCE_REFRESH });
    }
  };

  const value = {
    state,
    actions
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

// Hook to use context
export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

// Custom hooks for specific contexts
export const useTheme = () => {
  const { state, actions } = useAppContext();
  return {
    theme: state.theme,
    setTheme: actions.setTheme,
    toggleTheme: actions.toggleTheme
  };
};

export const useDataStream = () => {
  const { state, actions } = useAppContext();
  return {
    dataStream: state.dataStream,
    setSearchTerm: actions.setSearchTerm,
    setDataStream: actions.setDataStream,
    toggleDataStream: actions.toggleDataStream,
    refreshAllData: actions.refreshAllData
  };
};

export const useVisualization = () => {
  const { state, actions } = useAppContext();
  return {
    visualization: state.visualization,
    setDimension: actions.setDimension,
    setMetric: actions.setMetric,
    setPlayback: actions.setPlayback,
    setVisualization: actions.setVisualization
  };
};

export const useNotifications = () => {
  const { state, actions } = useAppContext();
  return {
    notifications: state.ui.notifications,
    addNotification: actions.addNotification,
    removeNotification: actions.removeNotification,
    clearNotifications: actions.clearNotifications
  };
};

export const useLoading = () => {
  const { state, actions } = useAppContext();
  return {
    loading: state.ui.loading,
    setLoading: actions.setLoading,
    error: state.ui.error,
    setError: actions.setError
  };
};

export default AppContext;