// QuestionService.js - 题目相关服务
import { apiService } from './ApiService';

class QuestionService {
  /**
   * 获取题目列表
   * @param {Object} params - 查询参数 {page, pageSize, category, difficulty, keyword}
   * @returns {Promise<Object>} 题目列表和分页信息
   */
  async getQuestions(params = {}) {
    try {
      return await apiService.get('/api/questions', params);
    } catch (error) {
      console.error('获取题目列表失败:', error);
      // 返回默认的空数据结构
      return { list: [], total: 0 };
    }
  }

  /**
   * 获取题目详情
   * @param {string} id - 题目ID
   * @returns {Promise<Object>} 题目详情
   */
  async getQuestionDetail(id) {
    try {
      return await apiService.get(`/api/questions/${id}`);
    } catch (error) {
      console.error(`获取题目${id}详情失败:`, error);
      // 返回默认的空数据结构
      return null;
    }
  }

  /**
   * 获取用户错题集
   * @param {Object} params - 查询参数 {page, pageSize, type}
   * @returns {Promise<Object>} 错题列表和分页信息
   */
  async getUserErrors(params = {}) {
    try {
      const userId = params.userId || '1';
      const response = await apiService.get(`/api/user-error-questions/user/${userId}`);
      const records = Array.isArray(response) ? response : (response.records || response.list || []);
      const list = records.map(this.normalizeErrorRecord);
      return { list, total: list.length };
    } catch (error) {
      console.error('获取错题集失败:', error);
      // 返回默认的空数据结构
      return { list: [], total: 0 };
    }
  }

  /**
   * 添加题目到错题集
   * @param {string} questionId - 题目ID
   * @param {Object} errorInfo - 错题信息 {errorReason, note}
   * @returns {Promise<boolean>} 是否成功
   */
  async addToErrorCollection(questionId, errorInfo = {}) {
    try {
      await apiService.post('/api/user-error-questions', {
        user_id: errorInfo.userId || '1',
        question_id: questionId,
        user_answer: errorInfo.userAnswer || errorInfo.errorReason || '未记录',
        ai_explanation: errorInfo.note || ''
      });
      return true;
    } catch (error) {
      console.error('添加错题失败:', error);
      return false;
    }
  }

  /**
   * 从错题集中移除题目
   * @param {string} errorId - 错题记录ID
   * @returns {Promise<boolean>} 是否成功
   */
  async removeFromErrorCollection(errorId) {
    try {
      await apiService.delete(`/api/user-error-questions/${errorId}`);
      return true;
    } catch (error) {
      console.error('移除错题失败:', error);
      return false;
    }
  }

  /**
   * 更新错题信息
   * @param {string} errorId - 错题记录ID
   * @param {Object} updateInfo - 更新信息 {note, errorReason, isResolved}
   * @returns {Promise<boolean>} 是否成功
   */
  async updateErrorInfo(errorId, updateInfo = {}) {
    try {
      if (updateInfo.ai_explanation || updateInfo.note) {
        await apiService.put(`/api/user-error-questions/${errorId}/explanation`, {
          ai_explanation: updateInfo.ai_explanation || updateInfo.note
        });
      }
      return true;
    } catch (error) {
      console.error('更新错题信息失败:', error);
      return false;
    }
  }

  /**
   * 获取题目的AI解析
   * @param {string} questionId - 题目ID
   * @returns {Promise<Object>} AI解析结果
   */
  async getQuestionAIAnswer(questionId) {
    try {
      return await apiService.get(`/api/questions/${questionId}/ai-answer`);
    } catch (error) {
      console.error('获取AI解析失败:', error);
      // 返回默认解析内容
      return {
        analysis: 'AI解析服务暂时不可用，请稍后再试。',
        similarQuestions: [],
        difficulty: 'medium'
      };
    }
  }

  normalizeErrorRecord(record) {
    return {
      id: record.id,
      question: {
        id: record.question_id,
        type: 'interview',
        category: 'interview',
        difficulty: 3,
        content: `题目ID：${record.question_id}`
      },
      errorReason: record.user_answer || '未记录',
      note: record.ai_explanation || '',
      addTime: record.error_time,
      isResolved: false
    };
  }
}

// 导出服务实例
export default new QuestionService();
