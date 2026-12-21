export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface ListResponse<T> {
  list: T[];
  pagination: Pagination;
}

// 用户相关类型
export interface UserInfo {
  name: string;
  level: number;
  avatar: string;
  token?: string;
}

// 用户错题集相关类型
export interface UserErrorQuestion {
  userId: string;
  questionId: string;
  answer: string;
  userError: string;
  createdTime: string;
  category?: string;
  questionContent?: string;
  correctAnswer?: string;
  errorTime?: string;
  aiExplanation?: string;
}

export interface LoginParams {
  username: string;
  password: string;
}

// 题目相关类型
export interface Question {
  id: string;
  content: string;
  type: 'single' | 'multiple' | 'judgment' | 'text';
  category: string;
  tags: string[];
  options: string[];
  correctAnswer: string | string[];
  difficulty: 'easy' | 'medium' | 'hard';
  score: number;
  explanation?: string;
}

export interface Answer {
  questionId: string;
  userAnswer: string | string[];
  isCorrect: boolean;
  answerTime: string;
  spendTime?: number;
}

// 笔记相关类型
export interface Note {
  id: string;
  title: string;
  content: string;
  type: 'markdown' | 'card';
  tags: string[];
  createTime: string;
  updateTime: string;
}

// 错题相关类型
export interface ErrorQuestion {
  id: string;
  questionId: string;
  questionContent: string;
  userAnswer: string;
  correctAnswer: string;
  category: string;
  tags: string[];
  errorTime: string;
  aiExplanation?: string;
}

// 知识点相关类型
export interface KnowledgePoint {
  category: string;
  score: number;
  total: number;
  correctRate: number;
}

// AI相关类型
export interface AIMessage {
  id: string;
  type: 'user' | 'ai';
  content: string;
  time: string;
  loading?: boolean;
}

// 学习统计相关类型
export interface StudyStats {
  totalQuestions: number;
  correctQuestions: number;
  todayStudyTime: number;
  streakDays: number;
}