<template>
  <view class="tasks-container">
    <!-- 顶部导航栏 -->
    <view class="top-nav">
      <view class="nav-left">
        <text class="back-btn" @click="goBack">← 返回</text>
      </view>
      <view class="nav-title">今日任务</view>
      <view class="nav-right"></view>
    </view>
    
    <!-- 任务进度概览 -->
    <view class="overview-section">
      <view class="overview-card">
        <text class="overview-date">{{ currentDate }}</text>
        <view class="overview-stats">
          <view class="stat-item">
            <text class="stat-number">{{ completedTasks }}</text>
            <text class="stat-label">已完成</text>
          </view>
          <view class="stat-item">
            <text class="stat-number">{{ inProgressTasks }}</text>
            <text class="stat-label">进行中</text>
          </view>
          <view class="stat-item">
            <text class="stat-number">{{ pendingTasks }}</text>
            <text class="stat-label">待完成</text>
          </view>
          <view class="stat-item">
            <text class="stat-number">{{ totalTasks }}</text>
            <text class="stat-label">总任务</text>
          </view>
        </view>
        <view class="progress-bar">
          <view class="progress-fill" :style="{ width: taskCompletionPercentage + '%' }"></view>
        </view>
        <text class="progress-text">完成率：{{ taskCompletionPercentage }}%</text>
      </view>
    </view>
    
    <!-- 任务筛选 -->
    <view class="filter-section">
      <view class="filter-tabs">
        <view 
          class="filter-tab" 
          :class="{ active: currentFilter === 'all' }"
          @click="currentFilter = 'all'"
        >
          全部
        </view>
        <view 
          class="filter-tab" 
          :class="{ active: currentFilter === 'completed' }"
          @click="currentFilter = 'completed'"
        >
          已完成
        </view>
        <view 
          class="filter-tab" 
          :class="{ active: currentFilter === 'inProgress' }"
          @click="currentFilter = 'inProgress'"
        >
          进行中
        </view>
        <view 
          class="filter-tab" 
          :class="{ active: currentFilter === 'pending' }"
          @click="currentFilter = 'pending'"
        >
          待完成
        </view>
      </view>
    </view>
    
    <!-- 任务列表 -->
    <view class="tasks-section">
      <view 
        class="task-item" 
        v-for="task in filteredTasks" 
        :key="task.id"
        :class="getTaskStatusClass(task.status)"
      >
        <view class="task-checkbox" @click="toggleTaskStatus(task.id)">
          <text v-if="task.status === 'completed'" class="checkbox-icon">✓</text>
        </view>
        <view class="task-content">
          <view class="task-header">
            <text class="task-title">{{ task.title }}</text>
            <text class="task-priority" :class="getPriorityClass(task.priority)">
              {{ getPriorityText(task.priority) }}
            </text>
          </view>
          <text class="task-description">{{ task.description }}</text>
          <view class="task-meta">
            <text class="task-category">{{ task.category }}</text>
            <text class="task-time">{{ task.time }}</text>
          </view>
        </view>
        <view class="task-actions">
          <text class="action-btn" @click="editTask(task.id)">编辑</text>
        </view>
      </view>
      
      <!-- 空状态 -->
      <view v-if="filteredTasks.length === 0" class="empty-state">
        <text class="empty-icon">📝</text>
        <text class="empty-text">暂无任务</text>
        <button class="empty-btn" @click="addNewTask">添加新任务</button>
      </view>
    </view>
    
    <!-- 添加任务按钮 -->
    <view class="add-btn-container">
      <button class="add-btn" @click="addNewTask">+</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';

// 任务类型定义
interface Task {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'inProgress' | 'completed';
  time: string;
}

// 模拟数据 - 今日任务
const tasks = ref<Task[]>([
  {
    id: '1',
    title: '完成计算机网络章节练习',
    description: '完成TCP/IP协议相关的20道练习题',
    category: '计算机基础',
    priority: 'medium',
    status: 'completed',
    time: '09:00-10:00'
  },
  {
    id: '2',
    title: '复习前端面试题',
    description: '复习Vue组件通信和生命周期相关知识点',
    category: '前端开发',
    priority: 'high',
    status: 'inProgress',
    time: '10:30-12:00'
  },
  {
    id: '3',
    title: '练习算法题',
    description: '完成5道动态规划相关算法题',
    category: '算法',
    priority: 'medium',
    status: 'pending',
    time: '14:00-16:00'
  },
  {
    id: '4',
    title: '复习数据库知识点',
    description: '复习SQL优化和索引原理',
    category: '数据库',
    priority: 'low',
    status: 'pending',
    time: '16:30-17:30'
  },
  {
    id: '5',
    title: '进行模拟面试',
    description: '使用面试模式进行30分钟模拟面试',
    category: '面试准备',
    priority: 'high',
    status: 'pending',
    time: '19:00-19:30'
  },
  {
    id: '6',
    title: '整理错题集',
    description: '整理本周做错的题目，重点复习',
    category: '错题复习',
    priority: 'medium',
    status: 'pending',
    time: '19:30-20:30'
  }
]);

// 响应式数据
const currentFilter = ref('all');
const currentDate = ref('');

// 计算属性
const completedTasks = computed(() => {
  return tasks.value.filter(task => task.status === 'completed').length;
});

const inProgressTasks = computed(() => {
  return tasks.value.filter(task => task.status === 'inProgress').length;
});

const pendingTasks = computed(() => {
  return tasks.value.filter(task => task.status === 'pending').length;
});

const totalTasks = computed(() => {
  return tasks.value.length;
});

const taskCompletionPercentage = computed(() => {
  if (totalTasks.value === 0) return 0;
  return Math.round((completedTasks.value / totalTasks.value) * 100);
});

const filteredTasks = computed(() => {
  switch (currentFilter.value) {
    case 'completed':
      return tasks.value.filter(task => task.status === 'completed');
    case 'inProgress':
      return tasks.value.filter(task => task.status === 'inProgress');
    case 'pending':
      return tasks.value.filter(task => task.status === 'pending');
    default:
      return tasks.value;
  }
});

// 辅助方法
const getTaskStatusClass = (status: string) => {
  return {
    'completed': status === 'completed',
    'in-progress': status === 'inProgress',
    'pending': status === 'pending'
  };
};

const getPriorityClass = (priority: string) => {
  return {
    'priority-high': priority === 'high',
    'priority-medium': priority === 'medium',
    'priority-low': priority === 'low'
  };
};

const getPriorityText = (priority: string) => {
  const map: Record<string, string> = {
    'high': '高',
    'medium': '中',
    'low': '低'
  };
  return map[priority] || '';
};

// 切换任务状态
const toggleTaskStatus = (taskId: string) => {
  const task = tasks.value.find(t => t.id === taskId);
  if (task) {
    if (task.status === 'pending') {
      task.status = 'completed';
    } else if (task.status === 'completed') {
      task.status = 'pending';
    } else if (task.status === 'inProgress') {
      task.status = 'completed';
    }
  }
};

// 编辑任务
const editTask = (taskId: string) => {
  uni.showModal({
    title: '编辑任务',
    content: `编辑任务ID: ${taskId}`,
    showCancel: true
  });
};

// 添加新任务
const addNewTask = () => {
  uni.showModal({
    title: '添加任务',
    content: '功能开发中，敬请期待！',
    showCancel: false
  });
};

// 返回上一页
const goBack = () => {
  uni.navigateBack();
};

// 设置当前日期
const setCurrentDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
  const weekDay = weekDays[date.getDay()];
  currentDate.value = `${year}年${month}月${day}日 星期${weekDay}`;
};

// 页面加载时执行
onMounted(() => {
  setCurrentDate();
  console.log('今日任务页面加载完成');
});
</script>

<style scoped>
.tasks-container {
  min-height: 100vh;
  background-color: #f5f7fa;
  padding-bottom: 80px;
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

/* 任务进度概览 */
.overview-section {
  padding: 16px;
}

.overview-card {
  background-color: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.overview-date {
  display: block;
  font-size: 14px;
  color: #666;
  margin-bottom: 16px;
  text-align: center;
}

.overview-stats {
  display: flex;
  justify-content: space-around;
  margin-bottom: 16px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-number {
  font-size: 20px;
  font-weight: bold;
  color: #1890ff;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: #666;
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
  background-color: #52c41a;
  border-radius: 4px;
  transition: width 0.3s ease;
}

.progress-text {
  display: block;
  font-size: 14px;
  color: #666;
  text-align: center;
}

/* 任务筛选 */
.filter-section {
  padding: 0 16px 12px;
}

.filter-tabs {
  display: flex;
  background-color: #fff;
  border-radius: 8px;
  padding: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.filter-tab {
  flex: 1;
  text-align: center;
  padding: 8px 0;
  font-size: 14px;
  color: #666;
  border-radius: 6px;
}

.filter-tab.active {
  background-color: #1890ff;
  color: #fff;
}

/* 任务列表 */
.tasks-section {
  padding: 0 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.task-item {
  display: flex;
  background-color: #fff;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.task-checkbox {
  width: 24px;
  height: 24px;
  border: 2px solid #d9d9d9;
  border-radius: 50%;
  margin-right: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.task-checkbox:active {
  background-color: #f0f0f0;
}

.checkbox-icon {
  color: #52c41a;
  font-size: 16px;
  font-weight: bold;
}

.task-content {
  flex: 1;
}

.task-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.task-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  flex: 1;
}

.task-priority {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 12px;
  margin-left: 8px;
}

.priority-high {
  background-color: #fff1f0;
  color: #ff4d4f;
  border: 1px solid #ffccc7;
}

.priority-medium {
  background-color: #fff7e6;
  color: #fa8c16;
  border: 1px solid #ffd591;
}

.priority-low {
  background-color: #f6ffed;
  color: #52c41a;
  border: 1px solid #b7eb8f;
}

.task-description {
  display: block;
  font-size: 14px;
  color: #666;
  margin-bottom: 12px;
}

.task-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #999;
}

.task-actions {
  margin-left: 12px;
  display: flex;
  align-items: flex-start;
}

.action-btn {
  color: #1890ff;
  font-size: 14px;
}

/* 任务状态样式 */
.task-item.completed .task-title,
.task-item.completed .task-description {
  text-decoration: line-through;
  color: #999;
}

.task-item.completed .task-checkbox {
  background-color: #52c41a;
  border-color: #52c41a;
}

.task-item.in-progress .task-title {
  color: #fa8c16;
}

/* 空状态 */
.empty-state {
  background-color: #fff;
  border-radius: 12px;
  padding: 40px 20px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.empty-icon {
  display: block;
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-text {
  display: block;
  font-size: 16px;
  color: #999;
  margin-bottom: 20px;
}

.empty-btn {
  background-color: #1890ff;
  color: #fff;
}

/* 添加任务按钮 */
.add-btn-container {
  position: fixed;
  bottom: 30px;
  right: 20px;
  z-index: 100;
}

.add-btn {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background-color: #1890ff;
  color: #fff;
  font-size: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(24, 144, 255, 0.4);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .overview-stats {
    flex-wrap: wrap;
    gap: 8px;
  }
  
  .stat-item {
    flex: 1 1 calc(50% - 8px);
  }
  
  .task-item {
    flex-direction: column;
  }
  
  .task-actions {
    margin-left: 0;
    margin-top: 12px;
    justify-content: flex-end;
  }
}
</style>