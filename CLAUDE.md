# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a React-based monitoring dashboard application with dark theme support and responsive layout. The project uses Create React App with React 18 and implements a comprehensive monitoring interface with real-time data visualization, performance monitoring, and accessibility features.

## Development Commands

### Basic Commands
- `npm start` - Start development server on localhost:3000
- `npm run build` - Create production build
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App (not recommended)

### Development Environment
- Development server runs on port 3000 by default
- Hot reload enabled for development
- Build output goes to `build/` directory

## Architecture Overview

### Core Architecture
- **Framework**: React 18 with functional components and Hooks
- **State Management**: React Context API with useReducer pattern
- **Styling**: CSS-in-JS approach using CSS variables for theming
- **Performance**: Code splitting with React.lazy() and Suspense
- **Accessibility**: WCAG 2.1 AA compliance with ARIA attributes

### Directory Structure
```
src/
├── components/          # React components
│   ├── TopBar.js        # Header with theme toggle and controls
│   ├── Sidebar.js       # Navigation sidebar
│   ├── SystemStatus.js  # System status indicators
│   ├── MainVisualization.js # Main dashboard area
│   ├── PerformanceMonitor.js # Performance metrics overlay
│   ├── VirtualList.js   # Virtual scrolling for large datasets
│   ├── ErrorBoundary.js # Error handling wrapper
│   ├── EmptyState.js    # Empty state display
│   └── ...             # Other UI components
├── context/
│   └── AppContext.js   # Global state management
├── hooks/              # Custom React hooks
│   ├── usePerformance.js    # Performance monitoring
│   ├── useDataStream.js     # Data stream management
│   ├── useDebounce.js       # Debounce utilities
│   ├── useSystemMonitor.js  # System monitoring
│   ├── useTasks.js          # Task management
│   ├── useTheme.js          # Theme management
│   └── useVisualizationData.js # Data visualization
├── App.js              # Main application component
├── App.css             # Application-specific styles
└── index.css           # Global styles and CSS variables
```

## State Management

### AppContext Structure
The application uses a centralized Context API with useReducer:

```javascript
// Key state sections:
- theme: 'dark' | 'light'
- dataStream: { isRunning, searchTerm, lastUpdate, error }
- visualization: { currentDimension, currentMetric, playbackTimestamp, isPlaying, viewMode }
- ui: { loading, error, notifications }
- preferences: { autoRefresh, refreshInterval, density }
```

### Available Actions
- `setTheme(theme)` / `toggleTheme()` - Theme management
- `setSearchTerm(term)` / `setDataStream(data)` - Data stream control
- `setDimension(dimension)` / `setMetric(metric)` - Visualization settings
- `addNotification(notification)` / `removeNotification(id)` - UI notifications
- `setLoading(loading)` / `setError(error)` - Loading and error states

## Key Components

### PerformanceMonitor
- Toggles with `Ctrl+Shift+P` keyboard shortcut
- Displays FPS, memory usage, and render times
- Floating overlay component for development monitoring

### VirtualList
- High-performance virtual scrolling component
- Supports 10,000+ items with smooth rendering
- Configurable item height and container dimensions
- Overscan support for smoother scrolling

### MainVisualization
- Central dashboard area with data charts
- Supports multiple visualization types (line, bar, gauge charts)
- Real-time data updates with smooth transitions
- Responsive design with breakpoints at 1280px, 1024px, and 768px

## Styling System

### CSS Variables
The application uses CSS variables for consistent theming:

```css
/* Core theme variables */
:root {
  --primary-bg: #0a0a0a;
  --secondary-bg: #1a1a1a;
  --primary-text: #e0e0e0;
  --secondary-text: #a0a0a0;
  --accent-blue: #00d4ff;
  --accent-green: #00ff88;
  --accent-red: #ff3366;
  --border-radius: 8px;
  --transition-fast: 0.2s;
  --focus-outline: 2px solid var(--accent-blue);
}
```

### Responsive Breakpoints
- **Desktop**: 1280px+ (full functionality)
- **Tablet**: 1024px (graceful degradation)
- **Mobile**: 768px (mobile-optimized layout)

## Custom Hooks

### usePerformance
- Monitors FPS, memory usage, and render performance
- Provides real-time metrics for the PerformanceMonitor component
- Auto-cleanup on component unmount

### useDataStream
- Manages real-time data stream state
- Handles data filtering, search, and updates
- Integrates with AppContext for global state management

### useSystemMonitor
- Simulates system monitoring data (CPU, memory, disk, network)
- Generates realistic metrics for demonstration
- Configurable update intervals and data patterns

## Performance Features

### Code Splitting
- Route-based code splitting with React.lazy()
- Component-level lazy loading for better performance
- Suspense fallbacks for loading states

### Virtual Scrolling
- VirtualList component for large datasets
- Efficient rendering of only visible items
- Configurable overscan for smooth scrolling

### State Persistence
- localStorage integration for user preferences
- Automatic saving of theme and dashboard settings
- Graceful fallback for localStorage failures

## Accessibility Features

### Keyboard Navigation
- Full keyboard support with focus management
- Skip to content link for screen readers
- Logical tab order and focus indicators

### Screen Reader Support
- ARIA labels and roles throughout
- Live regions for dynamic content updates
- Proper heading hierarchy and document structure

### Visual Accessibility
- High contrast ratios in both themes
- Clear focus indicators and hover states
- Responsive text sizing and spacing

## Development Guidelines

### Component Patterns
- Use functional components with Hooks
- Implement proper error boundaries
- Add loading states and empty states
- Include accessibility attributes

### State Management
- Use AppContext for global state
- Keep component state local when possible
- Use useReducer for complex state logic
- Implement proper cleanup in useEffect

### Performance Considerations
- Use React.memo() for expensive components
- Implement proper dependency arrays in useEffect
- Use useCallback() and useMemo() where appropriate
- Test with React DevTools Profiler

## Testing Notes

The project uses Create React App's built-in testing setup with Jest. Key areas to test:
- Component rendering and user interactions
- Context state management
- Custom hook functionality
- Performance critical paths
- Accessibility features

## Browser Support

The application supports modern browsers with the following features:
- ES6+ JavaScript support
- CSS Grid and Flexbox
- CSS Custom Properties
- Intersection Observer API
- Web Animations API