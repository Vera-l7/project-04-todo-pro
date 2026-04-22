import { useState, useEffect } from 'react';
import type { TodoTask, TaskCategory } from '../types';
import { PRIORITY_CONFIG, DEFAULT_CATEGORIES } from '../types';
import { getAllCategories } from '../db/todoProDB';

interface TaskFormProps {
  onSubmit: (task: TodoTask) => void;
  onCancel?: () => void;
  editTask?: TodoTask | null;
}

export function TaskForm({ onSubmit, onCancel, editTask }: TaskFormProps) {
  const [title, setTitle] = useState(editTask?.title || '');
  const [description, setDescription] = useState(editTask?.description || '');
  const [priority, setPriority] = useState<TodoTask['priority']>(editTask?.priority || 'medium');
  const [dueDate, setDueDate] = useState(editTask?.dueDate || '');
  const [category, setCategory] = useState(editTask?.category || '');
  const [categories, setCategories] = useState<TaskCategory[]>(DEFAULT_CATEGORIES);

  useEffect(() => {
    getAllCategories().then(cats => {
      if (cats.length > 0) setCategories(cats);
    });
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const now = Date.now();
    const task: TodoTask = {
      id: editTask?.id || `task-${now}-${Math.random().toString(36).slice(2)}`,
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      status: editTask?.status || 'pending',
      dueDate: dueDate || undefined,
      category: category || undefined,
      createdAt: editTask?.createdAt || now,
      updatedAt: now,
      completedAt: editTask?.completedAt,
    };

    onSubmit(task);
    if (!editTask) {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDueDate('');
      setCategory('');
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <div className="form-header">
        <h3>{editTask ? '编辑任务' : '添加任务'}</h3>
        {onCancel && (
          <button type="button" className="btn-cancel" onClick={onCancel}>
            ✕
          </button>
        )}
      </div>

      <div className="form-group">
        <label>标题</label>
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="输入任务标题..."
          autoFocus
        />
      </div>

      <div className="form-group">
        <label>描述（可选）</label>
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="添加详细描述..."
          rows={3}
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>优先级</label>
          <div className="priority-buttons">
            {(['low', 'medium', 'high'] as const).map(p => (
              <button
                key={p}
                type="button"
                className={`priority-btn ${priority === p ? 'active' : ''}`}
                style={{ borderColor: PRIORITY_CONFIG[p].color }}
                onClick={() => setPriority(p)}
              >
                {PRIORITY_CONFIG[p].icon} {PRIORITY_CONFIG[p].label}
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label>截止日期</label>
          <input
            type="date"
            value={dueDate}
            onChange={e => setDueDate(e.target.value)}
          />
        </div>
      </div>

      <div className="form-group">
        <label>分类</label>
        <div className="category-select">
          {categories.map(cat => (
            <button
              key={cat.id}
              type="button"
              className={`category-btn ${category === cat.id ? 'active' : ''}`}
              style={{ borderColor: cat.color }}
              onClick={() => setCategory(cat.id)}
            >
              {cat.icon} {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn-primary">
          {editTask ? '保存修改' : '添加任务'}
        </button>
        {onCancel && (
          <button type="button" className="btn-secondary" onClick={onCancel}>
            取消
          </button>
        )}
      </div>
    </form>
  );
}