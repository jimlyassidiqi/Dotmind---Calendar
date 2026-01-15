
export enum Category {
  WORK = 'WORK',
  PERSONAL = 'PERSONAL',
  URGENT = 'URGENT',
  WELLNESS = 'WELLNESS',
  OTHER = 'OTHER'
}

export interface Reminder {
  id: string;
  title: string;
  description: string;
  date: string; // ISO string YYYY-MM-DD
  category: Category;
  time?: string;
}

export interface DayInsight {
  date: string;
  abstractMood: string;
  suggestedColor: string;
}
