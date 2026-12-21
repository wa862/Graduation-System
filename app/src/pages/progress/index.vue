<template>
  <view class="progress-container">
    <!-- 顶部导航栏 -->
    <view class="top-nav">
      <view class="nav-left">
        <text class="back-btn" @click="navigateBack">←</text>
      </view>
      <view class="nav-center">
        <text class="page-title">学习进度</text>
      </view>
      <view class="nav-right">
        <text class="filter-btn" @click="toggleFilter">筛选</text>
      </view>
    </view>
    
    <!-- 学习概览 -->
    <view class="learning-overview">
      <view class="overview-header">
        <text class="overview-title">学习概览</text>
        <text class="overview-period">{{ selectedPeriodText }}</text>
      </view>
      
      <view class="stats-grid">
        <view class="stat-card">
          <text class="stat-value">{{ overviewStats.totalDays }}</text>
          <text class="stat-label">学习天数</text>
          <text class="stat-change" :class="{ positive: overviewStats.totalDaysChange > 0 }">
            {{ overviewStats.totalDaysChange > 0 ? '+' : '' }}{{ overviewStats.totalDaysChange }}天
          </text>
        </view>
        <view class="stat-card">
          <text class="stat-value">{{ overviewStats.totalHours }}</text>
          <text class="stat-label">学习时长</text>
          <text class="stat-change" :class="{ positive: overviewStats.totalHoursChange > 0 }">
            {{ overviewStats.totalHoursChange > 0 ? '+' : '' }}{{ overviewStats.totalHoursChange }}小时
          </text>
        </view>
        <view class="stat-card">
          <text class="stat-value">{{ overviewStats.totalQuestions }}</text>
          <text class="stat-label">题目总数</text>
          <text class="stat-change" :class="{ positive: overviewStats.totalQuestionsChange > 0 }">
            {{ overviewStats.totalQuestionsChange > 0 ? '+' : '' }}{{ overviewStats.totalQuestionsChange }}题
          </text>
        </view>
        <view class="stat-card">
          <text class="stat-value">{{ overviewStats.correctRate }}%</text>
          <text class="stat-label">正确率</text>
          <text class="stat-change" :class="{ positive: overviewStats.correctRateChange > 0 }">
            {{ overviewStats.correctRateChange > 0 ? '+' : '' }}{{ overviewStats.correctRateChange }}%
          </text>
        </view>
      </view>
    </view>
    
    <!-- 筛选面板 -->
    <view v-if="showFilterPanel" class="filter-panel">
      <view class="filter-section">
        <text class="filter-title">选择时间范围</text>
        <view class="period-options">
          <view 
            class="period-option" 
            :class="{ active: selectedPeriod === 'week' }" 
            @click="selectedPeriod = 'week'"
          >
            <text>本周</text>
          </view>
          <view 
            class="period-option" 
            :class="{ active: selectedPeriod === 'month' }" 
            @click="selectedPeriod = 'month'"
          >
            <text>本月</text>
          </view>
          <view 
            class="period-option" 
            :class="{ active: selectedPeriod === 'quarter' }" 
            @click="selectedPeriod = 'quarter'"
          >
            <text>近三个月</text>
          </view>
          <view 
            class="period-option" 
            :class="{ active: selectedPeriod === 'all' }" 
            @click="selectedPeriod = 'all'"
          >
            <text>全部</text>
          </view>
        </view>
      </view>
      
      <view class="filter-section">
        <text class="filter-title">选择科目</text>
        <view class="subject-options">
          <view 
            class="subject-option" 
            v-for="subject in availableSubjects" 
            :key="subject.value"
            :class="{ active: selectedSubjects.includes(subject.value) }"
            @click="toggleSubject(subject.value)"
          >
            <text>{{ subject.label }}</text>
          </view>
        </view>
      </view>
      
      <view class="filter-actions">
        <button class="reset-btn" @click="resetFilter">重置</button>
        <button class="apply-btn" @click="applyFilter">确定</button>
      </view>
    </view>
    
    <!-- 学习趋势 -->
    <view class="learning-trend">
      <view class="section-header">
        <text class="section-title">学习趋势</text>
        <text class="section-subtitle">最近{{ trendData.length }}天的学习情况</text>
      </view>
      
      <scroll-view class="trend-chart" scroll-x="true">
        <view class="chart-container">
          <view 
            class="chart-bar" 
            v-for="(day, index) in trendData" 
            :key="index"
          >
            <view class="bar-wrapper">
              <view class="bar" :style="{ height: `${day.height}%` }"></view>
              <text class="bar-value">{{ day.hours }}</text>
            </view>
            <text class="bar-label">{{ day.date }}</text>
          </view>
        </view>
      </scroll-view>
    </view>
    
    <!-- 科目进度 -->
    <view class="subject-progress">
      <view class="section-header">
        <text class="section-title">科目进度</text>
        <text class="view-all" @click="viewAllSubjects">查看全部 →</text>
      </view>
      
      <scroll-view class="subject-list" scroll-y="true">
        <view 
          class="subject-item" 
          v-for="subject in subjectProgress" 
          :key="subject.id"
          @click="viewSubjectDetail(subject.id)"
        >
          <view class="subject-header">
            <view class="subject-info">
              <view class="subject-icon" :style="{ backgroundColor: subject.color }"></view>
              <view class="subject-meta">
                <text class="subject-name">{{ subject.name }}</text>
                <text class="subject-stats">
                  已学习 {{ subject.completedCount }}/{{ subject.totalCount }} 题
                </text>
              </view>
            </view>
            <text class="subject-percentage">{{ subject.completionRate }}%</text>
          </view>
          
          <view class="progress-bar">
            <view 
              class="progress-fill" 
              :style="{ 
                width: `${subject.completionRate}%`,
                backgroundColor: subject.color 
              }"
            ></view>
          </view>
          
          <view class="subject-footer">
            <text class="correct-rate">正确率: {{ subject.correctRate }}%</text>
            <text class="last-study">
              最近学习: {{ formatLastStudyTime(subject.lastStudyTime) }}
            </text>
          </view>
        </view>
      </scroll-view>
    </view>
    
    <!-- 学习目标 -->
    <view class="learning-goals">
      <view class="section-header">
        <text class="section-title">学习目标</text>
        <text class="add-goal" @click="addNewGoal">+ 新增目标</text>
      </view>
      
      <view class="goals-container">
        <view 
          class="goal-item" 
          v-for="goal in activeGoals" 
          :key="goal.id"
          :class="{ completed: goal.isCompleted }"
        >
          <view class="goal-check">
            <view 
              class="check-circle" 
              :class="{ checked: goal.isCompleted }"
              @click="toggleGoalStatus(goal.id)"
            >
              <text v-if="goal.isCompleted">✓</text>
            </view>
          </view>
          
          <view class="goal-content">
            <text class="goal-title" :class="{ completed: goal.isCompleted }">
              {{ goal.title }}
            </text>
            <text class="goal-progress">
              {{ goal.current }}/{{ goal.target }} {{ goal.unit }}
            </text>
          </view>
          
          <view class="goal-progress-mini">
            <view class="mini-progress">
              <view 
                class="mini-progress-fill" 
                :style="{ width: `${goal.progress}%` }"
              ></view>
            </view>
            <text class="goal-days">{{ goal.remainingDays }}天</text>
          </view>
        </view>
        
        <view v-if="activeGoals.length === 0" class="no-goals">
          <text class="empty-text">还没有设置学习目标</text>
          <text class="empty-hint">添加学习目标来跟踪你的学习进度</text>
        </view>
      </view>
    </view>
    
    <!-- 成就徽章 -->
    <view class="achievements">
      <view class="section-header">
        <text class="section-title">成就徽章</text>
        <text class="view-all-achievements" @click="viewAllAchievements">查看全部 →</text>
      </view>
      
      <view class="achievements-grid">
        <view 
          class="achievement-item" 
          v-for="achievement in recentAchievements" 
          :key="achievement.id"
          :class="{ locked: !achievement.unlocked }"
          @click="viewAchievementDetail(achievement.id)"
        >
          <view class="achievement-icon" :class="{ locked: !achievement.unlocked }">
            <text>{{ achievement.icon }}</text>
          </view>
          <text class="achievement-title">{{ achievement.title }}</text>
          <text class="achievement-date" v-if="achievement.unlocked">
            {{ formatDate(achievement.unlockDate) }}
          </text>
          <text class="achievement-lock" v-else>未解锁</text>
        </view>
      </view>
    </view>
    
    <!-- 添加目标弹窗 -->
    <view v-if="showGoalModal" class="modal-overlay">
      <view class="modal-content">
        <text class="modal-title">新增学习目标</text>
        <view class="modal-body">
          <view class="form-group">
            <text class="form-label">目标名称</text>
            <input type="text" v-model="newGoal.title" placeholder="例如：完成100道JavaScript题目" />
          </view>
          <view class="form-group">
            <text class="form-label">目标数值</text>
            <view class="number-input">
              <input type="number" v-model="newGoal.target" placeholder="目标数量" />
              <select v-model="newGoal.unit">
                <option value="题">题</option>
                <option value="小时">小时</option>
                <option value="天">天</option>
              </select>
            </view>
          </view>
          <view class="form-group">
            <text class="form-label">目标期限</text>
            <input type="date" v-model="newGoal.deadline" />
          </view>
        </view>
        <view class="modal-actions">
          <button class="cancel-modal-btn" @click="showGoalModal = false">取消</button>
          <button class="confirm-modal-btn" @click="saveNewGoal">确定</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';

// 可用科目列表
const availableSubjects = [
  { id: 1, label: 'JavaScript', value: 'javascript', color: '#f7df1e' },
  { id: 2, label: 'CSS', value: 'css', color: '#1572b6' },
  { id: 3, label: 'HTML', value: 'html', color: '#e34c26' },
  { id: 4, label: 'React', value: 'react', color: '#61dafb' },
  { id: 5, label: 'Vue', value: 'vue', color: '#4fc08d' },
  { id: 6, label: 'TypeScript', value: 'typescript', color: '#3178c6' }
];

// 模拟学习概览数据
const mockOverviewStats = {
  totalDays: 45,
  totalDaysChange: 7,
  totalHours: 128,
  totalHoursChange: 12,
  totalQuestions: 860,
  totalQuestionsChange: 120,
  correctRate: 78,
  correctRateChange: 3
};

// 模拟学习趋势数据
const generateTrendData = () => {
  const data = [];
  const today = new Date();
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const day = date.getDate();
    const hours = Math.floor(Math.random() * 4) + 1; // 1-5小时
    
    data.push({
      date: `${day}日`,
      hours: hours,
      height: (hours / 5) * 100 // 归一化到0-100%
    });
  }
  
  return data;
};

// 模拟科目进度数据
const mockSubjectProgress = [
  {
    id: 1,
    name: 'JavaScript',
    color: '#f7df1e',
    totalCount: 300,
    completedCount: 210,
    completionRate: 70,
    correctRate: 82,
    lastStudyTime: new Date(Date.now() - 86400000) // 昨天
  },
  {
    id: 2,
    name: 'CSS',
    color: '#1572b6',
    totalCount: 200,
    completedCount: 140,
    completionRate: 70,
    correctRate: 76,
    lastStudyTime: new Date(Date.now() - 172800000) // 前天
  },
  {
    id: 3,
    name: 'HTML',
    color: '#e34c26',
    totalCount: 100,
    completedCount: 95,
    completionRate: 95,
    correctRate: 92,
    lastStudyTime: new Date(Date.now() - 604800000) // 7天前
  },
  {
    id: 4,
    name: 'React',
    color: '#61dafb',
    totalCount: 200,
    completedCount: 80,
    completionRate: 40,
    correctRate: 71,
    lastStudyTime: new Date() // 今天
  }
];

// 模拟学习目标数据
const mockActiveGoals = [
  {
    id: 1,
    title: '每日刷题30分钟',
    target: 7,
    current: 4,
    unit: '天',
    progress: 57,
    remainingDays: 3,
    isCompleted: false,
    deadline: new Date(Date.now() + 3 * 86400000)
  },
  {
    id: 2,
    title: '完成React基础练习',
    target: 100,
    current: 80,
    unit: '题',
    progress: 80,
    remainingDays: 5,
    isCompleted: false,
    deadline: new Date(Date.now() + 5 * 86400000)
  },
  {
    id: 3,
    title: '每周学习15小时',
    target: 15,
    current: 12,
    unit: '小时',
    progress: 80,
    remainingDays: 2,
    isCompleted: false,
    deadline: new Date(Date.now() + 2 * 86400000)
  }
];

// 模拟成就徽章数据
const mockAchievements = [
  {
    id: 1,
    title: '学习达人',
    icon: '🏆',
    unlocked: true,
    unlockDate: new Date(Date.now() - 7 * 86400000)
  },
  {
    id: 2,
    title: '正确率100%',
    icon: '💯',
    unlocked: true,
    unlockDate: new Date(Date.now() - 2 * 86400000)
  },
  {
    id: 3,
    title: '连续学习7天',
    icon: '🔥',
    unlocked: true,
    unlockDate: new Date()
  },
  {
    id: 4,
    title: 'JavaScript大师',
    icon: '👑',
    unlocked: false,
    unlockDate: null
  }
];

// 响应式数据
const selectedPeriod = ref('week');
const selectedSubjects = ref<string[]>(['javascript', 'css', 'html', 'react', 'vue', 'typescript']);
const showFilterPanel = ref(false);
const overviewStats = ref(mockOverviewStats);
const trendData = ref(generateTrendData());
const subjectProgress = ref(mockSubjectProgress);
const activeGoals = ref(mockActiveGoals);
const recentAchievements = ref(mockAchievements);
const showGoalModal = ref(false);

// 新增目标数据
const newGoal = ref({
  title: '',
  target: 0,
  current: 0,
  unit: '题',
  deadline: ''
});

// 计算属性
const selectedPeriodText = computed(() => {
  const periodMap: { [key: string]: string } = {
    'week': '本周',
    'month': '本月',
    'quarter': '近三个月',
    'all': '全部'
  };
  return periodMap[selectedPeriod.value] || selectedPeriod.value;
});

// 方法
const navigateBack = () => {
  uni.navigateBack();
};

const toggleFilter = () => {
  showFilterPanel.value = !showFilterPanel.value;
};

const toggleSubject = (subjectValue: string) => {
  const index = selectedSubjects.value.indexOf(subjectValue);
  if (index > -1) {
    selectedSubjects.value.splice(index, 1);
  } else {
    selectedSubjects.value.push(subjectValue);
  }
};

const resetFilter = () => {
  selectedPeriod.value = 'week';
  selectedSubjects.value = ['javascript', 'css', 'html', 'react', 'vue', 'typescript'];
};

const applyFilter = () => {
  showFilterPanel.value = false;
  // 这里可以根据筛选条件重新加载数据
  console.log('应用筛选条件:', { period: selectedPeriod.value, subjects: selectedSubjects.value });
};

const viewAllSubjects = () => {
  // 跳转到全部科目页面
  console.log('查看全部科目');
};

const viewSubjectDetail = (subjectId: number) => {
  // 跳转到科目详情页面
  console.log('查看科目详情:', subjectId);
};

const formatLastStudyTime = (time: Date) => {
  const now = new Date();
  const studyTime = new Date(time);
  const diffDays = Math.floor((now.getTime() - studyTime.getTime()) / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    return '今天';
  } else if (diffDays === 1) {
    return '昨天';
  } else if (diffDays < 7) {
    return `${diffDays}天前`;
  } else {
    return `${studyTime.getMonth() + 1}月${studyTime.getDate()}日`;
  }
};

const addNewGoal = () => {
  showGoalModal.value = true;
  // 重置表单
  newGoal.value = {
    title: '',
    target: 0,
    current: 0,
    unit: '题',
    deadline: ''
  };
};

const saveNewGoal = () => {
  if (!newGoal.value.title || !newGoal.value.target || !newGoal.value.deadline) {
    uni.showToast({
      title: '请填写完整信息',
      icon: 'none'
    });
    return;
  }
  
  // 计算剩余天数
  const deadlineDate = new Date(newGoal.value.deadline);
  const now = new Date();
  const remainingDays = Math.ceil((deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  
  // 添加新目标
  const goal = {
    id: Date.now(),
    title: newGoal.value.title,
    target: newGoal.value.target,
    current: newGoal.value.current,
    unit: newGoal.value.unit,
    progress: 0,
    remainingDays: remainingDays > 0 ? remainingDays : 0,
    isCompleted: false,
    deadline: deadlineDate
  };
  
  activeGoals.value.unshift(goal);
  showGoalModal.value = false;
};

const toggleGoalStatus = (goalId: number) => {
  const goal = activeGoals.value.find(g => g.id === goalId);
  if (goal) {
    goal.isCompleted = !goal.isCompleted;
  }
};

const formatDate = (date: Date) => {
  const d = new Date(date);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
};

const viewAllAchievements = () => {
  // 跳转到全部成就页面
  console.log('查看全部成就');
};

const viewAchievementDetail = (achievementId: number) => {
  // 查看成就详情
  console.log('查看成就详情:', achievementId);
};

// 页面加载时执行
onMounted(() => {
  // 这里可以从后端加载真实数据
  console.log('学习进度页面加载完成');
});
</script>

<style scoped>
.progress-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: #f5f7fa;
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

.back-btn {
  font-size: 20px;
  color: #1890ff;
}

.page-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.filter-btn {
  font-size: 16px;
  color: #1890ff;
}

/* 学习概览 */
.learning-overview {
  background-color: #fff;
  padding: 16px;
  border-bottom: 1px solid #e8e8e8;
}

.overview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.overview-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.overview-period {
  font-size: 14px;
  color: #999;
  padding: 4px 8px;
  background-color: #f0f0f0;
  border-radius: 4px;
}

.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.stat-card {
  background-color: #fafafa;
  border-radius: 8px;
  padding: 16px;
  text-align: center;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
}

.stat-change {
  font-size: 12px;
  color: #ff4d4f;
}

.stat-change.positive {
  color: #52c41a;
}

/* 筛选面板 */
.filter-panel {
  background-color: #fff;
  padding: 16px;
  border-bottom: 1px solid #e8e8e8;
}

.filter-section {
  margin-bottom: 20px;
}

.filter-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 12px;
  display: block;
}

.period-options,
.subject-options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.period-option,
.subject-option {
  padding: 8px 16px;
  border: 1px solid #d9d9d9;
  border-radius: 20px;
  font-size: 14px;
  color: #666;
}

.period-option.active,
.subject-option.active {
  background-color: #1890ff;
  color: #fff;
  border-color: #1890ff;
}

.filter-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
}

.reset-btn,
.apply-btn {
  flex: 1;
  padding: 12px;
  border-radius: 8px;
  font-size: 16px;
}

.reset-btn {
  background-color: #fff;
  color: #666;
  border: 1px solid #d9d9d9;
}

.apply-btn {
  background-color: #1890ff;
  color: #fff;
}

/* 学习趋势 */
.learning-trend {
  background-color: #fff;
  padding: 16px;
  margin-top: 12px;
  border-bottom: 1px solid #e8e8e8;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.section-subtitle,
.view-all,
.view-all-achievements,
.add-goal {
  font-size: 14px;
  color: #1890ff;
}

.trend-chart {
  height: 180px;
}

.chart-container {
  display: flex;
  align-items: flex-end;
  height: 140px;
  padding-right: 16px;
}

.chart-bar {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.bar-wrapper {
  flex: 1;
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  gap: 4px;
}

.bar {
  width: 32px;
  background: linear-gradient(to top, #1890ff, #69c0ff);
  border-radius: 4px 4px 0 0;
  transition: height 0.3s ease;
}

.bar-value {
  font-size: 14px;
  font-weight: bold;
  color: #1890ff;
}

.bar-label {
  font-size: 12px;
  color: #999;
}

/* 科目进度 */
.subject-progress {
  background-color: #fff;
  padding: 16px;
  margin-top: 12px;
  flex: 1;
}

.subject-list {
  max-height: 300px;
}

.subject-item {
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}

.subject-item:last-child {
  border-bottom: none;
}

.subject-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.subject-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.subject-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
}

.subject-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.subject-name {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.subject-stats {
  font-size: 13px;
  color: #666;
}

.subject-percentage {
  font-size: 18px;
  font-weight: bold;
  color: #1890ff;
}

.progress-bar {
  height: 8px;
  background-color: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.subject-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.correct-rate {
  font-size: 13px;
  color: #52c41a;
}

.last-study {
  font-size: 13px;
  color: #999;
}

/* 学习目标 */
.learning-goals {
  background-color: #fff;
  padding: 16px;
  margin-top: 12px;
}

.goals-container {
  padding: 8px 0;
}

.goal-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background-color: #fafafa;
  border-radius: 8px;
  margin-bottom: 12px;
}

.goal-item.completed {
  background-color: #f6ffed;
}

.goal-check {
  flex-shrink: 0;
}

.check-circle {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid #d9d9d9;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fff;
}

.check-circle.checked {
  background-color: #52c41a;
  border-color: #52c41a;
  color: #fff;
}

.goal-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.goal-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.goal-title.completed {
  text-decoration: line-through;
  color: #999;
}

.goal-progress {
  font-size: 13px;
  color: #666;
}

.goal-progress-mini {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  flex-shrink: 0;
  min-width: 60px;
}

.mini-progress {
  width: 40px;
  height: 4px;
  background-color: #f0f0f0;
  border-radius: 2px;
  overflow: hidden;
}

.mini-progress-fill {
  height: 100%;
  background-color: #1890ff;
  border-radius: 2px;
}

.goal-days {
  font-size: 12px;
  color: #999;
}

.no-goals {
  text-align: center;
  padding: 40px 20px;
}

.empty-text {
  font-size: 16px;
  color: #333;
  margin-bottom: 8px;
}

.empty-hint {
  font-size: 14px;
  color: #999;
}

/* 成就徽章 */
.achievements {
  background-color: #fff;
  padding: 16px;
  margin-top: 12px;
  margin-bottom: 20px;
}

.achievements-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.achievement-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;
}

.achievement-icon {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ffa940, #ff7a45);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
}

.achievement-icon.locked {
  background-color: #f0f0f0;
  filter: grayscale(1);
}

.achievement-title {
  font-size: 14px;
  font-weight: bold;
  color: #333;
}

.achievement-date {
  font-size: 12px;
  color: #999;
}

.achievement-lock {
  font-size: 12px;
  color: #ff4d4f;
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
  z-index: 9999;
}

.modal-content {
  width: 85%;
  max-width: 400px;
  background-color: #fff;
  border-radius: 12px;
  padding: 24px;
}

.modal-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 20px;
  text-align: center;
}

.modal-body {
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 16px;
}

.form-label {
  display: block;
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.form-group input,
.form-group select {
  width: 100%;
  padding: 12px;
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  font-size: 15px;
  color: #333;
}

.number-input {
  display: flex;
  gap: 8px;
}

.number-input input {
  flex: 1;
}

.number-input select {
  min-width: 80px;
}

.modal-actions {
  display: flex;
  gap: 12px;
}

.cancel-modal-btn,
.confirm-modal-btn {
  flex: 1;
  padding: 12px;
  border-radius: 8px;
  font-size: 16px;
}

.cancel-modal-btn {
  background-color: #fff;
  color: #666;
  border: 1px solid #d9d9d9;
}

.confirm-modal-btn {
  background-color: #1890ff;
  color: #fff;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .achievements-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .subject-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .subject-footer {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
  
  .goal-item {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .goal-progress-mini {
    align-items: flex-start;
    width: 100%;
  }
  
  .mini-progress {
    width: 100%;
  }
}
</style>