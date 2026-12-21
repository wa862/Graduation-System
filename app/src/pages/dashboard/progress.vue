<template>
  <view class="progress-container">
    <!-- 顶部导航栏 -->
    <view class="top-nav">
      <view class="nav-left">
        <text class="back-btn" @click="goBack">← 返回</text>
      </view>
      <view class="nav-title">学习进度</view>
      <view class="nav-right"></view>
    </view>
    
    <!-- 总体进度概览 -->
    <view class="overview-section">
      <view class="overview-card">
        <text class="overview-title">总体学习进度</text>
        <view class="overview-stats">
          <view class="stat-item">
            <text class="stat-number">{{ totalCompleted }}</text>
            <text class="stat-label">已完成题目</text>
          </view>
          <view class="stat-item">
            <text class="stat-number">{{ totalQuestions }}</text>
            <text class="stat-label">总题目数</text>
          </view>
          <view class="stat-item">
            <text class="stat-number">{{ overallPercentage }}%</text>
            <text class="stat-label">完成率</text>
          </view>
        </view>
        <view class="progress-bar">
          <view class="progress-fill" :style="{ width: overallPercentage + '%' }"></view>
        </view>
      </view>
    </view>
    
    <!-- 分类进度 -->
    <view class="category-section">
      <text class="section-title">分类进度</text>
      <view class="category-list">
        <view 
          class="category-card" 
          v-for="category in categories" 
          :key="category.id"
          @click="showCategoryDetail(category.id)"
        >
          <view class="category-header">
            <text class="category-icon">{{ category.icon }}</text>
            <text class="category-name">{{ category.name }}</text>
          </view>
          <view class="category-stats">
            <text class="category-progress">{{ category.completed }}/{{ category.total }}</text>
            <text class="category-percentage">{{ category.percentage }}%</text>
          </view>
          <view class="category-bar">
            <view class="category-fill" :style="{ width: category.percentage + '%', backgroundColor: category.color }"></view>
          </view>
          <view class="category-details">
            <text class="detail-item">
              <text class="detail-label">学习时长：</text>
              <text class="detail-value">{{ formatTime(category.studyTime) }}</text>
            </text>
            <text class="detail-item">
              <text class="detail-label">正确率：</text>
              <text class="detail-value">{{ category.correctRate }}%</text>
            </text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 最近学习记录 -->
    <view class="recent-section">
      <view class="section-header">
        <text class="section-title">最近学习记录</text>
        <text class="section-more" @click="showAllRecords">查看全部</text>
      </view>
      <view class="record-list">
        <view 
          class="record-item" 
          v-for="record in recentRecords" 
          :key="record.id"
        >
          <view class="record-left">
            <text class="record-time">{{ record.time }}</text>
            <text class="record-category">{{ record.category }}</text>
          </view>
          <view class="record-right">
            <text class="record-stats">{{ record.correct }}/{{ record.total }} 正确</text>
            <text class="record-duration">用时 {{ record.duration }}</text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 学习目标 -->
    <view class="goal-section">
      <text class="section-title">学习目标</text>
      <view class="goal-card">
        <view class="goal-header">
          <text class="goal-title">今日目标</text>
          <text class="goal-status" :class="{ completed: isTodayGoalCompleted }">
            {{ isTodayGoalCompleted ? '已完成' : '未完成' }}
          </text>
        </view>
        <view class="goal-details">
          <view class="goal-item">
            <text class="goal-label">完成题目：</text>
            <text class="goal-value">{{ todayGoal.completed }}/{{ todayGoal.target }}</text>
            <view class="goal-progress">
              <view class="goal-fill" :style="{ width: todayGoalPercentage + '%' }"></view>
            </view>
          </view>
          <view class="goal-item">
            <text class="goal-label">学习时长：</text>
            <text class="goal-value">{{ todayGoal.studyTime }}/{{ todayGoal.studyTimeTarget }}分钟</text>
            <view class="goal-progress">
              <view class="goal-fill" :style="{ width: todayStudyTimePercentage + '%' }"></view>
            </view>
          </view>
        </view>
        <button class="goal-btn" @click="setGoal">设置目标</button>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';

// 模拟数据 - 学习分类进度
const categories = ref([
  {
    id: 'computer',
    name: '计算机基础',
    icon: '💻',
    completed: 128,
    total: 300,
    percentage: 42,
    color: '#1890ff',
    studyTime: 15600, // 秒
    correctRate: 78
  },
  {
    id: 'frontend',
    name: '前端开发',
    icon: '🎨',
    completed: 245,
    total: 500,
    percentage: 49,
    color: '#52c41a',
    studyTime: 28800,
    correctRate: 82
  },
  {
    id: 'backend',
    name: '后端开发',
    icon: '⚙️',
    completed: 189,
    total: 400,
    percentage: 47,
    color: '#faad14',
    studyTime: 23400,
    correctRate: 75
  },
  {
    id: 'database',
    name: '数据库',
    icon: '🗄️',
    completed: 96,
    total: 200,
    percentage: 48,
    color: '#f5222d',
    studyTime: 12600,
    correctRate: 80
  },
  {
    id: 'algorithm',
    name: '算法',
    icon: '🔍',
    completed: 156,
    total: 350,
    percentage: 45,
    color: '#722ed1',
    studyTime: 21600,
    correctRate: 73
  }
]);

// 模拟数据 - 最近学习记录
const recentRecords = ref([
  {
    id: '1',
    time: '今天 14:30',
    category: '前端开发',
    correct: 12,
    total: 15,
    duration: '25分钟'
  },
  {
    id: '2',
    time: '今天 10:15',
    category: '计算机基础',
    correct: 8,
    total: 10,
    duration: '15分钟'
  },
  {
    id: '3',
    time: '昨天 20:45',
    category: '后端开发',
    correct: 15,
    total: 20,
    duration: '40分钟'
  },
  {
    id: '4',
    time: '昨天 16:20',
    category: '算法',
    correct: 7,
    total: 10,
    duration: '30分钟'
  },
  {
    id: '5',
    time: '昨天 09:30',
    category: '数据库',
    correct: 9,
    total: 12,
    duration: '20分钟'
  }
]);

// 模拟数据 - 今日学习目标
const todayGoal = ref({
  completed: 42,
  target: 50,
  studyTime: 125,
  studyTimeTarget: 150
});

// 计算属性
const totalCompleted = computed(() => {
  return categories.value.reduce((sum, cat) => sum + cat.completed, 0);
});

const totalQuestions = computed(() => {
  return categories.value.reduce((sum, cat) => sum + cat.total, 0);
});

const overallPercentage = computed(() => {
  if (totalQuestions.value === 0) return 0;
  return Math.round((totalCompleted.value / totalQuestions.value) * 100);
});

const todayGoalPercentage = computed(() => {
  if (todayGoal.value.target === 0) return 0;
  return Math.round((todayGoal.value.completed / todayGoal.value.target) * 100);
});

const todayStudyTimePercentage = computed(() => {
  if (todayGoal.value.studyTimeTarget === 0) return 0;
  return Math.round((todayGoal.value.studyTime / todayGoal.value.studyTimeTarget) * 100);
});

const isTodayGoalCompleted = computed(() => {
  return todayGoalPercentage.value >= 100 && todayStudyTimePercentage.value >= 100;
});

// 格式化时间（秒转换为小时和分钟）
const formatTime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  
  if (hours > 0) {
    return `${hours}小时${minutes}分钟`;
  } else {
    return `${minutes}分钟`;
  }
};

// 返回上一页
const goBack = () => {
  uni.navigateBack();
};

// 显示分类详情
const showCategoryDetail = (categoryId: string) => {
  uni.navigateTo({
    url: `/pages/categories/detail?id=${categoryId}`
  });
};

// 查看全部记录
const showAllRecords = () => {
  uni.navigateTo({
    url: `/pages/stats/records`
  });
};

// 设置学习目标
const setGoal = () => {
  uni.showModal({
    title: '设置学习目标',
    content: '功能开发中，敬请期待！',
    showCancel: false
  });
};

// 页面加载时执行
onMounted(() => {
  console.log('学习进度页面加载完成');
});
</script>

<style scoped>
.progress-container {
  min-height: 100vh;
  background-color: #f5f7fa;
  padding-bottom: 20px;
}

/* 顶部导航栏 */
.top-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 50px;
  background-color: #fff;
  padding: 0 16px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.nav-title {
  font-size: 17px;
  font-weight: bold;
  color: #333;
}

.back-btn {
  color: #1890ff;
  font-size: 15px;
}

/* 总体进度概览 */
.overview-section {
  padding: 16px;
}

.overview-card {
  background-color: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.overview-title {
  display: block;
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 16px;
}

.overview-stats {
  display: flex;
  justify-content: space-around;
  margin-bottom: 20px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-number {
  font-size: 24px;
  font-weight: bold;
  color: #1890ff;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: #666;
}

.progress-bar {
  height: 10px;
  background-color: #f0f0f0;
  border-radius: 5px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background-color: #1890ff;
  border-radius: 5px;
  transition: width 0.3s ease;
}

/* 分类进度 */
.category-section {
  padding: 0 16px 16px;
}

.section-title {
  display: block;
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 12px;
}

.category-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.category-card {
  background-color: #fff;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  cursor: pointer;
  transition: transform 0.2s;
}

.category-card:active {
  transform: scale(0.98);
}

.category-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.category-icon {
  font-size: 20px;
}

.category-name {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.category-stats {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.category-progress {
  font-size: 14px;
  color: #666;
}

.category-percentage {
  font-size: 14px;
  font-weight: bold;
  color: #1890ff;
}

.category-bar {
  height: 8px;
  background-color: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 12px;
}

.category-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.category-details {
  display: flex;
  justify-content: space-between;
}

.detail-item {
  font-size: 12px;
  color: #999;
}

.detail-label {
  color: #999;
}

.detail-value {
  color: #666;
  font-weight: bold;
}

/* 最近学习记录 */
.recent-section {
  padding: 0 16px 16px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.section-more {
  font-size: 14px;
  color: #1890ff;
}

.record-list {
  background-color: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.record-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.record-item:last-child {
  border-bottom: none;
}

.record-time {
  display: block;
  font-size: 14px;
  color: #333;
  margin-bottom: 4px;
}

.record-category {
  display: block;
  font-size: 12px;
  color: #666;
}

.record-stats {
  display: block;
  font-size: 14px;
  font-weight: bold;
  color: #52c41a;
  margin-bottom: 4px;
  text-align: right;
}

.record-duration {
  display: block;
  font-size: 12px;
  color: #999;
  text-align: right;
}

/* 学习目标 */
.goal-section {
  padding: 0 16px;
}

.goal-card {
  background-color: #fff;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.goal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.goal-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.goal-status {
  font-size: 14px;
  color: #ff4d4f;
  padding: 2px 8px;
  border: 1px solid #ffccc7;
  border-radius: 12px;
}

.goal-status.completed {
  color: #52c41a;
  border-color: #b7eb8f;
}

.goal-details {
  margin-bottom: 16px;
}

.goal-item {
  margin-bottom: 12px;
}

.goal-item:last-child {
  margin-bottom: 0;
}

.goal-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
}

.goal-value {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
}

.goal-progress {
  height: 6px;
  background-color: #f0f0f0;
  border-radius: 3px;
  overflow: hidden;
}

.goal-fill {
  height: 100%;
  background-color: #52c41a;
  border-radius: 3px;
  transition: width 0.3s ease;
}

.goal-btn {
  width: 100%;
  background-color: #1890ff;
  color: #fff;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .overview-stats {
    flex-direction: column;
    gap: 12px;
  }
  
  .category-details {
    flex-direction: column;
    gap: 4px;
  }
  
  .record-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .record-right {
    width: 100%;
  }
  
  .record-stats,
  .record-duration {
    text-align: left;
  }
}
</style>