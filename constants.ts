
import { Category } from './types';

export const CATEGORY_COLORS: Record<Category, string> = {
  [Category.WORK]: '#6366f1',    // Indigo
  [Category.PERSONAL]: '#10b981', // Emerald
  [Category.URGENT]: '#f43f5e',   // Rose
  [Category.WELLNESS]: '#f59e0b', // Amber
  [Category.OTHER]: '#94a3b8',    // Slate
};

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const DAY_NAMES = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
