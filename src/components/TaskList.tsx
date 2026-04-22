import { useState } from 'react';
import { format, isPast, isToday } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import type { TodoTask, TaskCategory } from '../types';
import { PRIORITY_CONFIG, DEFAULT_CATEGORIES } from '../types';

interface TaskListProps {
  tasks: TodoTask[];
  categories: TaskCategory[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: TodoTask) => void;
}

type FilterStatus = 'all' | 'pending' | 'in_progress' | 'completed';
type FilterPriority = 'all' | 'low' | 'medium' | 'high';

export function TaskList({ tasks, categories, onToggle, onDelete, onEdit }: TaskListProps) {
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [filterPriority, setFilterPriority] = useState<FilterPriority>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const getCategoryInfo = (categoryId?: string) => {
    if (!categoryId) return null;
    return categories.find(c => c.id === categoryId) || 
           DEFAULT_CATEGORIES.find(c => c.id === categoryId);
  };

  const filteredTasks = tasks.filter(task => {
    if (filterStatus !== 'all' && task.status !== filterStatus) return false;
    if (filterPriority !== 'all' && task.priority !== filterPriority) return false;
    if (filterCategory !== 'all' && task.category !== filterCategory) return false;
    return true;
  });

  const sortedTasks = filteredTasks.sort((a, b) => {
    // Completed tasks at bottom
    if (a.status === 'completed' && b.status !== 'completed') return 1;
    if (a.status !== 'completed' && b.status === 'completed') return -1;
    
    // Then by priority
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    
    // Then by due date
    if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
    if (a.dueDate && !b.dueDate) return -1;
    if (!a.dueDate && b.dueDate) return 1;
    
    // Finally by creation date
    return b.createdAt - a.createdAt;
  });

  const getStatusIcon = (status: TodoTask['status']) => {
    switch (status) {
      case 'pending': return '⏳';
      case 'in_progress': return '🔄';
      case 'completed': return '✅';
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    if (isToday(date)) return '今天';
    if (isPast(date) && tasks.find(t => t.dueDate === dateStr)?.status !== 'completed') {
      return `已过期 (${format(date, 'M/d', { locale: zhCN })})`;
    }
    return format(date, 'M月d日', { locale: zhCN });
  };

  return (
    <div className="task-list">
      <div className="filters">
        <div className="filter-group">
          <label>状态</label>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value as FilterStatus)}>
            <option value="all">全部</option>
            <option value="pending">待办</option>
            <option value="in_progress">进行中</option>
            <option value="completed">已完成</option>
          </select>
        </div>

        <div className="filter-group">
          <label>优先级</label>
          <select value={filterPriority} onChange={e => setFilterPriority(e.target.value as FilterPriority)}>
            <option value="all">全部</option>
            <option value="high">高</option>
            <option value="medium">中</option>
            <option value="low">低</option>
          </select>
        </div>

        <div className="filter-group">
          <label>分类</label>
          <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
            <option value="all">全部</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>
                {cat.icon} {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="task-count">
        显示 {sortedTasks.length} / {tasks.length} 个任务
      </div>

      {sortedTasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <p>暂无任务</p>
        </div>
      ) : (
        <div className="tasks">
          {sortedTasks.map(task => {
            const categoryInfo = getCategoryInfo(task.category);
            const isOverdue = task.dueDate && isPast(new Date(task.dueDate)) && task.status !== 'completed';
            
            return (
              <div 
                key={task.id} 
                className={`task-item ${task.status === 'completed' ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}`}
              >
                <div className="task-checkbox" onClick={() => onToggle(task.id)}>
                  <span className="status-icon">{getStatusIcon(task.status)}</span>
                </div>

                <div className="task-content">
                  <div className="task-header">
                    <span className="task-title">{task.title}</span>
                    <span 
                      className="priority-badge"
                      style={{ backgroundColor: PRIORITY_CONFIG[task.priority].color }}
                    >
                      {PRIORITY_CONFIG[task.priority].label}
                    </span>
                    {categoryInfo && (
                      <span 
                        className="category-badge"
                        style={{ borderColor: categoryInfo.color }}
                      >
                        {categoryInfo.icon}
                      </span>
                    )}
                  </div>

                  {task.description && (
                    <p className="task-description">{task.description}</p>
                  )}

                  <div className="task-meta">
                    {task.dueDate && (
                      <span className={`due-date ${isOverdue ? 'overdue' : ''}`}>
                        📅 {formatDate(task.dueDate)}
                      </span>
                    )}
                    <span className="created-date">
                      创建于 {format(new Date(task.createdAt), 'M/d', { locale: zhCN })}
                    </span>
                  </div>
                </div>

                <div className="task-actions">
                  <button 
                    className="action-btn edit" 
                    onClick={() => onEdit(task)}
                    title="编辑"
                  >
                    ✏️
                  </button>
                  <button 
                    className="action-btn delete" 
                    onClick={() => onDelete(task.id)}
                    title="删除"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}