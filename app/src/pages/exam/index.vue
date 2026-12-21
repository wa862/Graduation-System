<template>
  <view class="exam-container">
    <!-- 顶部导航栏 -->
    <view class="top-nav">
      <view class="nav-left">
        <text class="back-btn" @click="goBack">← 返回</text>
      </view>
      <view class="nav-title">考试模式</view>
      <view class="nav-right">
        <text class="help-btn" @click="showHelp = true">帮助</text>
      </view>
    </view>

    <!-- 考试类型选择 -->
    <view class="exam-type-section">
      <text class="section-title">选择考试类型</text>
      <view class="exam-types">
        <view 
          v-for="(type, index) in examTypes" 
          :key="index"
          class="exam-type-item"
          :class="{ active: selectedExamType === type.value }"
          @click="selectExamType(type.value)"
        >
          <text class="exam-type-icon">{{ type.icon }}</text>
          <text class="exam-type-name">{{ type.name }}</text>
        </view>
      </view>
    </view>

    <!-- 考试详情信息 -->
    <view class="exam-details" v-if="currentExamConfig">
      <view class="exam-info">
        <view class="info-item">
          <text class="info-label">考试时长</text>
          <text class="info-value">{{ currentExamConfig.duration }}分钟</text>
        </view>
        <view class="info-item">
          <text class="info-label">题目数量</text>
          <text class="info-value">{{ currentExamConfig.totalQuestions }}</text>
        </view>
        <view class="info-item">
          <text class="info-label">总分值</text>
          <text class="info-value">{{ currentExamConfig.totalScore }}分</text>
        </view>
        <view class="info-item">
          <text class="info-label">及格分数</text>
          <text class="info-value">{{ currentExamConfig.passScore }}分</text>
        </view>
      </view>

      <view class="question-distribution">
        <text class="distribution-title">题目分布</text>
        <view class="distribution-list">
          <view 
            v-for="(qType, idx) in currentExamConfig.questionTypes" 
            :key="idx"
            class="distribution-item"
          >
            <text class="question-type">{{ qType.name }}</text>
            <text class="question-count">{{ qType.count }}题</text>
            <text class="question-score">{{ qType.score }}分/题</text>
          </view>
        </view>
      </view>

      <view class="exam-rules">
        <text class="rules-title">考试须知</text>
        <view class="rules-content">
          <text class="rule-item">1. 考试开始后不可暂停，请确保有足够时间完成</text>
          <text class="rule-item">2. 提交后立即显示成绩和解析</text>
          <text class="rule-item">3. 考试过程中请勿切换应用，否则可能影响成绩</text>
          <text class="rule-item">4. 每道题必须作答，未作答题目不计分</text>
          <text class="rule-item">5. 考试成绩将自动保存到历史记录</text>
        </view>
      </view>
    </view>

    <!-- 模拟考试列表 -->
    <view class="mock-exams-section">
      <text class="section-title">模拟考试</text>
      <view class="mock-exams-list">
        <view 
          v-for="(exam, idx) in mockExams" 
          :key="idx"
          class="mock-exam-item"
          @click="selectMockExam(exam.id)"
        >
          <view class="exam-header">
            <text class="exam-icon">{{ exam.icon }}</text>
            <view class="exam-meta">
              <text class="exam-name">{{ exam.name }}</text>
              <text class="exam-subject">{{ exam.subject }}</text>
            </view>
            <text class="exam-status" :class="getExamStatusClass(exam)">
              {{ getExamStatusText(exam) }}
            </text>
          </view>
          <view class="exam-stats">
            <text class="exam-stat">{{ exam.duration }}分钟</text>
            <text class="exam-stat">{{ exam.questionCount }}题</text>
            <text class="exam-stat">{{ exam.totalScore }}分</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 考试记录 -->
    <view class="exam-history-section">
      <view class="section-header">
        <text class="section-title">考试记录</text>
        <text class="view-all" @click="viewAllHistory">查看全部</text>
      </view>
      <view v-if="examHistory.length > 0" class="history-list">
        <view 
          v-for="(record, idx) in recentHistory" 
          :key="idx"
          class="history-item"
        >
          <view class="history-info">
            <text class="history-exam-name">{{ record.examName }}</text>
            <text class="history-date">{{ formatDate(record.date) }}</text>
          </view>
          <view class="history-score">
            <text class="score-number">{{ record.score }}</text>
            <text class="score-unit">分</text>
            <text 
              class="score-status" 
              :class="{ passed: record.score >= record.passScore }"
            >
              {{ record.score >= record.passScore ? '通过' : '未通过' }}
            </text>
          </view>
        </view>
      </view>
      <view v-else class="empty-history">
        <text class="empty-text">暂无考试记录</text>
      </view>
    </view>

    <!-- 开始考试按钮 -->
    <view class="start-container">
      <button class="start-btn" @click="startExam" :disabled="!currentExamConfig">开始考试</button>
    </view>

    <!-- 确认弹窗 -->
    <view v-if="showConfirmDialog" class="dialog-overlay" @click="cancelExam">
      <view class="dialog-content" @click.stop>
        <text class="dialog-title">确认开始考试</text>
        <text class="dialog-text">考试将在点击确认后立即开始，时长{{ currentExamConfig?.duration }}分钟，确认要开始吗？</text>
        <view class="dialog-actions">
          <button class="cancel-btn" @click="cancelExam">取消</button>
          <button class="confirm-btn" @click="confirmStartExam">确认开始</button>
        </view>
      </view>
    </view>

    <!-- 帮助弹窗 -->
    <view v-if="showHelp" class="dialog-overlay" @click="showHelp = false">
      <view class="dialog-content" @click.stop>
        <text class="dialog-title">考试模式说明</text>
        <view class="help-content">
          <text class="help-item">• 考试模式模拟真实考试场景，计时进行</text>
          <text class="help-item">• 支持单元测试、期中/期末考试、模拟高考等多种类型</text>
          <text class="help-item">• 考试结束后可查看详细解析和错题收集</text>
          <text class="help-item">• 历史考试成绩可在记录中查看</text>
          <text class="help-item">• 建议在网络环境良好的情况下进行考试</text>
        </view>
        <button class="confirm-btn" @click="showHelp = false">我知道了</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

// 考试类型
const examTypes = ref([
  { name: '单元测试', value: 'unit', icon: '📚' },
  { name: '期中考试', value: 'midterm', icon: '📝' },
  { name: '期末考试', value: 'final', icon: '🎓' },
  { name: '模拟高考', value: 'mock-gaokao', icon: '🏆' },
  { name: '竞赛训练', value: 'competition', icon: '⚔️' }
]);

// 模拟考试数据
const mockExams = ref([
  {
    id: 'mock_001',
    name: '高一数学上学期期中模拟',
    subject: '数学',
    icon: '📊',
    duration: 90,
    questionCount: 25,
    totalScore: 150,
    passScore: 90,
    status: 'not_started'
  },
  {
    id: 'mock_002',
    name: '高中英语词汇测试',
    subject: '英语',
    icon: '🌐',
    duration: 60,
    questionCount: 50,
    totalScore: 100,
    passScore: 60,
    status: 'in_progress'
  },
  {
    id: 'mock_003',
    name: '物理力学综合训练',
    subject: '物理',
    icon: '⚛️',
    duration: 75,
    questionCount: 30,
    totalScore: 120,
    passScore: 72,
    status: 'completed'
  },
  {
    id: 'mock_004',
    name: '2023高考语文模拟',
    subject: '语文',
    icon: '📝',
    duration: 150,
    questionCount: 22,
    totalScore: 150,
    passScore: 90,
    status: 'not_started'
  }
]);

// 考试历史
const examHistory = ref([
  {
    id: 'history_001',
    examName: '数学单元测试',
    subject: '数学',
    date: new Date(Date.now() - 86400000).toISOString(), // 昨天
    score: 88,
    totalScore: 100,
    passScore: 60,
    duration: 45
  },
  {
    id: 'history_002',
    examName: '英语语法专项',
    subject: '英语',
    date: new Date(Date.now() - 172800000).toISOString(), // 前天
    score: 76,
    totalScore: 100,
    passScore: 60,
    duration: 30
  },
  {
    id: 'history_003',
    examName: '物理基础测试',
    subject: '物理',
    date: new Date(Date.now() - 259200000).toISOString(), // 3天前
    score: 65,
    totalScore: 100,
    passScore: 60,
    duration: 40
  },
  {
    id: 'history_004',
    examName: '化学方程式测试',
    subject: '化学',
    date: new Date(Date.now() - 604800000).toISOString(), // 7天前
    score: 92,
    totalScore: 100,
    passScore: 60,
    duration: 35
  }
]);

// 响应式数据
const selectedExamType = ref('unit');
const selectedMockExamId = ref('');
const showConfirmDialog = ref(false);
const showHelp = ref(false);

// 计算属性 - 当前考试配置
const currentExamConfig = computed(() => {
  const configs = {
    unit: {
      duration: 45,
      totalQuestions: 20,
      totalScore: 100,
      passScore: 60,
      questionTypes: [
        { name: '单选题', count: 10, score: 3 },
        { name: '多选题', count: 5, score: 6 },
        { name: '填空题', count: 3, score: 8 },
        { name: '解答题', count: 2, score: 10 }
      ]
    },
    midterm: {
      duration: 90,
      totalQuestions: 30,
      totalScore: 150,
      passScore: 90,
      questionTypes: [
        { name: '单选题', count: 15, score: 4 },
        { name: '多选题', count: 5, score: 6 },
        { name: '填空题', count: 6, score: 5 },
        { name: '解答题', count: 4, score: 10 }
      ]
    },
    final: {
      duration: 120,
      totalQuestions: 35,
      totalScore: 150,
      passScore: 90,
      questionTypes: [
        { name: '单选题', count: 12, score: 5 },
        { name: '多选题', count: 8, score: 6 },
        { name: '填空题', count: 6, score: 6 },
        { name: '解答题', count: 5, score: 8 }
      ]
    },
    'mock-gaokao': {
      duration: 150,
      totalQuestions: 30,
      totalScore: 150,
      passScore: 90,
      questionTypes: [
        { name: '单选题', count: 12, score: 5 },
        { name: '多选题', count: 8, score: 6 },
        { name: '填空题', count: 4, score: 5 },
        { name: '解答题', count: 6, score: 10 }
      ]
    },
    competition: {
      duration: 180,
      totalQuestions: 40,
      totalScore: 200,
      passScore: 120,
      questionTypes: [
        { name: '单选题', count: 10, score: 5 },
        { name: '多选题', count: 10, score: 8 },
        { name: '填空题', count: 10, score: 6 },
        { name: '解答题', count: 5, score: 12 },
        { name: '综合题', count: 5, score: 10 }
      ]
    }
  };
  
  // 如果选择了模拟考试，返回模拟考试的配置
  if (selectedMockExamId.value) {
    const mockExam = mockExams.value.find(exam => exam.id === selectedMockExamId.value);
    if (mockExam) {
      return {
        duration: mockExam.duration,
        totalQuestions: mockExam.questionCount,
        totalScore: mockExam.totalScore,
        passScore: mockExam.passScore,
        questionTypes: [
          { name: '单选题', count: Math.floor(mockExam.questionCount * 0.4), score: 3 },
          { name: '多选题', count: Math.floor(mockExam.questionCount * 0.2), score: 5 },
          { name: '填空题', count: Math.floor(mockExam.questionCount * 0.2), score: 4 },
          { name: '解答题', count: Math.floor(mockExam.questionCount * 0.2), score: 8 }
        ]
      };
    }
  }
  
  return configs[selectedExamType.value] || null;
});

// 计算属性 - 最近考试记录
const recentHistory = computed(() => {
  return examHistory.value.slice(0, 3);
});

// 方法
const goBack = () => {
  router.back();
};

const selectExamType = (type) => {
  selectedExamType.value = type;
  selectedMockExamId.value = '';
};

const selectMockExam = (examId) => {
  selectedMockExamId.value = examId;
  // 取消选择考试类型
  selectedExamType.value = '';
};

const getExamStatusClass = (exam) => {
  return {
    'not-started': exam.status === 'not_started',
    'in-progress': exam.status === 'in_progress',
    'completed': exam.status === 'completed'
  };
};

const getExamStatusText = (exam) => {
  const statusMap = {
    not_started: '未开始',
    in_progress: '进行中',
    completed: '已完成'
  };
  return statusMap[exam.status] || '未知';
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now - date);
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    return '今天';
  } else if (diffDays === 1) {
    return '昨天';
  } else if (diffDays < 7) {
    return `${diffDays}天前`;
  } else {
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  }
};

const startExam = () => {
  if (currentExamConfig.value) {
    showConfirmDialog.value = true;
  }
};

const cancelExam = () => {
  showConfirmDialog.value = false;
};

const confirmStartExam = () => {
  showConfirmDialog.value = false;
  
  // 构建考试配置
  const examConfig = {
    type: selectedExamType.value || 'mock',
    mockExamId: selectedMockExamId.value,
    ...currentExamConfig.value,
    startTime: new Date().toISOString()
  };
  
  // 存储配置并跳转到考试页面
  uni.setStorageSync('examConfig', JSON.stringify(examConfig));
  router.push('/exam/test');
};

const viewAllHistory = () => {
  router.push('/exam/history');
};
</script>

<style scoped>
.exam-container {
  padding-bottom: 60rpx;
}

/* 顶部导航栏 */
.top-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 30rpx 40rpx;
  background: #fff;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
  position: sticky;
  top: 0;
  z-index: 100;
}

.nav-left,
.nav-right {
  width: 100rpx;
}

.back-btn,
.help-btn {
  font-size: 28rpx;
  color: #409EFF;
}

.nav-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
}

/* 通用样式 */
.section-title {
  display: block;
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
}

/* 考试类型选择 */
.exam-type-section {
  margin: 30rpx 20rpx;
}

.exam-types {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
}

.exam-type-item {
  background: #fff;
  padding: 30rpx 20rpx;
  border-radius: 15rpx;
  text-align: center;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.exam-type-item.active {
  background: #ECF5FF;
  border: 2rpx solid #409EFF;
}

.exam-type-icon {
  display: block;
  font-size: 60rpx;
  margin-bottom: 15rpx;
}

.exam-type-name {
  font-size: 26rpx;
  color: #333;
}

/* 考试详情信息 */
.exam-details {
  background: #fff;
  margin: 20rpx;
  padding: 30rpx;
  border-radius: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.exam-info {
  display: flex;
  flex-wrap: wrap;
  margin-bottom: 30rpx;
}

.info-item {
  width: 50%;
  margin-bottom: 20rpx;
}

.info-label {
  display: block;
  font-size: 24rpx;
  color: #666;
  margin-bottom: 5rpx;
}

.info-value {
  display: block;
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

/* 题目分布 */
.question-distribution {
  margin-bottom: 30rpx;
}

.distribution-title {
  display: block;
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
}

.distribution-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}

.distribution-item:last-child {
  border-bottom: none;
}

.question-type {
  font-size: 26rpx;
  color: #333;
}

.question-count,
.question-score {
  font-size: 24rpx;
  color: #666;
}

/* 考试须知 */
.exam-rules {
  margin-top: 30rpx;
}

.rules-title {
  display: block;
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
}

.rules-content {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
}

.rule-item {
  font-size: 24rpx;
  color: #666;
  line-height: 1.5;
}

/* 模拟考试列表 */
.mock-exams-section {
  margin: 30rpx 20rpx;
}

.mock-exam-item {
  background: #fff;
  padding: 30rpx;
  border-radius: 15rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.exam-header {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
}

.exam-icon {
  font-size: 60rpx;
  margin-right: 20rpx;
}

.exam-meta {
  flex: 1;
}

.exam-name {
  display: block;
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 5rpx;
}

.exam-subject {
  font-size: 24rpx;
  color: #666;
}

.exam-status {
  padding: 5rpx 20rpx;
  border-radius: 50rpx;
  font-size: 22rpx;
}

.exam-status.not-started {
  background: #F5F7FA;
  color: #909399;
}

.exam-status.in-progress {
  background: #ECF5FF;
  color: #409EFF;
}

.exam-status.completed {
  background: #F0F9EB;
  color: #67C23A;
}

.exam-stats {
  display: flex;
  gap: 30rpx;
}

.exam-stat {
  font-size: 24rpx;
  color: #666;
}

/* 考试记录 */
.exam-history-section {
  margin: 30rpx 20rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.view-all {
  font-size: 24rpx;
  color: #409EFF;
}

.history-list {
  background: #fff;
  border-radius: 15rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.history-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 25rpx 30rpx;
  border-bottom: 1rpx solid #f5f5f5;
}

.history-item:last-child {
  border-bottom: none;
}

.history-info {
  flex: 1;
}

.history-exam-name {
  display: block;
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 5rpx;
}

.history-date {
  font-size: 22rpx;
  color: #999;
}

.history-score {
  display: flex;
  align-items: baseline;
}

.score-number {
  font-size: 40rpx;
  font-weight: bold;
  color: #333;
}

.score-unit {
  font-size: 24rpx;
  color: #666;
  margin-right: 20rpx;
}

.score-status {
  padding: 5rpx 20rpx;
  border-radius: 50rpx;
  font-size: 22rpx;
}

.score-status.passed {
  background: #F0F9EB;
  color: #67C23A;
}

.score-status:not(.passed) {
  background: #FEF0F0;
  color: #F56C6C;
}

.empty-history {
  background: #fff;
  padding: 60rpx 0;
  text-align: center;
  border-radius: 15rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.empty-text {
  font-size: 26rpx;
  color: #999;
}

/* 开始考试按钮 */
.start-container {
  margin: 40rpx 20rpx;
}

.start-btn {
  background: #409EFF;
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
  border-radius: 50rpx;
  padding: 25rpx;
  border: none;
}

.start-btn:active:not(:disabled) {
  background: #66B1FF;
}

.start-btn:disabled {
  background: #C0C4CC;
}

/* 弹窗样式 */
.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 999;
}

.dialog-content {
  background: #fff;
  border-radius: 20rpx;
  width: 80%;
  padding: 40rpx;
}

.dialog-title {
  display: block;
  text-align: center;
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 30rpx;
}

.dialog-text {
  display: block;
  font-size: 26rpx;
  color: #666;
  line-height: 1.5;
  margin-bottom: 40rpx;
  text-align: center;
}

.dialog-actions {
  display: flex;
  gap: 20rpx;
}

.cancel-btn,
.confirm-btn {
  flex: 1;
  padding: 20rpx;
  border-radius: 10rpx;
  font-size: 28rpx;
  border: none;
}

.cancel-btn {
  background: #F5F7FA;
  color: #606266;
}

.confirm-btn {
  background: #409EFF;
  color: #fff;
}

/* 帮助内容 */
.help-content {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
  margin-bottom: 30rpx;
}

.help-item {
  font-size: 26rpx;
  color: #666;
  line-height: 1.5;
}

/* 响应式调整 */
@media (max-width: 375px) {
  .exam-types {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .info-item {
    width: 100%;
  }
}
</style>