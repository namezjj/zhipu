import React, { useState } from 'react';
import { useTasks } from '../hooks/useTasks';
import TaskList from './TaskList';
import AlertList from './AlertList';
import TaskDetail from './TaskDetail';

const Sidebar = () => {
  const {
    tasks,
    alerts,
    selectedTask,
    setSelectedTask,
    filter,
    setFilter,
    getStatusText,
    getStatusColor,
    getPriorityColor,
    getSeverityColor,
  } = useTasks();

  const [activeTab, setActiveTab] = useState('tasks');

  return (
    <aside className="sidebar">
      <div className="sidebar-tabs">
        <button
          className={`tab-btn ${activeTab === 'tasks' ? 'active' : ''}`}
          onClick={() => setActiveTab('tasks')}
        >
          📋 任务管理
        </button>
        <button
          className={`tab-btn ${activeTab === 'alerts' ? 'active' : ''}`}
          onClick={() => setActiveTab('alerts')}
        >
          🚨 告警中心
        </button>
      </div>

      <div className="sidebar-content">
        {activeTab === 'tasks' && (
          <>
            <div className="filter-section">
              <h3>任务筛选</h3>
              <div className="filter-buttons">
                <button
                  className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                  onClick={() => setFilter('all')}
                >
                  全部 ({tasks.length})
                </button>
                <button
                  className={`filter-btn ${filter === 'running' ? 'active' : ''}`}
                  onClick={() => setFilter('running')}
                >
                  运行中 ({tasks.filter(t => t.status === 'running').length})
                </button>
                <button
                  className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
                  onClick={() => setFilter('pending')}
                >
                  等待中 ({tasks.filter(t => t.status === 'pending').length})
                </button>
                <button
                  className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
                  onClick={() => setFilter('completed')}
                >
                  已完成 ({tasks.filter(t => t.status === 'completed').length})
                </button>
                <button
                  className={`filter-btn ${filter === 'failed' ? 'active' : ''}`}
                  onClick={() => setFilter('failed')}
                >
                  失败 ({tasks.filter(t => t.status === 'failed').length})
                </button>
              </div>
            </div>

            <TaskList
              tasks={tasks}
              selectedTask={selectedTask}
              onTaskSelect={setSelectedTask}
              getStatusText={getStatusText}
              getStatusColor={getStatusColor}
              getPriorityColor={getPriorityColor}
            />
          </>
        )}

        {activeTab === 'alerts' && (
          <AlertList
            alerts={alerts}
            getSeverityColor={getSeverityColor}
          />
        )}

        {selectedTask && (
          <div className="task-detail-panel">
            <div className="panel-header">
              <h3>任务详情</h3>
              <button className="close-btn" onClick={() => setSelectedTask(null)}>
                ✕
              </button>
            </div>
            <TaskDetail
              task={selectedTask}
              getStatusText={getStatusText}
              getStatusColor={getStatusColor}
              getPriorityColor={getPriorityColor}
            />
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;