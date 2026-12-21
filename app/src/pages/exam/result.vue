<template>
  <view class="result-container">
    <!-- 页面头部 -->
    <view class="page-header">
      <text class="page-title">考试结果</text>
      <view class="header-action">
        <text class="share-btn" @click="shareResult">分享</text>
      </view>
    </view>
    
    <!-- 考试结果概览 -->
    <view class="result-overview">
      <view class="score-card">
        <text class="score-value">{{ examResult.score }}</text>
        <text class="score-label">得分</text>
        <text class="score-status" :class="getScoreStatusClass(examResult.score)">
          {{ getScoreStatusText(examResult.score) }}
        </text>
      </view>
      
      <view class="result-stats">
        <view class="stat-item">
          <text class="stat-value correct">{{ examResult.correctCount }}</text>
          <text class="stat-label">答对</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-item">
          <text class="stat-value wrong">{{ examResult.wrongCount }}</text>
          <text class="stat-label">答错</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-item">
          <text class="stat-value total">{{ examResult.totalQuestions }}</text>
          <text class="stat-label">总题数</text>
        </view>
      </view>
      
      <view class="exam-info">
        <view class="info-item">
          <text class="info-label">考试时长</text>
          <text class="info-value">{{ formatDuration(examResult.examDuration) }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">考试时间</text>
          <text class="info-value">{{ formatDateTime(examResult.examTime) }}</text>
        </view>
      </view>
    </view>
    
    <!-- 答题情况分析 -->
    <view class="analysis-section">
      <view class="section-header">
        <text class="section-title">答题情况分析</text>
      </view>
      
      <view class="knowledge-areas">
        <text class="area-title">知识点得分情况</text>
        <view class="area-items">
          <view 
            v-for="area in examResult.knowledgeAreas" 
            :key="area.id"
            class="area-item"
          >
            <view class="area-info">
              <text class="area-name">{{ area.name }}</text>
              <text class="area-score">{{ area.score }}分</text>
            </view>
            <view class="area-progress">
              <view 
                class="progress-bar" 
                :style="{ width: area.scorePercentage + '%' }"
                :class="getScoreProgressClass(area.score)"
              ></view>
            </view>
          </view>
        </view>
      </view>
      
      <view class="question-analysis">
        <text class="analysis-title">题型正确率</text>
        <view class="question-types">
          <view 
            v-for="type in examResult.questionTypeStats" 
            :key="type.type"
            class="question-type-item"
          >
            <text class="type-name">{{ getTypeName(type.type) }}</text>
            <text class="type-rate">{{ type.correctRate }}%</text>
            <view class="type-progress">
              <view 
                class="progress-bar" 
                :style="{ width: type.correctRate + '%' }"
                :class="getRateProgressClass(type.correctRate)"
              ></view>
            </view>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 错题回顾 -->
    <view class="wrong-questions-section">
      <view class="section-header">
        <text class="section-title">错题回顾</text>
        <text 
          class="review-all-btn" 
          @click="reviewAllWrongQuestions"
          v-if="examResult.wrongQuestions.length > 0"
        >
          全部复习 →
        </text>
      </view>
      
      <view v-if="examResult.wrongQuestions.length === 0" class="no-wrong-questions">
        <text class="no-wrong-icon">🎉</text>
        <text class="no-wrong-text">太棒了！没有错题</text>
      </view>
      
      <view 
        v-for="(question, index) in displayWrongQuestions" 
        :key="question.id"
        class="wrong-question-item"
        @click="reviewQuestion(question.id)"
      >
        <view class="question-header">
          <text class="question-type">{{ getTypeName(question.type) }}</text>
          <text class="question-number">第{{ question.order }}题</text>
        </view>
        <text class="question-content">{{ question.content }}</text>
        <view class="question-answer">
          <text class="answer-label">正确答案：</text>
          <text class="correct-answer">{{ question.correctAnswer }}</text>
        </view>
        <view v-if="question.userAnswer !== ''" class="question-answer">
          <text class="answer-label">你的答案：</text>
          <text class="user-answer">{{ question.userAnswer }}</text>
        </view>
      </view>
      
      <view 
        v-if="showMoreBtn && examResult.wrongQuestions.length > maxDisplayQuestions" 
        class="show-more-btn"
        @click="showMoreQuestions"
      >
        <text>查看更多 →</text>
      </view>
    </view>
    
    <!-- AI学习建议 -->
    <view class="ai-suggestions-section">
      <view class="section-header">
        <text class="section-title">AI学习建议</text>
      </view>
      
      <view class="ai-suggestion">
        <text class="ai-icon">🤖</text>
        <view class="suggestion-content">
          <text class="suggestion-text">{{ examResult.aiSuggestion }}</text>
        </view>
      </view>
    </view>
    
    <!-- 底部操作 -->
    <view class="bottom-actions">
      <button class="action-btn primary" @click="retakeExam">
        重新考试
      </button>
      <button class="action-btn secondary" @click="backToHome">
        返回首页
      </button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
// 在uni-app中使用uni.navigateTo等API而不是Vue Router

// 显示配置
const maxDisplayQuestions = 3;
const showMoreBtn = ref(true);
const displayCount = ref(maxDisplayQuestions);

// 考试结果数据
const examResult = ref({
  id: '1',
  examId: 'midterm_2024_01',
  examName: '数据结构期中考试',
  score: 85,
  totalQuestions: 20,
  correctCount: 17,
  wrongCount: 3,
  examDuration: 900, // 秒
  examTime: '2024-01-15T14:30:00',
  knowledgeAreas: [
    { id: 'ds_basic', name: '数据结构基础', score: 90, scorePercentage: 90 },
    { id: 'algorithm', name: '算法', score: 85, scorePercentage: 85 },
    { id: 'tree_graph', name: '树与图', score: 75, scorePercentage: 75 },
    { id: 'sort', name: '排序算法', score: 95, scorePercentage: 95 }
  ],
  questionTypeStats: [
    { type: 'single', correctRate: 90 },
    { type: 'multiple', correctRate: 75 },
    { type: 'judge', correctRate: 100 },
    { type: 'short', correctRate: 80 }
  ],
  wrongQuestions: [
    {
      id: 'q5',
      order: 5,
      type: 'multiple',
      content: '以下哪些排序算法是稳定的？',
      correctAnswer: '冒泡排序、插入排序、归并排序',
      userAnswer: '冒泡排序、插入排序',
      knowledgePoint: '排序算法稳定性'
    },
    {
      id: 'q12',
      order: 12,
      type: 'single',
      content: '完全二叉树的深度为h，则其节点数最多为？',
      correctAnswer: '2^h - 1',
      userAnswer: '2^(h+1) - 1',
      knowledgePoint: '完全二叉树性质'
    },
    {
      id: 'q18',
      order: 18,
      type: 'short',
      content: '简述哈希表处理冲突的方法有哪些？',
      correctAnswer: '开放定址法、链地址法、再哈希法、建立公共溢出区',
      userAnswer: '链地址法、开放定址法',
      knowledgePoint: '哈希表冲突处理'
    }
  ],
  aiSuggestion: '你在数据结构基础知识方面掌握较好，但在树与图的概念理解上还有提升空间。建议重点复习二叉树的性质和遍历方法，以及图论中的最短路径算法。同时，对于排序算法的稳定性问题也需要进一步加强理解。每天保持30分钟的刷题练习，特别关注错题集里的问题，这样能够更快地提升你的解题能力。'
});

// 计算属性 - 显示的错题
const displayWrongQuestions = computed(() => {
  return examResult.value.wrongQuestions.slice(0, displayCount.value);
});

// 初始化
onMounted(() => {
  // 实际项目中，这里应该根据examId从API获取考试结果数据
  const pages = getCurrentPages();
  const currentPage = pages[pages.length - 1] as any;
  const examId = currentPage?.options?.examId as string;
  if (examId) {
    loadExamResult(examId);
  }
});

// 加载考试结果
const loadExamResult = (examId: string) => {
  // 模拟加载数据
  console.log(`加载考试ID为${examId}的结果`);
  // 实际项目中，这里应该调用API获取数据
};

// 获取分数状态样式
const getScoreStatusClass = (score: number) => {
  if (score >= 90) return 'excellent';
  if (score >= 80) return 'good';
  if (score >= 60) return 'pass';
  return 'fail';
};

// 获取分数状态文本
const getScoreStatusText = (score: number) => {
  if (score >= 90) return '优秀';
  if (score >= 80) return '良好';
  if (score >= 60) return '及格';
  return '不及格';
};

// 获取分数进度条样式
const getScoreProgressClass = (score: number) => {
  if (score >= 80) return 'progress-good';
  if (score >= 60) return 'progress-fair';
  return 'progress-poor';
};

// 获取正确率进度条样式
const getRateProgressClass = (rate: number) => {
  if (rate >= 90) return 'progress-good';
  if (rate >= 70) return 'progress-fair';
  return 'progress-poor';
};

// 获取题型名称
const getTypeName = (type: string) => {
  const typeMap: Record<string, string> = {
    'single': '单选题',
    'multiple': '多选题',
    'judge': '判断题',
    'short': '简答题',
    'program': '编程题'
  };
  return typeMap[type] || '未知题型';
};

// 格式化时长
const formatDuration = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}分${remainingSeconds}秒`;
};

// 格式化日期时间
const formatDateTime = (dateString: string) => {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
};

// 查看更多错题
const showMoreQuestions = () => {
  displayCount.value = examResult.value.wrongQuestions.length;
  showMoreBtn.value = false;
};

// 复习单个错题
const reviewQuestion = (questionId: string) => {
  router.push(`/pages/question/detail?id=${questionId}&examId=${examResult.value.examId}`);
};

// 复习所有错题
const reviewAllWrongQuestions = () => {
  const wrongQuestionIds = examResult.value.wrongQuestions.map(q => q.id).join(',');
  router.push(`/pages/question/review?ids=${wrongQuestionIds}&examId=${examResult.value.examId}`);
};

// 重新考试
const retakeExam = () => {
  router.push(`/pages/exam/start?id=${examResult.value.examId}`);
};

// 返回首页
const backToHome = () => {
  router.push('/pages/index/index');
};

// 分享结果
const shareResult = () => {
  showToast({
    title: '分享功能开发中',
    icon: 'none'
  });
};
</script>

<style scoped>
.result-container {
  background-color: #f5f7fa;
  min-height: 100vh;
  padding-bottom: 40rpx;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #007AFF;
  padding: 30rpx;
  color: #fff;
}

.page-title {
  font-size: 36rpx;
  font-weight: bold;
}

.share-btn {
  font-size: 28rpx;
  color: #fff;
}

.result-overview {
  background-color: #fff;
  margin: 20rpx;
  border-radius: 15rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.score-card {
  text-align: center;
  margin-bottom: 30rpx;
}

.score-value {
  font-size: 80rpx;
  font-weight: bold;
  color: #333;
  display: block;
}

.score-label {
  font-size: 28rpx;
  color: #666;
  display: block;
  margin-bottom: 10rpx;
}

.score-status {
  font-size: 32rpx;
  font-weight: bold;
  padding: 5rpx 30rpx;
  border-radius: 20rpx;
}

.score-status.excellent {
  background-color: #e8f5e9;
  color: #4caf50;
}

.score-status.good {
  background-color: #e3f2fd;
  color: #2196f3;
}

.score-status.pass {
  background-color: #fff3e0;
  color: #ff9800;
}

.score-status.fail {
  background-color: #ffebee;
  color: #f44336;
}

.result-stats {
  display: flex;
  justify-content: space-around;
  padding: 20rpx 0;
  border-top: 1rpx solid #e0e0e0;
  border-bottom: 1rpx solid #e0e0e0;
  margin-bottom: 30rpx;
}

.stat-item {
  flex: 1;
  text-align: center;
}

.stat-value {
  font-size: 36rpx;
  font-weight: bold;
  display: block;
}

.stat-value.correct {
  color: #4caf50;
}

.stat-value.wrong {
  color: #f44336;
}

.stat-value.total {
  color: #2196f3;
}

.stat-label {
  font-size: 24rpx;
  color: #666;
}

.stat-divider {
  width: 1rpx;
  background-color: #e0e0e0;
}

.exam-info {
  display: flex;
  justify-content: space-between;
}

.info-item {
  flex: 1;
}

.info-label {
  font-size: 24rpx;
  color: #999;
  display: block;
  margin-bottom: 5rpx;
}

.info-value {
  font-size: 28rpx;
  color: #333;
}

.analysis-section {
  background-color: #fff;
  margin: 20rpx;
  border-radius: 15rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.review-all-btn {
  font-size: 26rpx;
  color: #007AFF;
}

.knowledge-areas {
  margin-bottom: 30rpx;
}

.area-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
  display: block;
}

.area-item {
  margin-bottom: 20rpx;
}

.area-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10rpx;
}

.area-name {
  font-size: 26rpx;
  color: #333;
}

.area-score {
  font-size: 26rpx;
  font-weight: bold;
  color: #007AFF;
}

.area-progress {
  height: 10rpx;
  background-color: #f0f0f0;
  border-radius: 5rpx;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  transition: width 0.3s ease;
}

.progress-good {
  background-color: #4caf50;
}

.progress-fair {
  background-color: #ff9800;
}

.progress-poor {
  background-color: #f44336;
}

.question-analysis {
  margin-bottom: 10rpx;
}

.analysis-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
  display: block;
}

.question-type-item {
  margin-bottom: 20rpx;
}

.type-name {
  font-size: 26rpx;
  color: #333;
  margin-right: 20rpx;
}

.type-rate {
  font-size: 26rpx;
  font-weight: bold;
  color: #007AFF;
}

.type-progress {
  height: 10rpx;
  background-color: #f0f0f0;
  border-radius: 5rpx;
  overflow: hidden;
  margin-top: 10rpx;
}

.wrong-questions-section {
  background-color: #fff;
  margin: 20rpx;
  border-radius: 15rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.no-wrong-questions {
  text-align: center;
  padding: 50rpx 0;
}

.no-wrong-icon {
  font-size: 100rpx;
  display: block;
  margin-bottom: 20rpx;
}

.no-wrong-text {
  font-size: 32rpx;
  color: #4caf50;
  font-weight: bold;
}

.wrong-question-item {
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
}

.wrong-question-item:last-child {
  border-bottom: none;
}

.question-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15rpx;
}

.question-type {
  font-size: 24rpx;
  color: #f44336;
  background-color: #ffebee;
  padding: 5rpx 15rpx;
  border-radius: 15rpx;
}

.question-number {
  font-size: 24rpx;
  color: #666;
}

.question-content {
  font-size: 28rpx;
  color: #333;
  margin-bottom: 15rpx;
  line-height: 1.5;
}

.question-answer {
  margin-bottom: 10rpx;
}

.answer-label {
  font-size: 26rpx;
  color: #666;
}

.correct-answer {
  font-size: 26rpx;
  color: #4caf50;
  font-weight: bold;
}

.user-answer {
  font-size: 26rpx;
  color: #f44336;
}

.show-more-btn {
  text-align: center;
  padding: 20rpx 0;
  margin-top: 10rpx;
}

.show-more-btn text {
  font-size: 28rpx;
  color: #007AFF;
}

.ai-suggestions-section {
  background-color: #fff;
  margin: 20rpx;
  border-radius: 15rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.ai-suggestion {
  display: flex;
  gap: 20rpx;
}

.ai-icon {
  font-size: 60rpx;
  flex-shrink: 0;
}

.suggestion-content {
  flex: 1;
}

.suggestion-text {
  font-size: 28rpx;
  color: #333;
  line-height: 1.6;
  background-color: #f8f9fa;
  padding: 20rpx;
  border-radius: 10rpx;
}

.bottom-actions {
  padding: 20rpx;
  display: flex;
  gap: 20rpx;
}

.action-btn {
  flex: 1;
  height: 96rpx;
  line-height: 96rpx;
  text-align: center;
  border-radius: 48rpx;
  font-size: 32rpx;
  font-weight: bold;
}

.action-btn.primary {
  background-color: #007AFF;
  color: #fff;
}

.action-btn.secondary {
  background-color: #f0f0f0;
  color: #333;
}
</style>