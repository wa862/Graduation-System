import { ref, reactive, computed } from 'vue'
import type { UserInfo, LoginParams, UserErrorQuestion } from '@/types'
import { api } from '../utils/request'
import QuestionService from '../services/questionService';

// 定义扩展的类型
interface AppConfig {
  appName: string;
  appVersion: string;
  aiModels: string[];
}

interface StudyStats {
  totalQuestions: number;
  correctQuestions: number;
  todayStudyTime: number;
  streakDays: number;
}

interface Note {
  id: string;
  title: string;
  content: string;
  type: 'markdown' | 'card';
  tags: string[];
  createTime: string;
  updateTime: string;
}

interface ErrorQuestion {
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

interface KnowledgePoint {
  category: string;
  score: number;
  total: number;
  correctRate: number;
}

// 用户状态
export const userInfo = ref<UserInfo | null>(null)

// 应用配置
export const appConfig = ref<AppConfig>({
  appName: '智学工坊',
  appVersion: 'v1.0.0',
  aiModels: ['GPT-3.5', 'GPT-4', '文心一言', '通义千问', 'ChatGLM']
})

// 学习统计
export const studyStats = reactive<StudyStats>({
  totalQuestions: 0,
  correctQuestions: 0,
  todayStudyTime: 0,
  streakDays: 0
})

// 笔记列表
export const notes = ref<Note[]>([])

// 错题集
export const errorQuestions = ref<ErrorQuestion[]>([])

// 用户错题集
export const userErrorQuestions = ref<UserErrorQuestion[]>([])

// 知识点图谱数据
export const knowledgePoints = ref<KnowledgePoint[]>([])

// 计算属性 - 正确率
export const correctRate = computed(() => {
  if (studyStats.totalQuestions === 0) return 0;
  return Math.round((studyStats.correctQuestions / studyStats.totalQuestions) * 100);
})

// 计算属性 - 整体分数
export const overallScore = computed(() => {
  if (knowledgePoints.value.length === 0) return 0;
  const sum = knowledgePoints.value.reduce((acc, point) => acc + point.score, 0);
  return Math.round(sum / knowledgePoints.value.length);
})

// 计算属性 - 薄弱知识点
export const weakPoints = computed(() => {
  return knowledgePoints.value
    .filter(point => point.score < 70)
    .sort((a, b) => a.score - b.score);
})

// 计算属性 - 用户错题集统计
export const userErrorStats = computed(() => {
  const total = userErrorQuestions.value.length;
  const byCategory = userErrorQuestions.value.reduce((acc, item) => {
    const category = item.category || '未分类';
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  // 计算最近7天的错题数量
  const recentErrors = userErrorQuestions.value.filter(item => {
    const errorDate = new Date(item.createdTime);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - errorDate.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays <= 7;
  }).length;
  
  return {
    total,
    byCategory,
    recentErrors
  };
})

// 初始化时读取本地存储
const initUser = () => {
  const storedUser = uni.getStorageSync('userInfo')
  if (storedUser) {
    try {
      userInfo.value = JSON.parse(storedUser)
    } catch (error) {
      console.error('解析用户信息失败:', error)
    }
  } else {
    // 使用默认用户信息
    userInfo.value = {
      name: '学习达人',
      level: 3,
      avatar: '../../static/user-avatar.png'
    }
  }
}

// 登录方法
export const login = async (params: LoginParams) => {
  try {
    // 模拟API调用
    // const data = await api.post<UserInfo>('/auth/login', params)
    const data = {
      name: params.username || '学习达人',
      level: 3,
      avatar: '../../static/user-avatar.png',
      token: 'mock_token_' + Date.now()
    } as UserInfo & { token: string }
    
    userInfo.value = data
    // 存储到本地
    uni.setStorageSync('userInfo', JSON.stringify(data))
    uni.setStorageSync('token', data.token || '')
    return data
  } catch (error) {
    console.error('登录失败:', error)
    throw error
  }
}

// 退出登录
export const logout = () => {
  userInfo.value = null
  uni.removeStorageSync('userInfo')
  uni.removeStorageSync('token')
}

// 更新学习统计
export const updateStudyStats = () => {
  try {
    const stats = uni.getStorageSync('studyStats')
    if (stats) {
      Object.assign(studyStats, typeof stats === 'string' ? JSON.parse(stats) : stats)
    } else {
      // 使用模拟数据
      studyStats.totalQuestions = 420
      studyStats.correctQuestions = 319
      studyStats.todayStudyTime = 45
      studyStats.streakDays = 7
      // 保存到本地存储
      uni.setStorageSync('studyStats', JSON.stringify(studyStats))
    }
  } catch (error) {
    console.error('更新学习统计失败:', error)
  }
}

// 记录答题结果
export const recordAnswer = (isCorrect: boolean) => {
  studyStats.totalQuestions++
  if (isCorrect) {
    studyStats.correctQuestions++
  }
  // 保存到本地存储
  uni.setStorageSync('studyStats', JSON.stringify(studyStats))
}

// 添加笔记
export const addNote = (note: Note) => {
  notes.value.unshift(note)
  // 保存到本地存储
  saveNotes()
}

// 更新笔记
export const updateNote = (note: Note) => {
  const index = notes.value.findIndex(n => n.id === note.id)
  if (index !== -1) {
    notes.value[index] = { ...notes.value[index], ...note, updateTime: new Date().toISOString() }
    // 保存到本地存储
    saveNotes()
  }
}

// 删除笔记
export const deleteNote = (id: string) => {
  notes.value = notes.value.filter(note => note.id !== id)
  // 保存到本地存储
  saveNotes()
}

// 加载笔记
export const loadNotes = () => {
  try {
    const savedNotes = uni.getStorageSync('notes')
    if (savedNotes) {
      notes.value = typeof savedNotes === 'string' ? JSON.parse(savedNotes) : savedNotes
    } else {
      // 加载模拟数据
      notes.value = [
        {
          id: '1',
          title: '数据结构学习笔记',
          content: '# 数据结构\n\n## 链表\n\n链表是一种线性数据结构...',
          type: 'markdown',
          tags: ['数据结构', '链表'],
          createTime: '2024-01-10T10:30:00Z',
          updateTime: '2024-01-12T15:45:00Z'
        },
        {
          id: '2',
          title: '快速排序',
          content: '快速排序是一种高效的排序算法，平均时间复杂度为O(nlogn)。',
          type: 'card',
          tags: ['算法', '排序'],
          createTime: '2024-01-11T09:20:00Z',
          updateTime: '2024-01-11T09:20:00Z'
        }
      ]
      saveNotes()
    }
  } catch (error) {
    console.error('加载笔记失败:', error)
  }
}

// 保存笔记到本地存储
const saveNotes = () => {
  try {
    uni.setStorageSync('notes', JSON.stringify(notes.value))
  } catch (error) {
    console.error('保存笔记失败:', error)
  }
}

// 添加错题
export const addErrorQuestion = (question: ErrorQuestion) => {
  errorQuestions.value.unshift(question)
  // 保存到本地存储
  saveErrorQuestions()
}

// 删除错题
export const deleteErrorQuestion = (id: string) => {
  errorQuestions.value = errorQuestions.value.filter(q => q.id !== id)
  // 保存到本地存储
  saveErrorQuestions()
}

// 加载用户错题集
export const loadUserErrorQuestions = async () => {
  try {
    console.log('加载用户错题集...');
    const userId = userInfo.value?.name || 'default'; // 使用用户名作为临时用户ID
    const questions = await QuestionService.getUserErrorQuestions(userId);
    userErrorQuestions.value = questions;
    console.log('用户错题集加载成功，共', questions.length, '条记录');
    return questions;
  } catch (error) {
    console.error('加载用户错题集失败:', error);
    userErrorQuestions.value = [];
    return [];
  }
};

// 添加用户错题
export const addUserErrorQuestion = async (question: UserErrorQuestion) => {
  try {
    console.log('添加用户错题:', question);
    const success = await QuestionService.addUserErrorQuestion(question);
    
    if (success) {
      // 检查是否已存在相同的错题
      const existingIndex = userErrorQuestions.value.findIndex(
        item => item.userId === question.userId && item.questionId === question.questionId
      );
      
      if (existingIndex > -1) {
        // 更新已有错题
        userErrorQuestions.value[existingIndex] = question;
      } else {
        // 添加新错题
        userErrorQuestions.value.push(question);
      }
      
      console.log('添加用户错题成功');
      return true;
    } else {
      console.error('添加用户错题失败');
      return false;
    }
  } catch (error) {
    console.error('添加用户错题异常:', error);
    return false;
  }
};

// 删除用户错题
export const deleteUserErrorQuestion = async (userId: string, questionId: string) => {
  try {
    console.log('删除用户错题:', userId, questionId);
    const success = await QuestionService.deleteUserErrorQuestion(userId, questionId);
    
    if (success) {
      // 从本地状态中删除
      const index = userErrorQuestions.value.findIndex(
        item => item.userId === userId && item.questionId === questionId
      );
      
      if (index > -1) {
        userErrorQuestions.value.splice(index, 1);
      }
      
      console.log('删除用户错题成功');
      return true;
    } else {
      console.error('删除用户错题失败');
      return false;
    }
  } catch (error) {
    console.error('删除用户错题异常:', error);
    return false;
  }
};

// 更新用户错题AI解析
export const updateUserErrorQuestionAIExplanation = async (userId: string, questionId: string, explanation: string) => {
  try {
    console.log('更新用户错题AI解析:', userId, questionId);
    const success = await QuestionService.updateUserErrorQuestionAIExplanation(userId, questionId, explanation);
    
    if (success) {
      // 更新本地状态
      const index = userErrorQuestions.value.findIndex(
        item => item.userId === userId && item.questionId === questionId
      );
      
      if (index > -1) {
        userErrorQuestions.value[index].aiExplanation = explanation;
      }
      
      console.log('更新用户错题AI解析成功');
      return true;
    } else {
      console.error('更新用户错题AI解析失败');
      return false;
    }
  } catch (error) {
    console.error('更新用户错题AI解析异常:', error);
    return false;
  }
};

export const loadErrorQuestions = () => {
  try {
    const savedQuestions = uni.getStorageSync('errorQuestions')
    if (savedQuestions) {
      // 先解析字符串
      const parsedData = typeof savedQuestions === 'string' ? JSON.parse(savedQuestions) : savedQuestions
      // 确保结果是一个数组
      errorQuestions.value = Array.isArray(parsedData) ? parsedData : []
    } else {
      // 加载模拟数据
      errorQuestions.value = [
        {
          id: '1',
          questionId: 'q001',
          questionContent: '以下哪种数据结构的插入操作时间复杂度为O(1)？',
          userAnswer: 'B. 有序数组',
          correctAnswer: 'A. 链表头部',
          category: '数据结构',
          tags: ['数据结构', '链表'],
          errorTime: '2024-01-13T14:20:00Z',
          aiExplanation: '链表头部插入只需要修改头指针，时间复杂度为O(1)。'
        },
        {
          id: '2',
          questionId: 'q002',
          questionContent: 'TCP协议的端口号范围是？',
          userAnswer: 'B. 0-1023',
          correctAnswer: 'C. 0-65535',
          category: '计算机网络',
          tags: ['网络', 'TCP'],
          errorTime: '2024-01-14T10:15:00Z'
        }
      ]
      saveErrorQuestions()
    }
  } catch (error) {
    console.error('加载错题失败:', error)
    // 发生错误时确保errorQuestions是一个数组
    errorQuestions.value = []
  }
}

// 保存错题到本地存储
const saveErrorQuestions = () => {
  try {
    uni.setStorageSync('errorQuestions', JSON.stringify(errorQuestions.value))
  } catch (error) {
    console.error('保存错题失败:', error)
  }
}

// 加载知识点数据
export const loadKnowledgePoints = () => {
  try {
    const savedPoints = uni.getStorageSync('knowledgePoints')
    if (savedPoints) {
      knowledgePoints.value = typeof savedPoints === 'string' ? JSON.parse(savedPoints) : savedPoints
    } else {
      // 加载模拟数据
      knowledgePoints.value = [
        { category: '数据结构', score: 85, total: 80, correctRate: 82 },
        { category: '操作系统', score: 75, total: 60, correctRate: 70 },
        { category: '计算机网络', score: 65, total: 50, correctRate: 60 },
        { category: '数据库', score: 80, total: 70, correctRate: 78 },
        { category: '软件工程', score: 90, total: 40, correctRate: 88 },
        { category: '设计模式', score: 72, total: 30, correctRate: 75 },
        { category: '算法基础', score: 68, total: 90, correctRate: 65 }
      ]
      saveKnowledgePoints()
    }
  } catch (error) {
    console.error('加载知识点数据失败:', error)
  }
}

// 保存知识点数据到本地存储
const saveKnowledgePoints = () => {
  try {
    uni.setStorageSync('knowledgePoints', JSON.stringify(knowledgePoints.value))
  } catch (error) {
    console.error('保存知识点数据失败:', error)
  }
}

// 更新知识点分数
export const updateKnowledgePoint = (category: string, newScore: number) => {
  const point = knowledgePoints.value.find(p => p.category === category)
  if (point) {
    point.score = newScore
    saveKnowledgePoints()
  }
}

// 设置用户信息
export const setUserInfo = (info: UserInfo) => {
  userInfo.value = info
  // 保存到本地存储
  uni.setStorageSync('userInfo', JSON.stringify(info))
}

// 设置应用配置
export const setAppConfig = (config: AppConfig) => {
  appConfig.value = config
}

// 初始化所有数据
export const initialize = () => {
  initUser()
  updateStudyStats()
  loadNotes()
  loadErrorQuestions()
  loadKnowledgePoints()
}

// 初始化
initUser()

// 导出组合式API的store
export default {
  // 状态
  userInfo,
  appConfig,
  studyStats,
  notes,
  errorQuestions,
  userErrorQuestions,
  knowledgePoints,
  
  // 计算属性
  correctRate,
  overallScore,
  weakPoints,
  userErrorStats,
  
  // 方法
  login,
  logout,
  setUserInfo,
  setAppConfig,
  updateStudyStats,
  recordAnswer,
  addNote,
  updateNote,
  deleteNote,
  loadNotes,
  addErrorQuestion,
  deleteErrorQuestion,
  loadErrorQuestions,
  loadUserErrorQuestions,
  addUserErrorQuestion,
  deleteUserErrorQuestion,
  updateUserErrorQuestionAIExplanation,
  loadKnowledgePoints,
  updateKnowledgePoint,
  initialize
}