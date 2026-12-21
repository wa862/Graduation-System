// ErrorManagementService.js - 错题管理服务
import { apiService } from './ApiService';

class ErrorManagementService {
  /**
   * 获取所有用户的错题记录列表（分页）
   * @param {Object} params - 查询参数 {page, pageSize, userId, questionId, dateRange}
   * @returns {Promise<Object>} 错题记录列表和分页信息
   */
  async getAllErrors(params = {}) {
    try {
      const response = await apiService.get('/api/admin/error-records', {
        page: params.page || 1,
        limit: params.pageSize || params.limit || 20,
        search: params.userId || params.search || ''
      });
      const records = response.records || response.list || [];
      return {
        list: records.map(this.normalizeErrorRecord),
        total: response.total || 0
      };
    } catch (error) {
      console.error('获取错题记录失败:', error);
      // 返回默认的空数据结构
      return { list: [], total: 0 };
    }
  }

  /**
   * 获取单个错题记录详情
   * @param {string} errorId - 错题记录ID
   * @returns {Promise<Object>} 错题记录详情
   */
  async getErrorDetail(errorId) {
    try {
      const response = await apiService.get(`/api/admin/error-records/${errorId}`);
      return this.normalizeErrorRecord(response.record || response);
    } catch (error) {
      console.error(`获取错题记录${errorId}详情失败:`, error);
      return null;
    }
  }

  /**
   * 删除错题记录
   * @param {string} errorId - 错题记录ID
   * @returns {Promise<boolean>} 是否成功
   */
  async deleteError(errorId) {
    try {
      await apiService.delete(`/api/admin/error-records/${errorId}`);
      return true;
    } catch (error) {
      console.error('删除错题记录失败:', error);
      return false;
    }
  }

  /**
   * 批量删除错题记录
   * @param {Array<string>} errorIds - 错题记录ID数组
   * @returns {Promise<boolean>} 是否成功
   */
  async batchDeleteErrors(errorIds) {
    try {
      await apiService.delete('/api/admin/error-records/batch', { ids: errorIds });
      return true;
    } catch (error) {
      console.error('批量删除错题记录失败:', error);
      return false;
    }
  }

  /**
   * 获取错题统计数据
   * @returns {Promise<Object>} 统计数据 {totalErrors, userCount, topErrorQuestions}
   */
  async getErrorStatistics() {
    try {
      return await apiService.get('/api/admin/error-records/statistics');
    } catch (error) {
      console.error('获取错题统计数据失败:', error);
      // 返回默认统计数据
      return {
        totalErrors: 0,
        userCount: 0,
        topErrorQuestions: []
      };
    }
  }

  /**
   * 获取指定用户的错题集
   * @param {string} userId - 用户ID
   * @param {Object} params - 查询参数 {page, pageSize, questionType}
   * @returns {Promise<Object>} 用户错题列表和分页信息
   */
  async getUserErrors(userId, params = {}) {
    try {
      const response = await apiService.get('/api/admin/error-records', {
        page: params.page || 1,
        limit: params.pageSize || 20,
        search: userId
      });
      const records = response.records || response.list || [];
      return {
        list: records.map(this.normalizeErrorRecord),
        total: response.total || 0
      };
    } catch (error) {
      console.error(`获取用户${userId}错题集失败:`, error);
      return { list: [], total: 0 };
    }
  }

  normalizeErrorRecord(record) {
    return {
      id: record.id,
      questionId: record.question_id || record.questionId,
      questionContent: record.questionContent || `题目ID：${record.question_id || record.questionId || '-'}`,
      userId: record.user_id || record.userId,
      userName: record.userName || record.user_id || record.userId || '未知用户',
      userAnswer: record.user_answer || record.userAnswer || '',
      addTime: record.error_time || record.addTime || record.created_at,
      reviewCount: record.reviewCount || 0,
      aiExplanation: record.ai_explanation || record.aiExplanation || ''
    };
  }
}

// 导出服务实例
export default new ErrorManagementService();
