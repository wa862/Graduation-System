<template>
  <view class="task-container">
    <!-- 顶部导航栏 -->
    <view class="top-nav">
      <view class="nav-left">
        <text class="back-btn" @click="goBack">← 返回</text>
      </view>
      <view class="nav-title">今日任务</view>
      <view class="nav-right">
        <text class="calendar-btn" @click="openCalendar">日历</text>
      </view>
    </view>

    <!-- 日期显示 -->
    <view class="date-section">
      <text class="current-date">{{ currentDateText }}</text>
      <text class="weekday">{{ weekdayText }}</text>
      <text class="task-summary">{{ todayTasks.length }}个任务，已完成{{ completedTaskCount }}个</text>
    </view>

    <!-- 今日概览 -->
    <view class="overview-card">
      <text class="overview-title">今日概览</text>
      <view class="overview-stats">
        <view class="stat-item">
          <text class="stat-icon">📚</text>
          <text class="stat-value">{{ totalStudyTime }}分钟</text>
          <text class="stat-label">预计学习时长</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-item">
          <text class="stat-icon">🎯</text>
          <text class="stat-value">{{ todayTasks.length }}</text>
          <text class="stat-label">今日任务</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-item">
          <text class="stat-icon">✅</text>
          <text class="stat-value">{{ completionRate }}%</text>
          <text class="stat-label">完成率</text>
        </view>
      </view>
    </view>

    <!-- 任务分类标签 -->
    <view class="task-tabs">
      <view 
        v-for="(tab, index) in taskTabs" 
        :key="index"
        class="tab-item"
        :class="{ active: activeTab === tab.value }"
        @click="switchTab(tab.value)"
      >
        <text class="tab-icon">{{ tab.icon }}</text>
        <text class="tab-name">{{ tab.name }}</text>
      </view>
    </view>

    <!-- 任务列表 -->
    <view class="tasks-section">
      <view class="section-header">
        <text class="section-title">{{ getTabTitle(activeTab) }}</text>
        <text class="add-task-btn" @click="addNewTask">+ 新增</text>
      </view>
      
      <view v-if="filteredTasks.length > 0" class="task-list">
        <view 
          v-for="(task, index) in filteredTasks" 
          :key="task.id"
          class="task-card"
          :class="{ 
            completed: task.status === 'completed',
            overdue: task.status === 'pending' && isOverdue(task)
          }"
        >
          <!-- 任务复选框 -->
          <view class="task-checkbox">
            <view 
              class="checkbox"
              :class="{ checked: task.status === 'completed' }"
              @click="toggleTaskStatus(task)"
            >
              <text v-if="task.status === 'completed'">✓</text>
            </view>
          </view>
          
          <!-- 任务内容 -->
          <view class="task-content" @click="editTask(task)">
            <!-- 任务标题和标签 -->
            <view class="task-header">
              <text class="task-title" :class="{ completed: task.status === 'completed' }">
                {{ task.title }}
              </text>
              <text 
                v-if="task.tag"
                class="task-tag"
                :style="{ backgroundColor: getTagColor(task.tag) }"
              >
                {{ task.tag }}
              </text>
            </view>
            
            <!-- 任务详情 -->
            <text class="task-description" v-if="task.description">
              {{ task.description }}
            </text>
            
            <!-- 任务元信息 -->
            <view class="task-meta">
              <view class="meta-item">
                <text class="meta-icon">⏰</text>
                <text class="meta-text">{{ formatTime(task.time) }}</text>
              </view>
              <view class="meta-item">
                <text class="meta-icon">📝</text>
                <text class="meta-text">{{ task.questions }}题</text>
              </view>
              <view class="meta-item" v-if="task.subject">
                <text class="meta-icon">{{ getSubjectIcon(task.subject) }}</text>
                <text class="meta-text">{{ task.subject }}</text>
              </view>
              <view class="meta-item">
                <text class="priority-icon" :class="task.priority">
                  {{ getPriorityIcon(task.priority) }}
                </text>
              </view>
            </view>
          </view>
        </view>
      </view>
      
      <view v-else class="empty-tasks">
        <text class="empty-icon">{{ getEmptyIcon() }}</text>
        <text class="empty-text">{{ getEmptyText() }}</text>
        <button class="create-task-btn" @click="addNewTask">
          创建新任务
        </button>
      </view>
    </view>

    <!-- 推荐任务 -->
    <view v-if="recommendedTasks.length > 0" class="recommended-section">
      <text class="section-title">推荐任务</text>
      <view class="recommended-list">
        <view 
          v-for="(task, index) in recommendedTasks" 
          :key="index"
          class="recommended-task"
        >
          <text class="task-title">{{ task.title }}</text>
          <text class="task-info">{{ task.subject }} · {{ task.questions }}题</text>
          <button class="add-recommended-btn" @click="addRecommendedTask(task)">
            添加
          </button>
        </view>
      </view>
    </view>

    <!-- 学习提醒设置 -->
    <view class="reminder-section">
      <text class="section-title">学习提醒</text>
      <view class="reminder-card">
        <switch v-model="reminderEnabled" color="#409EFF"></switch>
        <view class="reminder-time" v-if="reminderEnabled">
          <text class="time-label">提醒时间：</text>
          <picker mode="time" :value="reminderTime" @change="onReminderTimeChange">
            <text class="time-value">{{ reminderTime }}</text>
          </picker>
        </view>
      </view>
    </view>

    <!-- 任务操作弹窗 -->
    <view v-if="showTaskModal" class="modal-overlay" @click="closeTaskModal">
      <view class="modal-content" @click.stop>
        <text class="modal-title">{{ isEditing ? '编辑任务' : '新增任务' }}</text>
        
        <view class="modal-form">
          <view class="form-item">
            <text class="form-label">任务名称</text>
            <input 
              v-model="taskForm.title" 
              type="text" 
              class="form-input"
              placeholder="请输入任务名称"
            />
          </view>
          
          <view class="form-item">
            <text class="form-label">任务描述</text>
            <textarea 
              v-model="taskForm.description" 
              class="form-textarea"
              placeholder="请输入任务描述（可选）"
            ></textarea>
          </view>
          
          <view class="form-row">
            <view class="form-item half">
              <text class="form-label">科目</text>
              <picker 
                :range="availableSubjects" 
                v-model="taskForm.subjectIndex"
                @change="onSubjectChange"
              >
                <view class="form-picker">
                  {{ taskForm.subject || '选择科目' }}
                </view>
              </picker>
            </view>
            <view class="form-item half">
              <text class="form-label">题目数量</text>
              <input 
                v-model.number="taskForm.questions" 
                type="number" 
                class="form-input"
                placeholder="0"
              />
            </view>
          </view>
          
          <view class="form-row">
            <view class="form-item half">
              <text class="form-label">任务时间</text>
              <input 
                v-model="taskForm.time" 
                type="time" 
                class="form-input"
              />
            </view>
            <view class="form-item half">
              <text class="form-label">优先级</text>
              <picker 
                :range="priorityOptions" 
                :range-key="'name'"
                v-model="taskForm.priorityIndex"
                @change="onPriorityChange"
              >
                <view class="form-picker">
                  {{ getPriorityName(taskForm.priority) }}
                </view>
              </picker>
            </view>
          </view>
          
          <view class="form-item">
            <text class="form-label">任务标签</text>
            <view class="tag-options">
              <text 
                v-for="(tag, idx) in tagOptions" 
                :key="idx"
                class="tag-option"
                :class="{ active: taskForm.tag === tag }"
                :style="{ 
                  backgroundColor: taskForm.tag === tag ? getTagColor(tag) : '#F5F7FA',
                  color: taskForm.tag === tag ? '#fff' : '#666'
                }"
                @click="taskForm.tag = tag"
              >
                {{ tag }}
              </text>
              <text 
                class="tag-option add-tag"
                @click="showCustomTagInput = true"
              >
                + 自定义
              </text>
            </view>
          </view>
        </view>
        
        <view class="modal-actions">
          <button class="cancel-btn" @click="closeTaskModal">取消</button>
          <button class="confirm-btn" @click="saveTask">保存</button>
        </view>
      </view>
    </view>

    <!-- 自定义标签输入 -->
    <view v-if="showCustomTagInput" class="custom-tag-overlay" @click="showCustomTagInput = false">
      <view class="custom-tag-content" @click.stop>
        <text class="custom-tag-title">添加自定义标签</text>
        <input 
          v-model="customTag" 
          type="text" 
          class="custom-tag-input"
          placeholder="输入标签名称"
          maxlength="6"
        />
        <view class="custom-tag-actions">
          <button class="cancel-btn" @click="showCustomTagInput = false">取消</button>
          <button class="confirm-btn" @click="addCustomTag">确定</button>
        </view>
      </view>
    </view>

    <!-- 日历弹窗 -->
    <view v-if="showCalendarModal" class="calendar-overlay" @click="closeCalendar">
      <view class="calendar-content" @click.stop>
        <view class="calendar-header">
          <text class="calendar-title">选择日期</text>
          <text class="close-calendar" @click="closeCalendar">×</text>
        </view>
        <view class="calendar-body">
          <!-- 简化的日历视图 -->
          <view class="calendar-grid">
            <view class="calendar-weekday" v-for="day in weekDays" :key="day">
              <text>{{ day }}</text>
            </view>
            <view 
              v-for="(date, idx) in calendarDates" 
              :key="idx"
              class="calendar-date"
              :class="{ 
                current: date.isCurrent,
                selected: date.isSelected,
                other: !date.isCurrentMonth
              }"
              @click="selectCalendarDate(date)"
            >
              <text>{{ date.day }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

// 可用科目
const availableSubjects = ref(['数学', '英语', '物理', '化学', '生物', '语文', '历史', '地理', '政治']);

// 优先级选项
const priorityOptions = ref([
  { name: '高', value: 'high', icon: '🔴' },
  { name: '中', value: 'medium', icon: '🟡' },
  { name: '低', value: 'low', icon: '🔵' }
]);

// 标签选项
const tagOptions = ref(['复习', '预习', '练习', '考试', '实验', '阅读']);

// 任务分类标签
const taskTabs = ref([
  { name: '全部', value: 'all', icon: '📋' },
  { name: '待完成', value: 'pending', icon: '⏳' },
  { name: '已完成', value: 'completed', icon: '✅' },
  { name: '已逾期', value: 'overdue', icon: '❗' }
]);

// 星期
const weekDays = ref(['日', '一', '二', '三', '四', '五', '六']);

// 模拟今日任务数据
const todayTasks = ref([
  {
    id: 'task_001',
    title: '完成数学第三章练习题',
    description: '课本P125-130页的练习题1-15',
    time: '09:00',
    questions: 15,
    subject: '数学',
    priority: 'high',
    status: 'pending',
    tag: '练习',
    date: new Date().toISOString().split('T')[0]
  },
  {
    id: 'task_002',
    title: '背诵英语单词50个',
    description: '复习Unit 8的单词，准备听写',
    time: '14:00',
    questions: 50,
    subject: '英语',
    priority: 'medium',
    status: 'completed',
    tag: '复习',
    date: new Date().toISOString().split('T')[0]
  },
  {
    id: 'task_003',
    title: '物理实验报告',
    description: '完成力学实验的报告撰写',
    time: '16:30',
    questions: 0,
    subject: '物理',
    priority: 'high',
    status: 'pending',
    tag: '实验',
    date: new Date().toISOString().split('T')[0]
  },
  {
    id: 'task_004',
    title: '预习化学新章节',
    description: '预习第五章化学反应速率内容',
    time: '19:00',
    questions: 10,
    subject: '化学',
    priority: 'low',
    status: 'pending',
    tag: '预习',
    date: new Date().toISOString().split('T')[0]
  },
  {
    id: 'task_005',
    title: '历史期中考试复习',
    description: '复习中国近代史的重点事件',
    time: '20:00',
    questions: 20,
    subject: '历史',
    priority: 'medium',
    status: 'pending',
    tag: '复习',
    date: new Date().toISOString().split('T')[0]
  }
]);

// 推荐任务（模拟数据）
const recommendedTasks = ref([
  {
    title: '数学错题集整理',
    subject: '数学',
    questions: 20,
    description: '整理最近练习中的错题'
  },
  {
    title: '英语听力练习',
    subject: '英语',
    questions: 10,
    description: '提高听力理解能力'
  },
  {
    title: '物理公式记忆',
    subject: '物理',
    questions: 15,
    description: '记忆重要的物理公式'
  }
]);

// 响应式数据
const activeTab = ref('all');
const showTaskModal = ref(false);
const isEditing = ref(false);
const editingTaskIndex = ref(-1);
const showCustomTagInput = ref(false);
const customTag = ref('');
const showCalendarModal = ref(false);
const selectedDate = ref(new Date());
const reminderEnabled = ref(true);
const reminderTime = ref('20:00');

// 任务表单
const taskForm = ref({
  title: '',
  description: '',
  time: '09:00',
  questions: 10,
  subject: '',
  subjectIndex: 0,
  priority: 'medium',
  priorityIndex: 1,
  tag: '练习',
  date: new Date().toISOString().split('T')[0]
});

// 计算属性
const completedTaskCount = computed(() => {
  return todayTasks.value.filter(task => task.status === 'completed').length;
});

const completionRate = computed(() => {
  if (todayTasks.value.length === 0) return 0;
  return Math.round((completedTaskCount.value / todayTasks.value.length) * 100);
});

const totalStudyTime = computed(() => {
  // 简单估算：每题平均需要3分钟
  return todayTasks.value.reduce((total, task) => total + (task.questions * 3), 0);
});

const filteredTasks = computed(() => {
  switch (activeTab.value) {
    case 'pending':
      return todayTasks.value.filter(task => task.status === 'pending').sort((a, b) => {
        // 按优先级和时间排序
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
        return priorityDiff !== 0 ? priorityDiff : a.time.localeCompare(b.time);
      });
    case 'completed':
      return todayTasks.value.filter(task => task.status === 'completed');
    case 'overdue':
      return todayTasks.value.filter(task => task.status === 'pending' && isOverdue(task));
    default:
      return todayTasks.value.sort((a, b) => {
        // 未完成的排在前面，然后按优先级和时间排序
        if (a.status !== b.status) {
          return a.status === 'pending' ? -1 : 1;
        }
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
        return priorityDiff !== 0 ? priorityDiff : a.time.localeCompare(b.time);
      });
  }
});

const currentDateText = computed(() => {
  const date = new Date();
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
});

const weekdayText = computed(() => {
  const date = new Date();
  const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  return weekdays[date.getDay()];
});

// 生成日历日期数据
const calendarDates = computed(() => {
  const year = selectedDate.value.getFullYear();
  const month = selectedDate.value.getMonth();
  const today = new Date();
  const isCurrentMonth = today.getMonth() === month && today.getFullYear() === year;
  const currentDay = today.getDate();
  
  // 获取当月第一天是星期几
  const firstDay = new Date(year, month, 1).getDay();
  // 获取当月的总天数
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  const dates = [];
  
  // 添加上个月的日期
  const prevMonthDays = new Date(year, month, 0).getDate();
  for (let i = 0; i < firstDay; i++) {
    dates.push({
      day: prevMonthDays - firstDay + i + 1,
      isCurrentMonth: false,
      isCurrent: false,
      isSelected: false
    });
  }
  
  // 添加当月的日期
  for (let i = 1; i <= daysInMonth; i++) {
    dates.push({
      day: i,
      isCurrentMonth: true,
      isCurrent: isCurrentMonth && i === currentDay,
      isSelected: false
    });
  }
  
  // 添加下个月的日期，补满6行
  const remainingDays = 42 - dates.length;
  for (let i = 1; i <= remainingDays; i++) {
    dates.push({
      day: i,
      isCurrentMonth: false,
      isCurrent: false,
      isSelected: false
    });
  }
  
  return dates;
});

// 方法
const goBack = () => {
  router.back();
};

const switchTab = (tabValue) => {
  activeTab.value = tabValue;
};

const getTabTitle = (tabValue) => {
  const tab = taskTabs.value.find(t => t.value === tabValue);
  return tab ? tab.name : '全部';
};

const toggleTaskStatus = (task) => {
  task.status = task.status === 'completed' ? 'pending' : 'completed';
};

const isOverdue = (task) => {
  const now = new Date();
  const [hours, minutes] = task.time.split(':').map(Number);
  const taskTime = new Date(now);
  taskTime.setHours(hours, minutes, 0, 0);
  
  return task.status === 'pending' && now > taskTime;
};

const formatTime = (timeString) => {
  return timeString;
};

const getSubjectIcon = (subject) => {
  const iconMap = {
    '数学': '📐',
    '英语': '🔤',
    '物理': '⚡',
    '化学': '🧪',
    '生物': '🌿',
    '语文': '📚',
    '历史': '🏛️',
    '地理': '🌍',
    '政治': '⚖️'
  };
  return iconMap[subject] || '📝';
};

const getPriorityIcon = (priority) => {
  const priorityOpt = priorityOptions.value.find(p => p.value === priority);
  return priorityOpt ? priorityOpt.icon : '⚪';
};

const getPriorityName = (priority) => {
  const priorityOpt = priorityOptions.value.find(p => p.value === priority);
  return priorityOpt ? priorityOpt.name : '中';
};

const getTagColor = (tag) => {
  const colorMap = {
    '复习': '#409EFF',
    '预习': '#67C23A',
    '练习': '#E6A23C',
    '考试': '#F56C6C',
    '实验': '#909399',
    '阅读': '#C0C4CC'
  };
  return colorMap[tag] || '#409EFF';
};

const getEmptyIcon = () => {
  switch (activeTab.value) {
    case 'pending':
      return '🎉';
    case 'completed':
      return '📝';
    case 'overdue':
      return '✨';
    default:
      return '📅';
  }
};

const getEmptyText = () => {
  switch (activeTab.value) {
    case 'pending':
      return '今日任务已全部完成！';
    case 'completed':
      return '还没有完成的任务';
    case 'overdue':
      return '没有逾期任务';
    default:
      return '还没有添加任务';
  }
};

const addNewTask = () => {
  isEditing.value = false;
  editingTaskIndex.value = -1;
  taskForm.value = {
    title: '',
    description: '',
    time: '09:00',
    questions: 10,
    subject: '',
    subjectIndex: 0,
    priority: 'medium',
    priorityIndex: 1,
    tag: '练习',
    date: new Date().toISOString().split('T')[0]
  };
  showTaskModal.value = true;
};

const editTask = (task) => {
  isEditing.value = true;
  editingTaskIndex.value = todayTasks.value.findIndex(t => t.id === task.id);
  taskForm.value = {
    title: task.title,
    description: task.description || '',
    time: task.time,
    questions: task.questions,
    subject: task.subject || '',
    subjectIndex: task.subject ? availableSubjects.value.indexOf(task.subject) : 0,
    priority: task.priority,
    priorityIndex: priorityOptions.value.findIndex(p => p.value === task.priority),
    tag: task.tag || '练习',
    date: task.date
  };
  showTaskModal.value = true;
};

const saveTask = () => {
  // 简单验证
  if (!taskForm.value.title || !taskForm.value.subject) {
    console.log('请填写必要信息');
    return;
  }
  
  const taskData = {
    ...taskForm.value,
    status: 'pending'
  };
  
  if (isEditing.value && editingTaskIndex.value >= 0) {
    // 保留原有的ID和状态
    taskData.id = todayTasks.value[editingTaskIndex.value].id;
    taskData.status = todayTasks.value[editingTaskIndex.value].status;
    todayTasks.value[editingTaskIndex.value] = taskData;
  } else {
    taskData.id = `task_${Date.now()}`;
    todayTasks.value.push(taskData);
  }
  
  closeTaskModal();
};

const closeTaskModal = () => {
  showTaskModal.value = false;
  // 重置表单
  taskForm.value = {
    title: '',
    description: '',
    time: '09:00',
    questions: 10,
    subject: '',
    subjectIndex: 0,
    priority: 'medium',
    priorityIndex: 1,
    tag: '练习',
    date: new Date().toISOString().split('T')[0]
  };
};

const addCustomTag = () => {
  if (customTag.value && !tagOptions.value.includes(customTag.value)) {
    tagOptions.value.push(customTag.value);
    taskForm.value.tag = customTag.value;
  }
  showCustomTagInput.value = false;
  customTag.value = '';
};

const addRecommendedTask = (task) => {
  const newTask = {
    id: `task_${Date.now()}`,
    title: task.title,
    description: task.description,
    time: '00:00',
    questions: task.questions,
    subject: task.subject,
    priority: 'medium',
    status: 'pending',
    tag: '练习',
    date: new Date().toISOString().split('T')[0]
  };
  
  todayTasks.value.push(newTask);
};

const openCalendar = () => {
  showCalendarModal.value = true;
};

const closeCalendar = () => {
  showCalendarModal.value = false;
};

const selectCalendarDate = (date) => {
  // 处理日期选择
  console.log('选择日期:', date);
  closeCalendar();
};

const onSubjectChange = () => {
  taskForm.value.subject = availableSubjects.value[taskForm.value.subjectIndex];
};

const onPriorityChange = () => {
  taskForm.value.priority = priorityOptions.value[taskForm.value.priorityIndex].value;
};

const onReminderTimeChange = (e) => {
  reminderTime.value = e.detail.value;
};

// 组件挂载时从本地存储加载数据
onMounted(() => {
  const savedTasks = uni.getStorageSync('todayTasks');
  if (savedTasks) {
    try {
      const parsedTasks = JSON.parse(savedTasks);
      // 只加载今天的任务
      const today = new Date().toISOString().split('T')[0];
      todayTasks.value = parsedTasks.filter(task => task.date === today);
    } catch (e) {
      console.error('Failed to load tasks:', e);
    }
  }
  
  // 保存任务到本地存储的逻辑
  watch(todayTasks, (newTasks) => {
    uni.setStorageSync('todayTasks', JSON.stringify(newTasks));
  }, { deep: true });
});
</script>

<style scoped>
.task-container {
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
  width: 100rpx;
}

.back-btn,
.calendar-btn {
  font-size: 28rpx;
  color: #409EFF;
}

.nav-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
}

/* 日期显示 */
.date-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 40rpx 30rpx;
  color: #fff;
  text-align: center;
}

.current-date {
  display: block;
  font-size: 36rpx;
  font-weight: bold;
  margin-bottom: 10rpx;
}

.weekday {
  display: block;
  font-size: 28rpx;
  opacity: 0.9;
  margin-bottom: 15rpx;
}

.task-summary {
  display: block;
  font-size: 24rpx;
  opacity: 0.8;
  background: rgba(255, 255, 255, 0.2);
  padding: 10rpx 20rpx;
  border-radius: 50rpx;
  inline-size: fit-content;
  margin: 0 auto;
}

/* 概览卡片 */
.overview-card {
  background: #fff;
  margin: 20rpx;
  padding: 30rpx;
  border-radius: 15rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.overview-title {
  display: block;
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
}

.overview-stats {
  display: flex;
  justify-content: space-around;
}

.stat-item {
  text-align: center;
  flex: 1;
}

.stat-icon {
  display: block;
  font-size: 48rpx;
  margin-bottom: 10rpx;
}

.stat-value {
  display: block;
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 5rpx;
}

.stat-label {
  display: block;
  font-size: 22rpx;
  color: #666;
}

.stat-divider {
  width: 2rpx;
  background: #E6E6E6;
}

/* 任务标签页 */
.task-tabs {
  display: flex;
  background: #fff;
  margin: 0 20rpx;
  border-radius: 15rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 20rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.tab-item.active {
  background: #ECF5FF;
  color: #409EFF;
}

.tab-icon {
  font-size: 36rpx;
  margin-bottom: 5rpx;
}

.tab-name {
  font-size: 22rpx;
  font-weight: bold;
}

/* 通用样式 */
.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
  padding: 0 20rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
  padding: 0 20rpx;
}

.add-task-btn {
  font-size: 26rpx;
  color: #409EFF;
}

/* 任务列表 */
.tasks-section {
  margin: 30rpx 0;
}

.task-list {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
  padding: 0 20rpx;
}

.task-card {
  background: #fff;
  display: flex;
  padding: 25rpx;
  border-radius: 15rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
  position: relative;
}

.task-card.completed {
  background: #F0F9FF;
  opacity: 0.8;
}

.task-card.overdue {
  border-left: 8rpx solid #F56C6C;
}

.task-checkbox {
  margin-right: 20rpx;
  display: flex;
  align-items: flex-start;
  padding-top: 5rpx;
}

.checkbox {
  width: 40rpx;
  height: 40rpx;
  border: 3rpx solid #409EFF;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 24rpx;
}

.checkbox.checked {
  background: #409EFF;
}

.task-content {
  flex: 1;
}

.task-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 10rpx;
}

.task-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  flex: 1;
  margin-right: 15rpx;
}

.task-title.completed {
  text-decoration: line-through;
  color: #909399;
}

.task-tag {
  padding: 5rpx 15rpx;
  border-radius: 50rpx;
  font-size: 20rpx;
  color: #fff;
  white-space: nowrap;
}

.task-description {
  display: block;
  font-size: 24rpx;
  color: #666;
  line-height: 1.4;
  margin-bottom: 15rpx;
}

.task-meta {
  display: flex;
  gap: 20rpx;
  align-items: center;
}

.meta-item {
  display: flex;
  align-items: center;
  font-size: 22rpx;
  color: #909399;
}

.meta-icon {
  margin-right: 5rpx;
  font-size: 24rpx;
}

.priority-icon {
  font-size: 24rpx;
}

.priority-icon.high {
  color: #F56C6C;
}

.priority-icon.medium {
  color: #E6A23C;
}

.priority-icon.low {
  color: #409EFF;
}

.empty-tasks {
  background: #fff;
  margin: 0 20rpx;
  padding: 60rpx 30rpx;
  text-align: center;
  border-radius: 15rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.empty-icon {
  display: block;
  font-size: 80rpx;
  margin-bottom: 20rpx;
}

.empty-text {
  display: block;
  font-size: 28rpx;
  color: #666;
  margin-bottom: 30rpx;
}

.create-task-btn {
  background: #409EFF;
  color: #fff;
  border: none;
  border-radius: 50rpx;
  padding: 20rpx 40rpx;
  font-size: 26rpx;
}

/* 推荐任务 */
.recommended-section {
  margin: 30rpx 0;
}

.recommended-list {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
  padding: 0 20rpx;
}

.recommended-task {
  background: #fff;
  padding: 25rpx;
  border-radius: 15rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.task-info {
  display: block;
  font-size: 22rpx;
  color: #909399;
  margin-top: 5rpx;
}

.add-recommended-btn {
  background: #ECF5FF;
  color: #409EFF;
  border: none;
  border-radius: 50rpx;
  padding: 10rpx 30rpx;
  font-size: 24rpx;
}

/* 学习提醒 */
.reminder-section {
  margin: 30rpx 0;
}

.reminder-card {
  background: #fff;
  margin: 0 20rpx;
  padding: 30rpx;
  border-radius: 15rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.reminder-time {
  display: flex;
  align-items: center;
}

.time-label {
  font-size: 26rpx;
  color: #666;
  margin-right: 10rpx;
}

.time-value {
  font-size: 26rpx;
  color: #409EFF;
  border-bottom: 2rpx solid #409EFF;
  padding-bottom: 5rpx;
}

/* 弹窗样式 */
.modal-overlay,
.custom-tag-overlay,
.calendar-overlay {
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

.modal-content,
.custom-tag-content,
.calendar-content {
  background: #fff;
  border-radius: 20rpx;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
  padding: 40rpx;
}

.modal-title,
.custom-tag-title {
  display: block;
  text-align: center;
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 30rpx;
}

.modal-form {
  margin-bottom: 30rpx;
}

.form-row {
  display: flex;
  gap: 20rpx;
  margin-bottom: 25rpx;
}

.form-item {
  margin-bottom: 25rpx;
}

.form-item.half {
  flex: 1;
  margin-bottom: 0;
}

.form-label {
  display: block;
  font-size: 26rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 10rpx;
}

.form-input,
.form-textarea {
  width: 100%;
  padding: 20rpx;
  border: 2rpx solid #E6E6E6;
  border-radius: 10rpx;
  font-size: 26rpx;
}

.form-textarea {
  height: 120rpx;
  resize: none;
}

.form-picker {
  padding: 20rpx;
  border: 2rpx solid #E6E6E6;
  border-radius: 10rpx;
  font-size: 26rpx;
  color: #666;
}

.tag-options {
  display: flex;
  flex-wrap: wrap;
  gap: 15rpx;
}

.tag-option {
  padding: 10rpx 25rpx;
  border-radius: 50rpx;
  font-size: 24rpx;
  color: #666;
  background: #F5F7FA;
}

.tag-option.add-tag {
  border: 2rpx dashed #409EFF;
  background: #fff;
  color: #409EFF;
}

.modal-actions,
.custom-tag-actions {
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

/* 自定义标签 */
.custom-tag-input {
  width: 100%;
  padding: 20rpx;
  border: 2rpx solid #E6E6E6;
  border-radius: 10rpx;
  font-size: 26rpx;
  margin-bottom: 30rpx;
}

/* 日历样式 */
.calendar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
}

.calendar-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.close-calendar {
  font-size: 40rpx;
  color: #909399;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 10rpx;
}

.calendar-weekday {
  text-align: center;
  padding: 20rpx 0;
  font-size: 24rpx;
  color: #666;
  font-weight: bold;
}

.calendar-date {
  text-align: center;
  padding: 20rpx 0;
  font-size: 24rpx;
  color: #333;
  border-radius: 10rpx;
}

.calendar-date.current {
  background: #ECF5FF;
  color: #409EFF;
  font-weight: bold;
}

.calendar-date.selected {
  background: #409EFF;
  color: #fff;
}

.calendar-date.other {
  color: #C0C4CC;
}

/* 响应式调整 */
@media (max-width: 375px) {
  .overview-stats {
    flex-direction: column;
  }
  
  .stat-divider {
    display: none;
  }
  
  .form-row {
    flex-direction: column;
    gap: 0;
  }
  
  .form-item.half {
    margin-bottom: 25rpx;
  }
}
</style>