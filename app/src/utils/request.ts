import type { ApiResponse } from '../types';

// 基础URL
const BASE_URL = 'http://localhost:3000';

// 请求超时时间
const TIMEOUT = 30000;

// 创建请求函数
class Request {
  private baseURL: string;
  private timeout: number;

  constructor(baseURL: string, timeout: number) {
    this.baseURL = baseURL;
    this.timeout = timeout;
  }

  // 通用请求方法
  private async request<T>(
    url: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
    data?: any,
    headers?: Record<string, string>
  ): Promise<T> {
    try {
      console.log('发起真实API请求:', method, url, this.baseURL + url);
      
      // 获取token
      const token = uni.getStorageSync('token');

      // 构建请求配置
      const requestConfig: UniApp.RequestOptions = {
        url: this.baseURL + url,
        method,
        data,
        header: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` }),
          ...headers
        },
        timeout: this.timeout
      };
      
      // 检查是否需要使用模拟数据
      console.log('canConnectToBackend:', Request.canConnectToBackend());
      if (!Request.canConnectToBackend()) {
        console.log('使用模拟数据模式（因为无法连接后端）');
        return Request.getMockData(url, requestConfig) as T;
      }

      // 发起请求
      console.log('正在发送请求到:', requestConfig.url);
      const response = await new Promise<UniApp.RequestSuccessCallbackResult>((resolve, reject) => {
        uni.request({
          ...requestConfig,
          success: resolve,
          fail: reject
        });
      });

      // 处理响应
      const { statusCode, data: responseData } = response;
      console.log('请求成功，状态码:', statusCode, '响应数据:', responseData);

      // 检查HTTP状态码
      if (statusCode < 200 || statusCode >= 300) {
        throw new Error(`请求失败: ${statusCode}`);
      }

      // 我们的后端API直接返回数据，不需要检查业务状态码
      // 直接返回响应数据
      return responseData as T;
    } catch (error: any) {
      console.error('请求错误详情:', error);
      console.error('错误堆栈:', error.stack);
      return Request.handleError(error);
    }
  }

  // GET请求
  async get<T>(url: string, params?: any): Promise<T> {
    return this.request<T>(url, 'GET', params);
  }

  // POST请求
  async post<T>(url: string, data?: any): Promise<T> {
    return this.request<T>(url, 'POST', data);
  }

  // PUT请求
  async put<T>(url: string, data?: any): Promise<T> {
    return this.request<T>(url, 'PUT', data);
  }

  // DELETE请求
  async delete<T>(url: string, data?: any): Promise<T> {
    return this.request<T>(url, 'DELETE', data);
  }

  // PATCH请求
  async patch<T>(url: string, data?: any): Promise<T> {
    return this.request<T>(url, 'PATCH', data);
  }

  // 上传文件
  async upload<T>(
    url: string,
    filePath: string,
    name: string,
    formData?: any,
    headers?: Record<string, string>
  ): Promise<T> {
    try {
      const token = uni.getStorageSync('token');
      
      // 检查是否需要使用模拟数据
      if (!Request.canConnectToBackend()) {
        console.log('使用模拟数据模式');
        return Request.getMockData(url, { url: this.baseURL + url, method: 'POST' }) as T;
      }
      
      const response = await new Promise<UniApp.UploadFileSuccessCallbackResult>((resolve, reject) => {
        uni.uploadFile({
          url: this.baseURL + url,
          filePath,
          name,
          formData,
          header: {
            ...(token && { 'Authorization': `Bearer ${token}` }),
            ...headers
          },
          success: resolve,
          fail: reject
        });
      });

      const { statusCode, data } = response;
      const parsedData = JSON.parse(data) as ApiResponse<T>;

      if (statusCode < 200 || statusCode >= 300 || parsedData.code !== 0) {
        throw new Error(parsedData.message || '文件上传失败');
      }

      return parsedData.data;
    } catch (error) {
      return Request.handleError(error);
    }
  }

  // 下载文件
  async download(url: string, filePath?: string): Promise<string> {
    try {
      const token = uni.getStorageSync('token');
      
      // 检查是否需要使用模拟数据
      if (!Request.canConnectToBackend()) {
        console.log('使用模拟数据模式');
        return Request.getMockData(url, { url: this.baseURL + url, method: 'GET' }) as string;
      }
      
      const response = await new Promise<UniApp.DownloadSuccessCallbackResult>((resolve, reject) => {
        uni.downloadFile({
          url: this.baseURL + url,
          filePath,
          header: {
            ...(token && { 'Authorization': `Bearer ${token}` })
          },
          success: resolve,
          fail: reject
        });
      });

      const { statusCode, tempFilePath, filePath: savedFilePath } = response;

      if (statusCode < 200 || statusCode >= 300) {
        throw new Error(`文件下载失败: ${statusCode}`);
      }

      return savedFilePath || tempFilePath;
    } catch (error) {
      return Request.handleError(error);
    }
  }

  // 处理请求错误
  private static handleError(error: any): Promise<never> {
    console.error('网络请求错误:', error);
    
    // 提供更友好的错误信息
    let errorMsg = '网络请求失败';
    if (error.errMsg === 'request:fail') {
      errorMsg = '后端服务暂时不可用，正在使用本地数据';
    } else if (error.errMsg?.includes('timeout')) {
      errorMsg = '请求超时，请检查网络连接';
    }
    
    // 增强错误对象
    const enhancedError = {
      ...error,
      message: errorMsg,
      isNetworkError: true
    };
    
    // 显示错误提示
    uni.showToast({
      title: errorMsg,
      icon: 'none'
    });
    
    return Promise.reject(enhancedError);
  }
  
  // 判断是否为模拟环境
  private static get isMockEnv(): boolean {
    return process.env.NODE_ENV === 'development' || process.env.UNI_PLATFORM === 'mp-weixin';
  }
  
  // 判断是否能够连接到后端
  private static canConnectToBackend(): boolean {
    // 现在启用真实后端连接
    return true;
  }
  
  // 获取模拟数据
  private static getMockData(url: string, options: UniApp.RequestOptions): Promise<any> {
    console.log('获取模拟数据，URL:', url);
    
    // 根据不同的URL路径返回不同的模拟数据
    if (url.includes('/categories')) {
      return Promise.resolve(['计算机基础', '前端面试', '后端面试']);
    } else if (url.includes('/questions/type')) {
      // 返回模拟题目数据
      return Promise.resolve([
        {
          id: '1',
          content: '以下哪个不是JavaScript的基本数据类型？',
          type: 'single',
          category: '前端面试',
          tags: ['JavaScript', '基础'],
          options: ['A. Number', 'B. String', 'C. Array', 'D. Boolean'],
          correctAnswer: 'C',
          difficulty: 'easy',
          score: 10,
          explanation: 'JavaScript的基本数据类型包括：Number、String、Boolean、Null、Undefined、Symbol和BigInt。Array是引用数据类型，存储在堆内存中。'
        },
        {
          id: '2',
          content: 'CSS盒模型包含哪些部分？（多选）',
          type: 'multiple',
          category: '前端面试',
          tags: ['CSS', '布局'],
          options: ['A. content', 'B. padding', 'C. margin', 'D. border'],
          correctAnswer: ['A', 'B', 'C', 'D'],
          difficulty: 'medium',
          score: 15,
          explanation: 'CSS盒模型由四部分组成：content（内容区域）、padding（内边距）、border（边框）和margin（外边距）。'
        },
        {
          id: '3',
          content: 'React中的生命周期钩子componentDidMount在什么阶段调用？',
          type: 'single',
          category: '前端面试',
          tags: ['React', '生命周期'],
          options: ['A. 组件卸载后', 'B. 组件第一次渲染后', 'C. 组件更新时', 'D. 组件创建前'],
          correctAnswer: 'B',
          difficulty: 'medium',
          score: 10,
          explanation: 'componentDidMount在组件第一次渲染到DOM后立即调用，通常用于初始化数据获取、订阅事件等操作。'
        }
      ]);
    } else if (url.includes('/questions/random')) {
      // 返回随机题目
      return Promise.resolve([
        {
          id: '4',
          content: 'Java中的抽象类可以被实例化吗？',
          type: 'judgment',
          category: '后端面试',
          tags: ['Java', 'OOP'],
          options: ['A. 可以', 'B. 不可以'],
          correctAnswer: 'B',
          difficulty: 'easy',
          score: 10,
          explanation: '抽象类不能被直接实例化，只能被继承。抽象类用于定义子类必须实现的方法接口。'
        }
      ]);
    }
    
    // 默认返回空数组
    return Promise.resolve([]);
  }
}

// 创建请求实例
export const api = new Request(BASE_URL, TIMEOUT);

// 导出请求类供其他地方使用
export default Request;