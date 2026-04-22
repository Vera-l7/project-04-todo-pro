// 待办任务类型
export interface TodoTask {
  id: string;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'in_progress' | 'completed';
  dueDate?: string;
  createdAt: number;
  updatedAt: number;
  completedAt?: number;
  category?: string;
}

// 任务分类
export interface TaskCategory {
  id: string;
  name: string;
  color: string;
  icon: string;
}

// 默认分类
export const DEFAULT_CATEGORIES: TaskCategory[] = [
  { id: 'work', name: '工作', color: '#b0c6ff', icon: '💼' },
  { id: 'personal', name: '个人', color: '#7dffa2', icon: '👤' },
  { id: 'study', name: '学习', color: '#558dff', icon: '📚' },
  { id: 'health', name: '健康', color: '#ffb3ae', icon: '💪' },
  { id: 'shopping', name: '购物', color: '#c2c6d7', icon: '🛒' },
  { id: 'other', name: '其他', color: '#8c90a0', icon: '📋' },
];

// 优先级配置
export const PRIORITY_CONFIG = {
  low: { label: '低', color: '#8c90a0', icon: '🔵' },
  medium: { label: '中', color: '#558dff', icon: '🟡' },
  high: { label: '高', color: '#ff5353', icon: '🔴' },
};