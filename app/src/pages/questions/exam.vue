<template>
  <view class="exam-container">
    <!-- 考试头部信息 -->
    <view class="exam-header">
      <view class="exam-info">
        <text class="exam-title">{{ examTitle }}</text>
        <text class="exam-subtitle">共{{ totalQuestions }}题 · 满分{{ totalScore }}分</text>
      </view>
      <view class="timer" :class="{ warning: remainingTime < 300, critical: remainingTime < 60 }">
        <text class="timer-label">剩余时间：</text>
        <text class="timer-value">{{ formatTime(remainingTime) }}</text>
      </view>
    </view>
    
    <!-- 题目导航 -->
    <scroll-view class="question-nav" scroll-x="true" show-scrollbar="false">
      <view 
        class="nav-item" 
        :class="{ 
          active: currentIndex === index, 
          answered: isQuestionAnswered(index),
          unanswered: !isQuestionAnswered(index) && index !== currentIndex
        }"
        v-for="(question, index) in questions" 
        :key="index"
        @click="goToQuestion(index)"
      >
        <text>{{ index + 1 }}</text>
      </view>
    </scroll-view>
    
    <!-- 题目内容 -->
    <scroll-view class="question-content" scroll-y="true">
      <view v-if="currentQuestion" class="question">
        <view class="question-number">第{{ currentIndex + 1 }}题 ({{ currentQuestion.score }}分)</view>
        
        <view class="question-title">
          <text>{{ currentQuestion.title }}</text>
        </view>
        
        <!-- 单选题 -->
        <view v-if="currentQuestion.type === 'single'" class="options">
          <view 
            class="option-item" 
            :class="{ selected: userAnswers[currentIndex] === option.id }"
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
            :class="{ selected: getMultipleAnswer(currentIndex).includes(option.id) }"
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
            :class="{ selected: userAnswers[currentIndex] === 'true' }"
            @click="selectJudgeOption('true')"
          >
            <text>正确</text>
          </view>
          <view 
            class="judge-option" 
            :class="{ selected: userAnswers[currentIndex] === 'false' }"
            @click="selectJudgeOption('false')"
          >
            <text>错误</text>
          </view>
        </view>
      </view>
    </scroll-view>
    
    <!-- 底部操作栏 -->
    <view class="bottom-bar">
      <button class="prev-btn" :disabled="currentIndex === 0" @click="prevQuestion">上一题</button>
      <button class="next-btn" :disabled="currentIndex === totalQuestions - 1" @click="nextQuestion">下一题</button>
      <view class="auto-save-status" :class="{ saved: isAutoSaved }">
        {{ isAutoSaved ? '已保存' : '保存中...' }}
      </view>
      <button class="submit-exam-btn" @click="showSubmitConfirm">交卷</button>
    </view>
    
    <!-- 交卷确认弹窗 -->
    <uni-popup ref="submitPopup" type="center">
      <view class="popup-content">
        <text class="popup-title">确认交卷？</text>
        <text class="popup-text">交卷后将无法修改答案，请确认是否完成所有题目。</text>
        <view class="popup-stats">
          <view class="stat-item">
            <text class="stat-label">已完成：</text>
            <text class="stat-value answered">{{ answeredCount }}题</text>
          </view>
          <view class="stat-item">
            <text class="stat-label">未完成：</text>
            <text class="stat-value unanswered">{{ totalQuestions - answeredCount }}题</text>
          </view>
          <view class="stat-item" v-if="totalQuestions - answeredCount > 0">
            <text class="stat-warning">未完成题目将视为答错</text>
          </view>
        </view>
        <view class="popup-buttons">
          <button class="cancel-btn" @click="closePopup">取消</button>
          <button class="confirm-btn" @click="submitExam">确认交卷</button>
        </view>
      </view>
    </uni-popup>
    
    <!-- 考试结果弹窗 -->
    <uni-popup ref="resultPopup" type="center">
      <view class="popup-content">
        <view class="result-header" :class="{ excellent: examScore >= 80, good: examScore >= 60 && examScore < 80, poor: examScore < 60 }">
          <text class="result-title">{{ getResultTitle() }}</text>
          <text class="result-score">{{ examScore }}分</text>
        </view>
        <view class="result-details">
          <view class="detail-item">
            <text class="detail-label">总题数：</text>
            <text class="detail-value">{{ totalQuestions }}题</text>
          </view>
          <view class="detail-item">
            <text class="detail-label">答对：</text>
            <text class="detail-value correct">{{ correctCount }}题</text>
          </view>
          <view class="detail-item">
            <text class="detail-label">答错：</text>
            <text class="detail-value wrong">{{ wrongCount }}题</text>
          </view>
          <view class="detail-item">
            <text class="detail-label">正确率：</text>
            <text class="detail-value rate">{{ correctRate }}%</text>
          </view>
          <view class="detail-item">
            <text class="detail-label">用时：</text>
            <text class="detail-value">{{ formatDuration(examTimeUsed) }}</text>
          </view>
        </view>
        <view class="result-tips" :class="{ excellent: examScore >= 80, good: examScore >= 60 && examScore < 80, poor: examScore < 60 }">
          <text>{{ getResultTips() }}</text>
        </view>
        <button class="result-btn" @click="viewExamDetails">查看详情</button>
        <button class="result-btn" @click="saveExamResult">保存成绩</button>
        <button class="result-btn" @click="backToDashboard">返回仪表盘</button>
      </view>
    </uni-popup>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';

// 类型定义
interface Option {
  id: string;
  text: string;
}

interface Question {
  id: string;
  title: string;
  type: 'single' | 'multiple' | 'judge';
  options?: Option[];
  correctAnswer: string | string[];
  score: number;
  category?: string;
  tags?: string[];
}

// 考试标题
const examTitle = ref('计算机基础知识考试');

// 模拟题目数据
const questions = ref<Question[]>([
  {
    id: '1',
    title: '下列哪种数据结构是线性结构？',
    type: 'single',
    options: [
      { id: 'A', text: '树' },
      { id: 'B', text: '图' },
      { id: 'C', text: '队列' },
      { id: 'D', text: '堆' }
    ],
    correctAnswer: 'C',
    score: 10,
    category: '计算机基础',
    tags: ['数据结构', '线性结构']
  },
  {
    id: '2',
    title: '操作系统的主要功能包括哪些？（多选）',
    type: 'multiple',
    options: [
      { id: 'A', text: '进程管理' },
      { id: 'B', text: '内存管理' },
      { id: 'C', text: '文件管理' },
      { id: 'D', text: '设备管理' }
    ],
    correctAnswer: ['A', 'B', 'C', 'D'],
    score: 15,
    category: '计算机基础',
    tags: ['操作系统', '系统功能']
  },
  {
    id: '3',
    title: 'TCP协议是面向连接的协议。',
    type: 'judge',
    correctAnswer: 'true',
    score: 8,
    category: '计算机基础',
    tags: ['网络协议', 'TCP/IP']
  },
  {
    id: '4',
    title: '数据库事务的四大特性是？',
    type: 'single',
    options: [
      { id: 'A', text: '原子性、一致性、隔离性、持久性' },
      { id: 'B', text: '原子性、一致性、可靠性、持久性' },
      { id: 'C', text: '原子性、可靠性、隔离性、安全性' },
      { id: 'D', text: '安全性、一致性、隔离性、持久性' }
    ],
    correctAnswer: 'A',
    score: 10,
    category: '计算机基础',
    tags: ['数据库', '事务特性']
  },
  {
    id: '5',
    title: '算法的时间复杂度是指算法执行时间与输入规模之间的关系。',
    type: 'judge',
    correctAnswer: 'true',
    score: 8,
    category: '计算机基础',
    tags: ['算法', '时间复杂度']
  }
]);

// 响应式数据
const currentIndex = ref(0);
const userAnswers = ref<(string | null)[]>([]);
const multipleAnswers = ref<{[key: number]: string[]}>({});
const remainingTime = ref(1800); // 30分钟
const startTime = ref(Date.now());
const examTimeUsed = ref(0);
const isAutoSaved = ref(true);
let timer: number | null = null;
let autoSaveTimer: number | null = null;
let warningPlayed = false;
let criticalWarningPlayed = false;

// 弹窗引用
const submitPopup = ref<any>(null);
const resultPopup = ref<any>(null);

// 考试结果
const examScore = ref(0);
const totalScore = ref(100);
const correctCount = ref(0);
const wrongCount = ref(0);
const correctRate = ref(0);
const wrongQuestionIds = ref<string[]>([]);

// 计算属性
const totalQuestions = computed(() => questions.value.length);
const currentQuestion = computed(() => questions.value[currentIndex.value]);
const answeredCount = computed(() => {
  let count = 0;
  for (let i = 0; i < totalQuestions.value; i++) {
    if (isQuestionAnswered(i)) {
      count++;
    }
  }
  return count;
});

// 检查题目是否已回答
const isQuestionAnswered = (index: number): boolean => {
  const question = questions.value[index];
  
  if (question.type === 'multiple') {
    const answers = multipleAnswers.value[index];
    return !!(answers && answers.length > 0);
  } else {
    const answer = userAnswers.value[index];
    return answer !== null && answer !== undefined && answer !== '';
  }
};

// 格式化时间（分:秒）
const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

// 格式化时长（小时:分:秒）
const formatDuration = (seconds: number) => {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  
  if (hours > 0) {
    return `${hours}小时${mins}分钟${secs}秒`;
  } else if (mins > 0) {
    return `${mins}分钟${secs}秒`;
  } else {
    return `${secs}秒`;
  }
};

// 选择单选项
const selectOption = (optionId: string) => {
  userAnswers.value[currentIndex.value] = optionId;
  saveAnswers();
};

// 获取多选题答案
const getMultipleAnswer = (index: number) => {
  return multipleAnswers.value[index] || [];
};

// 切换多选项
const toggleMultipleOption = (optionId: string) => {
  if (!multipleAnswers.value[currentIndex.value]) {
    multipleAnswers.value[currentIndex.value] = [];
  }
  
  const answers = multipleAnswers.value[currentIndex.value];
  const index = answers.indexOf(optionId);
  
  if (index > -1) {
    answers.splice(index, 1);
  } else {
    answers.push(optionId);
  }
  
  saveAnswers();
};

// 选择判断题选项
const selectJudgeOption = (value: string) => {
  userAnswers.value[currentIndex.value] = value;
  saveAnswers();
};

// 上一题
const prevQuestion = () => {
  if (currentIndex.value > 0) {
    currentIndex.value--;
  }
};

// 下一题
const nextQuestion = () => {
  if (currentIndex.value < totalQuestions.value - 1) {
    currentIndex.value++;
  }
};

// 跳转到指定题目
const goToQuestion = (index: number) => {
  currentIndex.value = index;
};

// 显示交卷确认
const showSubmitConfirm = () => {
  if (submitPopup.value) {
    submitPopup.value.open();
  }
};

// 关闭弹窗
const closePopup = () => {
  if (submitPopup.value) {
    submitPopup.value.close();
  }
};

// 计算考试成绩
const calculateScore = () => {
  let score = 0;
  let correct = 0;
  let wrong = 0;
  const wrongIds: string[] = [];
  
  questions.value.forEach((question, index) => {
    let isCorrect = false;
    
    switch (question.type) {
      case 'single':
      case 'judge':
        isCorrect = userAnswers.value[index] === question.correctAnswer;
        break;
      case 'multiple':
        const userMultipleAnswer = multipleAnswers.value[index] || [];
        const correctAnswers = Array.isArray(question.correctAnswer) 
          ? question.correctAnswer 
          : [question.correctAnswer];
        
        // 检查答案是否完全一致（顺序无关）
        isCorrect = 
          userMultipleAnswer.length === correctAnswers.length &&
          userMultipleAnswer.every(option => correctAnswers.includes(option)) &&
          correctAnswers.every(option => userMultipleAnswer.includes(option));
        break;
    }
    
    if (isCorrect) {
      score += question.score || 10;
      correct++;
    } else {
      wrong++;
      wrongIds.push(question.id);
    }
  });
  
  examScore.value = score;
  correctCount.value = correct;
  wrongCount.value = wrong;
  correctRate.value = Math.round((correct / totalQuestions.value) * 100);
  wrongQuestionIds.value = wrongIds;
  
  // 计算考试用时
  examTimeUsed.value = Math.floor((Date.now() - startTime.value) / 1000);
};

// 提交考试
const submitExam = () => {
  // 计算成绩
  calculateScore();
  
  // 保存错题到本地
  saveWrongQuestions();
  
  // 关闭交卷确认弹窗
  closePopup();
  
  // 清除计时器
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  
  if (autoSaveTimer) {
    clearInterval(autoSaveTimer);
    autoSaveTimer = null;
  }
  
  // 显示结果弹窗
  setTimeout(() => {
    if (resultPopup.value) {
      resultPopup.value.open();
    }
  }, 500);
};

// 获取结果标题
const getResultTitle = () => {
  if (examScore.value >= 90) return '太棒了！';
  if (examScore.value >= 80) return '优秀！';
  if (examScore.value >= 70) return '良好';
  if (examScore.value >= 60) return '及格';
  return '需要加油';
};

// 获取结果提示
const getResultTips = () => {
  if (examScore.value >= 90) return '你的表现非常出色，继续保持！';
  if (examScore.value >= 80) return '优秀的成绩，再接再厉！';
  if (examScore.value >= 70) return '不错的表现，还有提升空间。';
  if (examScore.value >= 60) return '刚好及格，需要加强练习。';
  return '别灰心，多做练习一定会进步的！';
};

// 查看考试详情
const viewExamDetails = () => {
  // 跳转到考试详情页，并传递考试结果数据
  const examResult = {
    score: examScore.value,
    correctCount: correctCount.value,
    wrongCount: wrongCount.value,
    correctRate: correctRate.value,
    totalQuestions: totalQuestions.value,
    wrongQuestionIds: wrongQuestionIds.value,
    examTimeUsed: examTimeUsed.value
  };
  
  // 保存到本地，供详情页使用
  uni.setStorageSync('currentExamResult', examResult);
  
  uni.navigateTo({
    url: '/pages/exam/result'
  });
};

// 保存考试结果
const saveExamResult = () => {
  try {
    const examResult = {
      id: Date.now().toString(),
      title: examTitle.value,
      score: examScore.value,
      correctCount: correctCount.value,
      wrongCount: wrongCount.value,
      correctRate: correctRate.value,
      totalQuestions: totalQuestions.value,
      examTime: new Date().toISOString(),
      examTimeUsed: examTimeUsed.value
    };
    
    // 获取历史记录
    let historyResults = uni.getStorageSync('examResults') || [];
    if (!Array.isArray(historyResults)) {
      historyResults = [];
    }
    
    // 添加到历史记录
    historyResults.unshift(examResult);
    
    // 保存历史记录（最多保存10条）
    if (historyResults.length > 10) {
      historyResults.splice(10);
    }
    
    uni.setStorageSync('examResults', historyResults);
    
    uni.showToast({
      title: '成绩已保存',
      icon: 'success'
    });
  } catch (error) {
    console.error('保存成绩失败:', error);
    uni.showToast({
      title: '保存失败，请重试',
      icon: 'none'
    });
  }
};

// 保存错题
const saveWrongQuestions = async () => {
  try {
    let errorQuestions = uni.getStorageSync('errorQuestions') || [];
    if (!Array.isArray(errorQuestions)) {
      errorQuestions = [];
    }
    
    // 收集错题信息
    wrongQuestionIds.value.forEach(id => {
      const question = questions.value.find(q => q.id === id);
      if (question) {
        const index = questions.value.findIndex(q => q.id === id);
        const userAnswer = question.type === 'multiple' 
          ? multipleAnswers.value[index] || []
          : userAnswers.value[index];
        
        // 检查是否已经存在
        const exists = errorQuestions.some((q: any) => q.questionId === id);
        
        if (!exists) {
          errorQuestions.push({
            questionId: id,
            questionContent: question.title,
            userAnswer: userAnswer,
            correctAnswer: question.correctAnswer,
            category: question.category || '未知',
            errorTime: new Date().toISOString()
          });
        }
      }
    });
    
    // 保存错题
    uni.setStorageSync('errorQuestions', errorQuestions);
    console.log('错题已保存，共', wrongQuestionIds.value.length, '题');
  } catch (error) {
    console.error('保存错题失败:', error);
  }
};

// 自动保存答案
const saveAnswers = () => {
  isAutoSaved.value = false;
  
  try {
    const examSession = {
      userAnswers: userAnswers.value,
      multipleAnswers: multipleAnswers.value,
      currentIndex: currentIndex.value,
      remainingTime: remainingTime.value,
      lastSaved: new Date().toISOString()
    };
    
    uni.setStorageSync('examSession', examSession);
    
    setTimeout(() => {
      isAutoSaved.value = true;
    }, 500);
    
  } catch (error) {
    console.error('自动保存失败:', error);
    isAutoSaved.value = true;
  }
};

// 恢复考试会话
const restoreExamSession = () => {
  try {
    const savedSession = uni.getStorageSync('examSession');
    
    if (savedSession) {
      uni.showModal({
        title: '检测到未完成的考试',
        content: '是否恢复上次的考试进度？',
        success: (res) => {
          if (res.confirm) {
            userAnswers.value = savedSession.userAnswers || [];
            multipleAnswers.value = savedSession.multipleAnswers || {};
            currentIndex.value = savedSession.currentIndex || 0;
            remainingTime.value = savedSession.remainingTime || 1800;
            console.log('考试进度已恢复');
          } else {
            // 清除保存的会话
            uni.removeStorageSync('examSession');
          }
        }
      });
    }
  } catch (error) {
    console.error('恢复考试会话失败:', error);
  }
};

// 播放提醒音效（模拟）
const playWarningSound = () => {
  // 在真实应用中可以使用uni-app的音频API播放音效
  console.log('播放提醒音效');
};

// 开始倒计时
const startTimer = () => {
  timer = setInterval(() => {
    if (remainingTime.value > 0) {
      remainingTime.value--;
      
      // 时间提醒
      if (remainingTime.value === 300 && !warningPlayed) { // 5分钟提醒
        warningPlayed = true;
        playWarningSound();
        uni.showToast({
          title: '剩余5分钟，请抓紧时间',
          icon: 'none',
          duration: 3000
        });
      } else if (remainingTime.value === 60 && !criticalWarningPlayed) { // 1分钟提醒
        criticalWarningPlayed = true;
        playWarningSound();
        uni.showToast({
          title: '剩余1分钟，请注意时间',
          icon: 'none',
          duration: 3000
        });
      }
      
      // 每分钟自动保存一次
      if (remainingTime.value % 60 === 0) {
        saveAnswers();
      }
    } else {
      // 时间到，自动交卷
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      
      uni.showToast({
        title: '考试时间结束，自动交卷',
        icon: 'none',
        duration: 2000
      });
      
      setTimeout(() => {
        submitExam();
      }, 2000);
    }
  }, 1000) as unknown as number;
  
  // 设置自动保存定时器（30秒一次）
  autoSaveTimer = setInterval(() => {
    saveAnswers();
  }, 30000) as unknown as number;
};

// 计算总分
const calculateTotalScore = () => {
  let total = 0;
  questions.value.forEach(q => {
    total += q.score || 10;
  });
  totalScore.value = total;
};

// 组件挂载
onMounted(() => {
  // 初始化答案数组
  userAnswers.value = Array(totalQuestions.value).fill(null);
  
  // 计算总分
  calculateTotalScore();
  
  // 尝试恢复考试会话
  restoreExamSession();
  
  // 开始计时
  startTimer();
});

// 组件卸载
onUnmounted(() => {
  // 清除计时器
  if (timer) {
    clearInterval(timer);
  }
  
  if (autoSaveTimer) {
    clearInterval(autoSaveTimer);
  }
  
  // 如果没有提交，保存当前状态
  if (examScore.value === 0) {
    saveAnswers();
  }
});

// 返回仪表盘
const backToDashboard = () => {
  uni.navigateTo({
    url: '/pages/dashboard/index'
  });
};
</script>

<style scoped>
/* 样式保持不变，与原始代码相同 */
.exam-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f5f7fa;
}

.exam-header {
  background-color: #fff;
  padding: 20rpx 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.exam-info {
  margin-bottom: 15rpx;
}

.exam-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  display: block;
}

.exam-subtitle {
  font-size: 26rpx;
  color: #666;
}

.timer {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10rpx;
  background-color: #f0f0f0;
  border-radius: 10rpx;
  font-size: 28rpx;
  transition: all 0.3s ease;
}

.timer.warning {
  background-color: #ffebee;
  color: #f44336;
  animation: pulse 1s infinite alternate;
}

.timer.critical {
  background-color: #ffeb3b;
  color: #ff6b6b;
  animation: pulse 0.5s infinite alternate;
}

@keyframes pulse {
  from { opacity: 1; }
  to { opacity: 0.8; }
}

.timer-label {
  margin-right: 10rpx;
}

.timer-value {
  font-weight: bold;
  font-size: 32rpx;
}

.question-nav {
  background-color: #fff;
  padding: 20rpx;
  margin-top: 10rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.nav-item {
  display: inline-flex;
  width: 60rpx;
  height: 60rpx;
  background-color: #f0f0f0;
  border-radius: 10rpx;
  align-items: center;
  justify-content: center;
  margin: 0 10rpx;
  font-size: 28rpx;
  color: #666;
  transition: all 0.2s ease;
}

.nav-item:active {
  transform: scale(0.95);
}

.nav-item.unanswered {
  background-color: #fff;
  border: 1rpx solid #e0e0e0;
  color: #666;
}

.nav-item.active {
  background-color: #007AFF;
  color: #fff;
  box-shadow: 0 2px 8px rgba(0, 122, 255, 0.3);
}

.nav-item.answered {
  background-color: #e8f5e9;
  color: #4caf50;
}

.nav-item.current {
  border: 2rpx solid #007AFF;
}

.question-content {
  flex: 1;
  padding: 30rpx;
  overflow-y: auto;
}

.question {
  background-color: #fff;
  border-radius: 15rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.question-number {
  font-size: 28rpx;
  color: #007AFF;
  margin-bottom: 20rpx;
  font-weight: bold;
}

.question-title {
  font-size: 32rpx;
  color: #333;
  line-height: 1.6;
  margin-bottom: 30rpx;
}

.options {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.option-item {
  display: flex;
  align-items: center;
  padding: 25rpx;
  background-color: #f8f8f8;
  border-radius: 10rpx;
  border: 1rpx solid #e0e0e0;
  transition: all 0.2s ease;
}

.option-item:active {
  background-color: #f0f0f0;
}

.option-item.selected {
  background-color: #e3f2fd;
  border-color: #007AFF;
  box-shadow: 0 0 0 2rpx rgba(0, 122, 255, 0.2);
}

.option-label {
  width: 50rpx;
  height: 50rpx;
  background-color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  font-weight: bold;
  margin-right: 20rpx;
  border: 2rpx solid #ddd;
}

.option-item.selected .option-label {
  background-color: #007AFF;
  color: #fff;
  border-color: #007AFF;
}

.option-text {
  font-size: 28rpx;
  color: #333;
  flex: 1;
}

.judge-options {
  display: flex;
  gap: 30rpx;
}

.judge-option {
  flex: 1;
  height: 80rpx;
  background-color: #f8f8f8;
  border-radius: 10rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  color: #666;
  border: 1rpx solid #e0e0e0;
  transition: all 0.2s ease;
}

.judge-option:active {
  background-color: #f0f0f0;
}

.judge-option.selected {
  background-color: #007AFF;
  color: #fff;
  border-color: #007AFF;
}

.bottom-bar {
  display: flex;
  gap: 20rpx;
  padding: 20rpx 30rpx;
  background-color: #fff;
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.prev-btn, .next-btn, .submit-exam-btn {
  height: 90rpx;
  font-size: 32rpx;
  line-height: 90rpx;
  transition: all 0.2s ease;
}

.prev-btn, .next-btn {
  width: 160rpx;
  background-color: #f0f0f0;
  color: #666;
}

.prev-btn:active, .next-btn:active {
  background-color: #e0e0e0;
}

.auto-save-status {
  flex: 1;
  height: 90rpx;
  line-height: 90rpx;
  background-color: #f0f0f0;
  border: none;
  border-radius: 10rpx;
  font-size: 28rpx;
  color: #666;
  display: flex;
  align-items: center;
  justify-content: center;
}

.auto-save-status.saved {
  background-color: #e8f5e9;
  color: #4caf50;
}

.submit-exam-btn {
  width: 200rpx;
  background-color: #f44336;
  color: #fff;
}

.submit-exam-btn:active {
  background-color: #e53935;
}

.popup-content {
  background-color: #fff;
  padding: 40rpx;
  border-radius: 20rpx;
  width: 80%;
  max-width: 600rpx;
}

.popup-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  display: block;
  text-align: center;
  margin-bottom: 20rpx;
}

.popup-text {
  font-size: 28rpx;
  color: #666;
  line-height: 1.5;
  margin-bottom: 30rpx;
  display: block;
}

.popup-stats {
  margin-bottom: 40rpx;
  font-size: 28rpx;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15rpx;
  padding: 10rpx 0;
}

.stat-label {
  font-size: 28rpx;
  color: #666;
}

.stat-value {
  font-size: 30rpx;
  font-weight: 500;
}

.stat-value.answered {
  color: #4caf50;
}

.stat-value.unanswered {
  color: #ff9800;
}

.stat-warning {
  font-size: 26rpx;
  color: #f44336;
  text-align: center;
  width: 100%;
  margin-top: 10rpx;
}

.popup-buttons {
  display: flex;
  gap: 20rpx;
}

.cancel-btn, .confirm-btn {
  flex: 1;
  height: 80rpx;
  font-size: 32rpx;
  transition: all 0.2s ease;
}

.cancel-btn {
  background-color: #f0f0f0;
  color: #666;
}

.cancel-btn:active {
  background-color: #e0e0e0;
}

.confirm-btn {
  background-color: #f44336;
  color: #fff;
}

.confirm-btn:active {
  background-color: #e53935;
}

.result-header {
  padding: 30rpx;
  text-align: center;
  border-radius: 15rpx;
  margin-bottom: 30rpx;
  transition: all 0.3s ease;
}

.result-header.excellent {
  background-color: #e8f5e9;
  color: #4caf50;
  border: 1rpx solid #c8e6c9;
}

.result-header.good {
  background-color: #fff3e0;
  color: #ff9800;
  border: 1rpx solid #ffe0b2;
}

.result-header.poor {
  background-color: #ffebee;
  color: #f44336;
  border: 1rpx solid #ffcdd2;
}

.result-title {
  font-size: 36rpx;
  font-weight: bold;
  display: block;
  margin-bottom: 10rpx;
}

.result-score {
  font-size: 48rpx;
  font-weight: bold;
  animation: scorePop 0.5s ease;
}

@keyframes scorePop {
  0% { transform: scale(0.8); opacity: 0; }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); opacity: 1; }
}

.result-details {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
  margin-bottom: 40rpx;
  font-size: 28rpx;
  padding: 20rpx;
  background-color: #fafafa;
  border-radius: 10rpx;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15rpx;
  padding: 5rpx 0;
}

.detail-item:last-child {
  margin-bottom: 0;
}

.detail-label {
  font-size: 28rpx;
  color: #666;
}

.detail-value {
  font-size: 28rpx;
  font-weight: 500;
}

.detail-value.correct {
  color: #4caf50;
}

.detail-value.wrong {
  color: #f44336;
}

.detail-value.rate {
  color: #007AFF;
}

.result-tips {
  text-align: center;
  padding: 20rpx;
  margin-bottom: 30rpx;
  border-radius: 10rpx;
  font-size: 28rpx;
}

.result-tips.excellent {
  background-color: #e8f5e9;
  color: #4caf50;
}

.result-tips.good {
  background-color: #fff3e0;
  color: #ff9800;
}

.result-tips.poor {
  background-color: #ffebee;
  color: #f44336;
}

.result-btn {
  margin-bottom: 20rpx;
  background-color: #007AFF;
  color: #fff;
  height: 80rpx;
  transition: all 0.2s ease;
}

.result-btn:active {
  background-color: #0056b3;
}

.result-btn:last-child {
  background-color: #f0f0f0;
  color: #666;
}

.result-btn:last-child:active {
  background-color: #e0e0e0;
}
</style>