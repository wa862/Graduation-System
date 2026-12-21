<template>
  <view class="interview-session-container">
    <!-- 顶部导航栏 -->
    <view class="top-nav">
      <view class="nav-left">
        <text class="stop-btn" @click="showEndInterviewDialog">停止</text>
      </view>
      <view class="nav-title">面试进行中</view>
      <view class="nav-right">
        <text class="time-display">{{ formatTime(remainingTime) }}</text>
      </view>
    </view>

    <!-- 面试信息 -->
    <view class="interview-info">
      <text class="interview-type">{{ getInterviewTypeName(interviewConfig.type) }}</text>
      <view class="progress-info">
        <text class="question-count">{{ currentQuestionIndex + 1 }}/{{ questions.length }}</text>
        <text class="progress-percentage">{{ progressPercentage }}%</text>
      </view>
      <view class="progress-bar">
        <view class="progress-fill" :style="{ width: progressPercentage + '%' }"></view>
      </view>
    </view>

    <!-- 当前问题 -->
    <view v-if="currentQuestion" class="question-section">
      <text class="question-number">问题 {{ currentQuestionIndex + 1 }}</text>
      <text class="question-text">{{ currentQuestion.text }}</text>
      
      <!-- 问题提示（如果有） -->
      <view v-if="currentQuestion.hint" class="question-hint">
        <text class="hint-icon">💡</text>
        <text class="hint-text">{{ currentQuestion.hint }}</text>
      </view>
    </view>

    <!-- 答题区域 -->
    <view class="answer-section">
      <!-- 计时器（如果启用） -->
      <view v-if="interviewConfig.enableTimer" class="question-timer">
        <text class="timer-label">答题时间</text>
        <text class="timer-count" :class="{ warning: questionRemainingTime < 10, danger: questionRemainingTime <= 5 }">
          {{ formatTime(questionRemainingTime) }}
        </text>
      </view>
      
      <!-- 语音输入控制 -->
      <view v-if="interviewConfig.enableVoiceInput" class="voice-control">
        <button 
          class="voice-btn" 
          :class="{ recording: isRecording }"
          @click="toggleRecording"
        >
          {{ isRecording ? '🎤 停止录音' : '🎤 开始录音' }}
        </button>
        <text class="voice-status" v-if="recordingStatus">{{ recordingStatus }}</text>
      </view>
      
      <!-- 文字输入区域 -->
      <view class="text-input-area">
        <textarea 
          v-model="currentAnswer" 
          class="answer-input" 
          placeholder="请输入您的回答..."
          :disabled="isRecording"
          rows="5"
        ></textarea>
        <view class="char-count">{{ currentAnswer.length }}/1000</view>
      </view>
      
      <!-- 操作按钮 -->
      <view class="action-buttons">
        <button class="prev-btn" @click="previousQuestion" :disabled="currentQuestionIndex === 0">
          上一题
        </button>
        <button class="next-btn" @click="nextQuestion">
          {{ currentQuestionIndex === questions.length - 1 ? '完成面试' : '下一题' }}
        </button>
      </view>
    </view>

    <!-- 停止面试确认弹窗 -->
    <view v-if="showEndDialog" class="dialog-overlay" @click="cancelEndInterview">
      <view class="dialog-content" @click.stop>
        <text class="dialog-title">确认停止面试？</text>
        <text class="dialog-text">
          停止面试后当前进度将会保存，但本次面试将被标记为未完成。
        </text>
        <view class="dialog-actions">
          <button class="cancel-btn" @click="cancelEndInterview">继续面试</button>
          <button class="confirm-btn" @click="endInterview">停止面试</button>
        </view>
      </view>
    </view>

    <!-- 面试完成弹窗 -->
    <view v-if="showCompletionDialog" class="dialog-overlay">
      <view class="dialog-content" @click.stop>
        <text class="completion-icon">🎉</text>
        <text class="dialog-title">面试完成！</text>
        <text v-if="interviewScore !== null" class="score-text">
          您的得分：<text class="score-value">{{ interviewScore }}</text> 分
        </text>
        <text class="dialog-text" v-if="interviewFeedback">
          {{ interviewFeedback }}
        </text>
        <view class="dialog-actions">
          <button class="review-btn" @click="reviewAnswers">查看答案</button>
          <button class="confirm-btn" @click="finishInterview">完成</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

// 面试配置
const interviewConfig = ref({
  type: 'basic',
  duration: 30,
  questionCount: 10,
  difficulty: 3,
  enableVoiceInput: true,
  enableTimer: true,
  enableAutoScore: true,
  startTime: new Date().toISOString()
});

// 模拟面试问题数据
const questions = ref([]);
const currentQuestionIndex = ref(0);
const currentAnswer = ref('');
const answers = ref([]);
const remainingTime = ref(30 * 60); // 默认30分钟，转换为秒
const questionRemainingTime = ref(60); // 每题默认60秒
const isRecording = ref(false);
const recordingStatus = ref('');
const showEndDialog = ref(false);
const showCompletionDialog = ref(false);
const interviewScore = ref(null);
const interviewFeedback = ref('');
const timers = ref({}); // 改为对象存储多个计时器

// 计算属性
const currentQuestion = computed(() => {
  return questions.value[currentQuestionIndex.value] || null;
});

const progressPercentage = computed(() => {
  if (questions.value.length === 0) return 0;
  return Math.round(((currentQuestionIndex.value + 1) / questions.value.length) * 100);
});

// 方法
const getInterviewTypeName = (typeValue) => {
  const types = [
    { name: '前端开发面试', value: 'frontend' },
    { name: '后端开发面试', value: 'backend' }
  ];
  const type = types.find(t => t.value === typeValue);
  return type ? type.name : '未知类型';
};

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

// 从后端获取面试题
const fetchInterviewQuestions = async () => {
  try {
    // 首先检查缓存
    try {
      const cachedQuestions = uni.getStorageSync('currentInterviewQuestions');
      if (cachedQuestions) {
        const parsedQuestions = JSON.parse(cachedQuestions);
        // 确保返回的是有效数组
        if (Array.isArray(parsedQuestions)) {
          return parsedQuestions;
        }
      }
    } catch (parseError) {
      console.warn('解析缓存的题目失败:', parseError);
    }
    
    // 从后端API获取随机题目
      const interviewType = interviewConfig.value?.type || 'frontend';
      const questionCount = interviewConfig.value?.questionCount || 10;
      const difficulty = interviewConfig.value?.difficulty || 3;
      
      try {
        const response = await fetch(
          `http://localhost:8765/api/interview/questions/random?type=${interviewType}&count=${questionCount}&minDifficulty=${difficulty - 1}&maxDifficulty=${difficulty + 1}`
        );
      
      if (!response.ok) {
        console.warn('获取题目API返回非成功状态:', response.status);
        return getMockQuestions();
      }
      
      const questions = await response.json();
      
      // 确保返回的是有效数组
      if (Array.isArray(questions) && questions.length > 0) {
        return questions;
      }
    } catch (apiError) {
      console.warn('调用题目API失败:', apiError);
    }
    
    // 如果所有方法都失败，返回模拟数据
    return getMockQuestions();
  } catch (error) {
    console.error('获取题目过程中发生错误:', error);
    // 出错时返回模拟数据
    return getMockQuestions();
  }
};

// 获取模拟题目数据
const getMockQuestions = () => {
  // 根据面试类型返回不同的模拟题目
  const mockQuestions = {
    frontend: [
      { id: 1, text: '请解释什么是闭包，并举例说明其应用场景。', hint: '闭包允许函数访问并操作函数外部的变量' },
      { id: 2, text: 'React中虚拟DOM的工作原理是什么？有什么优势？', hint: '虚拟DOM是真实DOM的轻量级表示' },
      { id: 3, text: '如何优化前端性能？请从多个方面进行说明。', hint: '资源加载、渲染优化、代码优化等' },
      { id: 4, text: 'CSS盒模型的两种模式有什么区别？', hint: '标准模式和IE模式' },
      { id: 5, text: 'JavaScript异步编程的几种方式及其优缺点？', hint: '回调、Promise、async/await' }
    ],
    backend: [
      { id: 6, text: 'Spring Boot的核心特性有哪些？', hint: '自动配置、起步依赖、嵌入式容器等' },
      { id: 7, text: '什么是线程安全？如何实现线程安全？', hint: '锁、并发容器、原子类等' },
      { id: 8, text: '数据库索引的工作原理是什么？什么时候需要创建索引？', hint: 'B树或B+树结构' },
      { id: 9, text: 'RESTful API的设计原则有哪些？', hint: '资源、HTTP方法、状态码等' },
      { id: 10, text: '什么是微服务架构？它的优缺点是什么？', hint: '服务拆分、独立部署、服务治理等' }
    ]
  };
  
  const interviewType = interviewConfig.value?.type || 'frontend';
  const typeQuestions = mockQuestions[interviewType] || mockQuestions.frontend;
  // 确保返回足够数量的题目
  const resultQuestions = [];
  const neededCount = interviewConfig.value?.questionCount || 10;
  
  for (let i = 0; i < neededCount; i++) {
    const question = { ...typeQuestions[i % typeQuestions.length] };
    resultQuestions.push(question);
  }
  
  return resultQuestions;
};

const loadInterviewConfig = () => {
  try {
    const savedConfig = uni.getStorageSync('interviewConfig');
    if (savedConfig) {
      const parsedConfig = JSON.parse(savedConfig);
      // 确保是有效的对象
      if (typeof parsedConfig === 'object' && parsedConfig !== null) {
        interviewConfig.value = parsedConfig;
        remainingTime.value = (interviewConfig.value.duration || 30) * 60;
      }
    }
  } catch (e) {
    console.error('Failed to load interview config:', e);
  }
};

const previousQuestion = () => {
  if (currentQuestionIndex.value > 0) {
    // 保存当前答案
    answers.value[currentQuestionIndex.value] = currentAnswer.value;
    currentQuestionIndex.value--;
    // 恢复上一题的答案
    currentAnswer.value = answers.value[currentQuestionIndex.value] || '';
    // 重置问题计时器
    resetQuestionTimer();
  }
};

const nextQuestion = () => {
  // 保存当前答案
  answers.value[currentQuestionIndex.value] = currentAnswer.value;
  
  if (currentQuestionIndex.value < questions.value.length - 1) {
    currentQuestionIndex.value++;
    // 加载下一题的答案（如果有）
    currentAnswer.value = answers.value[currentQuestionIndex.value] || '';
    // 重置问题计时器
    resetQuestionTimer();
  } else {
    // 完成面试
    completeInterview();
  }
};

const resetQuestionTimer = () => {
  // 清除之前的计时器
  if (timers.value.questionTimer) {
    clearInterval(timers.value.questionTimer);
  }
  
  // 重置问题剩余时间
  questionRemainingTime.value = 60; // 默认每题60秒
  
  if (interviewConfig.value.enableTimer) {
    // 启动新的计时器
    timers.value.questionTimer = setInterval(() => {
      questionRemainingTime.value--;
      if (questionRemainingTime.value <= 0) {
        // 时间到，自动进入下一题
        clearInterval(timers.value.questionTimer);
        nextQuestion();
      }
    }, 1000);
  }
};

const toggleRecording = () => {
  // 这里模拟语音录制功能
  if (isRecording.value) {
    isRecording.value = false;
    recordingStatus.value = '录音已停止';
    
    // 模拟将录音内容转换为文字并添加到答案中
    setTimeout(() => {
      currentAnswer.value += ' [录音内容] ';
      recordingStatus.value = '';
    }, 500);
  } else {
    isRecording.value = true;
    recordingStatus.value = '正在录音...';
  }
};

const showEndInterviewDialog = () => {
  showEndDialog.value = true;
};

const cancelEndInterview = () => {
  showEndDialog.value = false;
};

const endInterview = () => {
  // 保存当前进度
  saveInterviewProgress();
  
  // 清除所有计时器
  clearAllTimers();
  
  // 返回面试主页
  router.push('/interview');
};

const completeInterview = () => {
  // 清除所有计时器
  clearAllTimers();
  
  // 如果启用了自动评分，生成评分和反馈
  if (interviewConfig.value.enableAutoScore) {
    generateInterviewScore();
  }
  
  // 保存面试记录
  saveInterviewRecord();
  
  // 显示完成弹窗
  showCompletionDialog.value = true;
};

const generateInterviewScore = () => {
  // 简单实现：根据答案长度和是否有内容给分
  let totalScore = 0;
  const totalQuestions = questions.value.length;
  
  answers.value.forEach(answer => {
    if (!answer || answer.trim().length === 0) {
      totalScore += 0; // 没回答得0分
    } else if (answer.length < 50) {
      totalScore += 5; // 回答简短得5分
    } else if (answer.length < 200) {
      totalScore += 7; // 回答一般得7分
    } else {
      totalScore += 10; // 回答详细得10分
    }
  });
  
  // 计算平均分（满分100）
  interviewScore.value = Math.round((totalScore / (totalQuestions * 10)) * 100);
  
  // 生成反馈
  if (interviewScore.value >= 90) {
    interviewFeedback.value = '表现优秀！您的回答全面且深入，展现了扎实的知识基础和出色的表达能力。';
  } else if (interviewScore.value >= 70) {
    interviewFeedback.value = '表现良好！您的回答基本完整，但可以在某些问题上提供更详细的分析和例子。';
  } else if (interviewScore.value >= 60) {
    interviewFeedback.value = '表现一般。建议加强知识储备，提升表达的逻辑性和完整性。';
  } else {
    interviewFeedback.value = '需要继续努力。建议多练习，提高知识应用能力和表达能力。';
  }
};

const saveInterviewRecord = async () => {
  try {
    // 实际项目中保存到后端
    const currentUser = { id: 1 }; // 实际项目中从用户认证状态获取
    const recordId = uni.getStorageSync('currentInterviewRecordId');
    
    const recordData = {
      type: interviewConfig.value.type,
      duration: interviewConfig.value.duration,
      questionCount: questions.value.length,
      score: interviewScore.value,
      feedback: interviewFeedback.value,
      startTime: interviewConfig.value.startTime,
      endTime: new Date().toISOString()
    };
    
    // 如果已有记录ID，则更新记录
    if (recordId) {
      // 这里可以添加更新接口的调用
      console.log('Updating existing record:', recordId, recordData);
    } else {
      // 否则创建新记录
      try {
        const response = await fetch(`http://localhost:8765/api/interview/records?userId=${currentUser.id}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(recordData)
        });
        
        if (response.ok) {
          const savedRecord = await response.json();
          console.log('Record saved successfully:', savedRecord);
        }
      } catch (error) {
        console.error('Failed to save record to backend:', error);
        // 后端保存失败时，保存到本地存储作为备用
        saveRecordToLocalStorage(recordData);
      }
    }
    
    // 无论如何都保存一份到本地存储作为缓存
    saveRecordToLocalStorage(recordData);
  } catch (e) {
    console.error('Failed to save interview record:', e);
  }
};

// 保存记录到本地存储作为备用
const saveRecordToLocalStorage = (recordData) => {
  try {
    // 获取现有记录并确保是有效的数组
    let existingRecords;
    try {
      const storedData = uni.getStorageSync('interviewRecords');
      existingRecords = storedData ? JSON.parse(storedData) : [];
    } catch (parseError) {
      console.warn('Failed to parse stored records, using empty array:', parseError);
      existingRecords = [];
    }
    
    // 确保是数组
    if (!Array.isArray(existingRecords)) {
      console.warn('Existing records is not an array, using empty array');
      existingRecords = [];
    }
    
    // 创建新记录
    const newRecord = {
      id: 'record_' + Date.now(),
      type: recordData.type,
      date: new Date().toISOString(),
      duration: recordData.duration,
      questionCount: recordData.questionCount,
      completed: true,
      score: recordData.score,
      feedback: recordData.feedback,
      answers: answers.value
    };
    
    // 添加到记录列表
    existingRecords.unshift(newRecord);
    
    // 保存回本地存储
    uni.setStorageSync('interviewRecords', JSON.stringify(existingRecords));
  } catch (e) {
    console.error('Failed to save record to uni storage:', e);
  }
};

const saveInterviewProgress = () => {
  // 简单保存当前进度
  try {
    const progress = {
      config: interviewConfig.value,
      currentQuestionIndex: currentQuestionIndex.value,
      answers: answers.value,
      remainingTime: remainingTime.value
    };
    uni.setStorageSync('interviewProgress', JSON.stringify(progress));
  } catch (e) {
    console.error('Failed to save interview progress:', e);
  }
};

const reviewAnswers = () => {
  // 这里可以跳转到答案回顾页面
  // 暂时关闭弹窗
  showCompletionDialog.value = false;
  router.push('/interview/records');
};

const finishInterview = () => {
  // 清除面试进度
  uni.removeStorageSync('interviewProgress');
  // 返回面试主页
  router.push('/interview');
};

const startMainTimer = () => {
  timers.value.mainTimer = setInterval(() => {
    remainingTime.value--;
    
    if (remainingTime.value <= 0) {
      // 时间到，自动完成面试
      clearAllTimers();
      completeInterview();
    }
    
    // 每分钟保存一次进度
    if (remainingTime.value % 60 === 0) {
      saveInterviewProgress();
    }
  }, 1000);
};

const clearAllTimers = () => {
  if (timers.value.mainTimer) {
    clearInterval(timers.value.mainTimer);
  }
  if (timers.value.questionTimer) {
    clearInterval(timers.value.questionTimer);
  }
};

// 生命周期钩子
onMounted(async () => {
  try {
    // 加载面试配置
    loadInterviewConfig();
    
    // 获取面试题
    const fetchedQuestions = await fetchInterviewQuestions();
    
    // 确保questions始终是有效数组
    if (Array.isArray(fetchedQuestions)) {
      questions.value = fetchedQuestions;
    } else {
      console.warn('获取的题目不是有效数组，使用空数组');
      questions.value = [];
    }
    
    // 初始化答案数组
    if (questions.value.length > 0) {
      answers.value = Array(questions.value.length).fill('');
    } else {
      answers.value = [];
    }
    
    // 启动主计时器
    startMainTimer();
    
    // 启动问题计时器
    resetQuestionTimer();
  } catch (error) {
    console.error('初始化面试失败:', error);
    // 即使初始化失败也设置默认值，避免页面崩溃
    if (!Array.isArray(questions.value)) {
      questions.value = [];
    }
    if (!Array.isArray(answers.value)) {
      answers.value = [];
    }
    alert('初始化面试失败，请刷新页面重试');
    router.push('/interview');
  }
});

onBeforeUnmount(() => {
  // 清除所有计时器
  clearAllTimers();
  
  // 自动保存进度
  saveInterviewProgress();
});
</script>

<style scoped>
.interview-session-container {
  padding-bottom: 40rpx;
  background-color: #f8f8f8;
  min-height: 100vh;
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

.nav-left, .nav-right {
  width: 160rpx;
}

.stop-btn {
  font-size: 28rpx;
  color: #FF6B6B;
}

.nav-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
}

.time-display {
  font-size: 28rpx;
  color: #409EFF;
  font-weight: bold;
}

/* 面试信息 */
.interview-info {
  background: #fff;
  padding: 30rpx 40rpx;
  margin-bottom: 20rpx;
}

.interview-type {
  display: block;
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15rpx;
}

.question-count {
  font-size: 28rpx;
  color: #666;
}

.progress-percentage {
  font-size: 28rpx;
  color: #409EFF;
  font-weight: bold;
}

.progress-bar {
  width: 100%;
  height: 10rpx;
  background-color: #E6E6E6;
  border-radius: 5rpx;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background-color: #409EFF;
  transition: width 0.3s ease;
}

/* 问题区域 */
.question-section {
  background: #fff;
  padding: 40rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.question-number {
  display: block;
  font-size: 28rpx;
  color: #409EFF;
  margin-bottom: 20rpx;
}

.question-text {
  display: block;
  font-size: 34rpx;
  color: #333;
  line-height: 1.6;
  margin-bottom: 20rpx;
}

.question-hint {
  background: #FFF9E6;
  padding: 20rpx;
  border-radius: 10rpx;
  display: flex;
  align-items: flex-start;
  gap: 10rpx;
}

.hint-icon {
  font-size: 32rpx;
  line-height: 1;
}

.hint-text {
  font-size: 28rpx;
  color: #666;
  line-height: 1.5;
}

/* 答题区域 */
.answer-section {
  background: #fff;
  padding: 40rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

/* 问题计时器 */
.question-timer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
  padding-bottom: 20rpx;
  border-bottom: 2rpx solid #f0f0f0;
}

.timer-label {
  font-size: 28rpx;
  color: #666;
}

.timer-count {
  font-size: 32rpx;
  font-weight: bold;
  color: #409EFF;
}

.timer-count.warning {
  color: #FA8C16;
}

.timer-count.danger {
  color: #FF4D4F;
}

/* 语音控制 */
.voice-control {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 30rpx;
}

.voice-btn {
  background-color: #409EFF;
  color: #fff;
  border: none;
  border-radius: 40rpx;
  padding: 20rpx 60rpx;
  font-size: 28rpx;
  margin-bottom: 10rpx;
}

.voice-btn.recording {
  background-color: #FF4D4F;
}

.voice-status {
  font-size: 26rpx;
  color: #666;
}

/* 文字输入区域 */
.text-input-area {
  margin-bottom: 30rpx;
}

.answer-input {
  width: 100%;
  padding: 20rpx;
  border: 2rpx solid #e6e6e6;
  border-radius: 15rpx;
  font-size: 28rpx;
  line-height: 1.5;
  resize: none;
  box-sizing: border-box;
}

.char-count {
  text-align: right;
  font-size: 24rpx;
  color: #999;
  margin-top: 10rpx;
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  gap: 20rpx;
}

.prev-btn, .next-btn {
  flex: 1;
  padding: 25rpx 0;
  border-radius: 15rpx;
  font-size: 30rpx;
  font-weight: bold;
}

.prev-btn {
  background-color: #f0f0f0;
  color: #666;
  border: none;
}

.prev-btn:disabled {
  opacity: 0.5;
}

.next-btn {
  background-color: #409EFF;
  color: #fff;
  border: none;
}

/* 弹窗样式 */
.dialog-overlay {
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

.dialog-content {
  background: #fff;
  border-radius: 20rpx;
  padding: 40rpx;
  width: 85%;
  max-width: 700rpx;
}

.dialog-title {
  display: block;
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
  text-align: center;
}

.dialog-text {
  display: block;
  font-size: 28rpx;
  color: #666;
  line-height: 1.6;
  margin-bottom: 30rpx;
  text-align: center;
}

.dialog-actions {
  display: flex;
  gap: 20rpx;
}

.cancel-btn, .confirm-btn, .review-btn {
  flex: 1;
  padding: 25rpx 0;
  border-radius: 15rpx;
  font-size: 30rpx;
  font-weight: bold;
}

.cancel-btn {
  background-color: #f0f0f0;
  color: #666;
  border: none;
}

.confirm-btn {
  background-color: #409EFF;
  color: #fff;
  border: none;
}

.review-btn {
  background-color: #fff;
  color: #409EFF;
  border: 2rpx solid #409EFF;
}

/* 完成弹窗特殊样式 */
.completion-icon {
  display: block;
  font-size: 100rpx;
  text-align: center;
  margin-bottom: 20rpx;
}

.score-text {
  display: block;
  font-size: 32rpx;
  color: #333;
  text-align: center;
  margin-bottom: 20rpx;
}

.score-value {
  color: #409EFF;
  font-size: 48rpx;
  font-weight: bold;
}
</style>