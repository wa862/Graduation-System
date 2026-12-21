<template>
  <view class="error-practice-container">
    <!-- 顶部信息栏 -->
    <view class="top-bar">
      <view class="bar-title">错题练习</view>
      <view class="bar-info">
        <text>{{ errorStats.total }}道错题 | 已完成{{ errorStats.completed }}道</text>
      </view>
    </view>
    
    <!-- 进度条 -->
    <view class="progress-bar">
      <view class="progress-info">
        <text>{{ currentIndex + 1 }}/{{ filteredErrors.length }}</text>
      </view>
      <view class="progress">
        <view class="progress-fill" :style="{ width: progressPercentage + '%' }"></view>
      </view>
    </view>
    
    <!-- 题目内容 -->
    <scroll-view class="question-content" scroll-y="true">
      <view v-if="currentQuestion" class="question">
        <view class="question-header">
          <text class="question-type">{{ getTypeName(currentQuestion.type) }}</text>
          <text class="question-category">{{ getCategoryName(currentQuestion.category) }}</text>
        </view>
        
        <view class="question-title">
          <text>{{ currentQuestion.title }}</text>
        </view>
        
        <!-- 单选题 -->
        <view v-if="currentQuestion.type === 'single'" class="options">
          <view 
            class="option-item" 
            :class="{ selected: selectedOption === option.id }"
            v-for="option in currentQuestion.options" 
            :key="option.id"
            @click="selectOption(option.id)"
          >
            <view class="option-label">{{ option.id }}</view>
            <view class="option-text">{{ option.text }}</view>
          </view>
        </view>
        
        <!-- 多选题 -->
        <view v-if="currentQuestion.type === 'multiple'" class="options">
          <view 
            class="option-item" 
            :class="{ selected: selectedOptions.includes(option.id) }"
            v-for="option in currentQuestion.options" 
            :key="option.id"
            @click="toggleMultipleOption(option.id)"
          >
            <view class="option-label">{{ option.id }}</view>
            <view class="option-text">{{ option.text }}</view>
          </view>
        </view>
        
        <!-- 判断题 -->
        <view v-if="currentQuestion.type === 'judge'" class="judge-options">
          <view 
            class="judge-option" 
            :class="{ selected: selectedJudge === 'true' }"
            @click="selectedJudge = 'true'"
          >
            <text>正确</text>
          </view>
          <view 
            class="judge-option" 
            :class="{ selected: selectedJudge === 'false' }"
            @click="selectedJudge = 'false'"
          >
            <text>错误</text>
          </view>
        </view>
      </view>
    </scroll-view>
    
    <!-- 答题反馈区域 -->
    <view v-if="showFeedback" class="feedback-section">
      <view class="feedback-header" :class="{ correct: isCorrect, wrong: !isCorrect }">
        <text>{{ isCorrect ? '回答正确！' : '回答错误' }}</text>
      </view>
      <view class="feedback-content">
        <text class="feedback-title">答案解析：</text>
        <text class="feedback-text">{{ currentQuestion?.analysis }}</text>
        <text class="feedback-title">你的错误答案：</text>
        <text class="feedback-wrong">{{ getWrongAnswer() }}</text>
        <button class="ai-explain-btn" size="mini" @click="showAIExplanation">AI讲解</button>
      </view>
    </view>
    
    <!-- 底部操作栏 -->
    <view class="bottom-bar">
      <button class="prev-btn" :disabled="currentIndex === 0" @click="prevQuestion">上一题</button>
      <button 
        class="submit-btn" 
        :disabled="!canSubmit" 
        @click="submitAnswer"
      >
        {{ showFeedback ? '下一题' : '提交答案' }}
      </button>
      <button class="finish-btn" @click="finishPractice">完成练习</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';

// 模拟错题数据
const mockErrorQuestions = ref([
  {
    id: '1',
    title: '下列哪种数据结构是线性结构？',
    type: 'single',
    category: 'ds',
    options: [
      { id: 'A', text: '树' },
      { id: 'B', text: '图' },
      { id: 'C', text: '队列' },
      { id: 'D', text: '堆' }
    ],
    correctAnswer: 'C',
    userAnswer: 'A',
    analysis: '队列是一种特殊的线性表，它只允许在表的前端（front）进行删除操作，而在表的后端（rear）进行插入操作。树、图和堆都是非线性数据结构。',
    mistakeReason: '对线性结构的定义理解不清晰',
    isMastered: false,
    reviewCount: 0
  },
  {
    id: '2',
    title: 'TCP协议是面向连接的协议。',
    type: 'judge',
    category: 'network',
    correctAnswer: 'true',
    userAnswer: 'false',
    analysis: 'TCP（Transmission Control Protocol）是一种面向连接的、可靠的、基于字节流的传输层通信协议。',
    mistakeReason: '对TCP协议的基本特性记忆错误',
    isMastered: false,
    reviewCount: 1
  },
  {
    id: '3',
    title: '操作系统的主要功能包括哪些？（多选）',
    type: 'multiple',
    category: 'os',
    options: [
      { id: 'A', text: '进程管理' },
      { id: 'B', text: '内存管理' },
      { id: 'C', text: '文件管理' },
      { id: 'D', text: '设备管理' }
    ],
    correctAnswer: ['A', 'B', 'C', 'D'],
    userAnswer: ['A', 'B'],
    analysis: '操作系统的主要功能包括：进程管理、内存管理、文件管理、设备管理和用户接口等。',
    mistakeReason: '对操作系统功能的认识不全面',
    isMastered: false,
    reviewCount: 0
  }
]);

// 响应式数据
const errorQuestions = ref(mockErrorQuestions.value);
const currentIndex = ref(0);
const showFeedback = ref(false);
const isCorrect = ref(false);
const aiExplanationVisible = ref(false);

// 不同题型的答案存储
const selectedOption = ref('');
const selectedOptions = ref<string[]>([]);
const selectedJudge = ref('');
const completedErrors = ref<Set<string>>(new Set());

// 错题统计
const errorStats = ref({
  total: errorQuestions.value.length,
  completed: 0,
  mastered: 0
});

// 计算属性
const filteredErrors = computed(() => errorQuestions.value);
const totalQuestions = computed(() => filteredErrors.value.length);
const currentQuestion = computed(() => filteredErrors.value[currentIndex.value]);
const progressPercentage = computed(() => totalQuestions.value > 0 ? ((currentIndex.value + 1) / totalQuestions.value) * 100 : 0);

// 判断是否可以提交答案
const canSubmit = computed(() => {
  if (!currentQuestion.value) return false;
  
  switch (currentQuestion.value.type) {
    case 'single':
      return selectedOption.value !== '';
    case 'multiple':
      return selectedOptions.value.length > 0;
    case 'judge':
      return selectedJudge.value !== '';
    default:
      return false;
  }
});

// 获取题目类型名称
const getTypeName = (type: string): string => {
  const typeMap: Record<string, string> = {
    'single': '单选题',
    'multiple': '多选题',
    'judge': '判断题'
  };
  return typeMap[type] || type;
};

// 获取分类名称
const getCategoryName = (category: string): string => {
  const categoryMap: Record<string, string> = {
    'ds': '数据结构',
    'os': '操作系统',
    'network': '计算机网络'
  };
  return categoryMap[category] || category;
};

// 选择单选题选项
const selectOption = (optionId: string) => {
  selectedOption.value = optionId;
};

// 切换多选题选项
const toggleMultipleOption = (optionId: string) => {
  const index = selectedOptions.value.indexOf(optionId);
  if (index > -1) {
    selectedOptions.value.splice(index, 1);
  } else {
    selectedOptions.value.push(optionId);
  }
};

// 提交答案
const submitAnswer = () => {
  if (!currentQuestion.value) return;
  
  switch (currentQuestion.value.type) {
    case 'single':
      isCorrect.value = selectedOption.value === currentQuestion.value.correctAnswer;
      break;
    case 'multiple':
      const sortedUserAnswers = [...selectedOptions.value].sort();
      const sortedCorrectAnswers = [...currentQuestion.value.correctAnswer].sort();
      isCorrect.value = JSON.stringify(sortedUserAnswers) === JSON.stringify(sortedCorrectAnswers);
      break;
    case 'judge':
      isCorrect.value = selectedJudge.value === currentQuestion.value.correctAnswer;
      break;
  }
  
  showFeedback.value = true;
  
  // 如果回答正确，标记为已完成
  if (isCorrect.value && !completedErrors.value.has(currentQuestion.value.id)) {
    completedErrors.value.add(currentQuestion.value.id);
    errorStats.value.completed++;
  }
};

// 上一题
const prevQuestion = () => {
  if (currentIndex.value > 0) {
    resetAnswers();
    currentIndex.value--;
    loadQuestionState();
  }
};

// 下一题
const nextQuestion = () => {
  if (currentIndex.value < totalQuestions.value - 1) {
    resetAnswers();
    currentIndex.value++;
    loadQuestionState();
  }
};

// 重置答案
const resetAnswers = () => {
  selectedOption.value = '';
  selectedOptions.value = [];
  selectedJudge.value = '';
  showFeedback.value = false;
  isCorrect.value = false;
};

// 加载题目状态
const loadQuestionState = () => {
  // 可以根据需要加载之前的答题状态
};

// 获取错误答案文本
const getWrongAnswer = (): string => {
  if (!currentQuestion.value) return '';
  return currentQuestion.value.userAnswer instanceof Array 
    ? currentQuestion.value.userAnswer.join(', ') 
    : currentQuestion.value.userAnswer;
};

// 显示AI讲解
const showAIExplanation = () => {
  uni.navigateTo({
    url: `/pages/ai/tutor?questionId=${currentQuestion.value?.id}`
  });
};

// 完成练习
const finishPractice = () => {
  uni.showModal({
    title: '完成练习',
    content: `本次练习完成了${errorStats.value.completed}道错题，继续加油！`,
    showCancel: false,
    success: () => {
      uni.navigateBack();
    }
  });
};

// 页面加载时执行
onMounted(() => {
  console.log('错题练习页面加载完成');
});
</script>

<style scoped>
.error-practice-container {
  min-height: 100vh;
  background-color: #f5f7fa;
  padding: 16px;
  box-sizing: border-box;
}

/* 顶部信息栏 */
.top-bar {
  background-color: #fff;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.bar-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.bar-info {
  font-size: 14px;
  color: #666;
}

/* 进度条 */
.progress-bar {
  background-color: #fff;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.progress-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 14px;
  color: #666;
}

.progress {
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

/* 题目内容 */
.question-content {
  background-color: #fff;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  min-height: 400px;
}

.question {
  padding-bottom: 20px;
}

.question-header {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.question-type {
  background-color: #e6f7ff;
  color: #1890ff;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
}

.question-category {
  background-color: #f0f9ff;
  color: #36cfc9;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
}

.question-title {
  font-size: 16px;
  color: #333;
  line-height: 1.6;
  margin-bottom: 20px;
}

/* 选项样式 */
.options {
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
  transition: all 0.3s;
}

.option-item:active {
  background-color: #f5f5f5;
}

.option-item.selected {
  border-color: #1890ff;
  background-color: #e6f7ff;
}

.option-label {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 1px solid #d9d9d9;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  font-size: 14px;
  color: #666;
}

.option-item.selected .option-label {
  background-color: #1890ff;
  border-color: #1890ff;
  color: #fff;
}

.option-text {
  flex: 1;
  font-size: 14px;
  color: #333;
}

/* 判断题样式 */
.judge-options {
  display: flex;
  gap: 16px;
}

.judge-option {
  flex: 1;
  padding: 16px;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
}

.judge-option:active {
  background-color: #f5f5f5;
}

.judge-option.selected {
  border-color: #1890ff;
  background-color: #e6f7ff;
  color: #1890ff;
}

/* 反馈区域 */
.feedback-section {
  background-color: #fff;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.feedback-header {
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 12px;
  font-size: 16px;
  font-weight: bold;
}

.feedback-header.correct {
  background-color: #f6ffed;
  color: #52c41a;
}

.feedback-header.wrong {
  background-color: #fff2f0;
  color: #ff4d4f;
}

.feedback-content {
  font-size: 14px;
  line-height: 1.6;
}

.feedback-title {
  display: block;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.feedback-text {
  display: block;
  color: #666;
  margin-bottom: 12px;
}

.feedback-wrong {
  display: block;
  color: #ff4d4f;
  margin-bottom: 12px;
  font-weight: bold;
}

.ai-explain-btn {
  background-color: #f0f9ff;
  color: #1890ff;
  border: 1px solid #91d5ff;
  margin-top: 8px;
}

/* 底部操作栏 */
.bottom-bar {
  display: flex;
  gap: 12px;
  padding: 16px;
  background-color: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.prev-btn {
  flex: 1;
  background-color: #f5f5f5;
  color: #666;
}

.submit-btn {
  flex: 1.5;
  background-color: #1890ff;
  color: #fff;
}

.finish-btn {
  flex: 1;
  background-color: #52c41a;
  color: #fff;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .error-practice-container {
    padding: 12px;
  }
  
  .bottom-bar {
    flex-direction: column;
  }
  
  .bottom-bar button {
    width: 100%;
  }
}
</style>