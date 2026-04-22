import { openDB } from 'idb';
import type { DBSchema, IDBPDatabase } from 'idb';
import type { TodoTask, TaskCategory } from '../types';
import { DEFAULT_CATEGORIES } from '../types';

interface TodoProDB extends DBSchema {
  tasks: {
    key: string;
    value: TodoTask;
    indexes: {
      'by-status': string;
      'by-priority': string;
      'by-due-date': string;
      'by-created': number;
    };
  };
  categories: {
    key: string;
    value: TaskCategory;
  };
}

const DB_NAME = 'todo-pro-db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<TodoProDB>> | null = null;

export async function getDB(): Promise<IDBPDatabase<TodoProDB>> {
  if (!dbPromise) {
    dbPromise = openDB<TodoProDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const taskStore = db.createObjectStore('tasks', { keyPath: 'id' });
        taskStore.createIndex('by-status', 'status');
        taskStore.createIndex('by-priority', 'priority');
        taskStore.createIndex('by-due-date', 'dueDate');
        taskStore.createIndex('by-created', 'createdAt');
        
        db.createObjectStore('categories', { keyPath: 'id' });
      },
    });
  }
  return dbPromise;
}

export async function initDefaultCategories(): Promise<void> {
  const db = await getDB();
  const existing = await db.getAll('categories');
  if (existing.length === 0) {
    for (const cat of DEFAULT_CATEGORIES) {
      await db.put('categories', cat);
    }
  }
}

// ========== 任务操作 ==========

export async function addTask(task: TodoTask): Promise<void> {
  const db = await getDB();
  await db.put('tasks', task);
}

export async function getAllTasks(): Promise<TodoTask[]> {
  const db = await getDB();
  return db.getAll('tasks');
}

export async function getTasksByStatus(status: TodoTask['status']): Promise<TodoTask[]> {
  const db = await getDB();
  return db.getAllFromIndex('tasks', 'by-status', status);
}

export async function updateTask(task: TodoTask): Promise<void> {
  const db = await getDB();
  await db.put('tasks', task);
}

export async function deleteTask(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('tasks', id);
}

export async function toggleTaskStatus(id: string): Promise<void> {
  const db = await getDB();
  const task = await db.get('tasks', id);
  if (task) {
    if (task.status === 'completed') {
      task.status = 'pending';
      task.completedAt = undefined;
    } else if (task.status === 'pending') {
      task.status = 'in_progress';
    } else {
      task.status = 'completed';
      task.completedAt = Date.now();
    }
    task.updatedAt = Date.now();
    await db.put('tasks', task);
  }
}

export async function updateTaskPriority(id: string, priority: TodoTask['priority']): Promise<void> {
  const db = await getDB();
  const task = await db.get('tasks', id);
  if (task) {
    task.priority = priority;
    task.updatedAt = Date.now();
    await db.put('tasks', task);
  }
}

// ========== 分类操作 ==========

export async function getAllCategories(): Promise<TaskCategory[]> {
  const db = await getDB();
  return db.getAll('categories');
}

export async function addCategory(category: TaskCategory): Promise<void> {
  const db = await getDB();
  await db.put('categories', category);
}

// ========== 统计 ==========

export async function getStats(): Promise<{
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  overdue: number;
}> {
  const tasks = await getAllTasks();
  const today = new Date().toISOString().split('T')[0];
  
  return {
    total: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    inProgress: tasks.filter(t => t.status === 'in_progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
    overdue: tasks.filter(t => t.status !== 'completed' && t.dueDate && t.dueDate < today).length,
  };
}

// ========== 导出 ==========

export async function exportTasks(): Promise<string> {
  const tasks = await getAllTasks();
  const header = '标题,描述,优先级,状态,截止日期,分类,创建时间\n';
  const rows = tasks.map(t => {
    const statusMap = { pending: '待办', in_progress: '进行中', completed: '已完成' };
    const priorityMap = { low: '低', medium: '中', high: '高' };
    return `${t.title},${t.description || ''},${priorityMap[t.priority]},${statusMap[t.status]},${t.dueDate || ''},${t.category || ''},${new Date(t.createdAt).toLocaleDateString()}`;
  }).join('\n');
  return header + rows;
}