<template>
  <view class="error-review-container">
    <!-- 顶部导航栏 -->
    <view class="top-nav">
      <view class="nav-left">
        <text class="back-btn" @click="navigateBack">←</text>
      </view>
      <view class="nav-center">
        <text class="page-title">错题复习</text>
      </view>
      <view class="nav-right">
        <text class="filter-btn" @click="showFilterPanel = true">筛选</text>
      </view>
    </view>
    
    <!-- 复习进度概览 -->
    <view class="review-overview">
      <view class="stats-card">
        <view class="stat-item">
          <text class="stat-number">{{ totalErrorQuestions }}</text>
          <text class="stat-label">错题总数</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-item">
          <text class="stat-number">{{ reviewedQuestions }}</text>
          <text class="stat-label">已复习</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-item">
          <text class="stat-number">{{ masteryRate }}%</text>
          <text class="stat-label">掌握率</text>
        </view>
      </view>
      
      <view class="progress-card">
        <text class="progress-title">今日复习进度</text>
        <view class="progress-bar">
          <view 
            class="progress-fill" 
            :style="{ width: `${dailyProgressRate}%` }"
          ></view>
        </view>
        <text class="progress-text">
          已完成 {{ todayReviewed }} / {{ todayTarget }} 题
        </text>
      </view>
    </view>
    
    <!-- 错题分类标签 -->
    <view class="category-tags">
      <scroll-view scroll-x="true" class="tags-scroll">
        <view 
          class="tag-item" 
          :class="{ active: selectedCategory === 'all' }" 
          @click="selectedCategory = 'all'; filterErrorQuestions()"
        >
          <text>全部</text>
        </view>
        <view 
          class="tag-item" 
          :class="{ active: selectedCategory === 'recent' }" 
          @click="selectedCategory = 'recent'; filterErrorQuestions()"
        >
          <text>最近做错</text>
        </view>
        <view 
          class="tag-item" 
          :class="{ active: selectedCategory === 'frequently' }" 
          @click="selectedCategory = 'frequently'; filterErrorQuestions()"
        >
          <text>高频错题</text>
        </view>
        <view 
          class="tag-item" 
          :class="{ active: selectedCategory === 'unmastered' }" 
          @click="selectedCategory = 'unmastered'; filterErrorQuestions()"
        >
          <text>未掌握</text>
        </view>
        <view 
          class="tag-item" 
          v-for="subject in subjects" 
          :key="subject.id"
          :class="{ active: selectedCategory === `subject_${subject.id}` }"
          @click="selectedCategory = `subject_${subject.id}`; filterErrorQuestions()"
        >
          <text>{{ subject.name }}</text>
        </view>
      </scroll-view>
    </view>
    
    <!-- 错题列表 -->
    <view class="error-questions">
      <view 
        class="question-card" 
        v-for="(question, index) in filteredQuestions" 
        :key="question.id"
        @click="viewQuestionDetail(question.id)"
      >
        <view class="question-header">
          <text class="question-type">
            {{ question.type === 'single' ? '单选题' : 
               question.type === 'multiple' ? '多选题' : 
               question.type === 'judgment' ? '判断题' : '填空题' }}
          </text>
          <text class="question-difficulty" :class="`difficulty-${question.difficulty}`">
            {{ question.difficulty === 'easy' ? '简单' : 
               question.difficulty === 'medium' ? '中等' : '困难' }}
          </text>
        </view>
        
        <view class="question-content">
          <text class="question-text">{{ question.content }}</text>
          <view v-if="question.type === 'single' || question.type === 'multiple'" class="question-options">
            <view class="option-item" v-for="(option, optIndex) in question.options" :key="optIndex">
              <text class="option-letter">{{ String.fromCharCode(65 + optIndex) }}.</text>
              <text class="option-text">{{ option.text }}</text>
              <view 
                class="option-marker correct" 
                v-if="option.isCorrect"
              >
                ✓
              </view>
              <view 
                class="option-marker wrong" 
                v-else-if="question.userAnswer && question.userAnswer.includes(optIndex)"
              >
                ✗
              </view>
            </view>
          </view>
          <view v-if="question.type === 'blank'" class="blank-answer">
            <text class="answer-label">正确答案：</text>
            <text class="answer-text">{{ question.correctAnswer }}</text>
            <text v-if="question.userAnswer" class="user-answer">
              你的答案：{{ question.userAnswer }}
            </text>
          </view>
        </view>
        
        <view class="question-footer">
          <view class="question-meta">
            <text class="error-times">错误{{ question.errorTimes }}次</text>
            <text class="error-date">{{ formatDate(question.lastErrorDate) }}</text>
            <text class="subject-tag">{{ getSubjectName(question.subjectId) }}</text>
          </view>
          <view class="action-buttons">
            <text 
              class="review-btn" 
              :class="{ active: question.isReviewed }"
              @click.stop="toggleReviewStatus(question.id)"
            >
              {{ question.isReviewed ? '已复习' : '标记已复习' }}
            </text>
          </view>
        </view>
        
        <view class="error-analysis">
          <text class="analysis-title">错误原因</text>
          <text class="analysis-content">{{ question.errorReason }}</text>
          <view class="review-tips">
            <text class="tip-icon">💡</text>
            <text class="tip-content">{{ getReviewTips(question.id) }}</text>
          </view>
        </view>
      </view>
      
      <!-- 空状态 -->
      <view v-if="filteredQuestions.length === 0" class="empty-state">
        <text class="empty-icon">📚</text>
        <text class="empty-text">暂无错题记录</text>
        <text class="empty-subtext">继续努力学习吧！</text>
      </view>
    </view>
    
    <!-- 底部操作栏 -->
    <view class="bottom-actions">
      <button class="action-btn review-all" @click="startBatchReview">
        <text class="btn-icon">📝</text>
        <text>批量复习</text>
      </button>
      <button class="action-btn mastery-test" @click="startMasteryTest">
        <text class="btn-icon">🎯</text>
        <text>掌握测试</text>
      </button>
      <button class="action-btn clear-errors" @click="confirmClearErrors">
        <text class="btn-icon">🗑️</text>
        <text>清空已掌握</text>
      </button>
    </view>
    
    <!-- 筛选面板弹窗 -->
    <view v-if="showFilterPanel" class="filter-overlay">
      <view class="filter-content">
        <view class="filter-header">
          <text class="filter-title">筛选条件</text>
          <text class="filter-close" @click="showFilterPanel = false">×</text>
        </view>
        
        <view class="filter-section">
          <text class="filter-section-title">题目类型</text>
          <view class="filter-options">
            <view 
              class="filter-option" 
              v-for="type in questionTypes" 
              :key="type.value"
              :class="{ active: selectedTypes.includes(type.value) }"
              @click="toggleSelectedType(type.value)"
            >
              <text>{{ type.label }}</text>
            </view>
          </view>
        </view>
        
        <view class="filter-section">
          <text class="filter-section-title">难度</text>
          <view class="filter-options">
            <view 
              class="filter-option" 
              v-for="level in difficultyLevels" 
              :key="level.value"
              :class="{ active: selectedDifficulties.includes(level.value) }"
              @click="toggleSelectedDifficulty(level.value)"
            >
              <text>{{ level.label }}</text>
            </view>
          </view>
        </view>
        
        <view class="filter-section">
          <text class="filter-section-title">复习状态</text>
          <view class="filter-options">
            <view 
              class="filter-option" 
              :class="{ active: showUnreviewed }"
              @click="showUnreviewed = !showUnreviewed"
            >
              <text>未复习</text>
            </view>
            <view 
              class="filter-option" 
              :class="{ active: showReviewed }"
              @click="showReviewed = !showReviewed"
            >
              <text>已复习</text>
            </view>
          </view>
        </view>
        
        <view class="filter-section">
          <text class="filter-section-title">错误时间范围</text>
          <view class="date-range">
            <picker mode="date" :start="'2023-01-01'" :end="today" @change="onStartDateChange">
              <view class="date-picker">
                <text class="date-label">开始日期</text>
                <text class="date-value">{{ filterStartDate }}</text>
              </view>
            </picker>
            <picker mode="date" :start="filterStartDate" :end="today" @change="onEndDateChange">
              <view class="date-picker">
                <text class="date-label">结束日期</text>
                <text class="date-value">{{ filterEndDate }}</text>
              </view>
            </picker>
          </view>
        </view>
        
        <view class="filter-actions">
          <button class="reset-btn" @click="resetFilters">重置</button>
          <button class="confirm-btn" @click="applyFilters">确定</button>
        </view>
      </view>
    </view>
    
    <!-- 清空确认弹窗 -->
    <view v-if="showClearConfirm" class="confirm-overlay">
      <view class="confirm-content">
        <text class="confirm-title">确认清空</text>
        <text class="confirm-message">
          确定要清空所有已复习且掌握的错题吗？此操作无法撤销。
        </text>
        <view class="confirm-actions">
          <button class="cancel-btn" @click="showClearConfirm = false">取消</button>
          <button class="delete-btn" @click="clearMasteredErrors">确定</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';

// 响应式数据
const showFilterPanel = ref(false);
const showClearConfirm = ref(false);
const selectedCategory = ref('all');
const today = ref('');
const filterStartDate = ref('');
const filterEndDate = ref('');

// 筛选条件
const selectedTypes = ref(['single', 'multiple', 'judgment', 'blank']);
const selectedDifficulties = ref(['easy', 'medium', 'hard']);
const showUnreviewed = ref(true);
const showReviewed = ref(true);

// 模拟数据 - 题目类型
const questionTypes = [
  { label: '单选题', value: 'single' },
  { label: '多选题', value: 'multiple' },
  { label: '判断题', value: 'judgment' },
  { label: '填空题', value: 'blank' }
];

// 模拟数据 - 难度级别
const difficultyLevels = [
  { label: '简单', value: 'easy' },
  { label: '中等', value: 'medium' },
  { label: '困难', value: 'hard' }
];

// 模拟数据 - 科目列表
const subjects = [
  { id: 1, name: 'JavaScript' },
  { id: 2, name: 'CSS' },
  { id: 3, name: 'HTML' },
  { id: 4, name: 'React' },
  { id: 5, name: 'Vue' }
];

// 模拟错题数据
const errorQuestions = ref([
  {
    id: 1,
    content: '以下哪个不是JavaScript的基本数据类型？',
    type: 'single',
    difficulty: 'medium',
    options: [
      { text: 'String', isCorrect: false },
      { text: 'Number', isCorrect: false },
      { text: 'Array', isCorrect: true },
      { text: 'Boolean', isCorrect: false }
    ],
    correctAnswer: 'C',
    userAnswer: [0], // 选择了A
    errorTimes: 2,
    lastErrorDate: '2024-01-15',
    subjectId: 1,
    isReviewed: false,
    masteryLevel: 0.3,
    errorReason: '对JavaScript数据类型的理解不够深入，Array是引用类型而非基本类型。'
  },
  {
    id: 2,
    content: 'Vue组件通信方式有哪些？（多选）',
    type: 'multiple',
    difficulty: 'hard',
    options: [
      { text: 'Props/Events', isCorrect: true },
      { text: 'Provide/Inject', isCorrect: true },
      { text: 'Vuex/Pinia', isCorrect: true },
      { text: 'LocalStorage', isCorrect: false }
    ],
    correctAnswer: 'ABC',
    userAnswer: [0, 1], // 漏选了C
    errorTimes: 3,
    lastErrorDate: '2024-01-14',
    subjectId: 5,
    isReviewed: true,
    masteryLevel: 0.6,
    errorReason: '对Vue状态管理方案的掌握不够全面。'
  },
  {
    id: 3,
    content: 'CSS中的flex布局默认主轴方向是水平的。',
    type: 'judgment',
    difficulty: 'easy',
    correctAnswer: 'true',
    userAnswer: 'false',
    errorTimes: 1,
    lastErrorDate: '2024-01-13',
    subjectId: 2,
    isReviewed: false,
    masteryLevel: 0.2,
    errorReason: '对flex布局的基本概念记忆错误。'
  },
  {
    id: 4,
    content: 'React Hooks中的useState返回的第一个值是__________，第二个值是__________。',
    type: 'blank',
    difficulty: 'medium',
    correctAnswer: '当前状态值, 更新状态的函数',
    userAnswer: '状态, 修改器',
    errorTimes: 2,
    lastErrorDate: '2024-01-12',
    subjectId: 4,
    isReviewed: true,
    masteryLevel: 0.7,
    errorReason: '对React Hooks API的细节描述不够准确。'
  },
  {
    id: 5,
    content: 'HTML5中新增的语义化标签不包括以下哪个？',
    type: 'single',
    difficulty: 'easy',
    options: [
      { text: '<header>', isCorrect: false },
      { text: '<nav>', isCorrect: false },
      { text: '<content>', isCorrect: true },
      { text: '<section>', isCorrect: false }
    ],
    correctAnswer: 'C',
    userAnswer: [2], // 正确答案，错误记录可能是系统误判
    errorTimes: 1,
    lastErrorDate: '2024-01-11',
    subjectId: 3,
    isReviewed: false,
    masteryLevel: 0.9,
    errorReason: '可能是系统记录错误。'
  },
  {
    id: 6,
    content: '以下哪些是CSS选择器？（多选）',
    type: 'multiple',
    difficulty: 'medium',
    options: [
      { text: '.class', isCorrect: true },
      { text: '#id', isCorrect: true },
      { text: 'element', isCorrect: true },
      { text: '$variable', isCorrect: false }
    ],
    correctAnswer: 'ABC',
    userAnswer: [0, 1, 3], // 错选了D
    errorTimes: 2,
    lastErrorDate: '2024-01-10',
    subjectId: 2,
    isReviewed: true,
    masteryLevel: 0.5,
    errorReason: '混淆了CSS选择器和其他语言的语法。'
  }
]);

// 模拟统计数据
const totalErrorQuestions = computed(() => errorQuestions.value.length);
const reviewedQuestions = computed(() => errorQuestions.value.filter(q => q.isReviewed).length);
const masteryRate = computed(() => {
  const totalMastery = errorQuestions.value.reduce((sum, q) => sum + q.masteryLevel, 0);
  return Math.round((totalMastery / errorQuestions.value.length) * 100);
});

// 模拟今日复习进度
const todayReviewed = ref(3);
const todayTarget = ref(10);
const dailyProgressRate = computed(() => Math.round((todayReviewed.value / todayTarget.value) * 100));

// 根据筛选条件过滤错题
const filteredQuestions = computed(() => {
  let filtered = errorQuestions.value.filter(q => {
    // 按类型筛选
    if (!selectedTypes.value.includes(q.type)) return false;
    
    // 按难度筛选
    if (!selectedDifficulties.value.includes(q.difficulty)) return false;
    
    // 按复习状态筛选
    if (!showUnreviewed.value && !q.isReviewed) return false;
    if (!showReviewed.value && q.isReviewed) return false;
    
    // 按日期范围筛选
    const errorDate = new Date(q.lastErrorDate);
    const startDate = new Date(filterStartDate.value);
    const endDate = new Date(filterEndDate.value);
    if (errorDate < startDate || errorDate > endDate) return false;
    
    // 按分类筛选
    if (selectedCategory.value === 'recent') {
      // 最近一周的错题
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      return errorDate >= oneWeekAgo;
    } else if (selectedCategory.value === 'frequently') {
      // 错误次数大于等于2次
      return q.errorTimes >= 2;
    } else if (selectedCategory.value === 'unmastered') {
      // 掌握度低于50%
      return q.masteryLevel < 0.5;
    } else if (selectedCategory.value.startsWith('subject_')) {
      // 按科目筛选
      const subjectId = parseInt(selectedCategory.value.split('_')[1]);
      return q.subjectId === subjectId;
    }
    
    return true;
  });
  
  return filtered;
});

// 方法
const navigateBack = () => {
  uni.navigateBack();
};

const viewQuestionDetail = (questionId: number) => {
  console.log('查看错题详情:', questionId);
  // 这里可以导航到错题详情页面
};

const toggleReviewStatus = (questionId: number) => {
  const question = errorQuestions.value.find(q => q.id === questionId);
  if (question) {
    question.isReviewed = !question.isReviewed;
    if (question.isReviewed && !question.wasReviewedToday) {
      todayReviewed.value++;
      question.wasReviewedToday = true;
    }
  }
};

const startBatchReview = () => {
  if (filteredQuestions.value.length === 0) {
    uni.showToast({
      title: '没有可复习的错题',
      icon: 'none'
    });
    return;
  }
  
  console.log('开始批量复习');
  // 这里可以导航到批量复习页面
};

const startMasteryTest = () => {
  if (filteredQuestions.value.length === 0) {
    uni.showToast({
      title: '没有可测试的错题',
      icon: 'none'
    });
    return;
  }
  
  console.log('开始掌握测试');
  // 这里可以导航到掌握测试页面
};

const confirmClearErrors = () => {
  showClearConfirm.value = true;
};

const clearMasteredErrors = () => {
  // 保留未掌握的错题（掌握度低于70%）
  const masteredThreshold = 0.7;
  const initialCount = errorQuestions.value.length;
  
  errorQuestions.value = errorQuestions.value.filter(q => 
    q.masteryLevel < masteredThreshold || !q.isReviewed
  );
  
  const clearedCount = initialCount - errorQuestions.value.length;
  
  showClearConfirm.value = false;
  
  uni.showToast({
    title: `已清空${clearedCount}道已掌握的错题`,
    icon: 'success'
  });
};

const getSubjectName = (subjectId: number) => {
  const subject = subjects.find(s => s.id === subjectId);
  return subject ? subject.name : '未知科目';
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  return `${month}-${day}`;
};

const getReviewTips = (questionId: number) => {
  // 模拟根据题目返回不同的复习建议
  const tips = [
    '建议回顾相关知识点，多做类似题目练习。',
    '注意区分易混淆的概念，建立知识体系。',
    '尝试从不同角度理解题目，加强记忆。',
    '复习相关文档，深入理解技术细节。',
    '可以尝试自己编写代码实践来巩固知识。',
    '与同学讨论或向老师请教，加深理解。'
  ];
  
  return tips[questionId % tips.length];
};

const toggleSelectedType = (type: string) => {
  const index = selectedTypes.value.indexOf(type);
  if (index > -1) {
    if (selectedTypes.value.length > 1) {
      selectedTypes.value.splice(index, 1);
    }
  } else {
    selectedTypes.value.push(type);
  }
};

const toggleSelectedDifficulty = (difficulty: string) => {
  const index = selectedDifficulties.value.indexOf(difficulty);
  if (index > -1) {
    if (selectedDifficulties.value.length > 1) {
      selectedDifficulties.value.splice(index, 1);
    }
  } else {
    selectedDifficulties.value.push(difficulty);
  }
};

const onStartDateChange = (e: any) => {
  filterStartDate.value = e.detail.value;
};

const onEndDateChange = (e: any) => {
  filterEndDate.value = e.detail.value;
};

const resetFilters = () => {
  selectedTypes.value = ['single', 'multiple', 'judgment', 'blank'];
  selectedDifficulties.value = ['easy', 'medium', 'hard'];
  showUnreviewed.value = true;
  showReviewed.value = true;
  
  // 重置日期范围为最近30天
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 30);
  
  filterEndDate.value = formatDateString(endDate);
  filterStartDate.value = formatDateString(startDate);
};

const applyFilters = () => {
  showFilterPanel.value = false;
  filterErrorQuestions();
};

const filterErrorQuestions = () => {
  // 触发计算属性重新计算
  console.log('筛选条件已应用');
};

const formatDateString = (date: Date) => {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// 初始化日期
const initDates = () => {
  const today = new Date();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  today.value = formatDateString(today);
  filterStartDate.value = formatDateString(thirtyDaysAgo);
  filterEndDate.value = formatDateString(today);
};

// 页面加载时执行
onMounted(() => {
  initDates();
});
</script>

<style scoped>
.error-review-container {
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

/* 复习进度概览 */
.review-overview {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.stats-card {
  background-color: #fff;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: space-around;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.stat-number {
  font-size: 24px;
  font-weight: bold;
  color: #1890ff;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 13px;
  color: #666;
}

.stat-divider {
  width: 1px;
  height: 40px;
  background-color: #e8e8e8;
}

.progress-card {
  background-color: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.progress-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 12px;
  display: block;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background-color: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #1890ff, #52c41a);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 14px;
  color: #666;
}

/* 错题分类标签 */
.category-tags {
  background-color: #fff;
  padding: 12px 16px;
  margin-bottom: 12px;
}

.tags-scroll {
  display: flex;
  gap: 12px;
}

.tag-item {
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
  color: #666;
  background-color: #f0f0f0;
  white-space: nowrap;
}

.tag-item.active {
  background-color: #1890ff;
  color: #fff;
}

/* 错题列表 */
.error-questions {
  flex: 1;
  padding: 0 16px 120px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.question-card {
  background-color: #fff;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.question-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.question-type {
  font-size: 14px;
  color: #1890ff;
  font-weight: 500;
}

.question-difficulty {
  font-size: 13px;
  padding: 2px 8px;
  border-radius: 4px;
}

.difficulty-easy {
  background-color: #f6ffed;
  color: #52c41a;
}

.difficulty-medium {
  background-color: #fff7e6;
  color: #fa8c16;
}

.difficulty-hard {
  background-color: #fff1f0;
  color: #ff4d4f;
}

.question-content {
  margin-bottom: 16px;
}

.question-text {
  font-size: 15px;
  color: #333;
  line-height: 1.6;
  margin-bottom: 12px;
  display: block;
}

.question-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.option-item {
  display: flex;
  align-items: center;
  padding: 10px;
  background-color: #fafafa;
  border-radius: 6px;
  gap: 8px;
  position: relative;
}

.option-letter {
  font-weight: bold;
  color: #666;
  min-width: 20px;
}

.option-text {
  flex: 1;
  color: #333;
  font-size: 14px;
}

.option-marker {
  position: absolute;
  right: 12px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
}

.option-marker.correct {
  background-color: #f6ffed;
  color: #52c41a;
}

.option-marker.wrong {
  background-color: #fff1f0;
  color: #ff4d4f;
}

.blank-answer {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.answer-label {
  font-size: 14px;
  color: #666;
}

.answer-text {
  font-size: 14px;
  color: #52c41a;
  background-color: #f6ffed;
  padding: 4px 8px;
  border-radius: 4px;
  display: inline-block;
}

.user-answer {
  font-size: 14px;
  color: #ff4d4f;
  background-color: #fff1f0;
  padding: 4px 8px;
  border-radius: 4px;
  display: inline-block;
}

.question-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
  margin-bottom: 12px;
}

.question-meta {
  display: flex;
  gap: 12px;
  font-size: 13px;
  color: #999;
}

.error-times {
  color: #ff4d4f;
}

.subject-tag {
  background-color: #e6f7ff;
  color: #1890ff;
  padding: 2px 6px;
  border-radius: 3px;
  font-size: 12px;
}

.review-btn {
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 13px;
  background-color: #f0f0f0;
  color: #666;
}

.review-btn.active {
  background-color: #52c41a;
  color: #fff;
}

.error-analysis {
  background-color: #fafafa;
  border-radius: 8px;
  padding: 12px;
}

.analysis-title {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
  display: block;
}

.analysis-content {
  font-size: 14px;
  color: #666;
  line-height: 1.5;
  margin-bottom: 8px;
  display: block;
}

.review-tips {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.tip-icon {
  font-size: 16px;
  margin-top: 2px;
}

.tip-content {
  font-size: 13px;
  color: #1890ff;
  line-height: 1.4;
  flex: 1;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 16px;
  color: #333;
  margin-bottom: 8px;
}

.empty-subtext {
  font-size: 14px;
  color: #999;
}

/* 底部操作栏 */
.bottom-actions {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  background-color: #fff;
  padding: 12px 16px;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
  gap: 12px;
}

.action-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 12px 0;
  border-radius: 8px;
  font-size: 13px;
  gap: 4px;
  border: none;
}

.action-btn.review-all {
  background-color: #1890ff;
  color: #fff;
}

.action-btn.mastery-test {
  background-color: #52c41a;
  color: #fff;
}

.action-btn.clear-errors {
  background-color: #ff4d4f;
  color: #fff;
}

.btn-icon {
  font-size: 20px;
}

/* 筛选面板弹窗 */
.filter-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-end;
  z-index: 9999;
}

.filter-content {
  width: 100%;
  background-color: #fff;
  border-radius: 16px 16px 0 0;
  max-height: 80vh;
  overflow-y: auto;
}

.filter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 16px 16px;
  border-bottom: 1px solid #f0f0f0;
}

.filter-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.filter-close {
  font-size: 24px;
  color: #999;
}

.filter-section {
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.filter-section-title {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin-bottom: 12px;
  display: block;
}

.filter-options {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.filter-option {
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
  color: #666;
  background-color: #f0f0f0;
  border: 1px solid #f0f0f0;
}

.filter-option.active {
  background-color: #1890ff;
  color: #fff;
  border-color: #1890ff;
}

.date-range {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.date-picker {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background-color: #fafafa;
  border-radius: 8px;
}

.date-label {
  font-size: 14px;
  color: #666;
}

.date-value {
  font-size: 14px;
  color: #333;
}

.filter-actions {
  display: flex;
  gap: 12px;
  padding: 16px;
}

.reset-btn,
.confirm-btn {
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

.confirm-btn {
  background-color: #1890ff;
  color: #fff;
  border: none;
}

/* 确认弹窗 */
.confirm-overlay {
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

.confirm-content {
  width: 85%;
  max-width: 400px;
  background-color: #fff;
  border-radius: 12px;
  padding: 24px;
}

.confirm-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 16px;
  text-align: center;
  display: block;
}

.confirm-message {
  font-size: 15px;
  color: #666;
  line-height: 1.6;
  margin-bottom: 24px;
  display: block;
}

.confirm-actions {
  display: flex;
  gap: 12px;
}

.cancel-btn,
.delete-btn {
  flex: 1;
  padding: 12px;
  border-radius: 8px;
  font-size: 16px;
}

.cancel-btn {
  background-color: #fff;
  color: #666;
  border: 1px solid #d9d9d9;
}

.delete-btn {
  background-color: #ff4d4f;
  color: #fff;
  border: none;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .stats-card {
    flex-direction: column;
    gap: 16px;
  }
  
  .stat-divider {
    display: none;
  }
  
  .question-meta {
    flex-wrap: wrap;
  }
  
  .bottom-actions {
    padding-bottom: env(safe-area-inset-bottom, 12px);
  }
  
  .filter-content {
    border-bottom-left-radius: env(safe-area-inset-left, 0);
    border-bottom-right-radius: env(safe-area-inset-right, 0);
  }
}
</style>