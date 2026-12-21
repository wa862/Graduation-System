<template>
  <view class="statistics-container">
    <!-- 顶部导航栏 -->
    <view class="top-nav">
      <view class="nav-left">
        <text class="back-btn" @click="goBack">← 返回</text>
      </view>
      <view class="nav-title">学习统计</view>
      <view class="nav-right">
        <text class="export-btn" @click="exportReport">📊 导出</text>
      </view>
    </view>

    <!-- 统计概览卡片 -->
    <view class="overview-section">
      <view class="overview-card">
        <view class="overview-item">
          <text class="overview-icon">📚</text>
          <text class="overview-value">{{ totalQuestions }}</text>
          <text class="overview-label">总做题数</text>
        </view>
        <view class="overview-item">
          <text class="overview-icon">✅</text>
          <text class="overview-value">{{ correctQuestions }}</text>
          <text class="overview-label">正确题数</text>
        </view>
        <view class="overview-item">
          <text class="overview-icon">📈</text>
          <text class="overview-value">{{ accuracyRate }}%</text>
          <text class="overview-label">正确率</text>
        </view>
        <view class="overview-item">
          <text class="overview-icon">⏰</text>
          <text class="overview-value">{{ studyHours }}</text>
          <text class="overview-label">学习时长(h)</text>
        </view>
      </view>
    </view>

    <!-- 时间筛选 -->
    <view class="filter-section">
      <view class="date-filter">
        <text 
          v-for="(range, index) in dateRanges" 
          :key="index"
          class="date-range-btn"
          :class="{ active: selectedRangeIndex === index }"
          @click="selectDateRange(index)"
        >
          {{ range }}
        </text>
      </view>
      <text class="custom-date" @click="showDatePicker = true">自定义日期 ▼</text>
    </view>

    <!-- 正确率趋势图 -->
    <view class="chart-section">
      <view class="chart-header">
        <text class="chart-title">正确率趋势</text>
        <text class="chart-subtitle">最近{{ getRangeDays(selectedRangeIndex) }}天</text>
      </view>
      <view class="chart-container">
        <canvas 
          canvas-id="accuracyChart" 
          class="accuracy-chart"
          :style="{ height: '300rpx', width: '100%' }"
        ></canvas>
      </view>
    </view>

    <!-- 学习时长分布图 -->
    <view class="chart-section">
      <view class="chart-header">
        <text class="chart-title">学习时长分布</text>
        <text class="chart-subtitle">按科目统计</text>
      </view>
      <view class="chart-container">
        <canvas 
          canvas-id="timeChart" 
          class="time-chart"
          :style="{ height: '300rpx', width: '100%' }"
        ></canvas>
      </view>
    </view>

    <!-- 科目详细统计 -->
    <view class="subject-section">
      <view class="section-header">
        <text class="section-title">科目统计</text>
        <text class="section-action" @click="sortSubjects">
          {{ sortBy === 'name' ? '按名称' : '按正确率' }} ▼
        </text>
      </view>
      <view class="subject-list">
        <view 
          v-for="subject in sortedSubjects" 
          :key="subject.id"
          class="subject-item"
          @click="viewSubjectDetail(subject.id)"
        >
          <view class="subject-left">
            <view class="subject-icon">{{ getSubjectIcon(subject.name) }}</view>
            <view class="subject-info">
              <text class="subject-name">{{ subject.name }}</text>
              <text class="subject-stats">{{ subject.total }}题 / {{ subject.correct }}正确</text>
            </view>
          </view>
          <view class="subject-right">
            <text class="subject-rate">{{ subject.rate }}%</text>
            <text class="subject-trend" :class="getTrendClass(subject.trend)">
              {{ subject.trend > 0 ? '↑' : subject.trend < 0 ? '↓' : '→' }}{{ Math.abs(subject.trend) }}%
            </text>
          </view>
        </view>
      </view>
    </view>

    <!-- 题型分布 -->
    <view class="question-type-section">
      <view class="section-header">
        <text class="section-title">题型分析</text>
      </view>
      <view class="question-type-list">
        <view 
          v-for="type in questionTypes" 
          :key="type.id"
          class="question-type-item"
        >
          <text class="question-type-name">{{ type.name }}</text>
          <view class="question-type-bar">
            <view 
              class="question-type-fill" 
              :style="{ width: type.percentage + '%' }"
              :class="getTypeClass(type.id)"
            ></view>
          </view>
          <text class="question-type-value">{{ type.count }}题</text>
        </view>
      </view>
    </view>

    <!-- 学习效率分析 -->
    <view class="efficiency-section">
      <view class="section-header">
        <text class="section-title">学习效率</text>
      </view>
      <view class="efficiency-cards">
        <view class="efficiency-card">
          <text class="efficiency-icon">🎯</text>
          <text class="efficiency-label">平均正确率</text>
          <text class="efficiency-value">{{ efficiencyData.avgAccuracy }}%</text>
          <text class="efficiency-desc">高于班级平均{{ efficiencyData.avgAccuracy - 65 }}%</text>
        </view>
        <view class="efficiency-card">
          <text class="efficiency-icon">⚡</text>
          <text class="efficiency-label">答题速度</text>
          <text class="efficiency-value">{{ efficiencyData.avgTimePerQuestion }}s/题</text>
          <text class="efficiency-desc">比上次{{ efficiencyData.timeTrend > 0 ? '快' : '慢' }}{{ Math.abs(efficiencyData.timeTrend) }}s</text>
        </view>
        <view class="efficiency-card">
          <text class="efficiency-icon">📈</text>
          <text class="efficiency-label">进步幅度</text>
          <text class="efficiency-value">+{{ efficiencyData.progress }}%</text>
          <text class="efficiency-desc">相比上周提升</text>
        </view>
      </view>
    </view>

    <!-- 学习建议 -->
    <view class="suggestion-section">
      <view class="section-header">
        <text class="section-title">学习建议</text>
      </view>
      <view class="suggestion-content">
        <text 
          v-for="(suggestion, index) in suggestions" 
          :key="index"
          class="suggestion-item"
        >
          {{ index + 1 }}. {{ suggestion }}
        </text>
      </view>
    </view>

    <!-- 自定义日期选择器弹窗 -->
    <view v-if="showDatePicker" class="date-picker-overlay" @click="showDatePicker = false">
      <view class="date-picker-content" @click.stop>
        <view class="date-picker-header">
          <text class="date-picker-title">选择日期范围</text>
          <text class="date-picker-close" @click="showDatePicker = false">×</text>
        </view>
        <view class="date-picker-body">
          <text class="date-picker-label">开始日期</text>
          <picker 
            mode="date" 
            :value="startDate" 
            @change="onStartDateChange"
            :start="minDate"
            :end="endDate"
          >
            <view class="date-picker-value">{{ startDate }}</view>
          </picker>
          <text class="date-picker-label">结束日期</text>
          <picker 
            mode="date" 
            :value="endDate" 
            @change="onEndDateChange"
            :start="startDate"
            :end="maxDate"
          >
            <view class="date-picker-value">{{ endDate }}</view>
          </picker>
        </view>
        <view class="date-picker-actions">
          <button class="date-picker-btn cancel" @click="showDatePicker = false">取消</button>
          <button class="date-picker-btn confirm" @click="applyCustomDate">确定</button>
        </view>
      </view>
    </view>

    <!-- 导出确认弹窗 -->
    <view v-if="showExportModal" class="export-modal-overlay" @click="showExportModal = false">
      <view class="export-modal-content" @click.stop>
        <text class="export-modal-title">导出学习报告</text>
        <text class="export-modal-desc">选择导出格式：</text>
        <view class="export-format-options">
          <view 
            class="export-format-option" 
            :class="{ selected: exportFormat === 'pdf' }"
            @click="exportFormat = 'pdf'"
          >
            <text class="export-format-icon">📄</text>
            <text class="export-format-name">PDF格式</text>
          </view>
          <view 
            class="export-format-option" 
            :class="{ selected: exportFormat === 'excel' }"
            @click="exportFormat = 'excel'"
          >
            <text class="export-format-icon">📊</text>
            <text class="export-format-name">Excel格式</text>
          </view>
        </view>
        <view class="export-modal-actions">
          <button class="export-modal-btn cancel" @click="showExportModal = false">取消</button>
          <button class="export-modal-btn confirm" @click="performExport">确认导出</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

// 日期范围选项
const dateRanges = ref(['本周', '本月', '近3月', '近半年', '近一年']);
const selectedRangeIndex = ref(1); // 默认选择本月

// 响应式数据
const showDatePicker = ref(false);
const showExportModal = ref(false);
const exportFormat = ref('pdf');
const sortBy = ref('accuracy'); // 'name' 或 'accuracy'

// 日期数据
const currentDate = new Date();
const minDate = computed(() => {
  const date = new Date();
  date.setFullYear(date.getFullYear() - 1);
  return formatDate(date);
});
const maxDate = computed(() => formatDate(currentDate));
const startDate = ref(formatDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)));
const endDate = ref(formatDate(currentDate));

// 模拟数据
const subjectStats = ref([
  { id: 1, name: '数学', total: 320, correct: 280, rate: 87.5, trend: 5 },
  { id: 2, name: '语文', total: 280, correct: 245, rate: 87.5, trend: 2 },
  { id: 3, name: '英语', total: 350, correct: 290, rate: 82.9, trend: -1 },
  { id: 4, name: '物理', total: 200, correct: 165, rate: 82.5, trend: 8 },
  { id: 5, name: '化学', total: 180, correct: 145, rate: 80.6, trend: 3 },
  { id: 6, name: '生物', total: 150, correct: 120, rate: 80.0, trend: 0 }
]);

const questionTypes = ref([
  { id: 1, name: '选择题', count: 850, percentage: 50 },
  { id: 2, name: '填空题', count: 420, percentage: 24.7 },
  { id: 3, name: '简答题', count: 280, percentage: 16.5 },
  { id: 4, name: '计算题', count: 150, percentage: 8.8 }
]);

const efficiencyData = ref({
  avgAccuracy: 82.5,
  avgTimePerQuestion: 45,
  timeTrend: -5,
  progress: 12.5
});

const suggestions = ref([
  '继续保持数学和语文的学习状态，这两门科目表现优异',
  '英语科目需要加强练习，建议每天多做阅读理解',
  '物理科目进步明显，继续保持这样的学习方法',
  '建议增加选择题的答题速度，目前平均用时偏长',
  '可以适当增加模拟考试的频率，提升应试能力'
]);

// 计算属性
const totalQuestions = computed(() => {
  return subjectStats.value.reduce((sum, subject) => sum + subject.total, 0);
});

const correctQuestions = computed(() => {
  return subjectStats.value.reduce((sum, subject) => sum + subject.correct, 0);
});

const accuracyRate = computed(() => {
  const total = totalQuestions.value;
  const correct = correctQuestions.value;
  return total > 0 ? Math.round((correct / total) * 100) : 0;
});

const studyHours = computed(() => {
  // 模拟学习时长，基于做题数量估算
  const hours = (totalQuestions.value * 2.5) / 60; // 平均每题2.5分钟
  return hours.toFixed(1);
});

const sortedSubjects = computed(() => {
  const subjects = [...subjectStats.value];
  if (sortBy.value === 'name') {
    return subjects.sort((a, b) => a.name.localeCompare(b.name));
  } else {
    return subjects.sort((a, b) => b.rate - a.rate);
  }
});

// 方法
const goBack = () => {
  router.back();
};

const selectDateRange = (index) => {
  selectedRangeIndex.value = index;
  // 这里可以根据选择的时间范围更新统计数据
  updateCharts();
};

const getRangeDays = (index) => {
  const daysMap = [7, 30, 90, 180, 365];
  return daysMap[index] || 30;
};

const sortSubjects = () => {
  sortBy.value = sortBy.value === 'name' ? 'accuracy' : 'name';
};

const getSubjectIcon = (subjectName) => {
  const iconMap = {
    '数学': '🔢',
    '语文': '📚',
    '英语': '🌐',
    '物理': '⚛️',
    '化学': '🧪',
    '生物': '🧬'
  };
  return iconMap[subjectName] || '📝';
};

const getTrendClass = (trend) => {
  if (trend > 0) return 'up';
  if (trend < 0) return 'down';
  return 'stable';
};

const getTypeClass = (typeId) => {
  const classMap = {
    1: 'type-choice',
    2: 'type-fill',
    3: 'type-answer',
    4: 'type-calculate'
  };
  return classMap[typeId] || 'type-default';
};

const viewSubjectDetail = (subjectId) => {
  // 跳转到科目详情页面
  console.log('查看科目详情:', subjectId);
};

const exportReport = () => {
  showExportModal.value = true;
};

const performExport = () => {
  // 模拟导出操作
  showExportModal.value = false;
  console.log('导出学习报告，格式:', exportFormat.value);
  // 显示导出成功提示
  setTimeout(() => {
    alert('导出成功！');
  }, 1000);
};

const onStartDateChange = (e) => {
  startDate.value = e.detail.value;
};

const onEndDateChange = (e) => {
  endDate.value = e.detail.value;
};

const applyCustomDate = () => {
  showDatePicker.value = false;
  // 应用自定义日期范围，更新统计数据
  updateCharts();
};

const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// 更新图表
const updateCharts = () => {
  // 这里可以根据选择的时间范围更新图表数据
  // 实际项目中会调用图表库的方法更新图表
  console.log('更新图表数据');
};

// 初始化图表
const initCharts = () => {
  // 在实际项目中，这里会初始化图表
  console.log('初始化图表');
};

// 组件挂载时初始化
onMounted(() => {
  initCharts();
});

// 监听时间范围变化，更新图表
watch(selectedRangeIndex, () => {
  updateCharts();
});
</script>

<style scoped>
.statistics-container {
  background: #F5F7FA;
  min-height: 100vh;
  padding-bottom: 40rpx;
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
  width: 120rpx;
}

.back-btn,
.export-btn {
  font-size: 28rpx;
  color: #409EFF;
}

.nav-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
}

/* 统计概览 */
.overview-section {
  padding: 30rpx 20rpx;
}

.overview-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20rpx;
  padding: 30rpx;
  display: flex;
  justify-content: space-between;
}

.overview-item {
  text-align: center;
  flex: 1;
}

.overview-icon {
  display: block;
  font-size: 60rpx;
  margin-bottom: 20rpx;
}

.overview-value {
  display: block;
  font-size: 40rpx;
  font-weight: bold;
  color: #fff;
  margin-bottom: 10rpx;
}

.overview-label {
  display: block;
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.8);
}

/* 筛选区域 */
.filter-section {
  padding: 0 20rpx 20rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.date-filter {
  display: flex;
  gap: 15rpx;
  overflow-x: auto;
  flex: 1;
}

.date-range-btn {
  padding: 12rpx 30rpx;
  background: #fff;
  border-radius: 50rpx;
  font-size: 26rpx;
  color: #666;
  white-space: nowrap;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.date-range-btn.active {
  background: #409EFF;
  color: #fff;
}

.custom-date {
  font-size: 26rpx;
  color: #409EFF;
  white-space: nowrap;
}

/* 图表区域 */
.chart-section {
  background: #fff;
  margin: 20rpx;
  border-radius: 20rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
}

.chart-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.chart-subtitle {
  font-size: 24rpx;
  color: #909399;
}

.chart-container {
  position: relative;
  width: 100%;
  height: 300rpx;
}

/* 通用区块样式 */
.subject-section,
.question-type-section,
.efficiency-section,
.suggestion-section {
  background: #fff;
  margin: 20rpx;
  border-radius: 20rpx;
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

.section-action {
  font-size: 24rpx;
  color: #409EFF;
}

/* 科目统计 */
.subject-list {
  display: flex;
  flex-direction: column;
  gap: 25rpx;
}

.subject-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 25rpx;
  background: #F5F7FA;
  border-radius: 15rpx;
  transition: all 0.3s ease;
}

.subject-item:active {
  background: #E6F7FF;
}

.subject-left {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.subject-icon {
  width: 80rpx;
  height: 80rpx;
  background: #fff;
  border-radius: 15rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.subject-info {
  flex: 1;
}

.subject-name {
  display: block;
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 5rpx;
}

.subject-stats {
  display: block;
  font-size: 24rpx;
  color: #666;
}

.subject-right {
  text-align: right;
}

.subject-rate {
  display: block;
  font-size: 40rpx;
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 5rpx;
}

.subject-trend {
  display: block;
  font-size: 24rpx;
}

.subject-trend.up {
  color: #67C23A;
}

.subject-trend.down {
  color: #F56C6C;
}

.subject-trend.stable {
  color: #909399;
}

/* 题型分布 */
.question-type-list {
  display: flex;
  flex-direction: column;
  gap: 25rpx;
}

.question-type-item {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.question-type-name {
  width: 120rpx;
  font-size: 28rpx;
  color: #333;
}

.question-type-bar {
  flex: 1;
  height: 20rpx;
  background: #F5F7FA;
  border-radius: 10rpx;
  overflow: hidden;
}

.question-type-fill {
  height: 100%;
  border-radius: 10rpx;
}

.type-choice {
  background: #409EFF;
}

.type-fill {
  background: #67C23A;
}

.type-answer {
  background: #E6A23C;
}

.type-calculate {
  background: #F56C6C;
}

.question-type-value {
  width: 100rpx;
  text-align: right;
  font-size: 28rpx;
  color: #666;
}

/* 学习效率 */
.efficiency-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
}

.efficiency-card {
  background: #F5F7FA;
  padding: 30rpx 20rpx;
  border-radius: 15rpx;
  text-align: center;
}

.efficiency-icon {
  display: block;
  font-size: 60rpx;
  margin-bottom: 20rpx;
}

.efficiency-label {
  display: block;
  font-size: 24rpx;
  color: #666;
  margin-bottom: 10rpx;
}

.efficiency-value {
  display: block;
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 10rpx;
}

.efficiency-desc {
  display: block;
  font-size: 20rpx;
  color: #909399;
}

/* 学习建议 */
.suggestion-content {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.suggestion-item {
  display: block;
  font-size: 28rpx;
  color: #333;
  line-height: 1.6;
  padding-left: 40rpx;
  position: relative;
}

.suggestion-item::before {
  content: '';
  position: absolute;
  left: 10rpx;
  top: 25rpx;
  width: 10rpx;
  height: 10rpx;
  background: #409EFF;
  border-radius: 50%;
}

/* 日期选择器弹窗 */
.date-picker-overlay,
.export-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: flex-end;
  z-index: 999;
}

.date-picker-content,
.export-modal-content {
  background: #fff;
  border-radius: 20rpx 20rpx 0 0;
  width: 100%;
  max-height: 80vh;
  padding-bottom: 40rpx;
}

.date-picker-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  border-bottom: 2rpx solid #E6E6E6;
}

.date-picker-title,
.export-modal-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.date-picker-close {
  font-size: 40rpx;
  color: #909399;
}

.date-picker-body {
  padding: 30rpx;
}

.date-picker-label {
  display: block;
  font-size: 28rpx;
  color: #333;
  margin-bottom: 15rpx;
  margin-top: 20rpx;
}

.date-picker-value {
  padding: 20rpx;
  background: #F5F7FA;
  border-radius: 10rpx;
  font-size: 28rpx;
  color: #409EFF;
  text-align: center;
}

.date-picker-actions,
.export-modal-actions {
  display: flex;
  padding: 0 30rpx;
  gap: 20rpx;
}

.date-picker-btn,
.export-modal-btn {
  flex: 1;
  padding: 20rpx;
  border-radius: 10rpx;
  font-size: 28rpx;
}

.date-picker-btn.cancel,
.export-modal-btn.cancel {
  background: #F5F7FA;
  color: #666;
}

.date-picker-btn.confirm,
.export-modal-btn.confirm {
  background: #409EFF;
  color: #fff;
}

/* 导出弹窗 */
.export-modal-title {
  padding: 30rpx;
  text-align: center;
  border-bottom: 2rpx solid #E6E6E6;
}

.export-modal-desc {
  display: block;
  padding: 30rpx 30rpx 15rpx;
  font-size: 28rpx;
  color: #333;
}

.export-format-options {
  display: flex;
  gap: 30rpx;
  padding: 0 30rpx 30rpx;
}

.export-format-option {
  flex: 1;
  padding: 30rpx 20rpx;
  border: 2rpx solid #E6E6E6;
  border-radius: 15rpx;
  text-align: center;
}

.export-format-option.selected {
  border-color: #409EFF;
  background: #E6F7FF;
}

.export-format-icon {
  display: block;
  font-size: 60rpx;
  margin-bottom: 15rpx;
}

.export-format-name {
  display: block;
  font-size: 26rpx;
  color: #333;
}

/* 响应式调整 */
@media (max-width: 375px) {
  .overview-card {
    flex-wrap: wrap;
  }
  
  .overview-item {
    width: 50%;
    margin-bottom: 30rpx;
  }
  
  .efficiency-cards {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>