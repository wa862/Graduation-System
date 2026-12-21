// ApiService.js - 统一的API请求服务

class ApiService {
  constructor(baseURL = 'http://localhost:3000') {
    this.baseURL = baseURL;
    this.timeout = 30000; // 30秒超时时间
    
    // 数据库连接配置（模拟）
  }

  /**
   * 通用请求方法
   * @param {string} url - 请求地址
   * @param {string} method - 请求方法
   * @param {any} data - 请求数据
   * @param {Object} headers - 请求头
   * @returns {Promise<any>} 响应数据
   */
  async request(url, method = 'GET', data = null, headers = {}) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      // 添加认证token
      const token = sessionStorage.getItem('admin_token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`${this.baseURL}${url}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        body: data ? JSON.stringify(data) : null,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        if(response.status===401) sessionStorage.removeItem('admin_token');
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `请求失败: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API请求错误:', error);
      
      // 处理超时和网络错误
      if (error.name === 'AbortError') {
        throw new Error('请求超时');
      }
      
      
      throw error;
    }
  }

  // GET请求
  async get(url, params = {}) {
    const queryString = Object.keys(params).length 
      ? '?' + new URLSearchParams(params).toString() 
      : '';
    return this.request(url + queryString, 'GET');
  }

  // POST请求
  async post(url, data = {}) {
    return this.request(url, 'POST', data);
  }

  // PUT请求
  async put(url, data = {}) {
    return this.request(url, 'PUT', data);
  }

  // DELETE请求
  async delete(url, data = {}) {
    return this.request(url, 'DELETE', data);
  }

  /**
   * 获取模拟数据
   * @param {string} url - 请求URL
   * @param {string} method - 请求方法
   * @returns {any|null} 模拟数据
   */
  getMockData(url, method) {
    // 为常见请求提供模拟数据
    const mockDataMap = {
      '/api/admin/questions': {
        GET: {
          list: [
            {
              id: '1',
              content: '什么是JavaScript的闭包？',
              type: 'javascript',
              category: '基础知识',
              difficulty: 3,
              creator: 'admin',
              createTime: '2024-01-10T10:00:00Z',
              usageCount: 150,
              correctRate: 75
            },
            {
              id: '2',
              content: 'Vue组件间通信有哪些方式？',
              type: 'vue',
              category: '框架使用',
              difficulty: 4,
              creator: 'admin',
              createTime: '2024-01-15T14:30:00Z',
              usageCount: 120,
              correctRate: 65
            }
          ],
          total: 2
        }
      },
      '/api/admin/resources': {
        GET: {
          list: [
            {
              id: '1',
              title: 'JavaScript高频面试题',
              type: '文档',
              description: '整理闭包、原型链、事件循环和异步编程高频追问',
              link: 'https://example.com/js-advanced',
              uploadDate: '2024-01-15',
              uploadBy: 'admin',
              downloadCount: 50
            },
            {
              id: '2',
              title: 'Vue3面试追问视频',
              type: '视频',
              description: '围绕响应式原理、组合式API和性能优化进行面试讲解',
              link: 'https://example.com/vue3-video',
              uploadDate: '2024-02-10',
              uploadBy: 'admin',
              downloadCount: 30
            }
          ],
          total: 2
        }
      },
      '/api/admin/errors': {
        GET: {
          list: [
            {
              id: '1',
              questionId: '1',
              questionContent: '什么是JavaScript的闭包？',
              userId: 'user1',
              userName: '张三',
              addTime: '2024-02-01T10:15:00Z',
              reviewCount: 2
            },
            {
              id: '2',
              questionId: '2',
              questionContent: 'Vue组件间通信有哪些方式？',
              userId: 'user2',
              userName: '李四',
              addTime: '2024-02-05T14:20:00Z',
              reviewCount: 1
            }
          ],
          total: 2
        }
      },
      '/api/admin/error-records': {
        GET: {
          list: [
            {
              id: '1',
              questionId: '1',
              questionContent: '什么是JavaScript的闭包？',
              userName: '张三',
              userId: '101',
              wrongAnswer: '闭包是JavaScript的一种数据类型',
              addTime: '2024-05-10T10:30:00Z',
              reviewCount: 2,
              lastReviewTime: '2024-05-12T14:20:00Z'
            },
            {
              id: '2',
              questionId: '2',
              questionContent: 'Vue组件间通信有哪些方式？',
              userName: '李四',
              userId: '102',
              wrongAnswer: '只有props一种方式',
              addTime: '2024-05-09T09:15:00Z',
              reviewCount: 1,
              lastReviewTime: '2024-05-09T09:15:00Z'
            },
            {
              id: '3',
              questionId: '1',
              questionContent: '什么是JavaScript的闭包？',
              userName: '王五',
              userId: '103',
              wrongAnswer: '闭包就是函数嵌套',
              addTime: '2024-05-08T16:45:00Z',
              reviewCount: 3,
              lastReviewTime: '2024-05-11T11:30:00Z'
            }
          ],
          total: 3,
          page: 1,
          pageSize: 10
        }
      },
      '/api/admin/error-statistics': {
        GET: {
          totalErrors: 156,
          userCount: 45,
          averageErrorsPerUser: 3.47,
          topErrorQuestions: [
            { questionId: '1', questionContent: '什么是JavaScript的闭包？', errorCount: 28 },
            { questionId: '2', questionContent: 'Vue组件间通信有哪些方式？', errorCount: 22 },
            { questionId: '3', questionContent: '什么是跨域问题？如何解决？', errorCount: 19 }
          ]
        }
      }
    };

    // 根据URL和方法查找模拟数据
    const cleanUrl = url.split('?')[0];
    return mockDataMap[cleanUrl]?.[method] || null;
  }
}

// 创建单例实例
const apiService = new ApiService();

export default ApiService;
export { apiService };
