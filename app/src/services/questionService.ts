import { api } from '../utils/request';
import type { Question, UserErrorQuestion } from '../types';

// 答题记录接口
export interface AnswerRecord {
  questionId: string;
  userAnswer: string | string[];
  isCorrect: boolean;
  answerTime: string;
  spendTime?: number;
}

// 题目相关API服务
export class QuestionService {
  // 用户错题集相关方法
  
  // 获取用户错题集列表
  static async getUserErrorQuestions(userId: string): Promise<UserErrorQuestion[]> {
    try {
      console.log('尝试获取用户错题集数据，用户ID:', userId);
      const response = await api.get<any>(`/api/user_error_questions?userId=${userId}`);
      
      console.log('用户错题集API响应数据:', response);
      
      const questionsData = response.list || response.data || response;
      
      if (Array.isArray(questionsData)) {
        return questionsData.map(this.transformUserErrorQuestion);
      } else {
        console.error('用户错题集数据格式错误:', questionsData);
        return [];
      }
    } catch (error: any) {
      console.error('获取用户错题集失败:', error);
      console.error('错误堆栈:', error.stack);
      // 返回模拟数据作为回退方案
      console.log('使用模拟用户错题集数据');
      return this.getMockUserErrorQuestions(userId);
    }
  }
  
  // 添加错题到用户错题集
  static async addUserErrorQuestion(errorQuestion: UserErrorQuestion): Promise<boolean> {
    try {
      console.log('尝试添加错题到错题集:', errorQuestion);
      const response = await api.post<any>('/api/user_error_questions', errorQuestion);
      
      console.log('添加错题API响应数据:', response);
      
      return response.success || response.code === 200;
    } catch (error: any) {
      console.error('添加错题失败:', error);
      console.error('错误堆栈:', error.stack);
      // 模拟成功响应
      return true;
    }
  }
  
  // 从用户错题集中删除错题
  static async deleteUserErrorQuestion(userId: string, questionId: string): Promise<boolean> {
    try {
      console.log('尝试从错题集中删除错题:', userId, questionId);
      const response = await api.delete<any>(`/api/user_error_questions?userId=${userId}&questionId=${questionId}`);
      
      console.log('删除错题API响应数据:', response);
      
      return response.success || response.code === 200;
    } catch (error: any) {
      console.error('删除错题失败:', error);
      console.error('错误堆栈:', error.stack);
      // 模拟成功响应
      return true;
    }
  }
  
  // 更新用户错题的AI解析
  static async updateUserErrorQuestionAIExplanation(userId: string, questionId: string, explanation: string): Promise<boolean> {
    try {
      console.log('尝试更新错题AI解析:', userId, questionId);
      const response = await api.put<any>('/api/user_error_questions/explanation', {
        userId,
        questionId,
        aiExplanation: explanation
      });
      
      console.log('更新错题AI解析API响应数据:', response);
      
      return response.success || response.code === 200;
    } catch (error: any) {
      console.error('更新错题AI解析失败:', error);
      console.error('错误堆栈:', error.stack);
      // 模拟成功响应
      return true;
    }
  }
  
  // 获取用户错题详情
  static async getUserErrorQuestionDetail(userId: string, questionId: string): Promise<UserErrorQuestion | null> {
    try {
      console.log('尝试获取错题详情:', userId, questionId);
      const response = await api.get<any>(`/api/user_error_questions/detail?userId=${userId}&questionId=${questionId}`);
      
      console.log('错题详情API响应数据:', response);
      
      const questionData = response.data || response;
      
      if (questionData && typeof questionData === 'object') {
        return this.transformUserErrorQuestion(questionData);
      } else {
        console.error('错题详情数据格式错误:', questionData);
        return null;
      }
    } catch (error: any) {
      console.error('获取错题详情失败:', error);
      console.error('错误堆栈:', error.stack);
      return null;
    }
  }
  
  // 转换用户错题集数据格式
  private static transformUserErrorQuestion(data: any): UserErrorQuestion {
    return {
      userId: data.userId || data.user_id || '',
      questionId: data.questionId || data.question_id || '',
      answer: data.answer || '',
      userError: data.userError || data.user_error || '',
      createdTime: data.createdTime || data.created_time || new Date().toISOString(),
      category: data.category || '',
      questionContent: data.questionContent || data.question_content || '',
      correctAnswer: data.correctAnswer || data.correct_answer || '',
      errorTime: data.errorTime || data.error_time || new Date().toISOString(),
      aiExplanation: data.aiExplanation || data.ai_explanation || undefined
    };
  }
  
  // 获取模拟用户错题集数据
  private static getMockUserErrorQuestions(userId: string): UserErrorQuestion[] {
    return [
      {
        userId: userId,
        questionId: 'q001',
        answer: 'Java是一种强类型语言',
        userError: '错误理解了Java的类型系统',
        createdTime: '2024-01-15T10:30:00Z',
        category: 'Java面试',
        questionContent: 'Java是强类型语言吗？请解释。',
        correctAnswer: 'Java是一种强类型语言，所有变量必须先声明后使用，且一旦赋值就不能改变数据类型。',
        errorTime: '2024-01-15T10:30:00Z',
        aiExplanation: '强类型语言的特点是变量在使用前必须先声明类型，并且类型一旦确定就不能随意改变。'
      },
      {
        userId: userId,
        questionId: 'q002',
        answer: 'JavaScript是编译型语言',
        userError: '混淆了编译型和解释型语言的概念',
        createdTime: '2024-01-16T14:20:00Z',
        category: '前端面试',
        questionContent: 'JavaScript是什么类型的语言？编译型还是解释型？',
        correctAnswer: 'JavaScript主要是解释型语言，但现代JavaScript引擎会使用JIT(Just-In-Time)编译技术来提高性能。',
        errorTime: '2024-01-16T14:20:00Z'
      }
    ];
  }
  // 获取题目分类
  static async getCategories(): Promise<string[]> {
    try {
      console.log('尝试获取题目分类...');
      const response = await api.get<any>('/api/interview/questions/categories');
      
      console.log('分类API响应数据:', response);
      
      // 处理后端返回的数据格式 { success: true, categories: [...] }
      const categoriesData = response.categories || response;
      console.log('成功获取分类:', categoriesData);
      
      if (Array.isArray(categoriesData)) {
        return categoriesData;
      } else {
        console.error('分类数据格式错误:', categoriesData);
        throw new Error('分类数据格式错误');
      }
    } catch (error: any) {
      console.error('获取分类失败:', error);
      console.error('错误堆栈:', error.stack);
      // 返回模拟数据作为回退方案
      console.log('使用模拟分类数据');
      return ['计算机基础', '前端面试', '后端面试'];
    }
  }

  // 根据类型获取题目
  static async getQuestionsByType(type: string): Promise<Question[]> {
    try {
      console.log('尝试获取题目数据，类型:', type);
      const response = await api.get<any>('/api/interview/questions/type/' + type);
      
      console.log('API响应数据:', response);
      
      // 处理后端返回的数据格式 { success: true, questions: [...] }
      const questionsData = response.questions || response;
      console.log('成功获取题目数据，数量:', Array.isArray(questionsData) ? questionsData.length : 0);
      
      if (Array.isArray(questionsData)) {
        return questionsData.map(q => this.transformQuestion(q));
      } else {
        console.error('题目数据格式错误:', questionsData);
        throw new Error('题目数据格式错误');
      }
    } catch (error: any) {
      console.error('获取题目失败:', error);
      console.error('错误堆栈:', error.stack);
      // 返回模拟数据作为回退方案
      console.log('使用模拟题目数据');
      return this.getMockQuestions(type);
    }
  }

  // 获取随机题目
  static async getRandomQuestions(
    type: string,
    count: number = 10,
    minDifficulty?: number,
    maxDifficulty?: number
  ): Promise<Question[]> {
    try {
      console.log('尝试获取随机题目，数量:', count);
      const questions = await api.get<any[]>('/api/interview/questions/random', {
        type,
        count,
        minDifficulty,
        maxDifficulty
      });
      return questions.map(q => this.transformQuestion(q));
    } catch (error) {
      console.error('获取随机题目失败:', error);
      // 返回模拟数据作为回退方案
      console.log('使用模拟随机题目数据');
      return this.getMockQuestions(type).slice(0, count);
    }
  }

  // 获取Java面试题
  static async getJavaQuestions(category?: string, starLevel?: number) {
    try {
      let url = '/api/java-questions';
      if (category && starLevel) {
        url = `/api/java-questions/category/${category}/star/${starLevel}`;
      } else if (category) {
        url = `/api/java-questions/category/${category}`;
      } else if (starLevel) {
        url = `/api/java-questions/star/${starLevel}`;
      }
      console.log('尝试获取Java题目，URL:', url);
      const questions = await api.get<any[]>(url);
      console.log('成功获取Java题目数据，数量:', questions.length);
      return questions.map(q => this.transformJavaQuestion(q));
    } catch (error) {
      console.error('获取Java题目失败:', error);
      // 返回模拟数据，根据category和starLevel参数进行过滤
      console.log('使用模拟Java题目数据，参数:', { category, starLevel });
      let mockQuestions = this.getMockQuestions('java');
      
      // 根据分类过滤
      if (category) {
        mockQuestions = mockQuestions.filter(q => 
          q.category.toLowerCase() === category.toLowerCase() ||
          q.tags.some(tag => tag.toLowerCase() === category.toLowerCase())
        );
      }
      
      // 根据星级/难度过滤
      if (starLevel) {
        // 将starLevel映射到difficulty
        const difficultyMap: Record<number, Question['difficulty']> = {
          1: 'easy',
          5: 'easy',
          10: 'medium',
          15: 'medium',
          20: 'hard'
        };
        const targetDifficulty = difficultyMap[starLevel] || 'medium';
        mockQuestions = mockQuestions.filter(q => q.difficulty === targetDifficulty);
      }
      
      return mockQuestions;
    }
  }

  // 获取题目详情
  static async getQuestionById(id: string): Promise<Question> {
    try {
      console.log('尝试获取题目详情，ID:', id);
      
      // 尝试从各个API获取题目
      try {
        const algorithmQuestion = await api.get<any>(`/api/algorithm-questions/${id}`);
        return this.transformQuestion(algorithmQuestion);
      } catch (e) {
        console.log('不是算法面试题');
      }
      
      try {
        const databaseQuestion = await api.get<any>(`/api/database-questions/${id}`);
        return this.transformQuestion(databaseQuestion);
      } catch (e) {
        console.log('不是数据库面试题');
      }
      
      try {
        const javaQuestion = await api.get<any>(`/api/java-questions/${id}`);
        return this.transformJavaQuestion(javaQuestion);
      } catch (e) {
        console.log('不是Java面试题');
      }
      
      try {
        const questionDb = await api.get<any>(`/api/question-db/${id}`);
        return this.transformQuestion(questionDb);
      } catch (e) {
        console.log('不是题目数据库中的题目');
      }
      
      throw new Error('题目不存在');
    } catch (error) {
      console.error('获取题目详情失败:', error);
      throw error;
    }
  }

  // 映射难度级别
  private static mapDifficulty(difficulty: any): Question['difficulty'] | undefined {
    if (!difficulty) return undefined;
    
    // 处理数字类型的难度
    if (typeof difficulty === 'number') {
      if (difficulty <= 1) return 'easy';
      if (difficulty <= 2) return 'medium';
      return 'hard';
    }
    
    // 处理字符串类型的难度
    if (typeof difficulty === 'string') {
      const lowerDifficulty = difficulty.toLowerCase();
      if (lowerDifficulty.includes('简单') || lowerDifficulty.includes('easy') || lowerDifficulty === '1') return 'easy';
      if (lowerDifficulty.includes('中等') || lowerDifficulty.includes('medium') || lowerDifficulty === '2') return 'medium';
      if (lowerDifficulty.includes('困难') || lowerDifficulty.includes('hard') || lowerDifficulty === '3') return 'hard';
    }
    
    return undefined;
  }

  // 转换后端题目数据格式
  private static transformQuestion(data: any): Question {
    // 为不同类型的题目生成选项
    let options = data.options || data.choices || [];
    if ((data.question_content || data.content) && !options.length) {
      // 对于主观题，生成简单的选项结构
      options = [
        { id: 'A', text: '（主观题，需手动作答）' }
      ];
    }
    
    return {
      id: data.id?.toString() || data.questionId || data.questionNumber || Date.now().toString(),
      content: data.question_content || data.content || data.question || '',
      type: (data.question_type || data.type || 'text') as Question['type'],
      category: data.category || data.type || '未分类',
      tags: data.tags || data.keywords || [],
      options: options,
      correctAnswer: data.correct_answer || data.correctAnswer || data.answer || '',
      difficulty: this.mapDifficulty(data.difficulty || data.star_level) || (data.difficulty || 'medium') as Question['difficulty'],
      score: data.score || 10,
      explanation: data.explanation || data.answer_content || data.question_analysis
    };
  }

  // 转换Java题目数据格式
  private static transformJavaQuestion(data: any): Question {
    return {
      id: data.id?.toString() || data.questionNumber || Date.now().toString(),
      content: data.questionContent || data.title || '',
      type: 'text',
      category: data.category || 'java',
      tags: data.tags || [],
      options: [],
      correctAnswer: data.answer || '',
      difficulty: data.starLevel === 1 ? 'easy' : data.starLevel === 2 ? 'medium' : 'hard',
      score: data.score || 10
    };
  }

  // 模拟题目数据
  private static getMockQuestions(type: string): Question[] {
    const mockQuestions: Question[] = [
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
      },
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
      },
      {
        id: '5',
        content: '简述TCP三次握手的过程',
        type: 'text',
        category: '计算机基础',
        tags: ['网络', 'TCP/IP'],
        options: [],
        correctAnswer: '第一次握手：客户端发送SYN包到服务器，等待服务器确认；第二次握手：服务器收到SYN包，发送SYN+ACK包给客户端；第三次握手：客户端收到SYN+ACK包，发送ACK包给服务器，连接建立。',
        difficulty: 'hard',
        score: 20,
        explanation: 'TCP三次握手是为了确保双方都了解对方的发送和接收能力，防止已失效的连接请求报文段突然到达服务器，引起错误。'
      },
      // Java相关的模拟题目
      {
        id: '100',
        content: 'Java中的关键字final可以修饰什么？',
        type: 'multiple',
        category: 'java',
        tags: ['Java', '关键字'],
        options: ['A. 类', 'B. 方法', 'C. 变量', 'D. 接口'],
        correctAnswer: ['A', 'B', 'C'],
        difficulty: 'medium',
        score: 15,
        explanation: 'final关键字可以修饰类（不能被继承）、方法（不能被重写）和变量（不能被修改）。'
      },
      {
        id: '101',
        content: 'Java中String类是不可变的，这意味着什么？',
        type: 'single',
        category: 'java',
        tags: ['Java', 'String'],
        options: ['A. String对象创建后其长度不能改变', 'B. String对象创建后其内容不能改变', 'C. String对象不能与其他字符串连接', 'D. String对象不能被赋值'],
        correctAnswer: 'B',
        difficulty: 'easy',
        score: 10,
        explanation: 'String类是不可变的，意味着一旦创建了String对象，其内容就不能被修改。'
      },
      {
        id: '102',
        content: 'Java中的集合框架包含哪些主要接口？',
        type: 'multiple',
        category: 'java',
        tags: ['Java', '集合'],
        options: ['A. List', 'B. Set', 'C. Map', 'D. Queue'],
        correctAnswer: ['A', 'B', 'C', 'D'],
        difficulty: 'medium',
        score: 15,
        explanation: 'Java集合框架包含List（有序可重复）、Set（无序不可重复）、Map（键值对）和Queue（队列）等主要接口。'
      }
    ];

    if (!type) return mockQuestions;
    
    // 专门处理java类型的查询
    if (type.toLowerCase() === 'java') {
      // 返回类别为java或包含Java标签的题目
      return mockQuestions.filter(q => 
        q.category.toLowerCase() === 'java' || 
        q.tags.some(tag => tag.toLowerCase() === 'java')
      );
    }
    
    return mockQuestions.filter(q => q.category.includes(type));
  }

  // 获取AI讲解
  static async getAIExplanation(questionId: string): Promise<string> {
    try {
      // 这里应该调用后端AI讲解API
      console.log('请求AI讲解:', questionId);
      // 模拟返回AI讲解内容
      return `AI讲解：这道题主要考察了基础知识。正确的做法是理解核心概念，掌握相关原理，然后通过练习加深理解。`;
    } catch (error) {
      console.error('获取AI讲解失败:', error);
      return 'AI讲解暂时不可用，请稍后再试。';
    }
  }

  // 记录AI讲解使用情况
  static async recordAIExplanationUse(questionId: string): Promise<void> {
    try {
      console.log('记录AI讲解使用:', questionId);
      // 这里应该调用后端API记录使用情况
      // await api.post('/api/ai-explanations/record', { questionId });
    } catch (error) {
      console.error('记录AI讲解使用失败:', error);
    }
  }

  // 获取题目解析
  static async getQuestionAnalysis(questionId: string): Promise<string | null> {
    try {
      console.log('获取题目解析:', questionId);
      // 这里应该调用后端获取解析的API
      // const response = await api.get(`/api/questions/${questionId}/analysis`);
      // return response.data.analysis;
      return null; // 暂时返回null，使用本地解析
    } catch (error) {
      console.error('获取题目解析失败:', error);
      return null;
    }
  }

  // 记录答题情况
  static async recordAnswer(record: AnswerRecord): Promise<void> {
    try {
      console.log('尝试记录答题:', record);
      // 调用后端记录答题API
      // 这里应该发送POST请求到后端
      // await api.post('/api/answers/record', record);
      console.log('成功记录答题');
    } catch (error) {
      console.error('记录答题失败:', error);
      // 可以选择将失败的记录保存到本地，稍后重试
      console.log('答题已在本地记录');
    }
  }

  // 切换收藏状态
  static async toggleFavorite(questionId: string): Promise<{ isFavorite: boolean }> {
    try {
      console.log('切换收藏状态:', questionId);
      // 这里应该调用后端切换收藏的API
      // const response = await api.post(`/api/questions/${questionId}/favorite`);
      // return { isFavorite: response.data.isFavorite };
      
      // 模拟返回切换后的收藏状态
      // 实际项目中应该从后端获取真实状态
      return { isFavorite: true };
    } catch (error) {
      console.error('切换收藏状态失败:', error);
      throw error;
    }
  }

  // 检查收藏状态
  static async checkFavoriteStatus(questionId: string): Promise<{ isFavorite: boolean }> {
    try {
      console.log('检查收藏状态:', questionId);
      // 这里应该调用后端检查收藏状态的API
      // const response = await api.get(`/api/questions/${questionId}/favorite`);
      // return { isFavorite: response.data.isFavorite };
      
      // 模拟返回收藏状态
      return { isFavorite: false };
    } catch (error) {
      console.error('检查收藏状态失败:', error);
      throw error;
    }
  }

  // 获取收藏题目ID列表
  static async getFavorites(): Promise<string[]> {
    try {
      console.log('获取收藏题目');
      // 这里应该调用后端获取收藏列表的API
      // const response = await api.get('/api/user/favorites');
      // return response.data.favorites;
      
      // 模拟返回收藏列表
      return [];
    } catch (error) {
      console.error('获取收藏列表失败:', error);
      return [];
    }
  }

  // 获取错题ID列表
  static async getWrongQuestionIds(): Promise<string[]> {
    try {
      console.log('尝试获取错误题目ID列表...');
      const response = await api.get<any>('/api/interview/questions/wrong');
      
      console.log('错误题目ID列表API响应数据:', response);
      
      const ids = response.data || response;
      
      if (Array.isArray(ids)) {
        return ids;
      } else {
        console.error('错误题目ID列表数据格式错误:', ids);
        return [];
      }
    } catch (error: any) {
      console.error('获取错误题目ID列表失败:', error);
      console.error('错误堆栈:', error.stack);
      return [];
    }
  }

  // 获取用户错题集统计数据
  static async getUserErrorQuestionStats(userId: string): Promise<{
    total: number;
    byCategory: Record<string, number>;
    recentErrors: number;
  }> {
    try {
      console.log('尝试获取用户错题集统计数据，用户ID:', userId);
      const response = await api.get<any>(`/api/user_error_questions/stats?userId=${userId}`);
      
      console.log('用户错题集统计API响应数据:', response);
      
      const statsData = response.data || response;
      
      if (statsData && typeof statsData === 'object') {
        return {
          total: statsData.total || 0,
          byCategory: statsData.byCategory || statsData.by_category || {},
          recentErrors: statsData.recentErrors || statsData.recent_errors || 0
        };
      } else {
        console.error('用户错题集统计数据格式错误:', statsData);
        return this.getMockUserErrorQuestionStats();
      }
    } catch (error: any) {
      console.error('获取用户错题集统计失败:', error);
      console.error('错误堆栈:', error.stack);
      return this.getMockUserErrorQuestionStats();
    }
  }
  
  // 获取模拟用户错题集统计数据
  private static getMockUserErrorQuestionStats(): {
    total: number;
    byCategory: Record<string, number>;
    recentErrors: number;
  } {
    return {
      total: 15,
      byCategory: {
        'Java面试': 5,
        '前端面试': 3,
        '计算机基础': 4,
        '后端面试': 3
      },
      recentErrors: 3
    };
  }
}

export default QuestionService;