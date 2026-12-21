<template>
  <view class="practice-container">
    <!-- 顶部导航栏 -->
    <view class="top-nav">
      <text class="nav-title">练习模式</text>
      <view class="nav-right">
        <text class="settings-btn" @click="showSettings">⚙️</text>
      </view>
    </view>
    
    <!-- 进度条区域 -->
    <view class="progress-section">
      <text class="progress-text">{{ currentQuestionIndex + 1 }}/{{ totalQuestions }}</text>
      <view class="progress-bar">
        <view 
          class="progress-fill" 
          :style="{ width: progressPercentage + '%' }"
        ></view>
      </view>
    </view>
    
    <!-- 题目内容区域 -->
    <scroll-view class="question-content" scroll-y="true" show-scrollbar="false">
      <view v-if="currentQuestion" class="question-wrapper">
        <!-- 题型和难度标签 -->
        <view class="question-meta">
          <text class="question-type">{{ getTypeName(currentQuestion.type) }}</text>
          <text class="question-difficulty">{{ currentQuestion.difficulty }}</text>
        </view>
        
        <!-- 题目文本 -->
        <view class="question-text">
          {{ currentQuestion.title }}
        </view>
        
        <!-- 单选题 -->
        <view v-if="currentQuestion.type === 'single'" class="options-container">
          <view 
            class="option-item" 
            :class="{ selected: selectedOption === option.id }"
            v-for="option in currentQuestion.options" 
            :key="option.id"
            @click="selectOption(option.id)"
          >
            <view class="option-circle" :class="{ selected: selectedOption === option.id }">
              <text class="option-letter">{{ option.id }}</text>
            </view>
            <text class="option-content">{{ option.text }}</text>
          </view>
        </view>
        
        <!-- 多选题 -->
        <view v-if="currentQuestion.type === 'multiple'" class="options-container">
          <view 
            class="option-item" 
            :class="{ selected: selectedOptions.includes(option.id) }"
            v-for="option in currentQuestion.options" 
            :key="option.id"
            @click="toggleMultipleOption(option.id)"
          >
            <view class="option-square" :class="{ selected: selectedOptions.includes(option.id) }">
              <text v-if="selectedOptions.includes(option.id)" class="check-mark">✓</text>
              <text v-else class="option-letter">{{ option.id }}</text>
            </view>
            <text class="option-content">{{ option.text }}</text>
          </view>
        </view>
        
        <!-- 判断题 -->
        <view v-if="currentQuestion.type === 'judge'" class="judge-container">
          <view 
            class="judge-option" 
            :class="{ selected: selectedJudge === 'true' }"
            @click="selectedJudge = 'true'"
          >
            <text class="judge-text">正确</text>
          </view>
          <view 
            class="judge-option" 
            :class="{ selected: selectedJudge === 'false' }"
            @click="selectedJudge = 'false'"
          >
            <text class="judge-text">错误</text>
          </view>
        </view>
      </view>
    </scroll-view>
    
    <!-- 底部操作栏 -->
    <view class="bottom-actions">
      <button class="prev-btn" :disabled="currentQuestionIndex === 0" @click="prevQuestion">
        上一题
      </button>
      <button 
        class="submit-btn" 
        :disabled="!canSubmit" 
        @click="submitBtnClick"
      >
        {{ showFeedback ? '下一题' : '提交答案' }}
      </button>
    </view>
    
    <!-- 答题反馈区域 -->
    <view v-if="showFeedback" class="feedback-container">
      <view class="feedback-header" :class="isCorrect ? 'correct' : 'wrong'">
        <text class="feedback-icon">{{ isCorrect ? '✓' : '✗' }}</text>
        <text class="feedback-title">{{ isCorrect ? '回答正确！' : '回答错误' }}</text>
      </view>
      <view class="feedback-content">
        <text class="analysis-title">答案解析：</text>
        <text class="analysis-text">{{ currentQuestion?.analysis }}</text>
        <view class="action-buttons">
          <button class="ai-explain-btn" @click="showAIExplanation">
            AI讲解
          </button>
          <button class="collect-btn" @click="collectQuestion">
            收藏题目
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';

// 模拟题目数据
const mockQuestions = ref([
  {
    id: '1',
    title: '下列哪种数据结构是线性结构？',
    type: 'single',
    difficulty: '简单',
    options: [
      { id: 'A', text: '树' },
      { id: 'B', text: '图' },
      { id: 'C', text: '队列' },
      { id: 'D', text: '堆' }
    ],
    correctAnswer: 'C',
    analysis: '队列是一种特殊的线性表，它只允许在表的前端（front）进行删除操作，而在表的后端（rear）进行插入操作。树、图和堆都是非线性数据结构。'
  },
  {
    id: '2',
    title: '操作系统的主要功能包括哪些？（多选）',
    type: 'multiple',
    difficulty: '中等',
    options: [
      { id: 'A', text: '进程管理' },
      { id: 'B', text: '内存管理' },
      { id: 'C', text: '文件管理' },
      { id: 'D', text: '设备管理' }
    ],
    correctAnswer: ['A', 'B', 'C', 'D'],
    analysis: '操作系统的主要功能包括：进程管理、内存管理、文件管理、设备管理和用户接口等。'
  },
  {
    id: '3',
    title: 'TCP协议是面向连接的协议。',
    type: 'judge',
    difficulty: '简单',
    correctAnswer: 'true',
    analysis: 'TCP（Transmission Control Protocol）是一种面向连接的、可靠的、基于字节流的传输层通信协议。'
  }
]);

// 响应式数据
const questions = ref(mockQuestions.value);
const currentQuestionIndex = ref(0);
const showFeedback = ref(false);
const isCorrect = ref(false);

// 不同题型的答案存储
const selectedOption = ref('');
const selectedOptions = ref<string[]>([]);
const selectedJudge = ref('');

// 计算属性
const totalQuestions = computed(() => questions.value.length);
const currentQuestion = computed(() => questions.value[currentQuestionIndex.value]);
const progressPercentage = computed(() => ((currentQuestionIndex.value + 1) / totalQuestions.value) * 100);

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

// 获取题型名称
const getTypeName = (type: string) => {
  const typeMap: Record<string, string> = {
    'single': '单选题',
    'multiple': '多选题',
    'judge': '判断题'
  };
  return typeMap[type] || '未知题型';
};

// 选择单选项
const selectOption = (optionId: string) => {
  selectedOption.value = optionId;
};

// 切换多选项
const toggleMultipleOption = (optionId: string) => {
  const index = selectedOptions.value.indexOf(optionId);
  if (index > -1) {
    selectedOptions.value.splice(index, 1);
  } else {
    selectedOptions.value.push(optionId);
  }
};

// 提交答案
const submitAnswer = async () => {
  if (!currentQuestion.value) return;
  
  // 检查答案是否正确
  let userAnswer: string | string[] = '';
  
  switch (currentQuestion.value.type) {
    case 'single':
      userAnswer = selectedOption.value;
      isCorrect.value = selectedOption.value === currentQuestion.value.correctAnswer;
      break;
    case 'multiple':
      userAnswer = selectedOptions.value;
      const correctAnswers = currentQuestion.value.correctAnswer as string[];
      isCorrect.value = 
        selectedOptions.value.length === correctAnswers.length &&
        selectedOptions.value.every(option => correctAnswers.includes(option));
      break;
    case 'judge':
      userAnswer = selectedJudge.value;
      isCorrect.value = selectedJudge.value === currentQuestion.value.correctAnswer;
      break;
  }
  
  showFeedback.value = true;
  
  // 记录答题
  try {
    await QuestionService.recordAnswer({
      questionId: currentQuestion.value.id,
      answer: userAnswer,
      isCorrect: isCorrect.value,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('记录答题失败:', error);
  }
};

// 下一题
const nextQuestion = () => {
  if (currentQuestionIndex.value < totalQuestions.value - 1) {
    currentQuestionIndex.value++;
    resetAnswerState();
    showFeedback.value = false;
  } else {
    // 最后一题，跳转到结果页
    uni.showToast({
      title: '练习完成！',
      icon: 'success'
    });
    setTimeout(() => {
      uni.navigateTo({
        url: '/pages/dashboard/index'
      });
    }, 1000);
  }
};

// 上一题
const prevQuestion = () => {
  if (currentQuestionIndex.value > 0) {
    currentQuestionIndex.value--;
    resetAnswerState();
    showFeedback.value = false;
  }
};

// 重置答案状态
const resetAnswerState = () => {
  selectedOption.value = '';
  selectedOptions.value = [];
  selectedJudge.value = '';
};

// AI讲解
const showAIExplanation = () => {
  uni.showToast({
    title: 'AI讲解进行中...',
    icon: 'loading',
    duration: 2000
  });
};

// 收藏题目
const collectQuestion = () => {
  uni.showToast({
    title: '题目已收藏！',
    icon: 'success'
  });
};

// 设置按钮点击
const showSettings = () => {
  uni.showModal({
    title: '练习设置',
    content: '选择练习参数',
    showCancel: true
  });
};

// 监听按钮点击，如果显示了反馈，则切换到下一题
const submitBtnClick = () => {
  if (showFeedback.value) {
    nextQuestion();
  } else {
    submitAnswer();
  }
};

// 组件挂载时初始化
onMounted(() => {
  console.log('练习页面加载完成');
});
</script>

<style scoped>
.practice-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f5f7fa;
}

/* 顶部导航栏 */
.top-nav {
  background-color: #fff;
  padding: 20rpx 30rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1rpx solid #e0e0e0;
}

.nav-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
}

.settings-btn {
  font-size: 36rpx;
}

/* 进度条区域 */
.progress-section {
  background-color: white;
  padding: 24rpx 30rpx;
  border-bottom: 1rpx solid #e0e0e0;
}

.progress-text {
  font-size: 28rpx;
  color: #666;
  margin-bottom: 16rpx;
  text-align: right;
}

.progress-bar {
  height: 8rpx;
  background-color: #e0e0e0;
  border-radius: 4rpx;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background-color: #1890ff;
  transition: width 0.3s ease;
}

/* 题目内容区域 */
.question-content {
  flex: 1;
  padding: 30rpx;
  overflow-y: auto;
}

.question-wrapper {
  background-color: white;
  border-radius: 12rpx;
  padding: 40rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
  border: 1rpx solid #f0f0f0;
}

/* 题目元信息 */
.question-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
}

.question-type {
  background-color: #e6f7ff;
  color: #1890ff;
  padding: 8rpx 16rpx;
  border-radius: 20rpx;
  font-size: 24rpx;
}

.question-difficulty {
  font-size: 24rpx;
  color: #ff4d4f;
}

/* 题目文本 */
.question-text {
  font-size: 32rpx;
  color: #333;
  line-height: 1.6;
  margin-bottom: 40rpx;
}

/* 选项容器 */
.options-container {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

/* 选项项 */
.option-item {
  display: flex;
  align-items: center;
  padding: 24rpx;
  background-color: #f8f8f8;
  border-radius: 8rpx;
  border: 1rpx solid #e0e0e0;
  transition: all 0.3s ease;
}

.option-item.selected {
  background-color: #e3f2fd;
  border-color: #1890ff;
}

/* 单选圆圈 */
.option-circle {
  width: 60rpx;
  height: 60rpx;
  border-radius: 50%;
  background-color: white;
  border: 2rpx solid #ddd;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20rpx;
  font-weight: bold;
  font-size: 28rpx;
  color: #666;
  transition: all 0.3s ease;
}

.option-circle.selected {
  background-color: #1890ff;
  border-color: #1890ff;
  color: white;
}

/* 多选方框 */
.option-square {
  width: 60rpx;
  height: 60rpx;
  border-radius: 8rpx;
  background-color: white;
  border: 2rpx solid #ddd;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20rpx;
  font-weight: bold;
  font-size: 28rpx;
  color: #666;
  transition: all 0.3s ease;
}

.option-square.selected {
  background-color: #1890ff;
  border-color: #1890ff;
  color: white;
}

.check-mark {
  font-size: 32rpx;
  color: white;
}

/* 选项内容 */
.option-content {
  font-size: 30rpx;
  color: #333;
  flex: 1;
}

/* 判断题容器 */
.judge-container {
  display: flex;
  gap: 20rpx;
  justify-content: center;
}

.judge-option {
  flex: 1;
  padding: 30rpx;
  background-color: #f8f8f8;
  border: 2rpx solid #e0e0e0;
  border-radius: 8rpx;
  text-align: center;
  transition: all 0.3s ease;
}

.judge-option.selected {
  background-color: #e3f2fd;
  border-color: #1890ff;
}

.judge-text {
  font-size: 32rpx;
  color: #333;
}

/* 底部操作栏 */
.bottom-actions {
  background-color: white;
  padding: 20rpx 30rpx;
  border-top: 1rpx solid #e0e0e0;
  display: flex;
  gap: 20rpx;
}

.prev-btn, .submit-btn {
  flex: 1;
  padding: 24rpx;
  font-size: 32rpx;
  border-radius: 8rpx;
  border: none;
}

.prev-btn {
  background-color: #f5f5f5;
  color: #666;
}

.prev-btn:disabled {
  background-color: #f0f0f0;
  color: #ccc;
}

.submit-btn {
  background-color: #1890ff;
  color: white;
}

.submit-btn:disabled {
  background-color: #bae7ff;
  color: rgba(255, 255, 255, 0.6);
}

/* 反馈容器 */
.feedback-container {
  background-color: white;
  border-top: 1rpx solid #e0e0e0;
  padding: 30rpx;
}

.feedback-header {
  display: flex;
  align-items: center;
  margin-bottom: 20rpx;
  padding: 20rpx;
  border-radius: 8rpx;
}

.feedback-header.correct {
  background-color: #f6ffed;
  border: 1rpx solid #b7eb8f;
}

.feedback-header.wrong {
  background-color: #fff2f0;
  border: 1rpx solid #ffccc7;
}

.feedback-icon {
  font-size: 36rpx;
  margin-right: 16rpx;
  font-weight: bold;
}

.feedback-header.correct .feedback-icon {
  color: #52c41a;
}

.feedback-header.wrong .feedback-icon {
  color: #ff4d4f;
}

.feedback-title {
  font-size: 32rpx;
  font-weight: bold;
}

.analysis-title {
  font-size: 28rpx;
  color: #666;
  margin-bottom: 16rpx;
  display: block;
}

.analysis-text {
  font-size: 30rpx;
  color: #333;
  line-height: 1.6;
  margin-bottom: 30rpx;
  display: block;
}

.action-buttons {
  display: flex;
  gap: 20rpx;
}

.ai-explain-btn, .collect-btn {
  flex: 1;
  padding: 20rpx;
  font-size: 28rpx;
  border-radius: 8rpx;
  border: none;
}

.ai-explain-btn {
  background-color: #722ed1;
  color: white;
}

.collect-btn {
  background-color: #fa8c16;
  color: white;
}
</style>