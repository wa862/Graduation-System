<template>
  <view class="review-container">
    <!-- 顶部导航栏 -->
    <view class="top-nav">
      <view class="nav-left">
        <text class="back-btn" @click="goBack">← 返回</text>
      </view>
      <view class="nav-title">错题复习</view>
      <view class="nav-right"></view>
    </view>
    
    <!-- 复习模式选择 -->
    <view class="mode-selection">
      <view 
        class="mode-item" 
        :class="{ active: reviewMode === 'all' }"
        @click="reviewMode = 'all'"
      >
        <text class="mode-text">全部错题</text>
      </view>
      <view 
        class="mode-item" 
        :class="{ active: reviewMode === 'recent' }"
        @click="reviewMode = 'recent'"
      >
        <text class="mode-text">最近错题</text>
      </view>
      <view 
        class="mode-item" 
        :class="{ active: reviewMode === 'difficult' }"
        @click="reviewMode = 'difficult'"
      >
        <text class="mode-text">难点错题</text>
      </view>
    </view>
    
    <!-- 复习进度 -->
    <view class="review-progress">
      <view class="progress-info">
        <text>{{ currentQuestionIndex + 1 }}/{{ filteredQuestions.length }}题</text>
        <text>已掌握: {{ masteredCount }}题</text>
      </view>
      <view class="progress-bar">
        <view class="progress-fill" :style="{ width: progressPercentage + '%' }"></view>
      </view>
    </view>
    
    <!-- 复习开始前 -->
    <view v-if="!reviewStarted" class="prepare-section">
      <view class="prepare-card">
        <text class="prepare-title">准备开始复习</text>
        <text class="prepare-text">本次复习共有 {{ filteredQuestions.length }} 道错题，建议一次性完成以巩固知识。</text>
        <text class="prepare-tips">💡 提示：仔细阅读题目，回想之前的错误原因</text>
        
        <view class="review-summary">
          <view class="summary-item">
            <text class="summary-label">题目总数：</text>
            <text class="summary-value">{{ filteredQuestions.length }}</text>
          </view>
          <view class="summary-item">
            <text class="summary-label">未掌握：</text>
            <text class="summary-value">{{ unmasteredCount }}</text>
          </view>
          <view class="summary-item">
            <text class="summary-label">已掌握：</text>
            <text class="summary-value">{{ masteredCount }}</text>
          </view>
          <view class="summary-item">
            <text class="summary-label">预计用时：</text>
            <text class="summary-value">{{ estimatedTime }}分钟</text>
          </view>
        </view>
        
        <button class="start-btn" @click="startReview">开始复习</button>
      </view>
    </view>
    
    <!-- 复习进行中 -->
    <view v-if="reviewStarted && !reviewCompleted" class="question-section">
      <!-- 题目卡片 -->
      <view class="question-card">
        <view class="question-header">
          <text class="question-type">{{ currentQuestion?.type }}</text>
          <text class="question-category">{{ currentQuestion?.category }}</text>
        </view>
        <view class="question-content">
          <text>{{ currentQuestion?.question }}</text>
        </view>
        
        <!-- 单选题选项 -->
        <view v-if="currentQuestion?.type === '单选题'" class="options-container">
          <view 
            class="option-item" 
            v-for="option in currentQuestion.options" 
            :key="option.id"
            :class="{
              'selected': selectedOption === option.id,
              'correct': showResult && option.isCorrect,
              'wrong': showResult && selectedOption === option.id && !option.isCorrect
            }"
            @click="selectOption(option.id)"
          >
            <text class="option-letter">{{ option.letter }}</text>
            <text class="option-text">{{ option.content }}</text>
            <text v-if="showResult && option.isCorrect" class="option-correct">✓</text>
            <text v-if="showResult && selectedOption === option.id && !option.isCorrect" class="option-wrong">✗</text>
          </view>
        </view>
        
        <!-- 多选题选项 -->
        <view v-if="currentQuestion?.type === '多选题'" class="options-container">
          <view 
            class="option-item" 
            v-for="option in currentQuestion.options" 
            :key="option.id"
            :class="{
              'selected': selectedOptions.includes(option.id),
              'correct': showResult && option.isCorrect,
              'wrong': showResult && selectedOptions.includes(option.id) && !option.isCorrect,
              'missed': showResult && option.isCorrect && !selectedOptions.includes(option.id)
            }"
            @click="toggleMultiOption(option.id)"
          >
            <text class="option-letter">{{ option.letter }}</text>
            <text class="option-text">{{ option.content }}</text>
            <text v-if="showResult && option.isCorrect" class="option-correct">✓</text>
            <text v-if="showResult && selectedOptions.includes(option.id) && !option.isCorrect" class="option-wrong">✗</text>
          </view>
        </view>
        
        <!-- 判断题选项 -->
        <view v-if="currentQuestion?.type === '判断题'" class="true-false-container">
          <view 
            class="tf-option" 
            :class="{
              'selected': selectedTF === 'true',
              'correct': showResult && currentQuestion.answer === 'true',
              'wrong': showResult && selectedTF === 'true' && currentQuestion.answer !== 'true'
            }"
            @click="selectTF('true')"
          >
            <text class="tf-text">正确</text>
            <text v-if="showResult && currentQuestion.answer === 'true'" class="option-correct">✓</text>
            <text v-if="showResult && selectedTF === 'true' && currentQuestion.answer !== 'true'" class="option-wrong">✗</text>
          </view>
          <view 
            class="tf-option" 
            :class="{
              'selected': selectedTF === 'false',
              'correct': showResult && currentQuestion.answer === 'false',
              'wrong': showResult && selectedTF === 'false' && currentQuestion.answer !== 'false'
            }"
            @click="selectTF('false')"
          >
            <text class="tf-text">错误</text>
            <text v-if="showResult && currentQuestion.answer === 'false'" class="option-correct">✓</text>
            <text v-if="showResult && selectedTF === 'false' && currentQuestion.answer !== 'false'" class="option-wrong">✗</text>
          </view>
        </view>
      </view>
      
      <!-- 答案解析 -->
      <view v-if="showResult" class="explanation-section">
        <view class="explanation-card">
          <text class="explanation-title">答案解析</text>
          <text class="explanation-content">{{ currentQuestion?.explanation }}</text>
          <view class="error-analysis">
            <text class="analysis-title">错误原因</text>
            <text class="analysis-content">{{ currentQuestion?.errorReason }}</text>
          </view>
        </view>
      </view>
      
      <!-- 操作按钮 -->
      <view class="action-buttons">
        <button 
          v-if="!showResult" 
          class="submit-btn" 
          :disabled="!canSubmit"
          @click="submitAnswer"
        >
          提交答案
        </button>
        
        <template v-if="showResult">
          <button 
            class="mastered-btn" 
            @click="markAsMastered"
          >
            已掌握
          </button>
          <button 
            class="next-btn" 
            @click="nextQuestion"
          >
            下一题
          </button>
        </template>
      </view>
    </view>
    
    <!-- 复习完成 -->
    <view v-if="reviewCompleted" class="result-section">
      <view class="result-card">
        <text class="result-title">复习完成！</text>
        <text class="result-icon">🎉</text>
        
        <view class="result-stats">
          <view class="stat-item">
            <text class="stat-number">{{ completedQuestions }}</text>
            <text class="stat-label">完成题目</text>
          </view>
          <view class="stat-item">
            <text class="stat-number">{{ masteredCount }}</text>
            <text class="stat-label">已掌握</text>
          </view>
          <view class="stat-item">
            <text class="stat-number">{{ unmasteredCount }}</text>
            <text class="stat-label">待巩固</text>
          </view>
        </view>
        
        <view class="result-summary">
          <text class="summary-text">
            本次复习了 {{ completedQuestions }} 道错题，其中 {{ masteredCount }} 道已掌握，{{ unmasteredCount }} 道需要继续巩固。
          </text>
          <text class="summary-tips">
            💡 建议定期复习未掌握的题目，提高学习效果
          </text>
        </view>
        
        <view class="action-buttons">
          <button class="review-again-btn" @click="reviewAgain">重新复习</button>
          <button class="back-home-btn" @click="goToHome">返回首页</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';

// 错题类型定义
interface ErrorQuestion {
  id: string;
  question: string;
  type: string;
  category: string;
  difficulty: string;
  options?: Array<{
    id: string;
    letter: string;
    content: string;
    isCorrect: boolean;
  }>;
  answer: string | string[];
  explanation: string;
  errorReason: string;
  errorDate: string;
  isMastered: boolean;
  attemptCount: number;
}

// 模拟数据 - 错题列表
const errorQuestions = ref<ErrorQuestion[]>([
  {
    id: '1',
    question: '在JavaScript中，以下哪个方法可以阻止事件冒泡？',
    type: '单选题',
    category: '前端开发',
    difficulty: '中等',
    options: [
      { id: 'A', letter: 'A', content: 'stopPropagation()', isCorrect: true },
      { id: 'B', letter: 'B', content: 'preventDefault()', isCorrect: false },
      { id: 'C', letter: 'C', content: 'stopImmediatePropagation()', isCorrect: false },
      { id: 'D', letter: 'D', content: 'cancelBubble()', isCorrect: false }
    ],
    answer: 'A',
    explanation: 'stopPropagation()方法用于阻止事件冒泡，而preventDefault()用于阻止默认事件行为。',
    errorReason: '混淆了事件冒泡和默认事件行为的阻止方法',
    errorDate: '2023-06-15',
    isMastered: false,
    attemptCount: 1
  },
  {
    id: '2',
    question: '以下哪些是TCP协议的特点？（多选）',
    type: '多选题',
    category: '计算机网络',
    difficulty: '中等',
    options: [
      { id: 'A', letter: 'A', content: '面向连接', isCorrect: true },
      { id: 'B', letter: 'B', content: '可靠传输', isCorrect: true },
      { id: 'C', letter: 'C', content: '无状态', isCorrect: false },
      { id: 'D', letter: 'D', content: '流量控制', isCorrect: true }
    ],
    answer: ['A', 'B', 'D'],
    explanation: 'TCP协议是面向连接的、可靠的、提供流量控制的协议，而无状态是UDP协议的特点。',
    errorReason: '忘记了TCP提供流量控制功能',
    errorDate: '2023-06-10',
    isMastered: false,
    attemptCount: 2
  },
  {
    id: '3',
    question: 'Vue组件中的生命周期钩子函数created()在模板渲染之后执行。',
    type: '判断题',
    category: '前端开发',
    difficulty: '简单',
    answer: 'false',
    explanation: 'created()钩子在实例创建完成后被立即调用，但此时模板还未渲染。mounted()钩子才是在模板渲染完成后执行。',
    errorReason: '混淆了created和mounted的执行时机',
    errorDate: '2023-06-12',
    isMastered: true,
    attemptCount: 2
  },
  {
    id: '4',
    question: '在数据库中，什么是索引？索引的作用是什么？',
    type: '简答题',
    category: '数据库',
    difficulty: '中等',
    answer: '索引是数据库中一种特殊的数据结构，用于快速查询数据。索引的主要作用是提高查询效率，类似于书籍的目录。',
    explanation: '索引是对数据库表中一列或多列的值进行排序的一种结构，使用索引可快速访问数据库表中的特定信息。',
    errorReason: '对索引的概念理解不清晰',
    errorDate: '2023-06-08',
    isMastered: false,
    attemptCount: 1
  }
]);

// 响应式数据
const reviewMode = ref('all'); // 'all', 'recent', 'difficult'
const reviewStarted = ref(false);
const reviewCompleted = ref(false);
const currentQuestionIndex = ref(0);
const showResult = ref(false);
const selectedOption = ref('');
const selectedOptions = ref<string[]>([]);
const selectedTF = ref('');

// 计算属性
const filteredQuestions = computed(() => {
  switch (reviewMode.value) {
    case 'recent':
      return errorQuestions.value.filter(q => !q.isMastered).slice(0, 3);
    case 'difficult':
      return errorQuestions.value.filter(q => q.attemptCount > 1 && !q.isMastered);
    default:
      return errorQuestions.value.filter(q => !q.isMastered);
  }
});

const currentQuestion = computed(() => {
  return filteredQuestions.value[currentQuestionIndex.value];
});

const masteredCount = computed(() => {
  return errorQuestions.value.filter(q => q.isMastered).length;
});

const unmasteredCount = computed(() => {
  return errorQuestions.value.filter(q => !q.isMastered).length;
});

const completedQuestions = computed(() => {
  return errorQuestions.value.length;
});

const progressPercentage = computed(() => {
  if (filteredQuestions.value.length === 0) return 0;
  return Math.round(((currentQuestionIndex.value + 1) / filteredQuestions.value.length) * 100);
});

const estimatedTime = computed(() => {
  return Math.round(filteredQuestions.value.length * 3); // 每题平均3分钟
});

const canSubmit = computed(() => {
  if (!currentQuestion.value) return false;
  
  switch (currentQuestion.value.type) {
    case '单选题':
      return selectedOption.value !== '';
    case '多选题':
      return selectedOptions.value.length > 0;
    case '判断题':
      return selectedTF.value !== '';
    default:
      return true;
  }
});

// 开始复习
const startReview = () => {
  reviewStarted.value = true;
  reviewCompleted.value = false;
  currentQuestionIndex.value = 0;
  resetAnswer();
};

// 重置答案
const resetAnswer = () => {
  selectedOption.value = '';
  selectedOptions.value = [];
  selectedTF.value = '';
  showResult.value = false;
};

// 选择单选选项
const selectOption = (optionId: string) => {
  if (!showResult.value) {
    selectedOption.value = optionId;
  }
};

// 切换多选选项
const toggleMultiOption = (optionId: string) => {
  if (!showResult.value) {
    const index = selectedOptions.value.indexOf(optionId);
    if (index > -1) {
      selectedOptions.value.splice(index, 1);
    } else {
      selectedOptions.value.push(optionId);
    }
  }
};

// 选择判断题答案
const selectTF = (value: string) => {
  if (!showResult.value) {
    selectedTF.value = value;
  }
};

// 提交答案
const submitAnswer = () => {
  showResult.value = true;
  // 这里可以添加答题正确与否的逻辑判断
};

// 标记为已掌握
const markAsMastered = () => {
  if (currentQuestion.value) {
    const question = errorQuestions.value.find(q => q.id === currentQuestion.value?.id);
    if (question) {
      question.isMastered = true;
      question.attemptCount++;
    }
  }
};

// 下一题
const nextQuestion = () => {
  if (currentQuestionIndex.value < filteredQuestions.value.length - 1) {
    currentQuestionIndex.value++;
    resetAnswer();
  } else {
    // 复习完成
    reviewCompleted.value = true;
    reviewStarted.value = false;
  }
};

// 重新复习
const reviewAgain = () => {
  // 重置已掌握状态，重新开始复习
  errorQuestions.value.forEach(q => {
    if (q.id !== '3') { // 保留ID为3的题目为已掌握，模拟部分题目确实已掌握
      q.isMastered = false;
    }
  });
  startReview();
};

// 返回首页
const goToHome = () => {
  uni.navigateTo({
    url: '/pages/dashboard/index'
  });
};

// 返回上一页
const goBack = () => {
  uni.navigateBack();
};

// 页面加载时执行
onMounted(() => {
  console.log('错题复习页面加载完成');
});
</script>

<style scoped>
.review-container {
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

/* 复习模式选择 */
.mode-selection {
  display: flex;
  background-color: #fff;
  padding: 16px;
  margin-bottom: 12px;
}

.mode-item {
  flex: 1;
  text-align: center;
  padding: 8px 0;
  font-size: 14px;
  color: #666;
  border-bottom: 2px solid transparent;
}

.mode-item.active {
  color: #1890ff;
  border-bottom-color: #1890ff;
}

/* 复习进度 */
.review-progress {
  padding: 0 16px 16px;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 14px;
  color: #666;
}

.progress-bar {
  height: 8px;
  background-color: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background-color: #1890ff;
  border-radius: 4px;
  transition: width 0.3s ease;
}

/* 准备区域 */
.prepare-section {
  padding: 0 16px;
}

.prepare-card {
  background-color: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.prepare-title {
  display: block;
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 12px;
  text-align: center;
}

.prepare-text {
  display: block;
  font-size: 14px;
  color: #666;
  line-height: 1.6;
  margin-bottom: 16px;
  text-align: center;
}

.prepare-tips {
  display: block;
  font-size: 14px;
  color: #1890ff;
  margin-bottom: 20px;
  text-align: center;
}

/* 复习摘要 */
.review-summary {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 24px;
  padding: 16px;
  background-color: #f5f5f5;
  border-radius: 8px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.summary-label {
  font-size: 14px;
  color: #666;
}

.summary-value {
  font-size: 16px;
  font-weight: bold;
  color: #1890ff;
}

/* 题目区域 */
.question-section {
  padding: 0 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.question-card {
  background-color: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.question-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
}

.question-type {
  font-size: 14px;
  color: #1890ff;
  background-color: #e6f7ff;
  padding: 4px 8px;
  border-radius: 12px;
}

.question-category {
  font-size: 14px;
  color: #666;
  background-color: #f0f0f0;
  padding: 4px 8px;
  border-radius: 12px;
}

.question-content {
  font-size: 16px;
  color: #333;
  line-height: 1.6;
  margin-bottom: 20px;
}

/* 选项样式 */
.options-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.option-item {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  cursor: pointer;
}

.option-item:active {
  background-color: #f5f5f5;
}

.option-item.selected {
  border-color: #1890ff;
  background-color: #e6f7ff;
}

.option-item.correct {
  border-color: #52c41a;
  background-color: #f6ffed;
}

.option-item.wrong {
  border-color: #ff4d4f;
  background-color: #fff1f0;
}

.option-item.missed {
  border-color: #faad14;
  background-color: #fff7e6;
}

.option-letter {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  font-size: 14px;
  color: #666;
}

.option-item.selected .option-letter {
  background-color: #1890ff;
  color: #fff;
}

.option-text {
  flex: 1;
  font-size: 14px;
  color: #333;
}

.option-correct,
.option-wrong {
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: bold;
}

.option-correct {
  color: #52c41a;
}

.option-wrong {
  color: #ff4d4f;
}

/* 判断题样式 */
.true-false-container {
  display: flex;
  gap: 16px;
}

.tf-option {
  flex: 1;
  padding: 16px;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  text-align: center;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.tf-option:active {
  background-color: #f5f5f5;
}

.tf-option.selected {
  border-color: #1890ff;
  background-color: #e6f7ff;
}

.tf-option.correct {
  border-color: #52c41a;
  background-color: #f6ffed;
}

.tf-option.wrong {
  border-color: #ff4d4f;
  background-color: #fff1f0;
}

.tf-text {
  font-size: 16px;
  color: #333;
}

/* 解析区域 */
.explanation-section {
  padding: 0 16px;
}

.explanation-card {
  background-color: #fff;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.explanation-title {
  display: block;
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 12px;
}

.explanation-content {
  display: block;
  font-size: 14px;
  color: #666;
  line-height: 1.6;
  margin-bottom: 16px;
}

.error-analysis {
  background-color: #fff1f0;
  border: 1px solid #ffccc7;
  border-radius: 8px;
  padding: 12px;
}

.analysis-title {
  display: block;
  font-size: 14px;
  font-weight: bold;
  color: #ff4d4f;
  margin-bottom: 8px;
}

.analysis-content {
  display: block;
  font-size: 14px;
  color: #666;
  line-height: 1.6;
}

/* 操作按钮 */
.action-buttons {
  padding: 0 16px;
  display: flex;
  gap: 12px;
}

.submit-btn,
.mastered-btn,
.next-btn {
  flex: 1;
  padding: 12px 0;
  font-size: 16px;
}

.submit-btn {
  background-color: #1890ff;
  color: #fff;
}

.submit-btn:disabled {
  background-color: #d9d9d9;
  color: #fff;
}

.mastered-btn {
  background-color: #52c41a;
  color: #fff;
}

.next-btn {
  background-color: #1890ff;
  color: #fff;
}

/* 结果区域 */
.result-section {
  padding: 0 16px;
}

.result-card {
  background-color: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  text-align: center;
}

.result-title {
  display: block;
  font-size: 20px;
  font-weight: bold;
  color: #333;
  margin-bottom: 12px;
}

.result-icon {
  display: block;
  font-size: 48px;
  margin-bottom: 20px;
}

/* 结果统计 */
.result-stats {
  display: flex;
  justify-content: space-around;
  margin-bottom: 20px;
  padding: 16px;
  background-color: #f5f5f5;
  border-radius: 8px;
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

/* 结果摘要 */
.result-summary {
  margin-bottom: 24px;
}

.summary-text {
  display: block;
  font-size: 14px;
  color: #666;
  line-height: 1.6;
  margin-bottom: 12px;
}

.summary-tips {
  display: block;
  font-size: 14px;
  color: #1890ff;
}

.review-again-btn,
.back-home-btn {
  flex: 1;
  padding: 12px 0;
  font-size: 16px;
}

.review-again-btn {
  background-color: #1890ff;
  color: #fff;
}

.back-home-btn {
  background-color: #f5f5f5;
  color: #666;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .review-summary {
    grid-template-columns: 1fr;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .result-stats {
    flex-direction: column;
    gap: 16px;
  }
}
</style>