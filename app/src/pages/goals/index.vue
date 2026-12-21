<template>
  <view class="goals-container">
    <!-- 顶部导航栏 -->
    <view class="top-nav">
      <view class="nav-left">
        <text class="back-btn" @click="navigateBack">←</text>
      </view>
      <view class="nav-center">
        <text class="page-title">学习目标</text>
      </view>
      <view class="nav-right">
        <text class="add-btn" @click="showAddGoalModal = true">+</text>
      </view>
    </view>
    
    <!-- 目标概览 -->
    <view class="goals-overview">
      <view class="overview-card">
        <view class="overview-header">
          <text class="overview-title">本月目标完成度</text>
          <text class="overview-percentage">{{ monthlyCompletionRate }}%</text>
        </view>
        <view class="progress-bar">
          <view 
            class="progress-fill" 
            :style="{ width: `${monthlyCompletionRate}%` }"
            :class="getProgressColor(monthlyCompletionRate)"
          ></view>
        </view>
        <view class="goal-stats">
          <text class="stat-item">
            <text class="stat-value">{{ activeGoals.length }}</text>
            <text class="stat-label">进行中</text>
          </text>
          <text class="stat-item">
            <text class="stat-value">{{ completedGoals.length }}</text>
            <text class="stat-label">已完成</text>
          </text>
          <text class="stat-item">
            <text class="stat-value">{{ failedGoals.length }}</text>
            <text class="stat-label">未达成</text>
          </text>
        </view>
      </view>
    </view>
    
    <!-- 目标分类标签 -->
    <view class="goal-categories">
      <scroll-view scroll-x="true" class="categories-scroll">
        <view 
          class="category-item" 
          :class="{ active: selectedCategory === 'all' }" 
          @click="selectedCategory = 'all'"
        >
          <text>全部</text>
        </view>
        <view 
          class="category-item" 
          :class="{ active: selectedCategory === 'active' }" 
          @click="selectedCategory = 'active'"
        >
          <text>进行中</text>
        </view>
        <view 
          class="category-item" 
          :class="{ active: selectedCategory === 'completed' }" 
          @click="selectedCategory = 'completed'"
        >
          <text>已完成</text>
        </view>
        <view 
          class="category-item" 
          :class="{ active: selectedCategory === 'failed' }" 
          @click="selectedCategory = 'failed'"
        >
          <text>未达成</text>
        </view>
        <view 
          class="category-item" 
          :class="{ active: selectedCategory === 'expired' }" 
          @click="selectedCategory = 'expired'"
        >
          <text>已过期</text>
        </view>
      </scroll-view>
    </view>
    
    <!-- 目标列表 -->
    <view class="goals-list">
      <view 
        class="goal-card" 
        v-for="goal in filteredGoals" 
        :key="goal.id"
        :class="getGoalStatusClass(goal)"
      >
        <view class="goal-header">
          <text class="goal-type" :class="getGoalTypeColor(goal.type)">
            {{ getGoalTypeName(goal.type) }}
          </text>
          <text class="goal-status" :class="getStatusColor(goal.status)">
            {{ getStatusText(goal.status) }}
          </text>
        </view>
        
        <view class="goal-content">
          <text class="goal-title">{{ goal.title }}</text>
          <text class="goal-description">{{ goal.description }}</text>
          
          <view class="goal-metrics">
            <view class="metric-item" v-if="goal.metricType === 'daily'">
              <text class="metric-label">每日目标</text>
              <text class="metric-value">
                <text class="current">{{ goal.currentValue }}</text>
                <text class="separator">/</text>
                <text class="target">{{ goal.targetValue }}</text>
                <text class="unit">{{ goal.unit }}</text>
              </text>
            </view>
            <view class="metric-item" v-else>
              <text class="metric-label">累计进度</text>
              <text class="metric-value">
                <text class="current">{{ goal.currentValue }}</text>
                <text class="separator">/</text>
                <text class="target">{{ goal.targetValue }}</text>
                <text class="unit">{{ goal.unit }}</text>
              </text>
            </view>
          </view>
          
          <view class="goal-progress">
            <view class="progress-bar">
              <view 
                class="progress-fill" 
                :style="{ width: `${goal.progress}%` }"
                :class="getProgressColor(goal.progress)"
              ></view>
            </view>
            <text class="progress-text">{{ goal.progress }}%</text>
          </view>
          
          <view class="goal-dates">
            <text class="date-item">
              <text class="date-label">开始:</text>
              <text class="date-value">{{ formatDate(goal.startDate) }}</text>
            </text>
            <text class="date-item" :class="{ expired: goal.isExpired }">
              <text class="date-label">截止:</text>
              <text class="date-value">{{ formatDate(goal.endDate) }}</text>
            </text>
          </view>
        </view>
        
        <view class="goal-actions">
          <button 
            class="action-btn update" 
            v-if="goal.status === 'active'"
            @click="updateGoalProgress(goal.id)"
          >
            更新进度
          </button>
          <button 
            class="action-btn edit" 
            v-if="goal.status === 'active'"
            @click="editGoal(goal.id)"
          >
            编辑目标
          </button>
          <button 
            class="action-btn view" 
            @click="viewGoalDetail(goal.id)"
          >
            查看详情
          </button>
          <button 
            class="action-btn delete" 
            @click="confirmDeleteGoal(goal.id)"
          >
            删除
          </button>
        </view>
      </view>
      
      <!-- 空状态 -->
      <view v-if="filteredGoals.length === 0" class="empty-state">
        <text class="empty-icon">🎯</text>
        <text class="empty-text">暂无学习目标</text>
        <text class="empty-subtext">点击右上角创建一个新的学习目标吧！</text>
      </view>
    </view>
    
    <!-- 添加目标弹窗 -->
    <view v-if="showAddGoalModal" class="modal-overlay">
      <view class="modal-content">
        <view class="modal-header">
          <text class="modal-title">{{ editingGoal ? '编辑目标' : '添加学习目标' }}</text>
          <text class="modal-close" @click="closeAddGoalModal">×</text>
        </view>
        
        <view class="modal-body">
          <view class="form-item">
            <text class="form-label">目标类型</text>
            <view class="type-selector">
              <view 
                class="type-option" 
                v-for="type in goalTypes" 
                :key="type.value"
                :class="{ active: newGoal.type === type.value }"
                @click="newGoal.type = type.value"
              >
                <text>{{ type.label }}</text>
              </view>
            </view>
          </view>
          
          <view class="form-item">
            <text class="form-label">目标名称</text>
            <input 
              class="form-input" 
              v-model="newGoal.title" 
              placeholder="请输入目标名称"
            />
          </view>
          
          <view class="form-item">
            <text class="form-label">目标描述</text>
            <textarea 
              class="form-textarea" 
              v-model="newGoal.description" 
              placeholder="请输入目标描述（可选）"
              :maxlength="-1"
            ></textarea>
          </view>
          
          <view class="form-item">
            <text class="form-label">目标类型</text>
            <view class="metric-type-selector">
              <view 
                class="type-option" 
                :class="{ active: newGoal.metricType === 'daily' }"
                @click="newGoal.metricType = 'daily'"
              >
                <text>每日目标</text>
              </view>
              <view 
                class="type-option" 
                :class="{ active: newGoal.metricType === 'total' }"
                @click="newGoal.metricType = 'total'"
              >
                <text>累计目标</text>
              </view>
            </view>
          </view>
          
          <view class="form-item">
            <text class="form-label">目标值</text>
            <view class="value-input-group">
              <input 
                class="value-input" 
                v-model.number="newGoal.targetValue" 
                type="number" 
                placeholder="目标数量"
              />
              <view class="unit-selector">
                <view 
                  class="unit-option" 
                  v-for="unit in units" 
                  :key="unit"
                  :class="{ active: newGoal.unit === unit }"
                  @click="newGoal.unit = unit"
                >
                  <text>{{ unit }}</text>
                </view>
              </view>
            </view>
          </view>
          
          <view class="form-item">
            <text class="form-label">开始日期</text>
            <picker mode="date" :value="newGoal.startDate" :start="today" :end="maxDate" @change="onStartDateChange">
              <view class="date-picker">
                <text>{{ newGoal.startDate || '请选择开始日期' }}</text>
              </view>
            </picker>
          </view>
          
          <view class="form-item">
            <text class="form-label">结束日期</text>
            <picker mode="date" :value="newGoal.endDate" :start="newGoal.startDate || today" :end="maxDate" @change="onEndDateChange">
              <view class="date-picker">
                <text>{{ newGoal.endDate || '请选择结束日期' }}</text>
              </view>
            </picker>
          </view>
        </view>
        
        <view class="modal-actions">
          <button class="cancel-btn" @click="closeAddGoalModal">取消</button>
          <button class="confirm-btn" @click="saveGoal">确定</button>
        </view>
      </view>
    </view>
    
    <!-- 更新进度弹窗 -->
    <view v-if="showUpdateProgressModal" class="modal-overlay">
      <view class="modal-content update-progress-modal">
        <view class="modal-header">
          <text class="modal-title">更新进度</text>
          <text class="modal-close" @click="showUpdateProgressModal = false">×</text>
        </view>
        
        <view class="modal-body">
          <text class="goal-title-preview">{{ updatingGoal.title }}</text>
          
          <view class="form-item">
            <text class="form-label">当前进度</text>
            <view class="value-input-group">
              <input 
                class="value-input" 
                v-model.number="updateValue" 
                type="number" 
                placeholder="当前数量"
              />
              <text class="unit-text">{{ updatingGoal.unit }}</text>
            </view>
          </view>
          
          <view class="current-progress">
            <text class="progress-text">
              目标：{{ updatingGoal.targetValue }} {{ updatingGoal.unit }}
            </text>
            <view class="progress-bar">
              <view 
                class="progress-fill" 
                :style="{ width: `${calculateProgress()}%` }"
                :class="getProgressColor(calculateProgress())"
              ></view>
            </view>
          </view>
          
          <view class="add-note" v-if="showNoteInput">
            <text class="form-label">添加笔记</text>
            <textarea 
              class="form-textarea" 
              v-model="progressNote" 
              placeholder="记录今天的学习心得..."
              :maxlength="-1"
            ></textarea>
          </view>
          
          <view class="options">
            <view class="option-item">
              <switch :checked="showNoteInput" @change="showNoteInput = $event.detail.value" />
              <text>添加学习笔记</text>
            </view>
          </view>
        </view>
        
        <view class="modal-actions">
          <button class="cancel-btn" @click="showUpdateProgressModal = false">取消</button>
          <button class="confirm-btn" @click="saveProgressUpdate">保存</button>
        </view>
      </view>
    </view>
    
    <!-- 删除确认弹窗 -->
    <view v-if="showDeleteConfirm" class="modal-overlay">
      <view class="modal-content confirm-modal">
        <text class="confirm-icon">⚠️</text>
        <text class="confirm-title">确认删除</text>
        <text class="confirm-message">
          确定要删除这个学习目标吗？此操作无法撤销。
        </text>
        <view class="modal-actions">
          <button class="cancel-btn" @click="showDeleteConfirm = false">取消</button>
          <button class="delete-btn" @click="deleteGoal">删除</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';

// 响应式数据
const selectedCategory = ref('all');
const showAddGoalModal = ref(false);
const showUpdateProgressModal = ref(false);
const showDeleteConfirm = ref(false);
const editingGoal = ref<number | false>(false);
const goalToDelete = ref<number | null>(null);

// 日期相关
const today = ref('');
const maxDate = ref('');

// 新目标表单数据
const newGoal = ref({
  type: 'study',
  title: '',
  description: '',
  metricType: 'daily',
  targetValue: 0,
  currentValue: 0,
  unit: '题',
  startDate: '',
  endDate: '',
  progress: 0,
  status: 'active' as 'active' | 'completed' | 'failed' | 'expired',
  lastUpdated: ''
});

// 进度更新相关
const updatingGoal = ref<any>(null);
const updateValue = ref(0);
const progressNote = ref('');
const showNoteInput = ref(false);

// 模拟数据 - 目标类型
const goalTypes = [
  { label: '学习', value: 'study' },
  { label: '练习', value: 'practice' },
  { label: '阅读', value: 'reading' },
  { label: '项目', value: 'project' },
  { label: '其他', value: 'other' }
];

// 单位选项
const units = ref(['题', '小时', '分钟', '章', '节', '个', '%']);

// 模拟学习目标数据
const goals = ref([
  {
    id: 1,
    type: 'study',
    title: '每日学习JavaScript',
    description: '学习JavaScript基础知识和高级特性',
    metricType: 'daily',
    targetValue: 2,
    currentValue: 1.5,
    unit: '小时',
    startDate: '2024-01-01',
    endDate: '2024-01-31',
    progress: 75,
    status: 'active',
    isExpired: false,
    lastUpdated: new Date().toISOString()
  },
  {
    id: 2,
    type: 'practice',
    title: '前端算法练习',
    description: '每天完成一定数量的算法题，提升编程能力',
    metricType: 'daily',
    targetValue: 5,
    currentValue: 3,
    unit: '题',
    startDate: '2024-01-01',
    endDate: '2024-01-31',
    progress: 60,
    status: 'active',
    isExpired: false,
    lastUpdated: new Date().toISOString()
  },
  {
    id: 3,
    type: 'reading',
    title: '阅读Vue源码解析',
    description: '深入学习Vue框架内部实现原理',
    metricType: 'total',
    targetValue: 12,
    currentValue: 8,
    unit: '章',
    startDate: '2023-12-15',
    endDate: '2024-01-15',
    progress: 67,
    status: 'active',
    isExpired: false
  },
  {
    id: 4,
    type: 'project',
    title: '完成个人博客项目',
    description: '使用Vue和Node.js开发个人博客系统',
    metricType: 'total',
    targetValue: 100,
    currentValue: 100,
    unit: '%',
    startDate: '2023-11-01',
    endDate: '2023-12-31',
    progress: 100,
    status: 'completed',
    isExpired: false
  },
  {
    id: 5,
    type: 'other',
    title: '每周健身三次',
    description: '保持身体健康，提高学习效率',
    metricType: 'daily',
    targetValue: 3,
    currentValue: 1,
    unit: '次',
    startDate: '2024-01-01',
    endDate: '2024-01-07',
    progress: 33,
    status: 'expired',
    isExpired: true
  },
  {
    id: 6,
    type: 'study',
    title: '掌握TypeScript',
    description: '学习TypeScript的核心特性和最佳实践',
    metricType: 'total',
    targetValue: 20,
    currentValue: 12,
    unit: '小时',
    startDate: '2023-12-01',
    endDate: '2023-12-25',
    progress: 60,
    status: 'failed',
    isExpired: true
  }
]);

// 计算属性
const activeGoals = computed(() => goals.value.filter(g => g.status === 'active'));
const completedGoals = computed(() => goals.value.filter(g => g.status === 'completed'));
const failedGoals = computed(() => goals.value.filter(g => g.status === 'failed'));
const expiredGoals = computed(() => goals.value.filter(g => g.status === 'expired'));

const monthlyCompletionRate = computed(() => {
  const monthlyGoals = goals.value.filter(g => {
    const goalEndDate = new Date(g.endDate);
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    return goalEndDate.getMonth() === currentMonth && goalEndDate.getFullYear() === currentYear;
  });
  
  if (monthlyGoals.length === 0) return 0;
  
  const completedCount = monthlyGoals.filter(g => g.status === 'completed').length;
  return Math.round((completedCount / monthlyGoals.length) * 100);
});

const filteredGoals = computed(() => {
  switch (selectedCategory.value) {
    case 'active':
      return activeGoals.value;
    case 'completed':
      return completedGoals.value;
    case 'failed':
      return failedGoals.value;
    case 'expired':
      return expiredGoals.value;
    default:
      return goals.value;
  }
});

// 方法
const navigateBack = () => {
  uni.navigateBack();
};

const closeAddGoalModal = () => {
  showAddGoalModal.value = false;
  resetNewGoalForm();
};

const resetNewGoalForm = () => {
  newGoal.value = {
    type: 'study',
    title: '',
    description: '',
    metricType: 'daily',
    targetValue: 0,
    currentValue: 0,
    unit: '题',
    startDate: today.value,
    endDate: '',
    progress: 0,
    status: 'active',
    lastUpdated: ''
  };
  editingGoal.value = false;
};

const getGoalTypeName = (type: string) => {
  const goalType = goalTypes.find(t => t.value === type);
  return goalType ? goalType.label : '其他';
};

const getGoalTypeColor = (type: string) => {
  const colorMap: { [key: string]: string } = {
    'study': 'study',
    'practice': 'practice',
    'reading': 'reading',
    'project': 'project',
    'other': 'other'
  };
  return colorMap[type] || 'other';
};

const getStatusText = (status: string) => {
  const statusMap: { [key: string]: string } = {
    'active': '进行中',
    'completed': '已完成',
    'failed': '未达成',
    'expired': '已过期'
  };
  return statusMap[status] || '未知';
};

const getStatusColor = (status: string) => {
  const colorMap: { [key: string]: string } = {
    'active': 'active',
    'completed': 'completed',
    'failed': 'failed',
    'expired': 'expired'
  };
  return colorMap[status] || '';
};

const getProgressColor = (progress: number) => {
  if (progress >= 80) return 'high';
  if (progress >= 50) return 'medium';
  return 'low';
};

const getGoalStatusClass = (goal: any) => {
  return `status-${goal.status}`;
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const onStartDateChange = (e: any) => {
  newGoal.value.startDate = e.detail.value;
};

const onEndDateChange = (e: any) => {
  newGoal.value.endDate = e.detail.value;
};

const saveGoal = () => {
  // 验证表单
  if (!newGoal.value.title.trim()) {
    uni.showToast({
      title: '请输入目标名称',
      icon: 'none'
    });
    return;
  }
  
  if (!newGoal.value.targetValue || newGoal.value.targetValue <= 0) {
    uni.showToast({
      title: '请输入有效的目标值',
      icon: 'none'
    });
    return;
  }
  
  if (!newGoal.value.startDate || !newGoal.value.endDate) {
    uni.showToast({
      title: '请选择日期范围',
      icon: 'none'
    });
    return;
  }
  
  if (new Date(newGoal.value.startDate) > new Date(newGoal.value.endDate)) {
    uni.showToast({
      title: '开始日期不能晚于结束日期',
      icon: 'none'
    });
    return;
  }
  
  if (editingGoal.value) {
    // 更新现有目标
    const index = goals.value.findIndex(g => g.id === editingGoal.value);
    if (index !== -1) {
      const updatedGoal = { 
        ...goals.value[index], 
        ...newGoal.value,
        progress: calculateProgressPercentage(newGoal.value.currentValue, newGoal.value.targetValue)
      };
      goals.value[index] = updatedGoal;
    }
    uni.showToast({
      title: '目标更新成功',
      icon: 'success'
    });
  } else {
    // 创建新目标
    const newGoalWithId = {
      ...newGoal.value,
      id: Date.now(),
      currentValue: 0,
      progress: 0,
      status: 'active' as const,
      isExpired: false,
      lastUpdated: new Date().toISOString()
    };
    goals.value.unshift(newGoalWithId);
    uni.showToast({
      title: '目标创建成功',
      icon: 'success'
    });
  }
  
  closeAddGoalModal();
};

const calculateProgressPercentage = (current: number, target: number) => {
  if (target <= 0) return 0;
  return Math.min(100, Math.round((current / target) * 100));
};

const updateGoalProgress = (goalId: number) => {
  const goal = goals.value.find(g => g.id === goalId);
  if (goal) {
    updatingGoal.value = { ...goal };
    updateValue.value = goal.currentValue;
    progressNote.value = '';
    showNoteInput.value = false;
    showUpdateProgressModal.value = true;
  }
};

const calculateProgress = () => {
  if (!updatingGoal.value || updatingGoal.value.targetValue <= 0) return 0;
  return Math.min(100, Math.round((updateValue.value / updatingGoal.value.targetValue) * 100));
};

const saveProgressUpdate = () => {
  if (!updatingGoal.value) return;
  
  const index = goals.value.findIndex(g => g.id === updatingGoal.value.id);
  if (index !== -1) {
    goals.value[index].currentValue = updateValue.value;
    goals.value[index].progress = calculateProgressPercentage(updateValue.value, goals.value[index].targetValue);
    goals.value[index].lastUpdated = new Date().toISOString();
    
    // 检查是否完成目标
    if (goals.value[index].progress >= 100 && goals.value[index].status === 'active') {
      goals.value[index].status = 'completed';
      uni.showToast({
        title: '恭喜！目标已完成',
        icon: 'success'
      });
    } else {
      uni.showToast({
        title: '进度更新成功',
        icon: 'success'
      });
    }
  }
  
  showUpdateProgressModal.value = false;
};

const viewGoalDetail = (goalId: number) => {
  const goal = goals.value.find(g => g.id === goalId);
  if (goal) {
    uni.showModal({
      title: '目标详情',
      content: `类型：${getGoalTypeName(goal.type)}\n状态：${getStatusText(goal.status)}\n标题：${goal.title}\n描述：${goal.description || '无'}\n进度：${goal.currentValue} ${goal.unit} / ${goal.targetValue} ${goal.unit} (${goal.progress}%)\n开始日期：${formatDate(goal.startDate)}\n结束日期：${formatDate(goal.endDate)}`,
      showCancel: false
    });
  }
};

const editGoal = (goalId: number) => {
  const goal = goals.value.find(g => g.id === goalId);
  if (goal) {
    editingGoal.value = goalId;
    newGoal.value = { ...goal };
    showAddGoalModal.value = true;
  }
};

const confirmDeleteGoal = (goalId: number) => {
  goalToDelete.value = goalId;
  showDeleteConfirm.value = true;
};

const deleteGoal = () => {
  if (goalToDelete.value !== null) {
    const index = goals.value.findIndex(g => g.id === goalToDelete.value);
    if (index !== -1) {
      goals.value.splice(index, 1);
      uni.showToast({
        title: '目标删除成功',
        icon: 'success'
      });
    }
  }
  showDeleteConfirm.value = false;
  goalToDelete.value = null;
};

// 每日自动重置进度（针对每日目标）
const resetDailyGoals = () => {
  const today = new Date();
  goals.value.forEach(goal => {
    if (goal.metricType === 'daily' && goal.status === 'active') {
      // 检查是否需要重置（日期变化）
      const lastUpdated = goal.lastUpdated ? new Date(goal.lastUpdated) : null;
      if (!lastUpdated || lastUpdated.toDateString() !== today.toDateString()) {
        goal.currentValue = 0;
        goal.progress = 0;
        goal.lastUpdated = today.toISOString();
      }
    }
  });
};

const initDates = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  today.value = `${year}-${month}-${day}`;
  
  // 设置最大日期为一年后
  const maxDateObj = new Date(now);
  maxDateObj.setFullYear(maxDateObj.getFullYear() + 1);
  const maxYear = maxDateObj.getFullYear();
  const maxMonth = (maxDateObj.getMonth() + 1).toString().padStart(2, '0');
  const maxDay = maxDateObj.getDate().toString().padStart(2, '0');
  maxDate.value = `${maxYear}-${maxMonth}-${maxDay}`;
  
  // 设置默认开始日期为今天
  newGoal.value.startDate = today.value;
};

// 检查目标是否过期
const checkGoalExpiration = () => {
  const now = new Date();
  goals.value.forEach(goal => {
    const endDate = new Date(goal.endDate);
    if (goal.status === 'active' && endDate < now) {
      goal.status = 'expired';
      goal.isExpired = true;
    }
  });
};

// 页面加载时执行
onMounted(() => {
  initDates();
  checkGoalExpiration();
  resetDailyGoals();
});
</script>

<style scoped>
/* 样式部分保持不变，只修复了上面提到的样式问题 */
.goals-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: #f5f7fa;
}

/* ... 其他样式保持不变 ... */

/* 修复单位选择器样式 */
.unit-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.unit-option {
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 12px;
  color: #666;
  background-color: #f0f0f0;
  border: 1px solid #f0f0f0;
}

.unit-option.active {
  background-color: #1890ff;
  color: #fff;
  border-color: #1890ff;
}

/* 修复表单输入组样式 */
.value-input-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .goal-stats {
    flex-direction: column;
    gap: 8px;
  }
  
  .stat-item {
    flex-direction: row;
    justify-content: space-between;
    width: 100%;
  }
  
  .goal-actions {
    flex-direction: column;
  }
  
  .value-input-group {
    flex-direction: column;
  }
  
  .unit-selector {
    justify-content: flex-start;
  }
  
  .modal-content {
    width: 100%;
    height: 100%;
    max-height: 100%;
    border-radius: 0;
  }
  
  .modal-actions {
    padding-bottom: env(safe-area-inset-bottom, 16px);
  }
}
</style>