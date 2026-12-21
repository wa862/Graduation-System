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
      
      // 返回模拟数据作为备选方案
      const mockData = this.getMockData(url, method);
      if (mockData) {
        console.warn('使用模拟数据:', url);
        return mockData;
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
      '/api/questions': {
        GET: {
          list: [
            {
              id: '1',
              content: '什么是JavaScript的闭包？',
              type: 'javascript',
              category: '基础知识',
              difficulty: 3,
            },
            {
              id: '2',
              content: 'Vue组件间通信有哪些方式？',
              type: 'vue',
              category: '框架使用',
              difficulty: 4,
            },
          ],
          total: 2
        }
      },
      '/api/error-records': {
        GET: {
          list: [
            {
              id: '1',
              questionId: '1',
              questionContent: '什么是JavaScript的闭包？',
              wrongAnswer: '闭包是JavaScript的一种数据类型',
              addTime: new Date().toISOString(),
              reviewCount: 2,
              lastReviewTime: new Date().toISOString(),
              status: 'pending'
            },
            {
              id: '2',
              questionId: '2',
              questionContent: 'Vue组件间通信有哪些方式？',
              wrongAnswer: '只有props一种方式',
              addTime: new Date(Date.now() - 86400000).toISOString(), // 昨天
              reviewCount: 1,
              lastReviewTime: new Date(Date.now() - 86400000).toISOString(),
              status: 'pending'
            }
          ],
          total: 2
        }
      },
      '/api/resources': {
        GET: {
          list: [
            {
              id: '1',
              title: 'JavaScript高频面试题',
              type: '文档',
              description: '整理闭包、原型链、事件循环和异步编程高频追问',
              link: 'https://example.com/js-advanced',
              uploadDate: '2024-01-15'
            },
            {
              id: '2',
              title: 'Vue3面试追问视频',
              type: '视频',
              description: '围绕响应式原理、组合式API和性能优化进行面试讲解',
              link: 'https://example.com/vue3-video',
              uploadDate: '2024-02-10'
            }
          ],
          total: 2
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
