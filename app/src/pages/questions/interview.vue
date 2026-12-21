<template>
  <view class="interview-container">
    <!-- 顶部信息栏 -->
    <view class="top-bar">
      <view class="bar-title">面试模式</view>
      <view class="bar-subtitle">模拟真实面试场景，提升表达能力</view>
    </view>
    
    <!-- 模式选择 -->
    <view class="mode-selection">
      <view 
        class="mode-item" 
        :class="{ active: currentMode === 'computer' }"
        @click="switchMode('computer')"
      >
        <view class="mode-icon">💻</view>
        <text class="mode-text">计算机基础</text>
      </view>
      <view 
        class="mode-item" 
        :class="{ active: currentMode === 'frontend' }"
        @click="switchMode('frontend')"
      >
        <view class="mode-icon">🎨</view>
        <text class="mode-text">前端开发</text>
      </view>
      <view 
        class="mode-item" 
        :class="{ active: currentMode === 'backend' }"
        @click="switchMode('backend')"
      >
        <view class="mode-icon">⚙️</view>
        <text class="mode-text">后端开发</text>
      </view>
    </view>
    
    <!-- 面试进度 -->
    <view class="interview-progress">
      <view class="progress-info">
        <text>{{ currentQuestionIndex + 1 }}/{{ filteredQuestions.length }}题</text>
        <text v-if="interviewActive">剩余时间：{{ formatTime(remainingTime) }}</text>
      </view>
      <view class="progress-bar">
        <view class="progress-fill" :style="{ width: progressPercentage + '%' }"></view>
      </view>
    </view>
    
    <!-- 准备阶段 -->
    <view v-if="!interviewActive" class="prepare-section">
      <view class="prepare-content">
        <text class="prepare-title">准备开始面试</text>
        <text class="prepare-text">点击开始后，系统将随机出题，每题思考时间有限，请做好准备。</text>
        <text class="prepare-tips">💡 提示：深呼吸，保持自信，表达清晰</text>
        
        <view class="settings-section">
          <text class="settings-title">面试设置</text>
          <view class="setting-item">
            <text class="setting-label">题目数量：</text>
            <view class="setting-options">
              <text 
                class="option" 
                :class="{ active: questionCount === 5 }"
                @click="questionCount = 5"
              >5题</text>
              <text 
                class="option" 
                :class="{ active: questionCount === 10 }"
                @click="questionCount = 10"
              >10题</text>
              <text 
                class="option" 
                :class="{ active: questionCount === 15 }"
                @click="questionCount = 15"
              >15题</text>
            </view>
          </view>
          <view class="setting-item">
            <text class="setting-label">每题时间：</text>
            <view class="setting-options">
              <text 
                class="option" 
                :class="{ active: questionTime === 60 }"
                @click="questionTime = 60"
              >60秒</text>
              <text 
                class="option" 
                :class="{ active: questionTime === 90 }"
                @click="questionTime = 90"
              >90秒</text>
              <text 
                class="option" 
                :class="{ active: questionTime === 120 }"
                @click="questionTime = 120"
              >120秒</text>
            </view>
          </view>
        </view>
        
        <button class="start-btn" @click="startInterview">开始面试</button>
      </view>
    </view>
    
    <!-- 面试进行中 -->
    <view v-if="interviewActive" class="question-section">
      <view class="question-card">
        <view class="question-number">第{{ currentQuestionIndex + 1 }}题</view>
        <view class="question-content">
          <text>{{ currentQuestion?.question }}</text>
        </view>
        <view class="question-category">{{ currentQuestion?.category }}</view>
      </view>
      
      <view class="recording-tips">
        <text class="tips-icon">🎤</text>
        <text class="tips-text">请思考后开始回答，建议录音以便后续复盘</text>
      </view>
      
      <view class="action-buttons">
        <button class="next-btn" @click="nextQuestion">下一题</button>
        <button class="end-btn" @click="endInterview">结束面试</button>
      </view>
    </view>
    
    <!-- 面试结束 -->
    <view v-if="interviewEnded" class="result-section">
      <view class="result-content">
        <text class="result-title">面试完成！</text>
        <view class="result-stats">
          <view class="stat-item">
            <text class="stat-number">{{ completedQuestions }}</text>
            <text class="stat-label">完成题目</text>
          </view>
          <view class="stat-item">
            <text class="stat-number">{{ totalInterviewTime }}s</text>
            <text class="stat-label">总用时</text>
          </view>
          <view class="stat-item">
            <text class="stat-number">{{ avgResponseTime }}s</text>
            <text class="stat-label">平均回答时间</text>
          </view>
        </view>
        
        <view class="review-section">
          <text class="review-title">面试复盘</text>
          <text class="review-tips">建议回顾以下题目，进行针对性学习：</text>
          <view 
            class="review-item" 
            v-for="(question, index) in reviewedQuestions.slice(0, 5)" 
            :key="index"
          >
            <text class="review-question">{{ question.question }}</text>
            <button class="review-btn" size="mini" @click="showQuestionDetail(question.id)">查看详情</button>
          </view>
        </view>
        
        <view class="action-buttons">
          <button class="replay-btn" @click="replayInterview">重新开始</button>
          <button class="exit-btn" @click="exitInterview">退出面试</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';

// 模拟面试题库
const mockInterviewQuestions = ref([
  {
    id: '1',
    question: '请解释什么是闭包（Closure），并举例说明其应用场景。',
    category: '前端开发',
    difficulty: '中等',
    type: 'frontend',
    keywords: ['闭包', 'JavaScript', '作用域']
  },
  {
    id: '2',
    question: '描述TCP/IP协议的三次握手过程。',
    category: '计算机网络',
    difficulty: '简单',
    type: 'computer',
    keywords: ['TCP', '三次握手', '网络协议']
  },
  {
    id: '3',
    question: '什么是RESTful API？它有哪些主要特点？',
    category: '后端开发',
    difficulty: '中等',
    type: 'backend',
    keywords: ['RESTful', 'API', '后端架构']
  },
  {
    id: '4',
    question: '请解释虚拟DOM的原理及其优势。',
    category: '前端开发',
    difficulty: '困难',
    type: 'frontend',
    keywords: ['虚拟DOM', 'React', 'Vue']
  },
  {
    id: '5',
    question: '简述操作系统中的进程与线程的区别。',
    category: '操作系统',
    difficulty: '中等',
    type: 'computer',
    keywords: ['进程', '线程', '操作系统']
  },
  {
    id: '6',
    question: '什么是微服务架构？它与单体架构相比有什么优缺点？',
    category: '后端开发',
    difficulty: '中等',
    type: 'backend',
    keywords: ['微服务', '架构设计', '分布式']
  },
  {
    id: '7',
    question: '请解释事件循环（Event Loop）的工作原理。',
    category: '前端开发',
    difficulty: '困难',
    type: 'frontend',
    keywords: ['事件循环', 'JavaScript', '异步编程']
  },
  {
    id: '8',
    question: '什么是二叉树？请简述几种常见的二叉树遍历方法。',
    category: '数据结构',
    difficulty: '简单',
    type: 'computer',
    keywords: ['二叉树', '遍历算法', '数据结构']
  },
  {
    id: '9',
    question: '请解释数据库索引的原理及其优缺点。',
    category: '数据库',
    difficulty: '中等',
    type: 'backend',
    keywords: ['索引', '数据库优化', 'B+树']
  },
  {
    id: '10',
    question: '什么是跨域问题？如何解决？',
    category: '前端开发',
    difficulty: '简单',
    type: 'frontend',
    keywords: ['跨域', 'CORS', '前端安全']
  }
]);

// 响应式数据
const interviewQuestions = ref(mockInterviewQuestions.value);
const currentMode = ref('computer'); // 'computer', 'frontend', 'backend'
const interviewActive = ref(false);
const interviewEnded = ref(false);
const currentQuestionIndex = ref(0);
const remainingTime = ref(90);
const timer = ref<number | null>(null);
const questionCount = ref(5);
const questionTime = ref(90);

// 面试统计数据
const completedQuestions = ref(0);
const totalInterviewTime = ref(0);
const avgResponseTime = ref(0);
const reviewedQuestions = ref<any[]>([]);
const startTime = ref(0);
const questionStartTime = ref(0);
const questionTimes = ref<number[]>([]);

// 计算属性
const filteredQuestions = computed(() => {
  return interviewQuestions.value.filter(q => q.type === currentMode.value).slice(0, questionCount.value);
});

const currentQuestion = computed(() => {
  return filteredQuestions.value[currentQuestionIndex.value];
});

const progressPercentage = computed(() => {
  return filteredQuestions.value.length > 0 ? 
    ((currentQuestionIndex.value + 1) / filteredQuestions.value.length) * 100 : 0;
});

// 切换模式
const switchMode = (mode: string) => {
  currentMode.value = mode;
  currentQuestionIndex.value = 0;
  resetInterview();
};

// 开始面试
const startInterview = () => {
  interviewActive.value = true;
  interviewEnded.value = false;
  currentQuestionIndex.value = 0;
  remainingTime.value = questionTime.value;
  completedQuestions.value = 0;
  totalInterviewTime.value = 0;
  avgResponseTime.value = 0;
  questionTimes.value = [];
  reviewedQuestions.value = [];
  
  startTime.value = Date.now();
  questionStartTime.value = Date.now();
  
  // 开始计时
  startTimer();
};

// 下一题
const nextQuestion = () => {
  // 记录答题时间
  const answerTime = Math.floor((Date.now() - questionStartTime.value) / 1000);
  questionTimes.value.push(answerTime);
  completedQuestions.value++;
  
  // 添加到复习列表
  if (currentQuestion.value) {
    reviewedQuestions.value.push(currentQuestion.value);
  }
  
  if (currentQuestionIndex.value < filteredQuestions.value.length - 1) {
    currentQuestionIndex.value++;
    remainingTime.value = questionTime.value;
    questionStartTime.value = Date.now();
  } else {
    endInterview();
  }
};

// 结束面试
const endInterview = () => {
  stopTimer();
  interviewActive.value = false;
  interviewEnded.value = true;
  
  // 计算统计数据
  totalInterviewTime.value = Math.floor((Date.now() - startTime.value) / 1000);
  avgResponseTime.value = questionTimes.value.length > 0 ? 
    Math.round(questionTimes.value.reduce((a, b) => a + b, 0) / questionTimes.value.length) : 0;
};

// 重新开始面试
const replayInterview = () => {
  resetInterview();
  startInterview();
};

// 退出面试
const exitInterview = () => {
  resetInterview();
};

// 重置面试状态
const resetInterview = () => {
  stopTimer();
  interviewActive.value = false;
  interviewEnded.value = false;
  currentQuestionIndex.value = 0;
  remainingTime.value = questionTime.value;
  completedQuestions.value = 0;
  totalInterviewTime.value = 0;
  avgResponseTime.value = 0;
  questionTimes.value = [];
  reviewedQuestions.value = [];
};

// 开始计时器
const startTimer = () => {
  stopTimer(); // 先停止之前的计时器
  timer.value = setInterval(() => {
    if (remainingTime.value > 0) {
      remainingTime.value--;
    } else {
      // 时间到，自动下一题
      nextQuestion();
    }
  }, 1000);
};

// 停止计时器
const stopTimer = () => {
  if (timer.value) {
    clearInterval(timer.value);
    timer.value = null;
  }
};

// 格式化时间
const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

// 查看题目详情
const showQuestionDetail = (questionId: string) => {
  // 这里可以跳转到题目详情页面或显示更多信息
  uni.showModal({
    title: '题目详情',
    content: `查看题目ID: ${questionId}的详细解析`,
    showCancel: false
  });
};

// 组件销毁时清理计时器
onUnmounted(() => {
  stopTimer();
});

// 页面加载时执行
onMounted(() => {
  console.log('面试模式页面加载完成');
});
</script>

<style scoped>
.interview-container {
  min-height: 100vh;
  background-color: #f5f7fa;
  padding: 16px;
  box-sizing: border-box;
}

/* 顶部信息栏 */
.top-bar {
  background-color: #fff;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 16px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.bar-title {
  font-size: 20px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.bar-subtitle {
  font-size: 14px;
  color: #666;
}

/* 模式选择 */
.mode-selection {
  background-color: #fff;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
  display: flex;
  gap: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.mode-item {
  flex: 1;
  padding: 16px;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  transition: all 0.3s;
}

.mode-item:active {
  transform: scale(0.98);
}

.mode-item.active {
  border-color: #1890ff;
  background-color: #e6f7ff;
}

.mode-icon {
  font-size: 32px;
}

.mode-text {
  font-size: 14px;
  color: #333;
}

.mode-item.active .mode-text {
  color: #1890ff;
  font-weight: bold;
}

/* 面试进度 */
.interview-progress {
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

/* 准备阶段 */
.prepare-section {
  background-color: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.prepare-content {
  text-align: center;
}

.prepare-title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 16px;
}

.prepare-text {
  display: block;
  font-size: 14px;
  color: #666;
  line-height: 1.6;
  margin-bottom: 20px;
}

.prepare-tips {
  display: block;
  font-size: 14px;
  color: #1890ff;
  margin-bottom: 24px;
}

/* 设置区域 */
.settings-section {
  background-color: #f5f5f5;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 24px;
}

.settings-title {
  display: block;
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 16px;
}

.setting-item {
  margin-bottom: 16px;
}

.setting-item:last-child {
  margin-bottom: 0;
}

.setting-label {
  display: block;
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.setting-options {
  display: flex;
  gap: 12px;
}

.option {
  flex: 1;
  padding: 8px 16px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
}

.option.active {
  border-color: #1890ff;
  background-color: #1890ff;
  color: #fff;
}

/* 问题展示区域 */
.question-section {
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

.question-number {
  font-size: 14px;
  color: #1890ff;
  margin-bottom: 12px;
}

.question-content {
  font-size: 18px;
  color: #333;
  line-height: 1.6;
  margin-bottom: 16px;
  min-height: 120px;
}

.question-category {
  font-size: 12px;
  color: #999;
  background-color: #f0f0f0;
  padding: 4px 12px;
  border-radius: 12px;
  display: inline-block;
}

/* 录音提示 */
.recording-tips {
  display: flex;
  align-items: center;
  gap: 8px;
  background-color: #fff7e6;
  border: 1px solid #ffd591;
  border-radius: 8px;
  padding: 12px 16px;
  color: #fa8c16;
}

.tips-icon {
  font-size: 20px;
}

.tips-text {
  font-size: 14px;
}

/* 结果展示区域 */
.result-section {
  background-color: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.result-content {
  text-align: center;
}

.result-title {
  font-size: 20px;
  font-weight: bold;
  color: #333;
  margin-bottom: 20px;
}

/* 统计数据 */
.result-stats {
  display: flex;
  justify-content: space-around;
  margin-bottom: 24px;
  padding: 16px;
  background-color: #f5f5f5;
  border-radius: 8px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.stat-number {
  font-size: 24px;
  font-weight: bold;
  color: #1890ff;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

/* 复盘区域 */
.review-section {
  margin-bottom: 24px;
  text-align: left;
}

.review-title {
  display: block;
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 12px;
}

.review-tips {
  display: block;
  font-size: 14px;
  color: #666;
  margin-bottom: 16px;
}

.review-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  margin-bottom: 8px;
}

.review-question {
  flex: 1;
  font-size: 14px;
  color: #333;
  margin-right: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.review-btn {
  background-color: #f0f9ff;
  color: #1890ff;
  border: 1px solid #91d5ff;
}

/* 按钮样式 */
.start-btn {
  background-color: #1890ff;
  color: #fff;
  padding: 12px 24px;
  font-size: 16px;
}

.action-buttons {
  display: flex;
  gap: 12px;
}

.next-btn {
  flex: 1;
  background-color: #1890ff;
  color: #fff;
}

.end-btn {
  flex: 1;
  background-color: #ff4d4f;
  color: #fff;
}

.replay-btn {
  flex: 1;
  background-color: #1890ff;
  color: #fff;
}

.exit-btn {
  flex: 1;
  background-color: #f5f5f5;
  color: #666;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .interview-container {
    padding: 12px;
  }
  
  .mode-selection {
    flex-direction: column;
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