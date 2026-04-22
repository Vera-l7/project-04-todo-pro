import type { TodoTask, TaskCategory } from '../types';
import { PRIORITY_CONFIG, DEFAULT_CATEGORIES } from '../types';

interface StatsPanelProps {
  tasks: TodoTask[];
  categories: TaskCategory[];
  onExport: () => void;
}

export function StatsPanel({ tasks, categories, onExport }: StatsPanelProps) {
  const stats = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    inProgress: tasks.filter(t => t.status === 'in_progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
    overdue: tasks.filter(t => {
      if (t.status === 'completed' || !t.dueDate) return false;
      return new Date(t.dueDate) < new Date();
    }).length,
    highPriority: tasks.filter(t => t.priority === 'high' && t.status !== 'completed').length,
  };

  const completionRate = stats.total > 0 
    ? Math.round((stats.completed / stats.total) * 100) 
    : 0;

  const categoryStats = [...DEFAULT_CATEGORIES, ...categories].map(cat => {
    const catTasks = tasks.filter(t => t.category === cat.id);
    const completed = catTasks.filter(t => t.status === 'completed').length;
    return {
      ...cat,
      total: catTasks.length,
      completed,
      rate: catTasks.length > 0 ? Math.round((completed / catTasks.length) * 100) : 0,
    };
  }).filter(c => c.total > 0);

  const priorityStats = (['high', 'medium', 'low'] as const).map(p => ({
    ...PRIORITY_CONFIG[p],
    priority: p,
    total: tasks.filter(t => t.priority === p).length,
    completed: tasks.filter(t => t.priority === p && t.status === 'completed').length,
  }));

  return (
    <div className="stats-panel">
      <div className="stats-header">
        <h2>📊 统计面板</h2>
        <button className="btn-export" onClick={onExport}>
          📤 导出CSV
        </button>
      </div>

      <div className="overview-stats">
        <div className="stat-card total">
          <div className="stat-icon">📋</div>
          <div className="stat-info">
            <span className="stat-value">{stats.total}</span>
            <span className="stat-label">总任务</span>
          </div>
        </div>

        <div className="stat-card pending">
          <div className="stat-icon">⏳</div>
          <div className="stat-info">
            <span className="stat-value">{stats.pending}</span>
            <span className="stat-label">待办</span>
          </div>
        </div>

        <div className="stat-card progress">
          <div className="stat-icon">🔄</div>
          <div className="stat-info">
            <span className="stat-value">{stats.inProgress}</span>
            <span className="stat-label">进行中</span>
          </div>
        </div>

        <div className="stat-card completed">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <span className="stat-value">{stats.completed}</span>
            <span className="stat-label">已完成</span>
          </div>
        </div>
      </div>

      <div className="completion-section">
        <h3>完成进度</h3>
        <div className="progress-bar-container">
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${completionRate}%` }}
            />
          </div>
          <span className="progress-text">{completionRate}%</span>
        </div>
      </div>

      {stats.overdue > 0 && (
        <div className="alert-section">
          <div className="alert-card overdue">
            <span className="alert-icon">⚠️</span>
            <span className="alert-text">
              有 <strong>{stats.overdue}</strong> 个任务已过期
            </span>
          </div>
          {stats.highPriority > 0 && (
            <div className="alert-card high-priority">
              <span className="alert-icon">🔴</span>
              <span className="alert-text">
                有 <strong>{stats.highPriority}</strong> 个高优先级任务待处理
              </span>
            </div>
          )}
        </div>
      )}

      {categoryStats.length > 0 && (
        <div className="category-section">
          <h3>分类统计</h3>
          <div className="category-stats">
            {categoryStats.map(cat => (
              <div key={cat.id} className="category-stat-item">
                <div className="category-header">
                  <span className="category-icon">{cat.icon}</span>
                  <span className="category-name">{cat.name}</span>
                </div>
                <div className="category-progress">
                  <div className="mini-progress-bar">
                    <div 
                      className="mini-progress-fill"
                      style={{ width: `${cat.rate}%`, backgroundColor: cat.color }}
                    />
                  </div>
                  <span className="category-rate">{cat.completed}/{cat.total}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="priority-section">
        <h3>优先级分布</h3>
        <div className="priority-stats">
          {priorityStats.map(p => (
            <div key={p.priority} className="priority-stat-item">
              <div className="priority-bar">
                <div 
                  className="priority-bar-fill"
                  style={{ 
                    width: `${stats.total > 0 ? (p.total / stats.total) * 100 : 0}%`,
                    backgroundColor: p.color 
                  }}
                />
              </div>
              <div className="priority-info">
                <span className="priority-label">{p.icon} {p.label}</span>
                <span className="priority-count">{p.total} ({p.completed} 完成)</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}