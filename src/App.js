import React, { Suspense, lazy } from 'react';
import './App.css';
import './index.css';
import { AppProvider } from './context/AppContext';
import { PerformanceMonitor } from './components/PerformanceMonitor';

const TopBar = lazy(() => import('./components/TopBar'));
const Sidebar = lazy(() => import('./components/Sidebar'));
const SystemStatus = lazy(() => import('./components/SystemStatus'));
const MainVisualization = lazy(() => import('./components/MainVisualization'));

function App() {
  return (
    <AppProvider>
      <div className="app-container">
        <Suspense fallback={<div className="loading-fallback">Loading...</div>}>
          <TopBar />
          <div className="main-content">
            <Sidebar />
            <div className="right-panel">
              <div className="right-panel-content">
                <SystemStatus />
                <MainVisualization />
              </div>
            </div>
          </div>
        </Suspense>
        <PerformanceMonitor isVisible={false} />
      </div>
    </AppProvider>
  );
}

export default App;