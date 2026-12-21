<template>
  <view class="tasks-container">
    <!-- 顶部导航栏 -->
    <view class="top-nav">
      <view class="nav-left">
        <text class="back-btn" @click="navigateBack">←</text>
      </view>
      <view class="nav-center">
        <text class="page-title">今日任务</text>
      </view>
      <view class="nav-right">
        <text class="date-display">{{ currentDate }}</text>
      </view>
    </view>
    
    <!-- 今日概览 -->
    <view class="today-overview">
      <view class="overview-card">
        <text class="overview-label">待完成</text>
        <text class="overview-number" :class="{ warning: remainingTasks > 3 }">
          {{ remainingTasks }}
        </text>
        <text class="overview-unit">项</text>
      </view>
      <view class="overview-card">
        <text class="overview-label">已完成</text>
        <text class="overview-number success">{{ completedTasks }}</text>
        <text class="overview-unit">项</text>
      </view>
      <view class="overview-card">
        <text class="overview-label">学习时长</text>
        <text class="overview-number">{{ totalStudyHours }}</text>
        <text class="overview-unit">小时</text>
      </view>
      <view class="overview-card">
        <text class="overview-label">完成率</text>
        <text class="overview-number" :class="{ success: completionRate >= 80 }">
          {{ completionRate }}%
        </text>
      </view>
    </view>
    
    <!-- 任务提醒 -->
    <view class="reminders-section">
      <view class="section-header">
        <text class="section-title">任务提醒</text>
        <text class="toggle-reminder" @click="toggleReminder">
          {{ isReminderEnabled ? '关闭提醒' : '开启提醒' }}
        </text>
      </view>
      
      <view v-if="isReminderEnabled" class="reminder-card">
        <view class="reminder-content">
          <text class="reminder-icon">⏰</text>
          <view class="reminder-text">
            <text class="reminder-title">{{ nextReminder.title }}</text>
            <text class="reminder-time">
              下次提醒: {{ formatReminderTime(nextReminder.time) }}
            </text>
          </view>
        </view>
        <text class="reminder-btn" @click="viewReminderSettings">设置</text>
      </view>
      
      <view v-else class="no-reminder">
        <text class="no-reminder-text">提醒已关闭</text>
        <text class="no-reminder-hint">开启提醒帮助你按时完成学习计划</text>
      </view>
    </view>
    
    <!-- 任务列表 -->
    <view class="tasks-section">
      <view class="section-header">
        <text class="section-title">今日任务列表</text>
        <text class="sort-btn" @click="toggleSort">
          {{ sortBy === 'priority' ? '按时间' : '按优先级' }}
        </text>
      </view>
      
      <scroll-view class="tasks-list" scroll-y="true">
        <!-- 学习任务 -->
        <view class="task-category">
          <text class="category-title">学习任务</text>
          <view 
            class="task-item" 
            v-for="task in learningTasks" 
            :key="task.id"
            :class="{ 
              completed: task.status === 'completed',
              overdue: task.status === 'overdue' && task.status !== 'completed'
            }"
          >
            <view class="task-left">
              <view 
                class="task-check" 
                :class="{ 
                  completed: task.status === 'completed',
                  priority: getPriorityClass(task.priority)
                }"
                @click="toggleTaskStatus(task.id)"
              >
                <text v-if="task.status === 'completed'">✓</text>
              </view>
              
              <view class="task-content">
                <view class="task-header">
                  <text 
                    class="task-title" 
                    :class="{ 
                      completed: task.status === 'completed',
                      overdue: task.status === 'overdue' && task.status !== 'completed'
                    }"
                  >
                    {{ task.title }}
                  </text>
                  <text class="task-subject" :style="{ backgroundColor: task.subjectColor }">
                    {{ task.subject }}
                  </text>
                </view>
                
                <view class="task-meta">
                  <text class="task-time">⏰ {{ task.time }}</text>
                  <text class="task-duration">📚 {{ task.duration }}</text>
                  <text class="task-difficulty" :class="{ [task.difficulty]: true }">
                    {{ task.difficulty === 'easy' ? '简单' : task.difficulty === 'medium' ? '中等' : '困难' }}
                  </text>
                </view>
                
                <view class="task-progress">
                  <view class="progress-bar">
                    <view 
                      class="progress-fill" 
                      :style="{ width: `${task.progress}%` }"
                    ></view>
                  </view>
                  <text class="progress-text">{{ task.progress }}%</text>
                </view>
              </view>
            </view>
            
            <view class="task-right">
              <view class="priority-indicator" :class="getPriorityClass(task.priority)"></view>
            </view>
          </view>
        </view>
        
        <!-- 练习任务 -->
        <view class="task-category">
          <text class="category-title">练习任务</text>
          <view 
            class="task-item" 
            v-for="task in practiceTasks" 
            :key="task.id"
            :class="{ 
              completed: task.status === 'completed',
              overdue: task.status === 'overdue' && task.status !== 'completed'
            }"
          >
            <view class="task-left">
              <view 
                class="task-check" 
                :class="{ 
                  completed: task.status === 'completed',
                  priority: getPriorityClass(task.priority)
                }"
                @click="toggleTaskStatus(task.id)"
              >
                <text v-if="task.status === 'completed'">✓</text>
              </view>
              
              <view class="task-content">
                <view class="task-header">
                  <text 
                    class="task-title" 
                    :class="{ 
                      completed: task.status === 'completed',
                      overdue: task.status === 'overdue' && task.status !== 'completed'
                    }"
                  >
                    {{ task.title }}
                  </text>
                  <text class="task-subject" :style="{ backgroundColor: task.subjectColor }">
                    {{ task.subject }}
                  </text>
                </view>
                
                <view class="task-meta">
                  <text class="task-time">⏰ {{ task.time }}</text>
                  <text class="task-questions">📝 {{ task.questionCount }}题</text>
                  <text class="task-difficulty" :class="{ [task.difficulty]: true }">
                    {{ task.difficulty === 'easy' ? '简单' : task.difficulty === 'medium' ? '中等' : '困难' }}
                  </text>
                </view>
                
                <view class="task-progress">
                  <view class="progress-bar">
                    <view 
                      class="progress-fill" 
                      :style="{ width: `${task.progress}%` }"
                    ></view>
                  </view>
                  <text class="progress-text">{{ task.progress }}%</text>
                </view>
              </view>
            </view>
            
            <view class="task-right">
              <view class="priority-indicator" :class="getPriorityClass(task.priority)"></view>
            </view>
          </view>
        </view>
        
        <!-- 复习任务 -->
        <view class="task-category">
          <text class="category-title">复习任务</text>
          <view 
            class="task-item" 
            v-for="task in reviewTasks" 
            :key="task.id"
            :class="{ 
              completed: task.status === 'completed',
              overdue: task.status === 'overdue' && task.status !== 'completed'
            }"
          >
            <view class="task-left">
              <view 
                class="task-check" 
                :class="{ 
                  completed: task.status === 'completed',
                  priority: getPriorityClass(task.priority)
                }"
                @click="toggleTaskStatus(task.id)"
              >
                <text v-if="task.status === 'completed'">✓</text>
              </view>
              
              <view class="task-content">
                <view class="task-header">
                  <text 
                    class="task-title" 
                    :class="{ 
                      completed: task.status === 'completed',
                      overdue: task.status === 'overdue' && task.status !== 'completed'
                    }"
                  >
                    {{ task.title }}
                  </text>
                  <text class="task-subject" :style="{ backgroundColor: task.subjectColor }">
                    {{ task.subject }}
                  </text>
                </view>
                
                <view class="task-meta">
                  <text class="task-time">⏰ {{ task.time }}</text>
                  <text class="task-review-type">🔄 {{ task.reviewType }}</text>
                  <text class="task-questions">📝 {{ task.questionCount }}题</text>
                </view>
                
                <view class="task-progress">
                  <view class="progress-bar">
                    <view 
                      class="progress-fill" 
                      :style="{ width: `${task.progress}%` }"
                    ></view>
                  </view>
                  <text class="progress-text">{{ task.progress }}%</text>
                </view>
              </view>
            </view>
            
            <view class="task-right">
              <view class="priority-indicator" :class="getPriorityClass(task.priority)"></view>
            </view>
          </view>
        </view>
        
        <!-- 空状态 -->
        <view v-if="allTasks.length === 0" class="empty-tasks">
          <!-- 图片已删除 -->
          <text class="empty-text">今日暂无任务</text>
          <text class="empty-hint">快去添加新的学习任务吧</text>
        </view>
      </scroll-view>
    </view>
    
    <!-- 底部操作栏 -->
    <view class="bottom-actions">
      <view class="action-buttons">
        <button class="add-task-btn" @click="showAddTaskModal('learning')">
          <text class="btn-icon">📚</text>
          <text>学习任务</text>
        </button>
        <button class="add-task-btn" @click="showAddTaskModal('practice')">
          <text class="btn-icon">📝</text>
          <text>练习任务</text>
        </button>
        <button class="add-task-btn" @click="showAddTaskModal('review')">
          <text class="btn-icon">🔄</text>
          <text>复习任务</text>
        </button>
      </view>
      <button class="complete-all-btn" @click="completeAllTasks" :disabled="remainingTasks === 0">
        完成全部
      </button>
    </view>
    
    <!-- 添加任务弹窗 -->
    <view v-if="showAddModal" class="modal-overlay">
      <view class="modal-content">
        <text class="modal-title">添加{{ taskTypeText }}任务</text>
        <view class="modal-body">
          <view class="form-group">
            <text class="form-label">任务名称</text>
            <input type="text" v-model="newTask.title" placeholder="例如：学习JavaScript基础" />
          </view>
          
          <view class="form-group">
            <text class="form-label">所属科目</text>
            <view class="subject-options">
              <view 
                class="subject-option" 
                v-for="subject in availableSubjects" 
                :key="subject.id"
                :class="{ active: newTask.subject === subject.label }"
                @click="newTask.subject = subject.label; newTask.subjectColor = subject.color"
              >
                <text>{{ subject.label }}</text>
              </view>
            </view>
          </view>
          
          <view class="form-group">
            <text class="form-label">完成时间</text>
            <input type="time" v-model="newTask.time" />
          </view>
          
          <template v-if="newTask.type === 'learning'">
            <view class="form-group">
              <text class="form-label">学习时长</text>
              <view class="duration-input">
                <input type="number" v-model="newTask.durationHours" placeholder="小时" min="0" />
                <text class="duration-separator">:</text>
                <input type="number" v-model="newTask.durationMinutes" placeholder="分钟" min="0" max="59" />
              </view>
            </view>
          </template>
          
          <template v-else-if="newTask.type === 'practice' || newTask.type === 'review'">
            <view class="form-group">
              <text class="form-label">题目数量</text>
              <input type="number" v-model="newTask.questionCount" placeholder="题目数量" min="1" />
            </view>
          </template>
          
          <template v-if="newTask.type === 'practice'">
            <view class="form-group">
              <text class="form-label">题目难度</text>
              <view class="difficulty-options">
                <view 
                  class="difficulty-option" 
                  v-for="diff in difficultyOptions" 
                  :key="diff.value"
                  :class="{ active: newTask.difficulty === diff.value }"
                  @click="newTask.difficulty = diff.value"
                >
                  <text>{{ diff.label }}</text>
                </view>
              </view>
            </view>
          </template>
          
          <template v-if="newTask.type === 'review'">
            <view class="form-group">
              <text class="form-label">复习类型</text>
              <select v-model="newTask.reviewType">
                <option value="错题复习">错题复习</option>
                <option value="知识点复习">知识点复习</option>
                <option value="综合复习">综合复习</option>
              </select>
            </view>
          </template>
          
          <view class="form-group">
            <text class="form-label">优先级</text>
            <view class="priority-options">
              <view 
                class="priority-option" 
                v-for="prio in priorityOptions" 
                :key="prio.value"
                :class="{ active: newTask.priority === prio.value }"
                @click="newTask.priority = prio.value"
              >
                <text>{{ prio.label }}</text>
              </view>
            </view>
          </view>
        </view>
        <view class="modal-actions">
          <button class="cancel-modal-btn" @click="showAddModal = false">取消</button>
          <button class="confirm-modal-btn" @click="addNewTask">确定</button>
        </view>
      </view>
    </view>
    
    <!-- 任务详情弹窗 -->
    <view v-if="showTaskDetail" class="modal-overlay">
      <view class="modal-content modal-large">
        <text class="modal-title">{{ selectedTask?.title }}</text>
        <view class="modal-body">
          <view class="detail-item">
            <text class="detail-label">任务类型</text>
            <text class="detail-value">
              {{ selectedTask?.type === 'learning' ? '学习任务' : selectedTask?.type === 'practice' ? '练习任务' : '复习任务' }}
            </text>
          </view>
          <view class="detail-item">
            <text class="detail-label">所属科目</text>
            <text class="detail-value subject-tag" :style="{ backgroundColor: selectedTask?.subjectColor }">
              {{ selectedTask?.subject }}
            </text>
          </view>
          <view class="detail-item">
            <text class="detail-label">完成时间</text>
            <text class="detail-value">{{ selectedTask?.time }}</text>
          </view>
          
          <template v-if="selectedTask?.type === 'learning'">
            <view class="detail-item">
              <text class="detail-label">学习时长</text>
              <text class="detail-value">{{ selectedTask?.duration }}</text>
            </view>
          </template>
          
          <template v-if="selectedTask?.type === 'practice' || selectedTask?.type === 'review'">
            <view class="detail-item">
              <text class="detail-label">题目数量</text>
              <text class="detail-value">{{ selectedTask?.questionCount }}题</text>
            </view>
          </template>
          
          <template v-if="selectedTask?.difficulty">
            <view class="detail-item">
              <text class="detail-label">题目难度</text>
              <text class="detail-value" :class="{ [selectedTask.difficulty]: true }">
                {{ selectedTask.difficulty === 'easy' ? '简单' : selectedTask.difficulty === 'medium' ? '中等' : '困难' }}
              </text>
            </view>
          </template>
          
          <template v-if="selectedTask?.reviewType">
            <view class="detail-item">
              <text class="detail-label">复习类型</text>
              <text class="detail-value">{{ selectedTask?.reviewType }}</text>
            </view>
          </template>
          
          <view class="detail-item">
            <text class="detail-label">优先级</text>
            <text class="detail-value priority-badge" :class="getPriorityClass(selectedTask?.priority || 'medium')">
              {{ selectedTask?.priority === 'high' ? '高' : selectedTask?.priority === 'medium' ? '中' : '低' }}
            </text>
          </view>
          
          <view class="detail-item">
            <text class="detail-label">当前进度</text>
            <view class="detail-progress">
              <view class="progress-bar">
                <view 
                  class="progress-fill" 
                  :style="{ width: `${selectedTask?.progress}%` }"
                ></view>
              </view>
              <text class="progress-text">{{ selectedTask?.progress }}%</text>
            </view>
          </view>
          
          <view class="detail-item">
            <text class="detail-label">任务状态</text>
            <text 
              class="detail-value" 
              :class="{ 
                completed: selectedTask?.status === 'completed',
                pending: selectedTask?.status === 'pending',
                overdue: selectedTask?.status === 'overdue'
              }"
            >
              {{ 
                selectedTask?.status === 'completed' ? '已完成' :
                selectedTask?.status === 'overdue' ? '已逾期' : '待完成' 
              }}
            </text>
          </view>
          
          <view class="detail-item">
            <text class="detail-label">创建时间</text>
            <text class="detail-value">{{ formatCreateTime(selectedTask?.createTime) }}</text>
          </view>
        </view>
        <view class="modal-actions">
          <button class="delete-btn" @click="deleteTask">删除任务</button>
          <button class="close-modal-btn" @click="showTaskDetail = false">关闭</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';

// 科目选项
const availableSubjects = [
  { id: 1, label: 'JavaScript', color: '#f7df1e' },
  { id: 2, label: 'CSS', color: '#1572b6' },
  { id: 3, label: 'HTML', color: '#e34c26' },
  { id: 4, label: 'React', color: '#61dafb' },
  { id: 5, label: 'Vue', color: '#4fc08d' },
  { id: 6, label: 'TypeScript', color: '#3178c6' }
];

// 难度选项
const difficultyOptions = [
  { value: 'easy', label: '简单' },
  { value: 'medium', label: '中等' },
  { value: 'hard', label: '困难' }
];

// 优先级选项
const priorityOptions = [
  { value: 'low', label: '低' },
  { value: 'medium', label: '中' },
  { value: 'high', label: '高' }
];

// 模拟学习任务数据
const mockLearningTasks = [
  {
    id: 1,
    type: 'learning',
    title: '学习JavaScript ES6新特性',
    subject: 'JavaScript',
    subjectColor: '#f7df1e',
    time: '09:00',
    duration: '1小时30分钟',
    durationHours: 1,
    durationMinutes: 30,
    difficulty: 'medium',
    priority: 'high',
    progress: 40,
    status: 'pending',
    createTime: new Date(Date.now() - 86400000)
  },
  {
    id: 2,
    type: 'learning',
    title: '学习CSS Grid布局',
    subject: 'CSS',
    subjectColor: '#1572b6',
    time: '14:00',
    duration: '1小时',
    durationHours: 1,
    durationMinutes: 0,
    difficulty: 'hard',
    priority: 'medium',
    progress: 0,
    status: 'pending',
    createTime: new Date(Date.now() - 86400000)
  }
];

// 模拟练习任务数据
const mockPracticeTasks = [
  {
    id: 3,
    type: 'practice',
    title: '完成JavaScript函数练习题',
    subject: 'JavaScript',
    subjectColor: '#f7df1e',
    time: '10:30',
    questionCount: 20,
    difficulty: 'medium',
    priority: 'medium',
    progress: 50,
    status: 'pending',
    createTime: new Date(Date.now() - 86400000)
  },
  {
    id: 4,
    type: 'practice',
    title: 'HTML标签和语义化练习',
    subject: 'HTML',
    subjectColor: '#e34c26',
    time: '16:00',
    questionCount: 15,
    difficulty: 'easy',
    priority: 'low',
    progress: 0,
    status: 'pending',
    createTime: new Date(Date.now() - 172800000)
  }
];

// 模拟复习任务数据
const mockReviewTasks = [
  {
    id: 5,
    type: 'review',
    title: 'JavaScript错题复习',
    subject: 'JavaScript',
    subjectColor: '#f7df1e',
    time: '19:00',
    questionCount: 10,
    reviewType: '错题复习',
    priority: 'high',
    progress: 0,
    status: 'overdue',
    createTime: new Date(Date.now() - 259200000)
  },
  {
    id: 6,
    type: 'review',
    title: 'CSS布局知识点复习',
    subject: 'CSS',
    subjectColor: '#1572b6',
    time: '20:30',
    questionCount: 15,
    reviewType: '知识点复习',
    priority: 'medium',
    progress: 0,
    status: 'pending',
    createTime: new Date(Date.now() - 86400000)
  }
];

// 模拟下一次提醒
const mockNextReminder = {
  title: 'JavaScript ES6新特性学习',
  time: new Date(Date.now() + 3600000) // 1小时后
};

// 响应式数据
const learningTasks = ref(mockLearningTasks);
const practiceTasks = ref(mockPracticeTasks);
const reviewTasks = ref(mockReviewTasks);
const currentDate = ref('');
const isReminderEnabled = ref(true);
const nextReminder = ref(mockNextReminder);
const sortBy = ref('priority');
const showAddModal = ref(false);
const showTaskDetail = ref(false);
const newTask = ref({
  type: 'learning',
  title: '',
  subject: 'JavaScript',
  subjectColor: '#f7df1e',
  time: '',
  duration: '',
  durationHours: 1,
  durationMinutes: 0,
  questionCount: 10,
  difficulty: 'medium',
  reviewType: '错题复习',
  priority: 'medium',
  progress: 0,
  status: 'pending'
});
const selectedTask = ref<any>(null);

// 计算属性
const allTasks = computed(() => {
  return [...learningTasks.value, ...practiceTasks.value, ...reviewTasks.value];
});

const remainingTasks = computed(() => {
  return allTasks.value.filter(task => task.status !== 'completed').length;
});

const completedTasks = computed(() => {
  return allTasks.value.filter(task => task.status === 'completed').length;
});

const totalStudyHours = computed(() => {
  let totalHours = 0;
  learningTasks.value.forEach(task => {
    const match = task.duration.match(/(\d+)小时(\d+)?分钟?/);
    if (match) {
      const hours = parseInt(match[1]) || 0;
      const minutes = parseInt(match[2]) || 0;
      totalHours += hours + minutes / 60;
    }
  });
  return totalHours.toFixed(1);
});

const completionRate = computed(() => {
  if (allTasks.value.length === 0) return 0;
  return Math.round((completedTasks.value / allTasks.value.length) * 100);
});

const taskTypeText = computed(() => {
  const typeMap = {
    'learning': '学习',
    'practice': '练习',
    'review': '复习'
  };
  return typeMap[newTask.value.type] || '';
});

// 方法
const navigateBack = () => {
  uni.navigateBack();
};

const getPriorityClass = (priority: string) => {
  return priority === 'high' ? 'high' : priority === 'medium' ? 'medium' : 'low';
};

const formatDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const weekDay = weekDays[date.getDay()];
  
  currentDate.value = `${year}.${month.toString().padStart(2, '0')}.${day.toString().padStart(2, '0')} ${weekDay}`;
};

const formatReminderTime = (time: Date) => {
  const date = new Date(time);
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
};

const formatCreateTime = (time: Date) => {
  const date = new Date(time);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${month}月${day}日 ${hours}:${minutes}`;
};

const toggleReminder = () => {
  isReminderEnabled.value = !isReminderEnabled.value;
};

const viewReminderSettings = () => {
  console.log('查看提醒设置');
};

const toggleSort = () => {
  sortBy.value = sortBy.value === 'priority' ? 'time' : 'priority';
  
  // 根据排序方式重新排序任务
  if (sortBy.value === 'priority') {
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    learningTasks.value.sort((a, b) => priorityOrder[b.priority as keyof typeof priorityOrder] - priorityOrder[a.priority as keyof typeof priorityOrder]);
    practiceTasks.value.sort((a, b) => priorityOrder[b.priority as keyof typeof priorityOrder] - priorityOrder[a.priority as keyof typeof priorityOrder]);
    reviewTasks.value.sort((a, b) => priorityOrder[b.priority as keyof typeof priorityOrder] - priorityOrder[a.priority as keyof typeof priorityOrder]);
  } else {
    learningTasks.value.sort((a, b) => a.time.localeCompare(b.time));
    practiceTasks.value.sort((a, b) => a.time.localeCompare(b.time));
    reviewTasks.value.sort((a, b) => a.time.localeCompare(b.time));
  }
};

const toggleTaskStatus = (taskId: number) => {
  let task: any = null;
  
  // 查找任务
  [learningTasks.value, practiceTasks.value, reviewTasks.value].some(list => {
    task = list.find(t => t.id === taskId);
    return !!task;
  });
  
  if (task) {
    if (task.status === 'completed') {
      task.status = 'pending';
      task.progress = 0;
    } else {
      task.status = 'completed';
      task.progress = 100;
    }
  }
};

const showAddTaskModal = (type: string) => {
  newTask.value = {
    type: type,
    title: '',
    subject: 'JavaScript',
    subjectColor: '#f7df1e',
    time: '',
    duration: '',
    durationHours: 1,
    durationMinutes: 0,
    questionCount: 10,
    difficulty: 'medium',
    reviewType: '错题复习',
    priority: 'medium',
    progress: 0,
    status: 'pending'
  };
  showAddModal.value = true;
};

const addNewTask = () => {
  if (!newTask.value.title || !newTask.value.time) {
    uni.showToast({
      title: '请填写任务名称和时间',
      icon: 'none'
    });
    return;
  }
  
  const taskToAdd = {
    id: Date.now(),
    ...newTask.value,
    createTime: new Date()
  };
  
  // 处理学习任务的时长显示
  if (taskToAdd.type === 'learning') {
    taskToAdd.duration = `${taskToAdd.durationHours}小时`;
    if (taskToAdd.durationMinutes > 0) {
      taskToAdd.duration += `${taskToAdd.durationMinutes}分钟`;
    }
  }
  
  // 添加到对应的任务列表
  switch (taskToAdd.type) {
    case 'learning':
      learningTasks.value.push(taskToAdd);
      break;
    case 'practice':
      practiceTasks.value.push(taskToAdd);
      break;
    case 'review':
      reviewTasks.value.push(taskToAdd);
      break;
  }
  
  showAddModal.value = false;
};

const completeAllTasks = () => {
  allTasks.value.forEach(task => {
    if (task.status !== 'completed') {
      task.status = 'completed';
      task.progress = 100;
    }
  });
};

const deleteTask = () => {
  if (!selectedTask.value) return;
  
  uni.showModal({
    title: '确认删除',
    content: '确定要删除这个任务吗？',
    success: (res) => {
      if (res.confirm) {
        // 从对应的列表中删除任务
        if (selectedTask.value.type === 'learning') {
          learningTasks.value = learningTasks.value.filter(t => t.id !== selectedTask.value.id);
        } else if (selectedTask.value.type === 'practice') {
          practiceTasks.value = practiceTasks.value.filter(t => t.id !== selectedTask.value.id);
        } else if (selectedTask.value.type === 'review') {
          reviewTasks.value = reviewTasks.value.filter(t => t.id !== selectedTask.value.id);
        }
        showTaskDetail.value = false;
      }
    }
  });
};

// 页面加载时执行
onMounted(() => {
  formatDate();
  // 初始化排序
  toggleSort();
});
</script>

<style scoped>
.tasks-container {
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

.date-display {
  font-size: 14px;
  color: #666;
}

/* 今日概览 */
.today-overview {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  background-color: #fff;
  padding: 16px;
  border-bottom: 1px solid #e8e8e8;
}

.overview-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 4px;
}

.overview-label {
  font-size: 14px;
  color: #666;
}

.overview-number {
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.overview-number.success {
  color: #52c41a;
}

.overview-number.warning {
  color: #faad14;
}

.overview-unit {
  font-size: 12px;
  color: #999;
}

/* 提醒部分 */
.reminders-section {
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

.toggle-reminder,
.sort-btn {
  font-size: 14px;
  color: #1890ff;
}

.reminder-card {
  background-color: #fff7e6;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #ffd591;
}

.reminder-content {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.reminder-icon {
  font-size: 24px;
}

.reminder-text {
  flex: 1;
}

.reminder-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  display: block;
  margin-bottom: 4px;
}

.reminder-time {
  font-size: 14px;
  color: #666;
}

.reminder-btn {
  font-size: 14px;
  color: #1890ff;
  text-align: right;
}

.no-reminder {
  text-align: center;
  padding: 24px;
  color: #999;
}

.no-reminder-text {
  font-size: 16px;
  margin-bottom: 8px;
  display: block;
}

.no-reminder-hint {
  font-size: 14px;
}

/* 任务列表部分 */
.tasks-section {
  background-color: #fff;
  padding: 16px;
  margin-top: 12px;
  flex: 1;
}

.tasks-list {
  max-height: calc(100vh - 450px);
}

.task-category {
  margin-bottom: 24px;
}

.category-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 12px;
  display: block;
}

.task-item {
  display: flex;
  align-items: center;
  padding: 16px;
  background-color: #fafafa;
  border-radius: 8px;
  margin-bottom: 12px;
  transition: all 0.3s ease;
}

.task-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.task-item.completed {
  background-color: #f6ffed;
  border: 1px solid #b7eb8f;
}

.task-item.overdue {
  background-color: #fff1f0;
  border: 1px solid #ffccc7;
}

.task-left {
  flex: 1;
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.task-check {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid #d9d9d9;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #fff;
  flex-shrink: 0;
  margin-top: 2px;
}

.task-check.completed {
  background-color: #52c41a;
  border-color: #52c41a;
  color: #fff;
}

.task-check.priority.high {
  border-color: #ff4d4f;
}

.task-check.priority.medium {
  border-color: #faad14;
}

.task-check.priority.low {
  border-color: #52c41a;
}

.task-content {
  flex: 1;
}

.task-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.task-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  flex: 1;
}

.task-title.completed {
  text-decoration: line-through;
  color: #999;
}

.task-title.overdue {
  color: #ff4d4f;
}

.task-subject {
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 4px;
  color: #fff;
}

.task-meta {
  display: flex;
  gap: 12px;
  margin-bottom: 8px;
}

.task-time,
.task-duration,
.task-questions,
.task-review-type,
.task-difficulty {
  font-size: 12px;
  color: #666;
}

.task-difficulty.easy {
  color: #52c41a;
}

.task-difficulty.medium {
  color: #faad14;
}

.task-difficulty.hard {
  color: #ff4d4f;
}

.task-progress {
  display: flex;
  align-items: center;
  gap: 8px;
}

.progress-bar {
  flex: 1;
  height: 6px;
  background-color: #f0f0f0;
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background-color: #1890ff;
  border-radius: 3px;
}

.progress-text {
  font-size: 12px;
  color: #999;
  min-width: 35px;
}

.task-right {
  display: flex;
  align-items: center;
  margin-left: 12px;
}

.priority-indicator {
  width: 8px;
  height: 24px;
  border-radius: 4px;
}

.priority-indicator.high {
  background-color: #ff4d4f;
}

.priority-indicator.medium {
  background-color: #faad14;
}

.priority-indicator.low {
  background-color: #52c41a;
}

.empty-tasks {
  text-align: center;
  padding: 40px 20px;
}

.empty-icon {
  width: 100px;
  height: 100px;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 16px;
  color: #333;
  margin-bottom: 8px;
  display: block;
}

.empty-hint {
  font-size: 14px;
  color: #999;
}

/* 底部操作栏 */
.bottom-actions {
  background-color: #fff;
  padding: 16px;
  border-top: 1px solid #e8e8e8;
  margin-top: 12px;
}

.action-buttons {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.add-task-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background-color: #f0f5ff;
  border: 1px dashed #91d5ff;
  border-radius: 8px;
  font-size: 14px;
  color: #1890ff;
}

.btn-icon {
  font-size: 24px;
  margin-bottom: 4px;
}

.complete-all-btn {
  width: 100%;
  padding: 14px;
  background-color: #1890ff;
  color: #fff;
  border-radius: 8px;
  font-size: 16px;
}

.complete-all-btn:disabled {
  background-color: #d9d9d9;
  color: #fff;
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
  max-height: 80vh;
  overflow-y: auto;
}

.modal-large {
  max-width: 500px;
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

.subject-options,
.difficulty-options,
.priority-options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.subject-option,
.difficulty-option,
.priority-option {
  padding: 8px 16px;
  border: 1px solid #d9d9d9;
  border-radius: 20px;
  font-size: 14px;
  color: #666;
}

.subject-option.active,
.difficulty-option.active,
.priority-option.active {
  background-color: #1890ff;
  color: #fff;
  border-color: #1890ff;
}

.duration-input {
  display: flex;
  align-items: center;
  gap: 8px;
}

.duration-input input {
  flex: 1;
}

.duration-separator {
  font-size: 18px;
  color: #333;
  margin: 0 4px;
}

.modal-actions {
  display: flex;
  gap: 12px;
}

.cancel-modal-btn,
.confirm-modal-btn,
.delete-btn,
.close-modal-btn {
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

.confirm-modal-btn,
.close-modal-btn {
  background-color: #1890ff;
  color: #fff;
}

.delete-btn {
  background-color: #ff4d4f;
  color: #fff;
}

/* 详情页样式 */
.detail-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.detail-item:last-child {
  border-bottom: none;
}

.detail-label {
  font-size: 14px;
  color: #666;
  width: 80px;
}

.detail-value {
  flex: 1;
  font-size: 14px;
  color: #333;
}

.detail-value.subject-tag {
  padding: 4px 8px;
  border-radius: 4px;
  color: #fff;
  display: inline-block;
}

.detail-value.easy {
  color: #52c41a;
}

.detail-value.medium {
  color: #faad14;
}

.detail-value.hard {
  color: #ff4d4f;
}

.detail-value.completed {
  color: #52c41a;
}

.detail-value.pending {
  color: #faad14;
}

.detail-value.overdue {
  color: #ff4d4f;
}

.priority-badge {
  padding: 2px 8px;
  border-radius: 10px;
  color: #fff;
  display: inline-block;
}

.priority-badge.high {
  background-color: #ff4d4f;
}

.priority-badge.medium {
  background-color: #faad14;
}

.priority-badge.low {
  background-color: #52c41a;
}

.detail-progress {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .today-overview {
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  
  .task-meta {
    flex-wrap: wrap;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .add-task-btn {
    flex-direction: row;
    gap: 12px;
  }
  
  .btn-icon {
    margin-bottom: 0;
  }
  
  .detail-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .detail-label {
    width: 100%;
  }
}
</style>