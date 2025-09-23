import React from 'react';
import { useDataStream } from '../hooks/useDataStream';
import { useTheme } from '../hooks/useTheme';

const TopBar = () => {
  const {
    isRunning,
    toggleDataStream,
    refreshData,
    refreshAllData,
    searchTerm,
    setSearchTerm,
  } = useDataStream();

  const { theme, toggleTheme } = useTheme();

  return (
    <header className="top-bar">
      <div className="top-bar-content">
        <div className="left-section">
          <div className="logo-section">
            <h1>Control Center</h1>
          </div>
          <div className="nav-section">
            <nav>
              <ul>
                <li><a href="#dashboard">Dashboard</a></li>
                <li><a href="#analytics">Analytics</a></li>
                <li><a href="#settings">Settings</a></li>
              </ul>
            </nav>
          </div>
        </div>

        <div className="center-section">
          <div className="search-container">
            <input
              type="text"
              placeholder="按服务器名/标签/区域过滤..."
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.35-4.35"></path>
            </svg>
          </div>
        </div>

        <div className="control-section">
          <div className="data-controls">
            <button
              className={`control-btn stream-btn ${isRunning ? 'running' : 'paused'}`}
              onClick={toggleDataStream}
              title={isRunning ? '暂停数据流' : '启动数据流'}
            >
              {isRunning ? (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <rect x="6" y="4" width="4" height="16"></rect>
                    <rect x="14" y="4" width="4" height="16"></rect>
                  </svg>
                  <span>暂停</span>
                </>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="5 3 19 12 5 21 5 3"></polygon>
                  </svg>
                  <span>启动</span>
                </>
              )}
            </button>

            <button
              className="control-btn refresh-btn"
              onClick={refreshAllData}
              title="刷新数据"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="23 4 23 10 17 10"></polyline>
                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
              </svg>
              <span>刷新</span>
            </button>

            <button
              className="control-btn theme-btn"
              onClick={toggleTheme}
              title="切换主题"
            >
              {theme === 'dark' ? (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="5"></circle>
                    <line x1="12" y1="1" x2="12" y2="3"></line>
                    <line x1="12" y1="21" x2="12" y2="23"></line>
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                    <line x1="1" y1="12" x2="3" y2="12"></line>
                    <line x1="21" y1="12" x2="23" y2="12"></line>
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
                  </svg>
                  <span>亮色</span>
                </>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                  </svg>
                  <span>暗色</span>
                </>
              )}
            </button>
          </div>

          {/* User Info Section */}
          <div className="user-info">
            <div className="user-avatar">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </div>
            <div className="user-details">
              <div className="user-name">User</div>
              <div className="user-status">未登录</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default TopBar;