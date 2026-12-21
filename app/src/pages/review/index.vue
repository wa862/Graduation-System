<template>
  <view class="review-container">
    <!-- 顶部导航栏 -->
    <view class="top-nav">
      <view class="nav-left">
        <text class="back-btn" @click="goBack">← 返回</text>
      </view>
      <view class="nav-title">错题复习</view>
      <view class="nav-right">
        <text class="settings-btn" @click="openSettings">⚙️ 设置</text>
      </view>
    </view>

    <!-- 复习概览 -->
    <view class="overview-section">
      <view class="overview-card">
        <view class="overview-item">
          <text class="overview-icon">📚</text>
          <text class="overview-value">{{ totalWrongQuestions }}</text>
          <text class="overview-label">总错题数</text>
        </view>
        <view class="overview-item">
          <text class="overview-icon">🔄</text>
          <text class="overview-value">{{ todayReviewCount }}</text>
          <text class="overview-label">今日已复习</text>
        </view>
        <view class="overview-item">
          <text class="overview-icon">✅</text>
          <text class="overview-value">{{ masteredQuestions }}</text>
          <text class="overview-label">已掌握</text>
        </view>
      </view>

      <!-- 复习进度 -->
      <view class="progress-section">
        <text class="section-title">复习进度</text>
        <view class="progress-content">
          <text class="progress-text">{{ currentReviewRound }} / {{ totalReviewRounds }}</text>
          <text class="progress-percent">{{ reviewProgressPercent }}%</text>
        </view>
        <view class="progress-bar">
          <view 
            class="progress-fill" 
            :style="{ width: reviewProgressPercent + '%' }"
          ></view>
        </view>
      </view>
    </view>

    <!-- 筛选条件 -->
    <view class="filter-section">
      <view class="filter-tabs">
        <text 
          v-for="tab in filterTabs" 
          :key="tab.value"
          class="filter-tab"
          :class="{ active: activeFilterTab === tab.value }"
          @click="switchFilterTab(tab.value)"
        >
          {{ tab.name }}
        </text>
      </view>

      <!-- 科目筛选 -->
      <view class="subject-filter" v-if="showSubjectFilter">
        <text class="filter-label">选择科目</text>
        <view class="subject-list">
          <text 
            v-for="subject in availableSubjects" 
            :key="subject"
            class="subject-tag"
            :class="{ active: selectedSubjects.includes(subject) }"
            @click="toggleSubject(subject)"
          >
            <text class="subject-icon">{{ getSubjectIcon(subject) }}</text>
            {{ subject }}
          </text>
          <text 
            class="subject-tag reset"
            @click="resetSubjects"
          >
            重置
          </text>
        </view>
      </view>

      <!-- 难度筛选 -->
      <view class="difficulty-filter" v-if="showDifficultyFilter">
        <text class="filter-label">选择难度</text>
        <view class="difficulty-list">
          <text 
            v-for="diff in difficultyLevels" 
            :key="diff.value"
            class="difficulty-tag"
            :class="{ 
              active: selectedDifficulties.includes(diff.value),
              [diff.value]: true 
            }"
            @click="toggleDifficulty(diff.value)"
          >
            {{ diff.name }}
          </text>
          <text 
            class="difficulty-tag reset"
            @click="resetDifficulties"
          >
            重置
          </text>
        </view>
      </view>

      <!-- 时间筛选 -->
      <view class="time-filter" v-if="showTimeFilter">
        <text class="filter-label">选择时间</text>
        <view class="time-list">
          <text 
            v-for="time in timeOptions" 
            :key="time.value"
            class="time-tag"
            :class="{ active: selectedTime === time.value }"
            @click="selectTimeFilter(time.value)"
          >
            {{ time.name }}
          </text>
        </view>
      </view>
    </view>

    <!-- 复习列表 -->
    <view class="review-section">
      <view class="section-header">
        <text class="section-title">待复习题目</text>
        <text class="review-count">{{ filteredQuestions.length }}道</text>
      </view>

      <!-- 智能推荐 -->
      <view class="recommendation-card" v-if="filteredQuestions.length > 0">
        <view class="recommendation-header">
          <text class="recommendation-icon">💡</text>
          <text class="recommendation-title">智能推荐</text>
        </view>
        <text class="recommendation-text">
          根据您的学习情况，推荐优先复习以下{{ recommendedCount }}道题目
        </text>
        <button class="start-review-btn" @click="startRecommendedReview">
          开始智能复习
        </button>
      </view>

      <view v-if="filteredQuestions.length > 0" class="question-list">
        <view 
          v-for="(question, index) in filteredQuestions" 
          :key="question.id"
          class="question-card"
          :class="{ 
            urgent: question.urgency === 'high',
            'to-review': question.needReview,
            recommended: question.isRecommended
          }"
        >
          <!-- 题目标题和标签 -->
          <view class="question-header">
            <text class="question-title">{{ question.title }}</text>
            <view class="question-tags">
              <text 
                class="question-tag subject"
              >
                {{ question.subject }}
              </text>
              <text 
                class="question-tag difficulty"
                :class="question.difficulty"
              >
                {{ getDifficultyName(question.difficulty) }}
              </text>
              <text 
                v-if="question.needReview"
                class="question-tag review"
              >
                待复习
              </text>
              <text 
                v-if="question.isRecommended"
                class="question-tag recommended"
              >
                推荐
              </text>
            </view>
          </view>

          <!-- 题目内容预览 -->
          <text class="question-preview">{{ question.preview }}</text>

          <!-- 题目元信息 -->
          <view class="question-meta">
            <text class="meta-item">
              <text class="meta-icon">📅</text>
              {{ formatDate(question.date) }}
            </text>
            <text class="meta-item">
              <text class="meta-icon">🔄</text>
              已错{{ question.wrongCount }}次
            </text>
            <text class="meta-item">
              <text class="meta-icon">⏰</text>
              {{ getReviewInterval(question) }}
            </text>
          </view>

          <!-- 操作按钮 -->
          <view class="question-actions">
            <button class="action-btn review-btn" @click="reviewQuestion(question)">
              立即复习
            </button>
            <button 
              v-if="question.urgency !== 'high'"
              class="action-btn later-btn" 
              @click="reviewLater(question)"
            >
              稍后复习
            </button>
            <button 
              v-else
              class="action-btn mark-btn" 
              @click="markAsMastered(question)"
            >
              标记掌握
            </button>
          </view>
        </view>
      </view>

      <view v-else class="empty-state">
        <text class="empty-icon">🎉</text>
        <text class="empty-title">没有找到待复习的题目</text>
        <text class="empty-text">当前筛选条件下暂无错题</text>
        <button class="reset-filter-btn" @click="resetAllFilters">
          重置筛选条件
        </button>
      </view>
    </view>

    <!-- 复习统计 -->
    <view class="stats-section">
      <text class="section-title">复习统计</text>
      <view class="stats-grid">
        <view class="stats-card">
          <text class="stats-value">{{ reviewAccuracy }}%</text>
          <text class="stats-label">复习正确率</text>
        </view>
        <view class="stats-card">
          <text class="stats-value">{{ reviewStreak }}天</text>
          <text class="stats-label">连续复习</text>
        </view>
        <view class="stats-card">
          <text class="stats-value">{{ avgReviewTime }}分钟</text>
          <text class="stats-label">平均复习时长</text>
        </view>
        <view class="stats-card">
          <text class="stats-value">{{ masteryRate }}%</text>
          <text class="stats-label">掌握率</text>
        </view>
      </view>
    </view>

    <!-- 复习设置弹窗 -->
    <view v-if="showSettingsModal" class="modal-overlay" @click="closeSettings">
      <view class="modal-content" @click.stop>
        <text class="modal-title">复习设置</text>
        
        <view class="settings-item">
          <text class="setting-label">复习提醒</text>
          <switch v-model="settings.reminderEnabled" color="#409EFF"></switch>
        </view>
        
        <view class="settings-item" v-if="settings.reminderEnabled">
          <text class="setting-label">提醒时间</text>
          <picker mode="time" :value="settings.reminderTime" @change="onReminderTimeChange">
            <text class="setting-value">{{ settings.reminderTime }}</text>
          </picker>
        </view>
        
        <view class="settings-item">
          <text class="setting-label">每日复习目标</text>
          <view class="goal-selector">
            <text 
              v-for="goal in dailyGoalOptions" 
              :key="goal"
              class="goal-option"
              :class="{ active: settings.dailyGoal === goal }"
              @click="settings.dailyGoal = goal"
            >
              {{ goal }}题
            </text>
          </view>
        </view>
        
        <view class="settings-item">
          <text class="setting-label">复习模式</text>
          <view class="mode-selector">
            <text 
              v-for="mode in reviewModeOptions" 
              :key="mode.value"
              class="mode-option"
              :class="{ active: settings.reviewMode === mode.value }"
              @click="settings.reviewMode = mode.value"
            >
              {{ mode.name }}
            </text>
          </view>
        </view>
        
        <view class="settings-item">
          <text class="setting-label">学习算法</text>
          <view class="algorithm-selector">
            <text 
              v-for="algo in algorithmOptions" 
              :key="algo.value"
              class="algo-option"
              :class="{ active: settings.algorithm === algo.value }"
              @click="settings.algorithm = algo.value"
            >
              {{ algo.name }}
            </text>
          </view>
        </view>
        
        <button class="save-settings-btn" @click="saveSettings">保存设置</button>
      </view>
    </view>

    <!-- 题目预览弹窗 -->
    <view v-if="showQuestionModal" class="question-modal-overlay" @click="closeQuestionModal">
      <view class="question-modal-content" @click.stop>
        <view class="question-modal-header">
          <text class="question-modal-title">{{ currentQuestion?.title }}</text>
          <text class="close-btn" @click="closeQuestionModal">×</text>
        </view>
        
        <view class="question-modal-body">
          <view class="question-content">
            <text class="question-full">{{ currentQuestion?.content }}</text>
            
            <view class="options-section">
              <text class="options-title">选项：</text>
              <view 
                v-for="(option, idx) in currentQuestion?.options" 
                :key="idx"
                class="option-item"
                :class="{ 
                  'user-answer': currentQuestion?.userAnswer === String.fromCharCode(65 + idx),
                  'correct-answer': currentQuestion?.correctAnswer === String.fromCharCode(65 + idx)
                }"
              >
                <text class="option-letter">{{ String.fromCharCode(65 + idx) }}.</text>
                <text class="option-text">{{ option }}</text>
              </view>
            </view>
            
            <view class="analysis-section">
              <text class="analysis-title">解析：</text>
              <text class="analysis-content">{{ currentQuestion?.analysis }}</text>
            </view>
          </view>
        </view>
        
        <view class="question-modal-actions">
          <button class="action-btn review-now-btn" @click="startReviewFromPreview">
            开始复习
          </button>
          <button class="action-btn mark-mastered-btn" @click="markCurrentAsMastered">
            标记掌握
          </button>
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

// 难度级别
const difficultyLevels = ref([
  { name: '简单', value: 'easy' },
  { name: '中等', value: 'medium' },
  { name: '困难', value: 'hard' }
]);

// 时间选项
const timeOptions = ref([
  { name: '全部时间', value: 'all' },
  { name: '本周', value: 'week' },
  { name: '本月', value: 'month' },
  { name: '本季度', value: 'quarter' },
  { name: '今年', value: 'year' }
]);

// 筛选标签
const filterTabs = ref([
  { name: '科目', value: 'subject' },
  { name: '难度', value: 'difficulty' },
  { name: '时间', value: 'time' }
]);

// 每日目标选项
const dailyGoalOptions = ref([5, 10, 15, 20, 30]);

// 复习模式选项
const reviewModeOptions = ref([
  { name: '全部', value: 'all' },
  { name: '顺序', value: 'sequence' },
  { name: '随机', value: 'random' },
  { name: '智能', value: 'smart' }
]);

// 学习算法选项
const algorithmOptions = ref([
  { name: '艾宾浩斯', value: 'ebbinghaus' },
  { name: '间隔重复', value: 'spaced' },
  { name: '难度递进', value: 'difficulty' }
]);

// 模拟错题数据
const wrongQuestions = ref([
  {
    id: 'q001',
    title: '二次函数的图像与性质',
    preview: '已知二次函数y=ax²+bx+c的图像经过点(1,2)和(3,4)...',
    content: '已知二次函数y=ax²+bx+c的图像经过点(1,2)和(3,4)，且顶点横坐标为2，求该二次函数的解析式。',
    options: [
      'y=x²-4x+5',
      'y=2x²-8x+9',
      'y=x²-2x+3',
      'y=0.5x²-2x+3.5'
    ],
    correctAnswer: 'A',
    userAnswer: 'C',
    analysis: '顶点横坐标为2，说明对称轴为x=2。根据二次函数的性质，我们可以设为顶点式y=a(x-2)²+k，然后代入已知点求解。',
    subject: '数学',
    difficulty: 'medium',
    date: '2024-01-15',
    wrongCount: 2,
    reviewCount: 1,
    lastReviewDate: '2024-01-17',
    urgency: 'high',
    needReview: true,
    isRecommended: true,
    isMastered: false,
    reviewIntervals: [1, 3, 7, 14, 30]
  },
  {
    id: 'q002',
    title: '动词时态练习',
    preview: 'By the end of next year, I ______ here for 10 years.',
    content: 'By the end of next year, I ______ here for 10 years.',
    options: [
      'will work',
      'will be working',
      'will have worked',
      'have worked'
    ],
    correctAnswer: 'C',
    userAnswer: 'B',
    analysis: 'by the end of next year 是将来完成时的标志，表示到将来某个时间点已经完成的动作。将来完成时的结构为 will have + 过去分词。',
    subject: '英语',
    difficulty: 'easy',
    date: '2024-01-16',
    wrongCount: 1,
    reviewCount: 0,
    lastReviewDate: null,
    urgency: 'medium',
    needReview: true,
    isRecommended: false,
    isMastered: false,
    reviewIntervals: [1, 3, 7, 14, 30]
  },
  {
    id: 'q003',
    title: '牛顿第二定律应用',
    preview: '质量为2kg的物体在水平力F的作用下...',
    content: '质量为2kg的物体在水平力F的作用下，从静止开始在光滑水平面上做匀加速直线运动，2s内的位移为4m。求水平力F的大小。',
    options: [
      '2N',
      '4N',
      '6N',
      '8N'
    ],
    correctAnswer: 'B',
    userAnswer: 'D',
    analysis: '根据匀加速直线运动的位移公式s=½at²，可求出加速度a=2s/t²=2×4/4=2m/s²。再根据牛顿第二定律F=ma=2×2=4N。',
    subject: '物理',
    difficulty: 'medium',
    date: '2024-01-14',
    wrongCount: 1,
    reviewCount: 0,
    lastReviewDate: null,
    urgency: 'medium',
    needReview: true,
    isRecommended: false,
    isMastered: false,
    reviewIntervals: [1, 3, 7, 14, 30]
  },
  {
    id: 'q004',
    title: '化学反应速率',
    preview: '对于反应2SO₂(g)+O₂(g)⇌2SO₃(g)...',
    content: '对于反应2SO₂(g)+O₂(g)⇌2SO₃(g)，下列哪种条件能加快反应速率？',
    options: [
      '降低温度',
      '减小压强',
      '加入催化剂',
      '移除部分SO₃'
    ],
    correctAnswer: 'C',
    userAnswer: 'D',
    analysis: '催化剂能够降低反应的活化能，从而加快反应速率。移除生成物SO₃会使平衡正向移动，但不会加快正反应速率。',
    subject: '化学',
    difficulty: 'easy',
    date: '2024-01-12',
    wrongCount: 2,
    reviewCount: 1,
    lastReviewDate: '2024-01-14',
    urgency: 'low',
    needReview: false,
    isRecommended: true,
    isMastered: false,
    reviewIntervals: [1, 3, 7, 14, 30]
  },
  {
    id: 'q005',
    title: '光合作用过程',
    preview: '光合作用过程中，光反应阶段的主要产物是...',
    content: '光合作用过程中，光反应阶段的主要产物是？',
    options: [
      '葡萄糖和O₂',
      'ATP、NADPH和O₂',
      'CO₂和H₂O',
      '葡萄糖和ATP'
    ],
    correctAnswer: 'B',
    userAnswer: 'D',
    analysis: '光反应阶段发生在类囊体薄膜上，利用光能将水分解产生氧气，并形成ATP和NADPH，为暗反应提供能量和还原剂。',
    subject: '生物',
    difficulty: 'medium',
    date: '2024-01-10',
    wrongCount: 3,
    reviewCount: 2,
    lastReviewDate: '2024-01-16',
    urgency: 'high',
    needReview: true,
    isRecommended: true,
    isMastered: false,
    reviewIntervals: [1, 3, 7, 14, 30]
  }
]);

// 响应式数据
const activeFilterTab = ref('subject');
const showSubjectFilter = ref(true);
const showDifficultyFilter = ref(false);
const showTimeFilter = ref(false);
const selectedSubjects = ref([]);
const selectedDifficulties = ref([]);
const selectedTime = ref('all');
const showSettingsModal = ref(false);
const showQuestionModal = ref(false);
const currentQuestion = ref(null);

// 复习设置
const settings = ref({
  reminderEnabled: true,
  reminderTime: '20:00',
  dailyGoal: 10,
  reviewMode: 'smart',
  algorithm: 'ebbinghaus'
});

// 计算属性
const totalWrongQuestions = computed(() => {
  return wrongQuestions.value.length;
});

const todayReviewCount = computed(() => {
  // 模拟今日复习数量
  return 3;
});

const masteredQuestions = computed(() => {
  return wrongQuestions.value.filter(q => q.isMastered).length;
});

const currentReviewRound = computed(() => {
  // 模拟当前复习轮次
  return 2;
});

const totalReviewRounds = computed(() => {
  // 模拟总复习轮次
  return 5;
});

const reviewProgressPercent = computed(() => {
  return Math.round((currentReviewRound.value / totalReviewRounds.value) * 100);
});

const recommendedCount = computed(() => {
  return filteredQuestions.value.filter(q => q.isRecommended).length;
});

const reviewAccuracy = computed(() => {
  // 模拟复习正确率
  return 75;
});

const reviewStreak = computed(() => {
  // 模拟连续复习天数
  return 7;
});

const avgReviewTime = computed(() => {
  // 模拟平均复习时长
  return 15;
});

const masteryRate = computed(() => {
  if (totalWrongQuestions.value === 0) return 0;
  return Math.round((masteredQuestions.value / totalWrongQuestions.value) * 100);
});

const filteredQuestions = computed(() => {
  let questions = [...wrongQuestions.value];
  
  // 科目筛选
  if (selectedSubjects.value.length > 0) {
    questions = questions.filter(q => selectedSubjects.value.includes(q.subject));
  }
  
  // 难度筛选
  if (selectedDifficulties.value.length > 0) {
    questions = questions.filter(q => selectedDifficulties.value.includes(q.difficulty));
  }
  
  // 时间筛选
  if (selectedTime.value !== 'all') {
    const now = new Date();
    let startDate;
    
    switch (selectedTime.value) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        break;
      case 'quarter':
        startDate = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
        break;
      case 'year':
        startDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
        break;
    }
    
    questions = questions.filter(q => {
      const questionDate = new Date(q.date);
      return questionDate >= startDate;
    });
  }
  
  // 按紧急程度和推荐状态排序
  questions.sort((a, b) => {
    const urgencyOrder = { high: 0, medium: 1, low: 2 };
    
    if (a.isRecommended !== b.isRecommended) {
      return a.isRecommended ? -1 : 1;
    }
    
    return urgencyOrder[a.urgency] - urgencyOrder[b.urgency];
  });
  
  return questions;
});

// 方法
const goBack = () => {
  router.back();
};

const switchFilterTab = (tabValue) => {
  activeFilterTab.value = tabValue;
  showSubjectFilter.value = tabValue === 'subject';
  showDifficultyFilter.value = tabValue === 'difficulty';
  showTimeFilter.value = tabValue === 'time';
};

const toggleSubject = (subject) => {
  const index = selectedSubjects.value.indexOf(subject);
  if (index > -1) {
    selectedSubjects.value.splice(index, 1);
  } else {
    selectedSubjects.value.push(subject);
  }
};

const resetSubjects = () => {
  selectedSubjects.value = [];
};

const toggleDifficulty = (difficulty) => {
  const index = selectedDifficulties.value.indexOf(difficulty);
  if (index > -1) {
    selectedDifficulties.value.splice(index, 1);
  } else {
    selectedDifficulties.value.push(difficulty);
  }
};

const resetDifficulties = () => {
  selectedDifficulties.value = [];
};

const selectTimeFilter = (timeValue) => {
  selectedTime.value = timeValue;
};

const resetAllFilters = () => {
  selectedSubjects.value = [];
  selectedDifficulties.value = [];
  selectedTime.value = 'all';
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

const getDifficultyName = (difficulty) => {
  const diff = difficultyLevels.value.find(d => d.value === difficulty);
  return diff ? diff.name : '未知';
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return `${date.getMonth() + 1}月${date.getDate()}日`;
};

const getReviewInterval = (question) => {
  if (question.lastReviewDate) {
    const lastDate = new Date(question.lastReviewDate);
    const now = new Date();
    const daysPassed = Math.floor((now - lastDate) / (1000 * 60 * 60 * 24));
    
    if (daysPassed === 0) {
      return '今天复习';
    } else if (daysPassed === 1) {
      return '昨天复习';
    } else if (daysPassed < 7) {
      return `${daysPassed}天前`;
    } else {
      return '一周前';
    }
  } else {
    return '未复习';
  }
};

const reviewQuestion = (question) => {
  currentQuestion.value = question;
  showQuestionModal.value = true;
};

const reviewLater = (question) => {
  question.needReview = false;
  question.urgency = 'low';
};

const markAsMastered = (question) => {
  question.isMastered = true;
  question.needReview = false;
};

const startRecommendedReview = () => {
  // 开始智能推荐复习
  const recommendedQuestions = filteredQuestions.value.filter(q => q.isRecommended);
  if (recommendedQuestions.length > 0) {
    // 这里应该跳转到复习页面，暂时用弹窗模拟
    reviewQuestion(recommendedQuestions[0]);
  }
};

const openSettings = () => {
  showSettingsModal.value = true;
};

const closeSettings = () => {
  showSettingsModal.value = false;
};

const saveSettings = () => {
  // 保存设置到本地存储
  uni.setStorageSync('reviewSettings', JSON.stringify(settings.value));
  closeSettings();
};

const onReminderTimeChange = (e) => {
  settings.value.reminderTime = e.detail.value;
};

const closeQuestionModal = () => {
  showQuestionModal.value = false;
  currentQuestion.value = null;
};

const startReviewFromPreview = () => {
  // 从预览开始复习
  closeQuestionModal();
  // 这里应该跳转到具体的复习页面
  console.log('开始复习:', currentQuestion.value);
};

const markCurrentAsMastered = () => {
  if (currentQuestion.value) {
    markAsMastered(currentQuestion.value);
    closeQuestionModal();
  }
};

// 组件挂载时加载设置
onMounted(() => {
  const savedSettings = uni.getStorageSync('reviewSettings');
  if (savedSettings) {
    try {
      settings.value = { ...settings.value, ...JSON.parse(savedSettings) };
    } catch (e) {
      console.error('Failed to load settings:', e);
    }
  }
});
</script>

<style scoped>
.review-container {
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
  width: 100rpx;
}

.back-btn,
.settings-btn {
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
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
  padding: 0 20rpx;
}

.review-count {
  font-size: 24rpx;
  color: #666;
}

/* 复习概览 */
.overview-section {
  background: #fff;
  margin-bottom: 20rpx;
  padding: 20rpx;
}

.overview-card {
  display: flex;
  justify-content: space-around;
  padding: 20rpx 0;
  border-bottom: 2rpx solid #E6E6E6;
}

.overview-item {
  text-align: center;
}

.overview-icon {
  display: block;
  font-size: 48rpx;
  margin-bottom: 10rpx;
}

.overview-value {
  display: block;
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 5rpx;
}

.overview-label {
  display: block;
  font-size: 22rpx;
  color: #666;
}

/* 复习进度 */
.progress-section {
  padding: 20rpx 0;
}

.progress-content {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15rpx;
}

.progress-text {
  font-size: 26rpx;
  color: #666;
}

.progress-percent {
  font-size: 26rpx;
  font-weight: bold;
  color: #409EFF;
}

.progress-bar {
  height: 12rpx;
  background: #E6E6E6;
  border-radius: 6rpx;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #409EFF, #67C23A);
  transition: width 0.3s ease;
}

/* 筛选条件 */
.filter-section {
  background: #fff;
  margin-bottom: 20rpx;
  padding: 20rpx;
}

.filter-tabs {
  display: flex;
  border-bottom: 2rpx solid #E6E6E6;
  margin-bottom: 20rpx;
}

.filter-tab {
  flex: 1;
  text-align: center;
  padding: 15rpx 0;
  font-size: 28rpx;
  color: #666;
  position: relative;
}

.filter-tab.active {
  color: #409EFF;
  font-weight: bold;
}

.filter-tab.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 25%;
  width: 50%;
  height: 4rpx;
  background: #409EFF;
}

/* 筛选详情 */
.filter-label {
  display: block;
  font-size: 26rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 15rpx;
}

/* 科目筛选 */
.subject-list,
.difficulty-list,
.time-list {
  display: flex;
  flex-wrap: wrap;
  gap: 15rpx;
}

.subject-tag,
.difficulty-tag,
.time-tag {
  padding: 10rpx 25rpx;
  border-radius: 50rpx;
  font-size: 24rpx;
  color: #666;
  background: #F5F7FA;
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.subject-tag.active,
.difficulty-tag.active,
.time-tag.active {
  background: #409EFF;
  color: #fff;
}

.subject-icon {
  font-size: 24rpx;
}

/* 难度标签颜色 */
.difficulty-tag.easy {
  color: #67C23A;
}

.difficulty-tag.easy.active {
  background: #67C23A;
  color: #fff;
}

.difficulty-tag.medium {
  color: #E6A23C;
}

.difficulty-tag.medium.active {
  background: #E6A23C;
  color: #fff;
}

.difficulty-tag.hard {
  color: #F56C6C;
}

.difficulty-tag.hard.active {
  background: #F56C6C;
  color: #fff;
}

.subject-tag.reset,
.difficulty-tag.reset {
  border: 2rpx dashed #909399;
  background: transparent;
  color: #909399;
}

/* 复习列表 */
.review-section {
  background: #fff;
  margin-bottom: 20rpx;
  padding: 20rpx;
}

/* 智能推荐卡片 */
.recommendation-card {
  background: linear-gradient(135deg, #E6F7FF 0%, #BAE7FF 100%);
  padding: 25rpx;
  border-radius: 15rpx;
  margin-bottom: 25rpx;
}

.recommendation-header {
  display: flex;
  align-items: center;
  margin-bottom: 10rpx;
}

.recommendation-icon {
  font-size: 32rpx;
  margin-right: 10rpx;
}

.recommendation-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #1890FF;
}

.recommendation-text {
  display: block;
  font-size: 24rpx;
  color: #333;
  margin-bottom: 20rpx;
  line-height: 1.5;
}

.start-review-btn {
  background: #409EFF;
  color: #fff;
  border: none;
  border-radius: 50rpx;
  padding: 15rpx 40rpx;
  font-size: 26rpx;
  width: 100%;
}

/* 题目列表 */
.question-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.question-card {
  padding: 25rpx;
  border-radius: 15rpx;
  border: 2rpx solid #E6E6E6;
  position: relative;
}

.question-card.urgent {
  border-left: 8rpx solid #F56C6C;
}

.question-card.to-review {
  border-left: 8rpx solid #E6A23C;
}

.question-card.recommended {
  border-left: 8rpx solid #409EFF;
}

.question-header {
  margin-bottom: 15rpx;
}

.question-title {
  display: block;
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 10rpx;
}

.question-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
}

.question-tag {
  padding: 5rpx 15rpx;
  border-radius: 50rpx;
  font-size: 20rpx;
}

.question-tag.subject {
  background: #E6F7FF;
  color: #1890FF;
}

.question-tag.difficulty {
  background: #F0F9FF;
}

.question-tag.difficulty.easy {
  background: #F0F9FF;
  color: #67C23A;
}

.question-tag.difficulty.medium {
  background: #FDF6EC;
  color: #E6A23C;
}

.question-tag.difficulty.hard {
  background: #FEF0F0;
  color: #F56C6C;
}

.question-tag.review {
  background: #FDF6EC;
  color: #E6A23C;
}

.question-tag.recommended {
  background: #E6F7FF;
  color: #409EFF;
}

.question-preview {
  display: block;
  font-size: 24rpx;
  color: #666;
  line-height: 1.5;
  margin-bottom: 15rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.question-meta {
  display: flex;
  gap: 25rpx;
  margin-bottom: 20rpx;
}

.meta-item {
  display: flex;
  align-items: center;
  font-size: 22rpx;
  color: #909399;
}

.meta-icon {
  margin-right: 5rpx;
  font-size: 22rpx;
}

.question-actions {
  display: flex;
  gap: 15rpx;
}

.action-btn {
  flex: 1;
  padding: 15rpx;
  border-radius: 10rpx;
  font-size: 24rpx;
  border: none;
}

.review-btn {
  background: #409EFF;
  color: #fff;
}

.later-btn {
  background: #F5F7FA;
  color: #606266;
}

.mark-btn {
  background: #67C23A;
  color: #fff;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 60rpx 20rpx;
}

.empty-icon {
  display: block;
  font-size: 80rpx;
  margin-bottom: 20rpx;
}

.empty-title {
  display: block;
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 10rpx;
}

.empty-text {
  display: block;
  font-size: 26rpx;
  color: #666;
  margin-bottom: 30rpx;
}

.reset-filter-btn {
  background: #409EFF;
  color: #fff;
  border: none;
  border-radius: 50rpx;
  padding: 20rpx 40rpx;
  font-size: 26rpx;
}

/* 复习统计 */
.stats-section {
  background: #fff;
  padding: 20rpx;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
}

.stats-card {
  background: linear-gradient(135deg, #F0F9FF 0%, #E6F7FF 100%);
  padding: 30rpx;
  border-radius: 15rpx;
  text-align: center;
}

.stats-value {
  display: block;
  font-size: 36rpx;
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 5rpx;
}

.stats-label {
  display: block;
  font-size: 22rpx;
  color: #666;
}

/* 弹窗样式 */
.modal-overlay,
.question-modal-overlay {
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
.question-modal-content {
  background: #fff;
  border-radius: 20rpx;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
  padding: 40rpx;
}

.modal-title {
  display: block;
  text-align: center;
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 30rpx;
}

/* 设置项 */
.settings-item {
  margin-bottom: 30rpx;
}

.setting-label {
  display: block;
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 15rpx;
}

.setting-value {
  padding: 20rpx;
  border: 2rpx solid #E6E6E6;
  border-radius: 10rpx;
  font-size: 26rpx;
  color: #409EFF;
  display: block;
  text-align: center;
}

/* 目标选择器 */
.goal-selector,
.mode-selector,
.algorithm-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 15rpx;
}

.goal-option,
.mode-option,
.algo-option {
  padding: 15rpx 25rpx;
  border-radius: 50rpx;
  font-size: 24rpx;
  color: #666;
  background: #F5F7FA;
}

.goal-option.active,
.mode-option.active,
.algo-option.active {
  background: #409EFF;
  color: #fff;
}

.save-settings-btn {
  background: #409EFF;
  color: #fff;
  border: none;
  border-radius: 10rpx;
  padding: 20rpx;
  font-size: 28rpx;
  width: 100%;
  margin-top: 20rpx;
}

/* 题目预览弹窗 */
.question-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
  padding-bottom: 20rpx;
  border-bottom: 2rpx solid #E6E6E6;
}

.question-modal-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  flex: 1;
}

.close-btn {
  font-size: 40rpx;
  color: #909399;
}

.question-modal-body {
  max-height: 400rpx;
  overflow-y: auto;
  margin-bottom: 30rpx;
}

.question-full {
  display: block;
  font-size: 26rpx;
  color: #333;
  line-height: 1.6;
  margin-bottom: 25rpx;
}

.options-section,
.analysis-section {
  margin-bottom: 25rpx;
}

.options-title,
.analysis-title {
  display: block;
  font-size: 26rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 15rpx;
}

.option-item {
  display: flex;
  align-items: flex-start;
  padding: 15rpx;
  border-radius: 10rpx;
  margin-bottom: 10rpx;
  background: #F5F7FA;
}

.option-item.user-answer {
  background: #FEF0F0;
  border-left: 4rpx solid #F56C6C;
}

.option-item.correct-answer {
  background: #F0F9FF;
  border-left: 4rpx solid #409EFF;
}

.option-letter {
  font-size: 26rpx;
  font-weight: bold;
  margin-right: 10rpx;
  color: #666;
}

.option-text {
  font-size: 24rpx;
  color: #333;
  flex: 1;
  line-height: 1.5;
}

.analysis-content {
  display: block;
  font-size: 24rpx;
  color: #666;
  line-height: 1.6;
  background: #F5F7FA;
  padding: 20rpx;
  border-radius: 10rpx;
}

.question-modal-actions {
  display: flex;
  gap: 20rpx;
}

.review-now-btn {
  flex: 2;
  background: #409EFF;
  color: #fff;
}

.mark-mastered-btn {
  flex: 1;
  background: #67C23A;
  color: #fff;
}

/* 响应式调整 */
@media (max-width: 375px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .question-actions {
    flex-direction: column;
  }
  
  .question-modal-actions {
    flex-direction: column;
  }
}
</style>