import { useState, useEffect } from 'react';
import { TaskForm } from './components/TaskForm';
import { TaskList } from './components/TaskList';
import { StatsPanel } from './components/StatsPanel';
import type { TodoTask, TaskCategory } from './types';
import { DEFAULT_CATEGORIES } from './types';
import {
  getAllTasks,
  getAllCategories,
  addTask,
  updateTask,
  deleteTask,
  toggleTaskStatus,
  initDefaultCategories,
  exportTasks,
} from './db/todoProDB';
import './App.css';

type TabType = 'tasks' | 'stats';

function App() {
  const [tasks, setTasks] = useState<TodoTask[]>([]);
  const [categories, setCategories] = useState<TaskCategory[]>(DEFAULT_CATEGORIES);
  const [activeTab, setActiveTab] = useState<TabType>('tasks');
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<TodoTask | null>(null);

  // Load data on mount
  useEffect(() => {
    const loadData = async () => {
      await initDefaultCategories();
      const allTasks = await getAllTasks();
      const allCategories = await getAllCategories();
      setTasks(allTasks);
      setCategories(allCategories.length > 0 ? allCategories : DEFAULT_CATEGORIES);
    };
    loadData();
  }, []);

  const handleAddTask = async (task: TodoTask) => {
    await addTask(task);
    const allTasks = await getAllTasks();
    setTasks(allTasks);
    setShowForm(false);
    setEditingTask(null);
  };

  const handleUpdateTask = async (task: TodoTask) => {
    await updateTask(task);
    const allTasks = await getAllTasks();
    setTasks(allTasks);
    setShowForm(false);
    setEditingTask(null);
  };

  const handleToggleStatus = async (id: string) => {
    await toggleTaskStatus(id);
    const allTasks = await getAllTasks();
    setTasks(allTasks);
  };

  const handleDeleteTask = async (id: string) => {
    await deleteTask(id);
    const allTasks = await getAllTasks();
    setTasks(allTasks);
  };

  const handleEditTask = (task: TodoTask) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleExport = async () => {
    const csv = await exportTasks();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `todo-pro-export-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-left">
          <h1 className="app-title">📋 Todo Pro</h1>
          <span className="app-subtitle">专业待办管理</span>
        </div>
        <button className="btn-add" onClick={() => setShowForm(true)}>
          ➕ 新任务
        </button>
      </header>

      {/* Tab Navigation */}
      <nav className="tab-nav">
        <button 
          className={`tab-btn ${activeTab === 'tasks' ? 'active' : ''}`}
          onClick={() => setActiveTab('tasks')}
        >
          📝 任务列表
        </button>
        <button 
          className={`tab-btn ${activeTab === 'stats' ? 'active' : ''}`}
          onClick={() => setActiveTab('stats')}
        >
          📊 统计
        </button>
      </nav>

      {/* Main Content */}
      <main className="app-main">
        {activeTab === 'tasks' && (
          <>
            {showForm && (
              <div className="form-overlay">
                <div className="form-modal">
                  <TaskForm 
                    onSubmit={editingTask ? handleUpdateTask : handleAddTask}
                    onCancel={() => {
                      setShowForm(false);
                      setEditingTask(null);
                    }}
                    editTask={editingTask}
                  />
                </div>
              </div>
            )}
            <TaskList 
              tasks={tasks}
              categories={categories}
              onToggle={handleToggleStatus}
              onDelete={handleDeleteTask}
              onEdit={handleEditTask}
            />
          </>
        )}

        {activeTab === 'stats' && (
          <StatsPanel 
            tasks={tasks}
            categories={categories}
            onExport={handleExport}
          />
        )}
      </main>

      {/* Quick Stats Footer */}
      <footer className="app-footer">
        <div className="quick-stats">
          <span className="quick-stat">
            ⏳ {tasks.filter(t => t.status === 'pending').length} 待办
          </span>
          <span className="quick-stat">
            🔄 {tasks.filter(t => t.status === 'in_progress').length} 进行中
          </span>
          <span className="quick-stat">
            ✅ {tasks.filter(t => t.status === 'completed').length} 已完成
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;