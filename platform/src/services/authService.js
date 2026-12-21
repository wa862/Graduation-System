// 认证服务 - 处理用户登录和注册的API调用
const API_BASE_URL = process.env.NODE_ENV === 'development' 
  ? 'http://localhost:3000' 
  : 'http://localhost:3000'; // 可以根据环境配置不同的API地址

/**
 * 封装API请求的通用方法
 * @param {string} endpoint - API端点
 * @param {Object} options - 请求选项
 * @returns {Promise<any>} - 返回响应数据
 */
async function apiRequest(endpoint, options = {}) {
  // 设置默认请求头
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };
  
  // 如果有token，添加到请求头
  const token = localStorage.getItem('token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  // 构建请求配置
  const config = {
    ...options,
    headers
  };
  
  // 发送请求
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    
    // 解析响应数据
    let data;
    try {
      data = await response.json();
    } catch (jsonError) {
      // 如果响应不是有效的JSON，创建一个基本的响应对象
      data = { success: false, message: '无效的响应格式' };
    }
    
    // 检查HTTP状态码
    if (!response.ok) {
      throw new Error(data.message || `HTTP错误: ${response.status}`);
    }
    
    return data;
  } catch (error) {
    console.error('API请求错误:', error);
    throw error;
  }
}

/**
 * 用户注册
 * @param {Object} userData - 用户注册数据
 * @param {string} userData.username - 用户名
 * @param {string} userData.email - 邮箱地址
 * @param {string} userData.password - 密码
 * @returns {Promise<Object>} - 注册结果
 */
async function register(userData) {
  return apiRequest('/api/users/register', {
    method: 'POST',
    body: JSON.stringify(userData)
  });
}

/**
 * 用户登录
 * @param {Object} credentials - 登录凭据
 * @param {string} credentials.username - 用户名
 * @param {string} credentials.password - 密码
 * @returns {Promise<Object>} - 登录结果，包含用户信息和token
 */
async function login(credentials) {
  return apiRequest('/api/users/login', {
    method: 'POST',
    body: JSON.stringify(credentials)
  });
}

/**
 * 用户登出
 */
function logout() {
  localStorage.removeItem('user');
  localStorage.removeItem('token');
}

/**
 * 获取当前登录的用户信息
 * @returns {Object|null} - 用户信息或null
 */
function getCurrentUser() {
  try {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  } catch (error) {
    console.error('获取用户信息错误:', error);
    return null;
  }
}

/**
 * 检查用户是否已登录
 * @returns {boolean} - 是否已登录
 */
function isAuthenticated() {
  return !!localStorage.getItem('token');
}

/**
 * 认证服务导出对象
 */
const authService = {
  register,
  login,
  logout,
  getCurrentUser,
  isAuthenticated,
  apiRequest // 导出API请求方法，供其他服务使用
};

export default authService;
