<template>
  <view class="container">
    <!-- 页面头部 -->
    <view class="header">
      <view class="header-left">
        <text class="back-btn" @click="goBack">❮</text>
      </view>
      <text class="title">错题集</text>
      <view class="header-right">
        <text class="setting-btn" @click="showSettings = true">设置</text>
      </view>
    </view>
    
    <!-- 搜索栏 -->
    <view class="search-bar">
      <view class="search-input-wrapper">
        <text class="search-icon">ὐd</text>
        <input 
          type="text" 
          class="search-input" 
          placeholder="搜索题目、答案..." 
          v-model="searchKeyword"
          @confirm="handleSearch"
        />
        <text 
          v-if="searchKeyword.trim()" 
          class="clear-icon" 
          @click="searchKeyword = ''"
        >✖</text>
      </view>
    </view>
    
    <!-- 筛选栏 -->
    <view class="filter-bar">
      <scroll-view scroll-x="true" class="filter-scroll">
        <view 
          class="filter-item" 
          :class="{ active: currentFilter === 'all' }" 
          @click="switchFilter('all')"
        >
          全部
        </view>
        <view 
          v-for="category in categories" 
          :key="category"
          class="filter-item" 
          :class="{ active: currentFilter === category }" 
          @click="switchFilter(category)"
        >
          {{ getCategoryName(category) }}
        </view>
      </scroll-view>
    </view>
    
    <!-- 错题统计 -->
    <view class="stats-container">
      <view class="stat-item">
        <text class="stat-number">{{ totalErrors }}</text>
        <text class="stat-label">错题总数</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item">
        <text class="stat-number">{{ masteredCount }}</text>
        <text class="stat-label">已掌握</text>
      </view>
      <view class="stat-divider"></view>
      <view class="stat-item">
        <text class="stat-number">{{ toReviewCount }}</text>
        <text class="stat-label">待复习</text>
      </view>
    </view>
    
    <!-- 错题列表 -->
    <scroll-view scroll-y="true" class="error-list">
      <view v-if="loading" class="loading-state">
        <text class="loading-text">加载中...</text>
      </view>
      
      <block v-else-if="filteredErrors.length > 0">
        <view 
          v-for="error in filteredErrors" 
          :key="error.questionId" 
          class="error-item"
        >
          <view class="error-header">
            <text class="category-tag">{{ getCategoryName(error.category || '') }}</text>
            <text class="type-tag">{{ getTypeName(error.questionType || '') }}</text>
            <text class="date-tag">{{ formatDate(error.createdTime || new Date().toISOString()) }}</text>
          </view>
          
          <view class="error-content">
            <text class="error-title">{{ error.questionContent || '题目内容缺失' }}</text>
          </view>
          
          <view class="error-answer">
            <view class="answer-row">
              <text class="answer-label">我的答案:</text>
              <text class="answer-text user-answer">{{ Array.isArray(error.answer) ? error.answer.join(', ') : error.answer }}</text>
            </view>
            <view class="answer-row">
              <text class="answer-label">正确答案:</text>
              <text class="answer-text correct-answer">{{ Array.isArray(error.correctAnswer) ? error.correctAnswer.join(', ') : error.correctAnswer }}</text>
            </view>
          </view>
          
          <view class="error-actions">
            <button class="action-btn review-btn" @click="reviewError(error.questionId)">
              重新练习
            </button>
            <button class="action-btn explain-btn" @click="showExplanation(error.questionId)">
              {{ error.aiExplanation ? '查看解析' : 'AI讲解' }}
            </button>
            <button class="action-btn delete-btn" @click="deleteErrorQuestion(error)">
              删除
            </button>
          </view>
        </view>
      </block>
      
      <view v-else class="empty-state">
        <text class="empty-text">暂无错题记录</text>
      </view>
    </scroll-view>
    
    <!-- 批量复习按钮 -->
    <view v-if="toReviewCount > 0" class="review-all">
      <button class="review-all-btn" @click="reviewAllErrors">
        批量复习 ({{ toReviewCount }})
      </button>
    </view>
    
    <!-- 错题详情弹窗 -->
    <view v-if="showDetail" class="modal-overlay" @click="closeDetail">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">错题详情</text>
          <text class="modal-close" @click="closeDetail">✖</text>
        </view>
        
        <view class="modal-body" v-if="currentErrorQuestion">
          <view class="detail-category">
            <text>{{ getCategoryName(currentErrorQuestion.category || '') }}</text>
            <text>{{ getTypeName(currentErrorQuestion.questionType || '') }}</text>
            <text>{{ formatDate(currentErrorQuestion.createdTime || new Date().toISOString()) }}</text>
          </view>
          
          <view class="detail-question">
            <text class="detail-question-text">{{ currentErrorQuestion.questionContent || '题目内容缺失' }}</text>
          </view>
          
          <view class="detail-answers">
            <view class="detail-answer-row">
              <text class="detail-answer-label">我的答案:</text>
              <text class="detail-answer-text user">
                {{ Array.isArray(currentErrorQuestion.answer) ? currentErrorQuestion.answer.join(', ') : currentErrorQuestion.answer }}
              </text>
            </view>
            <view class="detail-answer-row">
              <text class="detail-answer-label">正确答案:</text>
              <text class="detail-answer-text correct">
                {{ Array.isArray(currentErrorQuestion.correctAnswer) ? currentErrorQuestion.correctAnswer.join(', ') : currentErrorQuestion.correctAnswer }}
              </text>
            </view>
          </view>
          
          <view class="detail-explanation" v-if="currentErrorQuestion.aiExplanation">
            <text class="explanation-title">AI解析:</text>
            <text class="explanation-content">{{ currentErrorQuestion.aiExplanation }}</text>
          </view>
          <view class="detail-explanation empty" v-else>
            <text class="explanation-empty">暂无AI解析</text>
            <button class="get-explanation-btn" @click="askForAIExplanation">获取AI解析</button>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 设置弹窗 -->
    <view v-if="showSettings" class="modal-overlay" @click="showSettings = false">
      <view class="modal-content settings-modal" @click.stop>
        <view class="modal-header">
          <text class="modal-title">设置</text>
          <text class="modal-close" @click="showSettings = false">✖</text>
        </view>
        
        <view class="settings-body">
          <view class="setting-item">
            <text class="setting-label">自动同步</text>
            <switch :checked="autoSync" @change="toggleAutoSync"></switch>
          </view>
          
          <button class="danger-btn" @click="clearAllErrors">清除所有错题</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { onLoad, onShow } from '@dcloudio/uni-app';
import { userErrorQuestions, userErrorStats, loadUserErrorQuestions, deleteUserErrorQuestion, updateUserErrorQuestionAIExplanation } from '@/store';
import QuestionService from '@/services/questionService';
import type { UserErrorQuestion } from '@/types';

// 状态变量
const loading = ref(false);
const currentFilter = ref('all');
const searchKeyword = ref('');
const showDetail = ref(false);
const showSettings = ref(false);
const currentErrorQuestion = ref<UserErrorQuestion | null>(null);
const autoSync = ref(true);

// 计算属性
const filteredErrors = computed(() => {
  let questions = userErrorQuestions.value;
  
  // 分类筛选
  if (currentFilter.value !== 'all') {
    questions = questions.filter(item => item.category === currentFilter.value);
  }
  
  // 关键词搜索
  if (searchKeyword.value.trim()) {
    const keyword = searchKeyword.value.toLowerCase();
    questions = questions.filter(item => 
      (item.questionContent?.toLowerCase().includes(keyword) || false) ||
      (item.answer?.toLowerCase().includes(keyword) || false) ||
      (item.correctAnswer?.toLowerCase().includes(keyword) || false)
    );
  }
  
  // 按时间倒序排序
  return questions.sort((a, b) => 
    new Date(b.createdTime).getTime() - new Date(a.createdTime).getTime()
  );
});

const totalErrors = computed(() => userErrorStats.value.total);
const masteredCount = computed(() => userErrorQuestions.value.filter(error => error.isMastered).length);
const toReviewCount = computed(() => userErrorQuestions.value.filter(error => !error.isMastered).length);
const categories = computed(() => {
  const cats = new Set<string>();
  userErrorQuestions.value.forEach(item => {
    if (item.category) {
      cats.add(item.category);
    }
  });
  return Array.from(cats);
});

// 生命周期
onLoad(() => {
  console.log('用户错题集页面加载');
});

onShow(() => {
  console.log('用户错题集页面显示');
  loadErrorData();
});

// 加载错题数据
const loadErrorData = async () => {
  loading.value = true;
  try {
    await loadUserErrorQuestions();
    console.log('加载错题数据完成');
  } catch (error) {
    console.error('加载错题数据失败:', error);
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    });
  } finally {
    loading.value = false;
  }
};


// 切换筛选
const switchFilter = (filter: string) => {
  currentFilter.value = filter;
};

// 获取题型名称
const getTypeName = (type: string) => {
  const typeMap: Record<string, string> = {
    'single': '单选题',
    'multiple': '多选题',
    'judge': '判断题',
    'blank': '填空题',
    'essay': '简答题',
    'code': '编程题'
  };
  return typeMap[type] || '未知题型';
};

// 获取分类名称
const getCategoryName = (categoryId: string) => {
  const categoryMap: Record<string, string> = {
    'ds': '数据结构',
    'os': '操作系统',
    'network': '计算机网络',
    'db': '数据库',
    'se': '软件工程',
    'dp': '设计模式',
    'algo': '算法基础'
  };
  return categoryMap[categoryId] || categoryId || '其他';
};

// 格式化日期
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    return '今天 ' + date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  } else if (diffDays === 1) {
    return '昨天 ' + date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  } else if (diffDays < 7) {
    return `${diffDays}天前`;
  } else {
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  }
};

// 处理搜索
const handleSearch = () => {
  console.log('搜索关键词:', searchKeyword.value);
};

// 重新练习错题
const reviewError = (questionId: string) => {
  uni.navigateTo({
    url: `/pages/questions/practice?id=${questionId}`
  });
};

// 查看错题详情
const showErrorDetail = (errorItem: UserErrorQuestion) => {
  currentErrorQuestion.value = errorItem;
  showDetail.value = true;
};

// 关闭详情弹窗
const closeDetail = () => {
  showDetail.value = false;
  currentErrorQuestion.value = null;
};

// 查看AI讲解
const showExplanation = async (questionId: string) => {
  // 查找对应的错题记录
  const errorItem = userErrorQuestions.value.find(item => item.questionId === questionId);
  if (!errorItem) return;
  
  // 如果已有AI解析，则直接显示详情
  if (errorItem.aiExplanation) {
    showErrorDetail(errorItem);
    return;
  }
  
  // 否则获取AI解析
  await askForAIExplanationForId(questionId);
};

// 获取指定ID的AI解析
const askForAIExplanationForId = async (questionId: string) => {
  uni.showLoading({ title: '获取AI解析中...' });
  
  try {
    // 获取AI解析
    const explanation = await QuestionService.getAIExplanation(questionId);
    
    // 查找错题记录
    const errorItem = userErrorQuestions.value.find(item => item.questionId === questionId);
    if (!errorItem) {
      throw new Error('错题记录不存在');
    }
    
    // 更新AI解析
    const success = await updateUserErrorQuestionAIExplanation(
      errorItem.userId,
      errorItem.questionId,
      explanation
    );
    
    if (success) {
      uni.showToast({
        title: '获取AI解析成功',
        icon: 'success'
      });
      // 刷新数据
      await loadErrorData();
    } else {
      throw new Error('更新解析失败');
    }
  } catch (error) {
    console.error('获取AI解析失败:', error);
    uni.showToast({
      title: '获取AI解析失败',
      icon: 'none'
    });
  } finally {
    uni.hideLoading();
  }
};

// 标记为已掌握（待实现）
const markAsMastered = (questionId: string) => {
  uni.showToast({
    title: '标记已掌握功能开发中',
    icon: 'none'
  });
};

// 删除错题
const deleteErrorQuestion = async (errorItem: UserErrorQuestion) => {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除这道错题吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          const success = await deleteUserErrorQuestion(errorItem.userId, errorItem.questionId);
          if (success) {
            uni.showToast({
              title: '删除成功',
              icon: 'success'
            });
            // 刷新数据
            await loadErrorData();
          } else {
            uni.showToast({
              title: '删除失败',
              icon: 'none'
            });
          }
        } catch (error) {
          console.error('删除错题失败:', error);
          uni.showToast({
            title: '删除失败',
            icon: 'none'
          });
        }
      }
    }
  });
};

// 在详情弹窗中获取AI解析
const askForAIExplanation = async () => {
  if (!currentErrorQuestion.value) return;
  await askForAIExplanationForId(currentErrorQuestion.value.questionId);
  // 关闭弹窗并重新加载数据
  closeDetail();
  await loadErrorData();
};

// 切换自动同步
const toggleAutoSync = () => {
  autoSync.value = !autoSync.value;
  // 保存设置到本地存储
  uni.setStorageSync('autoSync', autoSync.value);
};

// 清除所有错题
const clearAllErrors = () => {
  uni.showModal({
    title: '确认清除',
    content: '确定要清除所有错题记录吗？此操作不可恢复！',
    success: async (res) => {
      if (res.confirm) {
        try {
          // 逐个删除所有错题
          const errors = [...userErrorQuestions.value];
          for (const error of errors) {
            await deleteUserErrorQuestion(error.userId, error.questionId);
          }
          uni.showToast({
            title: '清除成功',
            icon: 'success'
          });
          showSettings.value = false;
          // 刷新数据
          await loadErrorData();
        } catch (error) {
          console.error('清除错题失败:', error);
          uni.showToast({
            title: '清除失败',
            icon: 'none'
          });
        }
      }
    }
  });
};

// 返回上一页
const goBack = () => {
  if (getCurrentPages().length > 1) {
    uni.navigateBack();
  }
};

// 批量复习
const reviewAllErrors = () => {
  const toReviewErrors = userErrorQuestions.value.filter(error => !error.isMastered);
  if (toReviewErrors.length === 0) {
    uni.showToast({
      title: '没有需要复习的错题',
      icon: 'none'
    });
    return;
  }
  
  // 构建要复习的题目ID列表
  const errorIds = toReviewErrors.map(error => error.questionId).join(',');
  uni.navigateTo({
    url: `/pages/questions/practice?mode=review&ids=${errorIds}`
  });
};

</script>

<style scoped>
  .container {
    padding: 0;
    margin: 0;
    box-sizing: border-box;
    background-color: #f5f5f5;
    min-height: 100vh;
  }

  .header {
    background-color: #3498db;
    padding: 20rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .header-left,
  .header-right {
    width: 80rpx;
  }

  .back-btn {
    color: white;
    font-size: 44rpx;
  }

  .title {
    color: white;
    font-size: 44rpx;
    font-weight: bold;
    text-align: center;
  }

  .setting-btn {
    color: white;
    font-size: 30rpx;
    text-align: right;
  }

  /* 搜索栏样式 */
  .search-bar {
    background-color: white;
    padding: 20rpx;
    border-bottom: 1rpx solid #eee;
  }

  .search-input-wrapper {
    display: flex;
    align-items: center;
    background-color: #f5f5f5;
    border-radius: 30rpx;
    padding: 10rpx 20rpx;
  }

  .search-icon {
    color: #999;
    font-size: 32rpx;
    margin-right: 10rpx;
  }

  .search-input {
    flex: 1;
    font-size: 28rpx;
    color: #333;
    background-color: transparent;
    padding: 5rpx 0;
  }

  .clear-icon {
    color: #999;
    font-size: 24rpx;
    padding: 5rpx;
  }

  /* 筛选栏样式 */
  .filter-bar {
    background-color: white;
    padding: 20rpx 0;
    margin-bottom: 10rpx;
  }

  .filter-scroll {
    white-space: nowrap;
    padding: 0 20rpx;
  }

  .filter-item {
    display: inline-block;
    padding: 10rpx 30rpx;
    margin-right: 20rpx;
    border-radius: 20rpx;
    font-size: 28rpx;
    background-color: #f5f5f5;
  }

  .filter-item.active {
    background-color: #3498db;
    color: white;
  }

  /* 统计栏样式 */
  .stats-container {
    background-color: white;
    display: flex;
    justify-content: space-around;
    padding: 30rpx 0;
    margin-bottom: 10rpx;
    border-radius: 0;
  }

  .stat-divider {
    width: 1rpx;
    background-color: #eee;
  }

  .stat-item {
    text-align: center;
    flex: 1;
  }

  .stat-number {
    font-size: 40rpx;
    font-weight: bold;
    color: #3498db;
    display: block;
  }

  .stat-label {
    font-size: 24rpx;
    color: #666;
    margin-top: 10rpx;
  }

  /* 错题列表样式 */
  .error-list {
    min-height: calc(100vh - 500rpx);
    padding-bottom: 150rpx;
  }

  .loading-state {
    text-align: center;
    padding: 100rpx 0;
  }

  .loading-text {
    color: #999;
    font-size: 28rpx;
  }

  .error-item {
    background-color: white;
    padding: 30rpx;
    margin-bottom: 10rpx;
    border-radius: 10rpx;
  }

  .error-header {
    display: flex;
    justify-content: flex-start;
    flex-wrap: wrap;
    margin-bottom: 20rpx;
  }

  .category-tag,
  .type-tag,
  .date-tag {
    font-size: 24rpx;
    padding: 5rpx 15rpx;
    border-radius: 15rpx;
    margin-right: 10rpx;
    margin-bottom: 10rpx;
  }

  .category-tag {
    background-color: #e3f2fd;
    color: #1976d2;
  }

  .type-tag {
    background-color: #f3e5f5;
    color: #7b1fa2;
  }

  .date-tag {
    background-color: #e8f5e9;
    color: #2e7d32;
  }

  .error-content {
    margin-bottom: 20rpx;
  }

  .error-title {
    font-size: 28rpx;
    line-height: 1.5;
    color: #333;
    word-break: break-all;
  }

  .error-answer {
    margin-bottom: 20rpx;
    border-top: 1rpx solid #eee;
    padding-top: 15rpx;
  }

  .answer-row {
    margin-bottom: 10rpx;
    display: flex;
    flex-direction: row;
    align-items: flex-start;
  }

  .answer-label {
    font-size: 24rpx;
    color: #666;
    width: 120rpx;
  }

  .answer-text {
    font-size: 24rpx;
    flex: 1;
    word-break: break-all;
  }

  .user-answer {
    color: #f44336;
  }

  .correct-answer {
    color: #4caf50;
  }

  .error-actions {
    display: flex;
    justify-content: space-between;
  }

  .action-btn {
    flex: 1;
    margin: 0 5rpx;
    font-size: 24rpx;
    padding: 10rpx 0;
    border-radius: 20rpx;
  }

  .review-btn {
    background-color: #3498db;
    color: white;
  }

  .explain-btn {
    background-color: #9b59b6;
    color: white;
  }

  .delete-btn {
    background-color: #e74c3c;
    color: white;
  }

  .empty-state {
    text-align: center;
    padding: 100rpx 0;
  }

  .empty-icon {
    width: 200rpx;
    height: 200rpx;
    margin-bottom: 20rpx;
  }

  .empty-text {
    color: #999;
    font-size: 28rpx;
  }

  .review-all {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    padding: 20rpx;
    background-color: white;
    border-top: 1rpx solid #eee;
  }

  .review-all-btn {
    background-color: #3498db;
    color: white;
    border-radius: 25rpx;
    font-size: 32rpx;
    padding: 15rpx 0;
  }

  /* 弹窗样式 */
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  }

  .modal-content {
    background-color: white;
    width: 90%;
    max-height: 80vh;
    border-radius: 20rpx;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .settings-modal {
    max-height: 60vh;
  }

  .modal-header {
    padding: 30rpx;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1rpx solid #eee;
  }

  .modal-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
  }

  .modal-close {
    font-size: 32rpx;
    color: #999;
  }

  .modal-body {
    padding: 30rpx;
    overflow-y: auto;
    flex: 1;
  }

  /* 详情弹窗内容样式 */
  .detail-category {
    display: flex;
    flex-wrap: wrap;
    margin-bottom: 30rpx;
  }

  .detail-category text {
    font-size: 24rpx;
    color: #666;
    margin-right: 20rpx;
    margin-bottom: 10rpx;
  }

  .detail-question {
    margin-bottom: 30rpx;
  }

  .detail-question-text {
    font-size: 30rpx;
    line-height: 1.6;
    color: #333;
  }

  .detail-answers {
    margin-bottom: 30rpx;
  }

  .detail-answer-row {
    margin-bottom: 20rpx;
  }

  .detail-answer-label {
    font-size: 28rpx;
    font-weight: bold;
    color: #666;
    margin-bottom: 10rpx;
    display: block;
  }

  .detail-answer-text {
    font-size: 28rpx;
    padding: 20rpx;
    border-radius: 10rpx;
  }

  .detail-answer-text.user {
    background-color: #ffebee;
    color: #d32f2f;
  }

  .detail-answer-text.correct {
    background-color: #e8f5e9;
    color: #388e3c;
  }

  .detail-explanation {
    padding: 20rpx;
    background-color: #f5f5f5;
    border-radius: 10rpx;
  }

  .detail-explanation.empty {
    text-align: center;
    padding: 50rpx 20rpx;
  }

  .explanation-title {
    font-size: 28rpx;
    font-weight: bold;
    color: #666;
    margin-bottom: 15rpx;
    display: block;
  }

  .explanation-content {
    font-size: 28rpx;
    line-height: 1.6;
    color: #333;
    white-space: pre-line;
  }

  .explanation-empty {
    font-size: 28rpx;
    color: #999;
    margin-bottom: 20rpx;
  }

  .get-explanation-btn {
    background-color: #3498db;
    color: white;
    font-size: 28rpx;
    border-radius: 20rpx;
    padding: 10rpx 30rpx;
  }

  /* 设置弹窗内容样式 */
  .settings-body {
    padding: 30rpx;
  }

  .setting-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 30rpx;
  }

  .setting-label {
    font-size: 32rpx;
    color: #333;
  }

  .danger-btn {
    background-color: #e74c3c;
    color: white;
    width: 100%;
    margin-top: 30rpx;
    font-size: 28rpx;
    padding: 15rpx 0;
    border-radius: 20rpx;
  }
</style>