// store/index.js - 管理员状态管理
import { reactive, readonly, computed } from 'vue';

// 定义全局状态
const state = reactive({
  // 管理员信息
  admin: {
    id: '',
    username: '',
    name: '',
    role: '',
    avatar: '',
    isLoggedIn: false
  },
  
  // 应用配置
  config: {
    appName: '智学工坊管理后台',
    theme: 'light',
    language: 'zh-CN'
  },
  
  // 错误记录相关状态
  errors: {
    list: [],
    loading: false,
    error: null,
    pagination: {
      page: 1,
      pageSize: 10,
      total: 0
    }
  },
  
  // 统计数据
  statistics: {
    totalErrors: 0,
    userCount: 0,
    topErrorQuestions: [],
    loading: false,
    error: null
  }
});

// 计算属性
const getters = {
  // 管理员相关
  isAuthenticated: computed(() => state.admin.isLoggedIn),
  currentAdmin: computed(() => readonly(state.admin)),
  isSuperAdmin: computed(() => state.admin.role === 'super_admin'),
  
  // 配置相关
  appConfig: computed(() => readonly(state.config)),
  isDarkMode: computed(() => state.config.theme === 'dark'),
  
  // 错误记录相关
  errorList: computed(() => readonly(state.errors.list)),
  isErrorsLoading: computed(() => state.errors.loading),
  errorError: computed(() => state.errors.error),
  errorPagination: computed(() => readonly(state.errors.pagination)),
  
  // 统计数据相关
  statisticsData: computed(() => readonly(state.statistics)),
  isStatisticsLoading: computed(() => state.statistics.loading)
};

// 方法/action
export const actions = {
  // 管理员相关操作
  login(adminData) {
    Object.assign(state.admin, adminData, { isLoggedIn: true });
    localStorage.setItem('admin', JSON.stringify(state.admin));
    if (adminData.token) {
      localStorage.setItem('admin_token', adminData.token);
    }
  },
  
  logout() {
    Object.assign(state.admin, {
      id: '',
      username: '',
      name: '',
      role: '',
      avatar: '',
      isLoggedIn: false
    });
    localStorage.removeItem('admin');
    localStorage.removeItem('admin_token');
  },
  
  // 配置相关操作
  setTheme(theme) {
    state.config.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('admin_theme', theme);
  },
  
  // 错误记录相关操作
  setErrors(data, pagination) {
    state.errors.list = data;
    state.errors.pagination = pagination;
  },
  
  addError(errorRecord) {
    state.errors.list.unshift(errorRecord);
    state.errors.pagination.total += 1;
  },
  
  removeError(errorId) {
    const index = state.errors.list.findIndex(item => item.id === errorId);
    if (index !== -1) {
      state.errors.list.splice(index, 1);
      state.errors.pagination.total -= 1;
    }
  },
  
  batchRemoveErrors(errorIds) {
    state.errors.list = state.errors.list.filter(
      item => !errorIds.includes(item.id)
    );
    state.errors.pagination.total -= errorIds.length;
  },
  
  setErrorsLoading(loading) {
    state.errors.loading = loading;
  },
  
  setErrorsError(error) {
    state.errors.error = error;
  },
  
  // 统计数据相关操作
  setStatistics(data) {
    state.statistics.totalErrors = data.totalErrors;
    state.statistics.userCount = data.userCount;
    state.statistics.topErrorQuestions = data.topErrorQuestions || [];
  },
  
  setStatisticsLoading(loading) {
    state.statistics.loading = loading;
  },
  
  setStatisticsError(error) {
    state.statistics.error = error;
  },
  
  // 初始化应用状态
  initializeApp() {
    // 尝试从本地存储恢复管理员状态
    const savedAdmin = localStorage.getItem('admin');
    if (savedAdmin) {
      try {
        Object.assign(state.admin, JSON.parse(savedAdmin));
      } catch (e) {
        console.error('Failed to parse saved admin data:', e);
      }
    }
    
    // 尝试从本地存储恢复主题设置
    const savedTheme = localStorage.getItem('admin_theme');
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
