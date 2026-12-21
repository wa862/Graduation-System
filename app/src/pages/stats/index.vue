<template>
  <view class="stats-container">
    <!-- 顶部导航栏 -->
    <view class="top-nav">
      <view class="nav-left">
        <text class="back-btn" @click="goBack">← 返回</text>
      </view>
      <view class="nav-title">学习统计</view>
      <view class="nav-right">
        <text class="export-btn" @click="exportData">导出</text>
      </view>
    </view>
    
    <!-- 统计概览 -->
    <view class="stats-overview">
      <view class="overview-stats">
        <view class="stat-item">
          <text class="stat-number">{{ totalStats.totalStudyDays }}</text>
          <text class="stat-label">学习天数</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-item">
          <text class="stat-number">{{ totalStats.totalStudyHours }}</text>
          <text class="stat-label">学习总时长</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-item">
          <text class="stat-number">{{ totalStats.totalQuestions }}</text>
          <text class="stat-label">完成题目</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-item">
          <text class="stat-number">{{ totalStats.averageCorrectRate }}%</text>
          <text class="stat-label">平均正确率</text>
        </view>
      </view>
    </view>
    
    <!-- 时间范围选择 -->
    <view class="time-filter">
      <view 
        class="filter-btn" 
        :class="{ active: currentTimeRange === 'week' }"
        @click="currentTimeRange = 'week'; updateChartsData()"
      >
        本周
      </view>
      <view 
        class="filter-btn" 
        :class="{ active: currentTimeRange === 'month' }"
        @click="currentTimeRange = 'month'; updateChartsData()"
      >
        本月
      </view>
      <view 
        class="filter-btn" 
        :class="{ active: currentTimeRange === 'quarter' }"
        @click="currentTimeRange = 'quarter'; updateChartsData()"
      >
        近三月
      </view>
      <view 
        class="filter-btn" 
        :class="{ active: currentTimeRange === 'year' }"
        @click="currentTimeRange = 'year'; updateChartsData()"
      >
        全年
      </view>
      <view 
        class="filter-btn" 
        @click="showDatePicker = true"
      >
        自定义
      </view>
    </view>
    
    <!-- 学习概览 -->
    <view class="overview-section">
      <view class="overview-grid">
        <view class="stat-card">
          <text class="stat-icon">📝</text>
          <text class="stat-value">{{ currentStats.totalQuestions }}</text>
          <text class="stat-label">总做题数</text>
          <text class="stat-trend" :class="{ positive: currentStats.trend > 0 }">
            {{ currentStats.trend > 0 ? '+' : '' }}{{ currentStats.trend }}%
          </text>
        </view>
        <view class="stat-card">
          <text class="stat-icon">✅</text>
          <text class="stat-value">{{ currentStats.correctQuestions }}</text>
          <text class="stat-label">正确题数</text>
        </view>
        <view class="stat-card">
          <text class="stat-icon">❌</text>
          <text class="stat-value">{{ currentStats.wrongQuestions }}</text>
          <text class="stat-label">错误题数</text>
        </view>
        <view class="stat-card">
          <text class="stat-icon">⏰</text>
          <text class="stat-value">{{ formatTime(currentStats.totalStudyTime) }}</text>
          <text class="stat-label">学习时长</text>
        </view>
      </view>
    </view>
    
    <!-- 正确率统计 -->
    <view class="chart-section">
      <text class="section-title">正确率统计</text>
      <view class="chart-card">
        <view class="radar-chart">
          <view class="radar-container">
            <!-- 雷达图模拟 -->
            <view class="radar-base"></view>
            <view class="radar-categories">
              <view class="radar-category" style="transform: rotate(0deg)">
                <text>前端</text>
              </view>
              <view class="radar-category" style="transform: rotate(72deg)">
                <text>后端</text>
              </view>
              <view class="radar-category" style="transform: rotate(144deg)">
                <text>基础</text>
              </view>
              <view class="radar-category" style="transform: rotate(216deg)">
                <text>算法</text>
              </view>
              <view class="radar-category" style="transform: rotate(288deg)">
                <text>数据库</text>
              </view>
            </view>
            <!-- 雷达图数据点 -->
            <view class="radar-data"></view>
          </view>
        </view>
        
        <view class="category-stats">
          <view class="category-stat-item" v-for="item in categoryStats" :key="item.category">
            <text class="category-name">{{ item.category }}</text>
            <text class="category-rate">{{ item.rate }}%</text>
            <view class="category-progress">
              <view class="category-fill" :style="{ width: item.rate + '%', backgroundColor: item.color }"></view>
            </view>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 学习趋势 -->
    <view class="trend-section">
      <text class="section-title">学习趋势</text>
      <view class="trend-card">
        <view class="trend-chart">
          <!-- 趋势图模拟 -->
          <view class="chart-x-axis">
            <text 
              class="x-label" 
              v-for="(label, index) in xAxisLabels" 
              :key="index"
            >
              {{ label }}
            </text>
          </view>
          <view class="chart-y-axis">
            <text class="y-label">0</text>
            <text class="y-label">50</text>
            <text class="y-label">100</text>
            <text class="y-label">150</text>
          </view>
          <view class="chart-content">
            <view class="chart-lines">
              <!-- 正确率趋势线 -->
              <view class="chart-line correct-line"></view>
              <!-- 做题数量趋势线 -->
              <view class="chart-line question-line"></view>
            </view>
          </view>
        </view>
        
        <view class="trend-legend">
          <view class="legend-item">
            <view class="legend-color correct-color"></view>
            <text class="legend-text">正确率</text>
          </view>
          <view class="legend-item">
            <view class="legend-color question-color"></view>
            <text class="legend-text">做题数量</text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 学习分布 -->
    <view class="distribution-section">
      <text class="section-title">学习时间分布</text>
      <view class="distribution-card">
        <view class="time-distribution">
          <view class="time-item" v-for="item in timeDistribution" :key="item.time">
            <text class="time-label">{{ item.time }}</text>
            <view class="time-bar">
              <view 
                class="time-fill" 
                :style="{ height: item.percentage + '%', backgroundColor: item.color }"
              ></view>
            </view>
            <text class="time-value">{{ item.minutes }}分钟</text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 学习建议 -->
    <view class="advice-section">
      <text class="section-title">学习建议</text>
      <view class="advice-card">
        <view class="advice-item" v-for="(advice, index) in studyAdvice" :key="index">
          <text class="advice-icon">💡</text>
          <text class="advice-text">{{ advice }}</text>
        </view>
      </view>
    </view>
    
    <!-- 学习效率 -->
    <view class="section">
      <text class="section-title">学习效率分析</text>
      <view class="efficiency-grid">
        <view class="efficiency-card">
          <text class="efficiency-icon">⚡</text>
          <text class="efficiency-title">平均每日时长</text>
          <text class="efficiency-value">{{ efficiencyStats.avgDailyHours }}小时</text>
          <text class="efficiency-trend" :class="{ positive: efficiencyStats.dailyHoursTrend > 0 }">
            {{ efficiencyStats.dailyHoursTrend > 0 ? '+' : '' }}{{ efficiencyStats.dailyHoursTrend }}%
          </text>
        </view>
        
        <view class="efficiency-card">
          <text class="efficiency-icon">🎯</text>
          <text class="efficiency-title">题目完成率</text>
          <text class="efficiency-value">{{ efficiencyStats.completionRate }}%</text>
          <text class="efficiency-trend" :class="{ positive: efficiencyStats.completionRateTrend > 0 }">
            {{ efficiencyStats.completionRateTrend > 0 ? '+' : '' }}{{ efficiencyStats.completionRateTrend }}%
          </text>
        </view>
        
        <view class="efficiency-card">
          <text class="efficiency-icon">📈</text>
          <text class="efficiency-title">正确率变化</text>
          <text class="efficiency-value">{{ efficiencyStats.correctRateChange }}%</text>
          <text class="efficiency-trend" :class="{ positive: efficiencyStats.correctRateChange > 0 }">
            {{ efficiencyStats.correctRateChange > 0 ? '提升' : '下降' }}
          </text>
        </view>
      </view>
    </view>
    
    <!-- 学习习惯分析 -->
    <view class="section">
      <text class="section-title">学习习惯分析</text>
      <view class="habit-card">
        <view class="habit-item">
          <text class="habit-icon">⏰</text>
          <view class="habit-info">
            <text class="habit-title">最佳学习时段</text>
            <text class="habit-value">{{ habitAnalysis.bestTimeSlot }}</text>
          </view>
        </view>
        
        <view class="habit-item">
          <text class="habit-icon">📅</text>
          <view class="habit-info">
            <text class="habit-title">坚持天数</text>
            <text class="habit-value">{{ habitAnalysis.streakDays }}天</text>
          </view>
        </view>
        
        <view class="habit-item">
          <text class="habit-icon">📊</text>
          <view class="habit-info">
            <text class="habit-title">学习频率</text>
            <text class="habit-value">{{ habitAnalysis.weeklyFrequency }}次/周</text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 日期选择器弹窗 -->
    <view v-if="showDatePicker" class="date-picker-overlay">
      <view class="date-picker-content">
        <text class="picker-title">选择日期范围</text>
        <view class="date-picker">
          <picker mode="date" :start="'2023-01-01'" :end="today" @change="onStartDateChange">
            <view class="picker-item">
              <text class="picker-label">开始日期</text>
              <text class="picker-value">{{ startDate }}</text>
            </view>
          </picker>
          <picker mode="date" :start="startDate" :end="today" @change="onEndDateChange">
            <view class="picker-item">
              <text class="picker-label">结束日期</text>
              <text class="picker-value">{{ endDate }}</text>
            </view>
          </picker>
        </view>
        <view class="picker-actions">
          <button class="cancel-btn" @click="showDatePicker = false">取消</button>
          <button class="confirm-btn" @click="confirmCustomDate">确定</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';

// 响应式数据
const currentTimeRange = ref('week'); // 'week', 'month', 'quarter', 'year', 'all'
const showDatePicker = ref(false);
const today = ref('');
const startDate = ref('');
const endDate = ref('');

// 总体统计数据
const totalStats = ref({
  totalStudyDays: 186,
  totalStudyHours: 456,
  totalQuestions: 2450,
  averageCorrectRate: 78
});

// 模拟数据 - 不同时间范围的统计数据
const timeRangeStats = {
  week: {
    totalQuestions: 256,
    correctQuestions: 198,
    wrongQuestions: 58,
    totalStudyTime: 14400, // 秒
    averageRate: 77,
    trend: 12
  },
  month: {
    totalQuestions: 1024,
    correctQuestions: 786,
    wrongQuestions: 238,
    totalStudyTime: 64800, // 秒
    averageRate: 76.7,
    trend: 8
  },
  quarter: {
    totalQuestions: 2850,
    correctQuestions: 2180,
    wrongQuestions: 670,
    totalStudyTime: 172800, // 秒
    averageRate: 76.5,
    trend: 5
  },
  year: {
    totalQuestions: 5642,
    correctQuestions: 4285,
    wrongQuestions: 1357,
    totalStudyTime: 367200, // 秒
    averageRate: 76,
    trend: 3
  },
  all: {
    totalQuestions: 5642,
    correctQuestions: 4285,
    wrongQuestions: 1357,
    totalStudyTime: 367200, // 秒
    averageRate: 76,
    trend: 0
  }
};

// 模拟数据 - 分类正确率
const categoryStats = ref([
  { category: '前端开发', rate: 82, color: '#52c41a' },
  { category: '后端开发', rate: 75, color: '#faad14' },
  { category: '计算机基础', rate: 78, color: '#1890ff' },
  { category: '算法', rate: 65, color: '#722ed1' },
  { category: '数据库', rate: 80, color: '#f5222d' }
]);

// 模拟数据 - 时间分布
const timeDistribution = ref([
  { time: '09:00', minutes: 25, percentage: 50, color: '#1890ff' },
  { time: '10:00', minutes: 35, percentage: 70, color: '#1890ff' },
  { time: '14:00', minutes: 45, percentage: 90, color: '#1890ff' },
  { time: '15:00', minutes: 50, percentage: 100, color: '#1890ff' },
  { time: '19:00', minutes: 30, percentage: 60, color: '#1890ff' },
  { time: '20:00', minutes: 38, percentage: 76, color: '#1890ff' }
]);

// 模拟数据 - 学习建议
const studyAdvice = ref([
  '算法部分正确率较低，建议加强动态规划和图论相关题目练习',
  '周末学习时间较短，可以适当增加学习时长',
  '前端知识掌握较好，可以尝试更复杂的组件开发题目',
  '建议每天保持至少45分钟的学习时间，效果最佳',
  '错题复习频率可以提高，建议每周回顾一次错题集'
]);

// 模拟学习效率数据
const efficiencyStats = ref({
  avgDailyHours: 2.5,
  dailyHoursTrend: 8,
  completionRate: 92,
  completionRateTrend: 5,
  correctRateChange: 3
});

// 模拟学习习惯数据
const habitAnalysis = ref({
  bestTimeSlot: '晚上 8:00-10:00',
  streakDays: 23,
  weeklyFrequency: 6
});

// 生成学习时段热力图数据
const generateTimeHeatmapData = () => {
  const data = [];
  const times = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00'];
  
  times.forEach(time => {
    let intensity = 0;
    // 模拟晚上8-10点是高峰
    if (time === '20:00' || time === '21:00') {
      intensity = 3;
    } else if (time === '19:00' || time === '22:00') {
      intensity = 2;
    } else if (time >= '09:00' && time <= '11:00') {
      intensity = 1;
    }
    
    data.push({
      time: time,
      intensity: intensity,
      count: intensity * 10 + Math.floor(Math.random() * 5)
    });
  });
  
  return data;
};

// 学习时段热力图数据
const timeHeatmapData = ref(generateTimeHeatmapData());

// 计算属性
const currentStats = computed(() => {
  return timeRangeStats[currentTimeRange.value as keyof typeof timeRangeStats] || timeRangeStats.week;
});

// 生成X轴标签
const xAxisLabels = computed(() => {
  if (currentTimeRange.value === 'week') {
    return ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  } else if (currentTimeRange.value === 'month') {
    return ['第一周', '第二周', '第三周', '第四周'];
  } else if (currentTimeRange.value === 'quarter') {
    return ['第1月', '第2月', '第3月'];
  } else {
    return ['一月', '二月', '三月', '四月', '五月', '六月'];
  }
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

// 导出数据
const exportData = () => {
  uni.showModal({
    title: '导出统计数据',
    content: '确定要导出当前统计数据吗？',
    success: (res) => {
      if (res.confirm) {
        uni.showToast({
          title: '数据导出成功',
          icon: 'success'
        });
      }
    }
  });
};

// 更新图表数据
const updateChartsData = () => {
  // 更新不同时间范围的数据
  console.log('更新图表数据:', currentTimeRange.value);
};

// 日期选择相关方法
const onStartDateChange = (e: any) => {
  startDate.value = e.detail.value;
};

const onEndDateChange = (e: any) => {
  endDate.value = e.detail.value;
};

const confirmCustomDate = () => {
  if (!startDate.value || !endDate.value) {
    uni.showToast({
      title: '请选择完整日期范围',
      icon: 'none'
    });
    return;
  }
  
  // 模拟自定义时间范围的数据
  console.log('自定义日期范围:', startDate.value, '至', endDate.value);
  uni.showToast({
    title: '已选择自定义时间范围',
    icon: 'success'
  });
  showDatePicker.value = false;
};

// 格式化今天的日期
const formatToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  today.value = `${year}-${month}-${day}`;
  
  // 默认自定义日期范围为最近30天
  const start = new Date(date.getTime() - 30 * 24 * 60 * 60 * 1000);
  const startYear = start.getFullYear();
  const startMonth = (start.getMonth() + 1).toString().padStart(2, '0');
  const startDay = start.getDate().toString().padStart(2, '0');
  startDate.value = `${startYear}-${startMonth}-${startDay}`;
  endDate.value = today.value;
};

// 页面加载时执行
onMounted(() => {
  console.log('学习统计页面加载完成');
  formatToday();
});
</script>

<style scoped>
.stats-container {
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

.nav-right {
  width: 60rpx;
}

.export-btn {
  color: #409EFF;
  font-size: 28rpx;
}

/* 统计概览 */
.stats-overview {
  background: #fff;
  margin: 20rpx;
  padding: 30rpx;
  border-radius: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.overview-stats {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-item {
  flex: 1;
  text-align: center;
}

.stat-number {
  display: block;
  font-size: 40rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 10rpx;
}

.stat-label {
  font-size: 24rpx;
  color: #666;
}

.stat-divider {
  width: 2rpx;
  height: 60rpx;
  background: #f0f0f0;
}

/* 时间范围选择 */
.time-filter {
  display: flex;
  padding: 16px;
  background-color: #fff;
  margin-bottom: 12px;
}

.filter-btn {
  flex: 1;
  text-align: center;
  padding: 8px 0;
  font-size: 14px;
  color: #666;
  border-bottom: 2px solid transparent;
}

.filter-btn.active {
  color: #409EFF;
  font-weight: bold;
  position: relative;
}

.filter-btn.active::after {
  content: '';
  position: absolute;
  bottom: -10rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 40rpx;
  height: 6rpx;
  background: #409EFF;
  border-radius: 3rpx;
}

/* 趋势指标 */
.stat-trend {
  display: inline-block;
  margin-left: 10rpx;
  font-size: 24rpx;
}

.stat-trend.positive {
  color: #67C23A;
}

.stat-trend:not(.positive) {
  color: #F56C6C;
}

/* 学习概览 */
.overview-section {
  padding: 0 16px 16px;
}

.overview-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.stat-card {
  background-color: #fff;
  border-radius: 12px;
  padding: 20px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.stat-icon {
  display: block;
  font-size: 32px;
  margin-bottom: 8px;
}

.stat-value {
  display: block;
  font-size: 24px;
  font-weight: bold;
  color: #1890ff;
  margin-bottom: 4px;
}

.stat-label {
  display: block;
  font-size: 14px;
  color: #666;
}

/* 图表区域通用样式 */
.chart-section,
.trend-section,
.distribution-section,
.advice-section {
  padding: 0 16px 16px;
}

.section-title {
  display: block;
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 12px;
}

.chart-card,
.trend-card,
.distribution-card,
.advice-card {
  background-color: #fff;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

/* 雷达图样式 */
.radar-chart {
  margin-bottom: 20px;
}

.radar-container {
  width: 200px;
  height: 200px;
  margin: 0 auto;
  position: relative;
}

.radar-base {
  width: 100%;
  height: 100%;
  border: 2px solid #f0f0f0;
  border-radius: 50%;
  position: relative;
}

.radar-base::before,
.radar-base::after {
  content: '';
  position: absolute;
  top: 0;
  left: 50%;
  width: 2px;
  height: 100%;
  background-color: #f0f0f0;
  transform: translateX(-50%);
}

.radar-base::after {
  transform: translateX(-50%) rotate(45deg);
}

.radar-categories {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.radar-category {
  position: absolute;
  top: -15px;
  left: 50%;
  transform-origin: 50% calc(50% + 100px);
  font-size: 12px;
  color: #666;
}

.radar-data {
  position: absolute;
  top: 30px;
  left: 30px;
  width: 140px;
  height: 140px;
  background-color: rgba(24, 144, 255, 0.2);
  border-radius: 50%;
}

/* 分类统计 */
.category-stats {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.category-stat-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.category-name {
  flex: 0 0 80px;
  font-size: 14px;
  color: #333;
}

.category-rate {
  flex: 0 0 40px;
  font-size: 14px;
  font-weight: bold;
  color: #1890ff;
  text-align: right;
}

.category-progress {
  flex: 1;
  height: 6px;
  background-color: #f0f0f0;
  border-radius: 3px;
  overflow: hidden;
}

.category-fill {
  height: 100%;
  border-radius: 3px;
}

/* 趋势图样式 */
.trend-chart {
  height: 200px;
  position: relative;
  margin-bottom: 20px;
}

.chart-x-axis {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  padding: 0 10px;
}

.x-label {
  font-size: 12px;
  color: #999;
}

.chart-y-axis {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 10px 0;
}

.y-label {
  font-size: 12px;
  color: #999;
  transform: translateX(-100%);
  margin-right: 5px;
}

.chart-content {
  position: absolute;
  top: 0;
  left: 30px;
  right: 10px;
  bottom: 20px;
  background-color: #fafafa;
}

.chart-lines {
  width: 100%;
  height: 100%;
  position: relative;
}

.chart-line {
  position: absolute;
  width: 100%;
  height: 2px;
  background-size: 100% 2px;
  background-repeat: no-repeat;
}

.correct-line {
  top: 40%;
  background-image: linear-gradient(to right, transparent, #52c41a, transparent);
}

.question-line {
  top: 60%;
  background-image: linear-gradient(to right, transparent, #1890ff, transparent);
}

/* 趋势图图例 */
.trend-legend {
  display: flex;
  justify-content: center;
  gap: 20px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.legend-color {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.correct-color {
  background-color: #52c41a;
}

.question-color {
  background-color: #1890ff;
}

.legend-text {
  font-size: 12px;
  color: #666;
}

/* 时间分布 */
.time-distribution {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  height: 180px;
  padding: 0 10px;
}

.time-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
}

.time-label {
  font-size: 12px;
  color: #999;
  margin-bottom: 8px;
}

.time-bar {
  width: 30px;
  height: 120px;
  background-color: #f0f0f0;
  border-radius: 15px;
  overflow: hidden;
  display: flex;
  flex-direction: column-reverse;
  margin-bottom: 8px;
}

.time-fill {
  width: 100%;
  border-radius: 15px;
  transition: height 0.3s ease;
}

.time-value {
  font-size: 12px;
  color: #666;
}

/* 学习建议 */
.advice-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 12px;
}

.advice-item:last-child {
  margin-bottom: 0;
}

.advice-icon {
  font-size: 16px;
  margin-top: 2px;
}

.advice-text {
  flex: 1;
  font-size: 14px;
  color: #666;
  line-height: 1.6;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .overview-grid {
    grid-template-columns: 1fr;
  }
  
  .radar-container {
    width: 150px;
    height: 150px;
  }
  
  .radar-data {
    top: 22px;
    left: 22px;
    width: 106px;
    height: 106px;
  }
  
  .time-distribution {
    flex-wrap: wrap;
    gap: 10px;
  }
  
  .time-item {
    flex: 0 0 calc(33.33% - 10px);
  }
  
  .trend-legend {
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }
}

/* 学习效率分析 */
.efficiency-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
  margin-top: 20rpx;
}

.efficiency-card {
  background: #fff;
  padding: 30rpx 20rpx;
  border-radius: 15rpx;
  text-align: center;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.efficiency-icon {
  font-size: 48rpx;
  margin-bottom: 10rpx;
}

.efficiency-title {
  display: block;
  font-size: 26rpx;
  color: #666;
  margin-bottom: 10rpx;
}

.efficiency-value {
  display: block;
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 5rpx;
}

.efficiency-trend {
  font-size: 22rpx;
}

.efficiency-trend.positive {
  color: #67C23A;
}

.efficiency-trend:not(.positive) {
  color: #F56C6C;
}

/* 学习习惯分析 */
.habit-card {
  background: #fff;
  padding: 30rpx;
  border-radius: 15rpx;
  margin-top: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.habit-item {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}

.habit-item:last-child {
  border-bottom: none;
}

.habit-icon {
  font-size: 40rpx;
  margin-right: 20rpx;
  width: 60rpx;
  text-align: center;
}

.habit-info {
  flex: 1;
}

.habit-title {
  display: block;
  font-size: 26rpx;
  color: #666;
  margin-bottom: 5rpx;
}

.habit-value {
  display: block;
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

/* 日期选择器 */
.date-picker-overlay {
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

.date-picker-content {
  background: #fff;
  border-radius: 20rpx;
  width: 80%;
  padding: 30rpx;
}

.picker-title {
  display: block;
  text-align: center;
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 30rpx;
}

.picker-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}

.picker-label {
  font-size: 28rpx;
  color: #666;
}

.picker-value {
  font-size: 28rpx;
  color: #333;
}

.picker-actions {
  display: flex;
  justify-content: space-between;
  margin-top: 40rpx;
}

.cancel-btn,
.confirm-btn {
  flex: 1;
  padding: 20rpx;
  border-radius: 10rpx;
  font-size: 28rpx;
}

.cancel-btn {
  background: #f5f5f5;
  color: #666;
  margin-right: 20rpx;
  border: none;
}

.confirm-btn {
  background: #409EFF;
  color: #fff;
  border: none;
}

/* 响应式调整 */
@media (max-width: 375px) {
  .overview-stats {
    flex-wrap: wrap;
  }
  
  .stat-item {
    width: 50%;
    margin-bottom: 20rpx;
  }
  
  .stat-divider {
    display: none;
  }
}
</style>