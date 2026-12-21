<template>
  <view class="stats-container">
    <!-- 页面头部 -->
    <view class="page-header">
      <view class="back-button" @click="goBack">
        <text>← 返回</text>
      </view>
      <text class="page-title">学习统计</text>
      <view class="header-placeholder"></view>
    </view>
    
    <!-- 时间筛选 -->
    <view class="time-filter">
      <view 
        class="filter-item" 
        :class="{ active: currentPeriod === 'week' }"
        @click="switchPeriod('week')"
      >
        <text>本周</text>
      </view>
      <view 
        class="filter-item" 
        :class="{ active: currentPeriod === 'month' }"
        @click="switchPeriod('month')"
      >
        <text>本月</text>
      </view>
      <view 
        class="filter-item" 
        :class="{ active: currentPeriod === 'all' }"
        @click="switchPeriod('all')"
      >
        <text>全部</text>
      </view>
    </view>
    
    <!-- 学习概览卡片 -->
    <view class="overview-cards">
      <view class="stat-card">
        <text class="stat-value">{{ totalQuestions }}</text>
        <text class="stat-label">总答题数</text>
      </view>
      <view class="stat-card">
        <text class="stat-value">{{ correctRate }}%</text>
        <text class="stat-label">正确率</text>
      </view>
      <view class="stat-card">
        <text class="stat-value">{{ totalStudyTime }}分钟</text>
        <text class="stat-label">学习时长</text>
      </view>
      <view class="stat-card">
        <text class="stat-value">{{ currentStreak }}天</text>
        <text class="stat-label">连续学习</text>
      </view>
    </view>
    
    <!-- 图表区域 -->
    <view class="charts-section">
      <!-- 学习趋势图 -->
      <view class="chart-card">
        <text class="chart-title">每日学习进度</text>
        <view id="trend-chart" class="chart-container"></view>
      </view>
      
      <!-- 知识点分布图 -->
      <view class="chart-card">
        <text class="chart-title">知识点分布</text>
        <view id="distribution-chart" class="chart-container"></view>
      </view>
      
      <!-- 题型正确率 -->
      <view class="chart-card">
        <text class="chart-title">题型正确率</text>
        <view class="question-type-stats">
          <view 
            class="type-stat-item" 
            v-for="(stat, index) in questionTypeStats" 
            :key="index"
          >
            <text class="type-name">{{ stat.type }}</text>
            <text class="type-rate">{{ stat.rate }}%</text>
            <view class="type-progress-bar">
              <view 
                class="type-progress-fill" 
                :style="{ width: stat.rate + '%' }"
              ></view>
            </view>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 学习记录列表 -->
    <view class="study-records">
      <view class="section-header">
        <text class="section-title">最近学习记录</text>
        <text class="more-btn" @click="viewAllRecords">查看全部</text>
      </view>
      <view class="records-list">
        <view 
          class="record-item" 
          v-for="(record, index) in recentRecords" 
          :key="index"
        >
          <view class="record-date">{{ formatDate(record.date) }}</view>
          <view class="record-content">
            <view class="record-info">
              <text class="record-type">{{ record.type }}</text>
              <text class="record-score">{{ record.score }}分</text>
            </view>
            <view class="record-stats">
              <text>答题{{ record.questions }}题，正确率{{ record.correctRate }}%</text>
            </view>
          </view>
        </view>
        
        <view v-if="recentRecords.length === 0" class="empty-state">
          <text>暂无学习记录</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';

// 时间筛选
const currentPeriod = ref('week');

// 学习统计数据
const totalQuestions = ref(420);
const correctRate = ref(76);
const totalStudyTime = ref(1240);
const currentStreak = ref(15);

// 题型正确率统计
const questionTypeStats = ref([
  { type: '单选题', rate: 82 },
  { type: '多选题', rate: 65 },
  { type: '判断题', rate: 90 },
  { type: '填空题', rate: 70 },
  { type: '简答题', rate: 68 },
  { type: '编程题', rate: 60 }
]);

// 学习记录
const recentRecords = ref([
  {
    id: '1',
    date: '2024-01-15',
    type: '练习模式',
    questions: 30,
    correctRate: 80,
    score: 85
  },
  {
    id: '2',
    date: '2024-01-14',
    type: '考试模式',
    questions: 20,
    correctRate: 75,
    score: 78
  },
  {
    id: '3',
    date: '2024-01-13',
    type: '错题重练',
    questions: 15,
    correctRate: 90,
    score: 92
  }
]);

// 切换时间周期
const switchPeriod = (period: string) => {
  currentPeriod.value = period;
  // 根据选择的时间周期更新数据
  updateStatsByPeriod(period);
};

// 根据时间周期更新统计数据
const updateStatsByPeriod = (period: string) => {
  switch (period) {
    case 'week':
      totalQuestions.value = 85;
      correctRate.value = 82;
      totalStudyTime.value = 320;
      break;
    case 'month':
      totalQuestions.value = 420;
      correctRate.value = 76;
      totalStudyTime.value = 1240;
      break;
    case 'all':
      totalQuestions.value = 1250;
      correctRate.value = 72;
      totalStudyTime.value = 3850;
      break;
  }
};

// 格式化日期
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return `${date.getMonth() + 1}月${date.getDate()}日`;
};

// 查看全部记录
const viewAllRecords = () => {
  uni.showToast({
    title: '查看全部记录功能开发中',
    icon: 'none'
  });
};

// 返回上一页
const goBack = () => {
  uni.navigateBack();
};

// 组件挂载时初始化
onMounted(() => {
  // 初始化统计数据
  // 注意：在实际项目中，这里应该从store或API获取真实数据
  updateStatsByPeriod(currentPeriod.value);
});
</script>

<style scoped>
.stats-container {
  min-height: 100vh;
  background-color: #f5f7fa;
  padding-bottom: 30rpx;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #fff;
  padding: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.back-button {
  font-size: 28rpx;
  color: #007AFF;
}

.page-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
}

.header-placeholder {
  width: 60rpx;
}

.time-filter {
  display: flex;
  background-color: #fff;
  margin: 20rpx;
  border-radius: 10rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.filter-item {
  flex: 1;
  padding: 20rpx 0;
  text-align: center;
  font-size: 28rpx;
  color: #666;
}

.filter-item.active {
  background-color: #007AFF;
  color: #fff;
  font-weight: bold;
}

.overview-cards {
  display: flex;
  flex-wrap: wrap;
  padding: 0 20rpx;
  gap: 20rpx;
  margin-bottom: 20rpx;
}

.stat-card {
  width: calc(50% - 10rpx);
  background-color: #fff;
  padding: 30rpx;
  border-radius: 15rpx;
  text-align: center;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.stat-value {
  display: block;
  font-size: 40rpx;
  font-weight: bold;
  color: #007AFF;
  margin-bottom: 10rpx;
}

.stat-label {
  font-size: 26rpx;
  color: #666;
}

.charts-section {
  padding: 0 20rpx;
  margin-bottom: 20rpx;
}

.chart-card {
  background-color: #fff;
  border-radius: 15rpx;
  padding: 25rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.chart-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
  display: block;
}

.chart-container {
  width: 100%;
  height: 300rpx;
  background-color: #f8f8f8;
  border-radius: 10rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart-container::after {
  content: '图表渲染区域';
  color: #999;
  font-size: 28rpx;
}

.question-type-stats {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.type-stat-item {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.type-name {
  font-size: 28rpx;
  color: #333;
}

.type-rate {
  font-size: 26rpx;
  color: #007AFF;
  font-weight: bold;
}

.type-progress-bar {
  width: 100%;
  height: 15rpx;
  background-color: #f0f0f0;
  border-radius: 8rpx;
  overflow: hidden;
}

.type-progress-fill {
  height: 100%;
  background-color: #007AFF;
  border-radius: 8rpx;
  transition: width 0.3s ease;
}

.study-records {
  padding: 0 20rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.more-btn {
  font-size: 26rpx;
  color: #007AFF;
}

.records-list {
  background-color: #fff;
  border-radius: 15rpx;
  padding: 25rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.record-item {
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
}

.record-item:last-child {
  border-bottom: none;
}

.record-date {
  font-size: 24rpx;
  color: #999;
  margin-bottom: 10rpx;
}

.record-content {
  display: flex;
  flex-direction: column;
  gap: 5rpx;
}

.record-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.record-type {
  font-size: 28rpx;
  color: #333;
  font-weight: bold;
}

.record-score {
  font-size: 28rpx;
  color: #ff9800;
  font-weight: bold;
}

.record-stats {
  font-size: 24rpx;
  color: #666;
}

.empty-state {
  text-align: center;
  padding: 60rpx 0;
  color: #999;
  font-size: 28rpx;
}
</style>