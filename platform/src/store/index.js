// store/index.js - 状态管理
import { reactive, readonly, computed } from 'vue';

// 定义全局状态
const state = reactive({
  // 用户信息
  user: {
    id: '',
    name: '',
    avatar: '',
    isLoggedIn: false,
    role: 'user'
  },
  
  // 应用配置
  config: {
    appName: '智学工坊',
    theme: 'light',
    language: 'zh-CN'
  },
  
  // 学习统计数据
  learningStats: {
    totalQuestions: 0,
    correctQuestions: 0,
    incorrectQuestions: 0,
    errorRate: 0
  },
  
  // 题目相关状态
  questions: {
    list: [],
    currentQuestion: null,
    loading: false,
    error: null,
    pagination: {
      page: 1,
      pageSize: 10,
      total: 0
    }
  },
  
  // 错题集相关状态
  errorCollection: {
    list: [],
    loading: false,
    error: null,
    pagination: {
      page: 1,
      pageSize: 10,
      total: 0
    }
  }
});

// 计算属性
const getters = {
  // 用户相关
  isAuthenticated: computed(() => state.user.isLoggedIn),
  currentUser: computed(() => readonly(state.user)),
  
  // 配置相关
  appConfig: computed(() => readonly(state.config)),
  isDarkMode: computed(() => state.config.theme === 'dark'),
  
  // 学习统计相关
  correctRate: computed(() => {
    const { totalQuestions, correctQuestions } = state.learningStats;
    return totalQuestions === 0 ? 0 : (correctQuestions / totalQuestions * 100).toFixed(1);
  }),
  
  // 题目相关
  questionList: computed(() => readonly(state.questions.list)),
  isQuestionsLoading: computed(() => state.questions.loading),
  questionError: computed(() => state.questions.error),
  questionPagination: computed(() => readonly(state.questions.pagination)),
  
  // 错题集相关
  errorList: computed(() => readonly(state.errorCollection.list)),
  isErrorsLoading: computed(() => state.errorCollection.loading),
  errorError: computed(() => state.errorCollection.error),
  errorPagination: computed(() => readonly(state.errorCollection.pagination))
};

// 方法/action
export const actions = {
  // 用户相关操作
  login(userData) {
    Object.assign(state.user, userData, { isLoggedIn: true });
    localStorage.setItem('user', JSON.stringify(state.user));
  },
  
  logout() {
    Object.assign(state.user, {
      id: '',
      name: '',
      avatar: '',
      isLoggedIn: false,
      role: 'user'
    });
    localStorage.removeItem('user');
  },
  
  // 配置相关操作
  setTheme(theme) {
    state.config.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  },
  
  // 题目相关操作
  setQuestions(data, pagination) {
    state.questions.list = data;
    state.questions.pagination = pagination;
  },
  
  setCurrentQuestion(question) {
    state.questions.currentQuestion = question;
  },
  
  setQuestionsLoading(loading) {
    state.questions.loading = loading;
  },
  
  setQuestionsError(error) {
    state.questions.error = error;
  },
  
  // 错题集相关操作
  setErrors(data, pagination) {
    state.errorCollection.list = data;
    state.errorCollection.pagination = pagination;
  },
  
  addError(errorRecord) {
    state.errorCollection.list.unshift(errorRecord);
    state.errorCollection.pagination.total += 1;
  },
  
  removeError(errorId) {
    const index = state.errorCollection.list.findIndex(item => item.id === errorId);
    if (index !== -1) {
      state.errorCollection.list.splice(index, 1);
      state.errorCollection.pagination.total -= 1;
    }
  },
  
  updateError(errorId, updateData) {
    const errorItem = state.errorCollection.list.find(item => item.id === errorId);
    if (errorItem) {
      Object.assign(errorItem, updateData);
    }
  },
  
  setErrorsLoading(loading) {
    state.errorCollection.loading = loading;
  },
  
  setErrorsError(error) {
    state.errorCollection.error = error;
  },
  
  // 学习统计相关操作
  updateLearningStats(questions, correct) {
    state.learningStats.totalQuestions += questions;
    if (correct) {
      state.learningStats.correctQuestions += correct;
    }
    state.learningStats.incorrectQuestions = 
      state.learningStats.totalQuestions - state.learningStats.correctQuestions;
    state.learningStats.errorRate = state.learningStats.incorrectQuestions / state.learningStats.totalQuestions;
  },
  
  // 初始化应用状态
  initializeApp() {
    // 尝试从本地存储恢复用户状态
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        Object.assign(state.user, JSON.parse(savedUser));
      } catch (e) {
        console.error('Failed to parse saved user data:', e);
      }
    }
    
    // 尝试从本地存储恢复主题设置
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      actions.setTheme(savedTheme);
    }
  }
};

// 导出状态和getters
export const store = readonly(state);
export const readOnlyGetters = readonly(getters);

// 默认导出
const useStore = () => ({
  store,
  getters,
  actions
});

export default useStore;
