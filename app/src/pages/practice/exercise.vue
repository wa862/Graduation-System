<template>
  <view class="exercise-container">
    <!-- 顶部导航栏 -->
    <view class="top-nav">
      <view class="nav-left">
        <text class="back-btn" @click="showExitDialog">退出</text>
      </view>
      <view class="nav-title">练习模式</view>
      <view class="nav-right">
        <text class="menu-btn" @click="showMoreMenu = true">•••</text>
      </view>
    </view>

    <!-- 进度条 -->
    <view class="progress-section">
      <view class="progress-bar">
        <view class="progress-fill" :style="{ width: progressPercentage + '%' }"></view>
      </view>
      <text class="progress-text">{{ currentQuestionIndex + 1 }}/{{ questions.length }}</text>
    </view>

    <!-- 题目区域 -->
    <view class="question-section">
      <!-- 题型和难度标签 -->
      <view class="question-header">
        <view class="question-type-tag" :class="getQuestionTypeClass(currentQuestion?.type)">
          {{ getQuestionTypeLabel(currentQuestion?.type) }}
        </view>
        <view class="difficulty-tag" :class="getDifficultyClass(currentQuestion?.difficulty)">
          {{ getDifficultyLabel(currentQuestion?.difficulty) }}
        </view>
        <view class="category-tag">{{ currentQuestion?.category }}</view>
      </view>

      <!-- 题目内容 -->
      <view v-if="currentQuestion" class="question-content">
        <text class="question-text">{{ currentQuestion.text }}</text>
        
        <!-- 选项区域（单选题） -->
        <view v-if="currentQuestion.type === 'single'" class="options-section">
          <view 
            v-for="(option, index) in currentQuestion.options" 
            :key="index"
            class="option-item"
            :class="{ selected: selectedAnswer === index }"
            @click="selectOption(index)"
          >
            <view class="option-marker" :class="{ selected: selectedAnswer === index }">
              {{ getOptionLetter(index) }}
            </view>
            <text class="option-text">{{ option }}</text>
          </view>
        </view>

        <!-- 选项区域（多选题） -->
        <view v-else-if="currentQuestion.type === 'multiple'" class="options-section">
          <view 
            v-for="(option, index) in currentQuestion.options" 
            :key="index"
            class="option-item"
            :class="{ selected: selectedAnswers.includes(index) }"
            @click="toggleMultipleOption(index)"
          >
            <view class="option-marker multiple" :class="{ selected: selectedAnswers.includes(index) }">
              {{ selectedAnswers.includes(index) ? '✓' : '' }}
            </view>
            <text class="option-text">{{ option }}</text>
          </view>
        </view>

        <!-- 判断题 -->
        <view v-else-if="currentQuestion.type === 'judge'" class="judge-section">
          <view 
            class="judge-option"
            :class="{ selected: selectedAnswer === 0 }"
            @click="selectOption(0)"
          >
            <text class="judge-text">正确</text>
          </view>
          <view 
            class="judge-option"
            :class="{ selected: selectedAnswer === 1 }"
            @click="selectOption(1)"
          >
            <text class="judge-text">错误</text>
          </view>
        </view>

        <!-- 填空题 -->
        <view v-else-if="currentQuestion.type === 'blank'" class="blank-section">
          <view v-for="(blank, index) in currentQuestion.blanks" :key="index" class="blank-item">
            <text class="blank-label">填空 {{ index + 1 }}:</text>
            <input 
              v-model="blankAnswers[index]" 
              class="blank-input"
              placeholder="请输入答案"
              @input="handleBlankInput"
            />
          </view>
        </view>

        <!-- 简答题 -->
        <view v-else-if="currentQuestion.type === 'essay'" class="essay-section">
          <textarea 
            v-model="essayAnswer" 
            class="essay-input"
            placeholder="请输入您的回答..."
            rows="6"
            @input="handleEssayInput"
          ></textarea>
          <text class="char-count">{{ essayAnswer.length }}/500</text>
        </view>
      </view>
    </view>

    <!-- 底部操作按钮 -->
    <view class="bottom-actions">
      <button 
        class="prev-btn" 
        @click="previousQuestion" 
        :disabled="currentQuestionIndex === 0"
      >
        上一题
      </button>
      <button 
        class="next-btn" 
        @click="nextQuestion"
        :class="{ completed: isLastQuestion }"
      >
        {{ isLastQuestion ? '完成练习' : '提交答案' }}
      </button>
    </view>

    <!-- 退出确认弹窗 -->
    <view v-if="showExitDialogVisible" class="dialog-overlay" @click="cancelExit">
      <view class="dialog-content" @click.stop>
        <text class="dialog-title">确认退出练习？</text>
        <text class="dialog-text">
          退出后当前进度将会保存，但本次练习将被标记为未完成。
        </text>
        <view class="dialog-actions">
          <button class="dialog-btn cancel" @click="cancelExit">继续练习</button>
          <button class="dialog-btn confirm" @click="exitPractice">退出练习</button>
        </view>
      </view>
    </view>

    <!-- 更多菜单弹窗 -->
    <view v-if="showMoreMenu" class="menu-overlay" @click="showMoreMenu = false">
      <view class="menu-content" @click.stop>
        <view class="menu-item" @click="showAnswerAnalysis">
          <text class="menu-icon">📝</text>
          <text class="menu-text">查看解析</text>
        </view>
        <view class="menu-item" @click="markQuestion">
          <text class="menu-icon">{{ isMarked ? '✓' : '⭐' }}</text>
          <text class="menu-text">{{ isMarked ? '取消收藏' : '收藏题目' }}</text>
        </view>
        <view class="menu-item" @click="reportQuestion">
          <text class="menu-icon">📋</text>
          <text class="menu-text">反馈问题</text>
        </view>
      </view>
    </view>

    <!-- 答题结果弹窗 -->
    <view v-if="showResultDialog" class="dialog-overlay" @click.stop>
      <view class="dialog-content" @click.stop>
        <text class="result-icon">{{ isAnswerCorrect ? '✅' : '❌' }}</text>
        <text class="result-title">{{ isAnswerCorrect ? '回答正确！' : '回答错误' }}</text>
        <text v-if="!isAnswerCorrect" class="correct-answer">
          正确答案：{{ getCorrectAnswerDisplay() }}
        </text>
        <text class="result-analysis" v-if="currentQuestion.analysis">
          {{ currentQuestion.analysis }}
        </text>
        <view class="dialog-actions">
          <button class="dialog-btn confirm" @click="closeResultDialog">
            {{ isLastQuestion ? '完成' : '下一题' }}
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute();

// 响应式数据
const currentQuestionIndex = ref(0);
const selectedAnswer = ref(null);
const selectedAnswers = ref([]);
const blankAnswers = ref([]);
const essayAnswer = ref('');
const showExitDialogVisible = ref(false);
const showMoreMenu = ref(false);
const showResultDialog = ref(false);
const isAnswerCorrect = ref(false);
const isMarked = ref(false);
const practiceConfig = ref(null);

// 完整的示例题目数据
const questions = ref([
  // 算法基础
  {
    id: 1,
    type: 'single',
    difficulty: 2,
    category: '算法基础',
    text: '下列哪种排序算法在最坏情况下的时间复杂度是O(n²)？',
    options: ['A 归并排序', 'B 快速排序', 'C 堆排序', 'D 希尔排序'],
    correctAnswer: 1,
    analysis: '快速排序在最坏情况下（已排序数组）的时间复杂度为O(n²)，而其他选项在最坏情况下都是O(n log n)。'
  },
  {
    id: 2,
    type: 'multiple',
    difficulty: 3,
    category: '算法基础',
    text: '下列哪些算法属于分治算法？',
    options: ['A 快速排序', 'B 归并排序', 'C 二分查找', 'D 动态规划'],
    correctAnswer: [0, 1, 2],
    analysis: '快速排序、归并排序和二分查找都是典型的分治算法，而动态规划虽然也涉及问题分解，但更强调子问题重叠和最优子结构。'
  },
  {
    id: 3,
    type: 'judge',
    difficulty: 1,
    category: '算法基础',
    text: '贪心算法总是能得到全局最优解。',
    correctAnswer: 1,
    analysis: '贪心算法并不总是能得到全局最优解，它只在某些特定条件下（如贪心选择性质）才能得到最优解。'
  },
  {
    id: 4,
    type: 'blank',
    difficulty: 2,
    category: '算法基础',
    text: '动态规划的两个重要性质是______和______。',
    blanks: ['最优子结构', '重叠子问题'],
    correctAnswer: ['最优子结构', '重叠子问题'],
    analysis: '动态规划适用于具有最优子结构和重叠子问题性质的问题，这样可以通过存储子问题的解来避免重复计算。'
  },
  
  // 数据结构
  {
    id: 5,
    type: 'single',
    difficulty: 1,
    category: '数据结构',
    text: '下列哪种数据结构是线性结构？',
    options: ['A 树', 'B 图', 'C 队列', 'D 堆'],
    correctAnswer: 2,
    analysis: '队列是一种线性数据结构，它遵循先进先出（FIFO）的原则。树和图是非线性结构，堆是一种特殊的树形数据结构。'
  },
  {
    id: 6,
    type: 'multiple',
    difficulty: 3,
    category: '数据结构',
    text: '下列哪些数据结构可以用数组实现？',
    options: ['A 栈', 'B 队列', 'C 哈希表', 'D 二叉树'],
    correctAnswer: [0, 1, 2],
    analysis: '栈、队列和哈希表都可以用数组实现，而二叉树通常用链式结构实现，虽然也可以用数组表示完全二叉树。'
  },
  {
    id: 7,
    type: 'essay',
    difficulty: 4,
    category: '数据结构',
    text: '请简述红黑树的五个性质及其作用。',
    correctAnswer: '',
    analysis: '红黑树的五个性质：1. 每个节点是红色或黑色；2. 根节点是黑色；3. 所有叶子节点（NIL）是黑色；4. 红色节点的子节点必须是黑色；5. 从任一节点到其每个叶子的所有路径都包含相同数目的黑色节点。这些性质保证了红黑树的自平衡特性。'
  },
  
  // 操作系统
  {
    id: 8,
    type: 'single',
    difficulty: 2,
    category: '操作系统',
    text: '下列哪种进程调度算法可能导致饥饿现象？',
    options: ['A 先来先服务', 'B 短作业优先', 'C 时间片轮转', 'D 多级反馈队列'],
    correctAnswer: 1,
    analysis: '短作业优先算法可能导致长作业永远得不到执行，从而产生饥饿现象。'
  },
  {
    id: 9,
    type: 'judge',
    difficulty: 2,
    category: '操作系统',
    text: '死锁产生的四个必要条件必须同时满足。',
    correctAnswer: 0,
    analysis: '死锁产生的四个必要条件：互斥、持有并等待、不可抢占、循环等待，必须同时满足才会发生死锁。'
  },
  
  // 计算机网络
  {
    id: 10,
    type: 'single',
    difficulty: 3,
    category: '计算机网络',
    text: 'TCP协议通过什么机制保证可靠传输？',
    options: ['A 三次握手', 'B 滑动窗口', 'C 拥塞控制', 'D 以上都是'],
    correctAnswer: 3,
    analysis: 'TCP通过三次握手建立连接，通过滑动窗口进行流量控制，通过拥塞控制算法避免网络拥塞，这些机制共同保证了可靠传输。'
  },
  {
    id: 11,
    type: 'multiple',
    difficulty: 4,
    category: '计算机网络',
    text: '下列哪些属于应用层协议？',
    options: ['A HTTP', 'B TCP', 'C DNS', 'D IP'],
    correctAnswer: [0, 2],
    analysis: 'HTTP和DNS属于应用层协议，TCP属于传输层，IP属于网络层。'
  },
  
  // 数据库
  {
    id: 12,
    type: 'single',
    difficulty: 2,
    category: '数据库',
    text: '数据库事务的ACID特性中，"I"代表什么？',
    options: ['A 集成性', 'B 隔离性', 'C 独立性', 'D 完整性'],
    correctAnswer: 1,
    analysis: 'ACID特性：原子性(Atomicity)、一致性(Consistency)、隔离性(Isolation)、持久性(Durability)。'
  },
  {
    id: 13,
    type: 'blank',
    difficulty: 3,
    category: '数据库',
    text: '数据库的三大范式分别是______、______和______。',
    blanks: ['第一范式', '第二范式', '第三范式'],
    correctAnswer: ['第一范式', '第二范式', '第三范式'],
    analysis: '数据库规范化设计中的三大范式：第一范式要求属性原子性；第二范式要求非主属性完全依赖于主键；第三范式要求非主属性不传递依赖于主键。'
  },
  
  // 设计模式
  {
    id: 14,
    type: 'single',
    difficulty: 3,
    category: '设计模式',
    text: '下列哪种设计模式属于创建型模式？',
    options: ['A 观察者模式', 'B 单例模式', 'C 适配器模式', 'D 装饰器模式'],
    correctAnswer: 1,
    analysis: '单例模式属于创建型模式，用于控制对象的创建。观察者模式属于行为型模式，适配器和装饰器属于结构型模式。'
  },
  {
    id: 15,
    type: 'essay',
    difficulty: 4,
    category: '设计模式',
    text: '请简述工厂方法模式和抽象工厂模式的区别。',
    correctAnswer: '',
    analysis: '工厂方法模式针对一个产品等级结构，提供一个创建接口，由子类决定实例化哪个类；抽象工厂模式针对多个产品等级结构，提供一个创建一系列相关或依赖对象的接口，而无需指定它们具体的类。'
  },
  
  // 编程语言
  {
    id: 16,
    type: 'single',
    difficulty: 2,
    category: '编程语言',
    text: '在Java中，下列哪个关键字用于实现继承？',
    options: ['A implements', 'B extends', 'C inherit', 'D super'],
    correctAnswer: 1,
    analysis: 'extends关键字用于类继承，implements用于实现接口。'
  },
  {
    id: 17,
    type: 'multiple',
    difficulty: 3,
    category: '编程语言',
    text: '下列哪些是Python的基本数据类型？',
    options: ['A list', 'B tuple', 'C dict', 'D set'],
    correctAnswer: [0, 1, 2, 3],
    analysis: 'Python的基本数据类型包括列表(list)、元组(tuple)、字典(dict)和集合(set)，它们都是内置的容器类型。'
  }
]);

// 计算属性
const currentQuestion = computed(() => {
  return questions.value[currentQuestionIndex.value];
});

const progressPercentage = computed(() => {
  return ((currentQuestionIndex.value + 1) / questions.value.length) * 100;
});

const isLastQuestion = computed(() => {
  return currentQuestionIndex.value === questions.value.length - 1;
});

// 方法
const getQuestionTypeLabel = (type) => {
  const typeMap = {
    'single': '单选题',
    'multiple': '多选题',
    'judge': '判断题',
    'blank': '填空题',
    'essay': '简答题'
  };
  return typeMap[type] || '未知题型';
};

const getQuestionTypeClass = (type) => {
  return `type-${type}`;
};

const getDifficultyLabel = (difficulty) => {
  const difficultyMap = {
    1: '简单',
    2: '较易',
    3: '中等',
    4: '较难',
    5: '困难'
  };
  return difficultyMap[difficulty] || '未知难度';
};

const getDifficultyClass = (difficulty) => {
  return `difficulty-${difficulty}`;
};

const getOptionLetter = (index) => {
  return String.fromCharCode(65 + index);
};

const selectOption = (index) => {
  selectedAnswer.value = index;
};

const toggleMultipleOption = (index) => {
  const currentIndex = selectedAnswers.value.indexOf(index);
  if (currentIndex > -1) {
    selectedAnswers.value.splice(currentIndex, 1);
  } else {
    selectedAnswers.value.push(index);
  }
};

const handleBlankInput = () => {
  // 处理填空输入
};

const handleEssayInput = () => {
  // 限制字数
  if (essayAnswer.value.length > 500) {
    essayAnswer.value = essayAnswer.value.substring(0, 500);
  }
};

const checkAnswer = () => {
  // 根据题型检查答案
  if (currentQuestion.value.type === 'single' || currentQuestion.value.type === 'judge') {
    isAnswerCorrect.value = selectedAnswer.value === currentQuestion.value.correctAnswer;
  } else if (currentQuestion.value.type === 'multiple') {
    // 多选题答案比较（需要排序后比较）
    const sortedSelected = [...selectedAnswers.value].sort();
    const sortedCorrect = [...currentQuestion.value.correctAnswer].sort();
    isAnswerCorrect.value = JSON.stringify(sortedSelected) === JSON.stringify(sortedCorrect);
  } else if (currentQuestion.value.type === 'blank') {
    // 填空题答案比较
    isAnswerCorrect.value = blankAnswers.value.every((answer, index) => 
      answer.trim().toLowerCase() === currentQuestion.value.correctAnswer[index].toLowerCase()
    );
  }
  
  showResultDialog.value = true;
};

const getCorrectAnswerDisplay = () => {
  if (currentQuestion.value.type === 'single') {
    return currentQuestion.value.options[currentQuestion.value.correctAnswer];
  } else if (currentQuestion.value.type === 'multiple') {
    return currentQuestion.value.correctAnswer.map(idx => 
      currentQuestion.value.options[idx]
    ).join('、');
  } else if (currentQuestion.value.type === 'judge') {
    return currentQuestion.value.correctAnswer === 0 ? '正确' : '错误';
  } else if (currentQuestion.value.type === 'blank') {
    return currentQuestion.value.correctAnswer.join('、');
  }
  return '';
};

const nextQuestion = () => {
  if (!isAnswerSubmitted()) {
    // 如果没有提交答案，先检查答案
    checkAnswer();
  } else if (showResultDialog.value) {
    // 如果显示结果弹窗，关闭弹窗并前进
    closeResultDialog();
    if (!isLastQuestion.value) {
      goToNextQuestion();
    } else {
      // 完成练习
      completePractice();
    }
  } else {
    // 正常前进
    if (!isLastQuestion.value) {
      goToNextQuestion();
    } else {
      // 最后一题，提交并完成
      completePractice();
    }
  }
};

const goToNextQuestion = () => {
  // 保存当前答案
  saveCurrentAnswer();
  
  // 重置答案状态
  resetAnswerState();
  
  // 前进到下一题
  currentQuestionIndex.value++;
  
  // 如果是已答过的题目，恢复答案
  restoreAnswerState();
};

const previousQuestion = () => {
  if (currentQuestionIndex.value > 0) {
    // 保存当前答案
    saveCurrentAnswer();
    
    // 后退到上一题
    currentQuestionIndex.value--;
    
    // 恢复答案状态
    restoreAnswerState();
  }
};

const isAnswerSubmitted = () => {
  if (!currentQuestion.value) return false;
  
  switch (currentQuestion.value.type) {
    case 'single':
    case 'judge':
      return selectedAnswer.value !== null;
    case 'multiple':
      return selectedAnswers.value.length > 0;
    case 'blank':
      return blankAnswers.value.some(answer => answer.trim() !== '');
    case 'essay':
      return essayAnswer.value.trim() !== '';
    default:
      return false;
  }
};

const saveCurrentAnswer = () => {
  // 这里可以保存答案到本地存储或状态管理
  console.log('保存答案:', currentQuestion.value.id);
};

const resetAnswerState = () => {
  selectedAnswer.value = null;
  selectedAnswers.value = [];
  blankAnswers.value = [];
  essayAnswer.value = '';
  showResultDialog.value = false;
};

const restoreAnswerState = () => {
  // 恢复之前的答案状态
  // 这里可以从本地存储或状态管理中读取
};

const closeResultDialog = () => {
  showResultDialog.value = false;
};

const completePractice = () => {
  // 完成练习逻辑
  console.log('完成练习');
  // 可以跳转到结果页面
  router.push('/practice/result');
};

const showAnswerAnalysis = () => {
  showMoreMenu.value = false;
  // 显示答案解析
  showResultDialog.value = true;
};

const markQuestion = () => {
  showMoreMenu.value = false;
  isMarked.value = !isMarked.value;
  // 保存收藏状态
  console.log(isMarked.value ? '收藏题目' : '取消收藏', currentQuestion.value.id);
};

const reportQuestion = () => {
  showMoreMenu.value = false;
  // 反馈问题逻辑
  console.log('反馈问题', currentQuestion.value.id);
  uni.showToast({ title: '反馈已提交', icon: 'success' });
};

const showExitDialog = () => {
  showExitDialogVisible.value = true;
};

const cancelExit = () => {
  showExitDialogVisible.value = false;
};

const exitPractice = () => {
  showExitDialogVisible.value = false;
  // 保存当前进度
  saveCurrentProgress();
  // 返回上一页
  router.back();
};

const saveCurrentProgress = () => {
  // 保存当前进度到本地存储
  const progress = {
    currentIndex: currentQuestionIndex.value,
    totalQuestions: questions.value.length,
    lastUpdated: new Date().toISOString()
  };
  uni.setStorageSync('practiceProgress', JSON.stringify(progress));
};

// 生命周期
onMounted(() => {
  // 从本地存储读取练习配置
  const configStr = uni.getStorageSync('practiceConfig');
  if (configStr) {
    practiceConfig.value = JSON.parse(configStr);
  }
  
  // 检查是否有历史进度
  const progressStr = uni.getStorageSync('practiceProgress');
  if (progressStr && route.query.id) {
    const progress = JSON.parse(progressStr);
    currentQuestionIndex.value = progress.currentIndex;
  }
  
  // 初始化填空题答案数组
  if (currentQuestion.value?.type === 'blank' && currentQuestion.value.blanks) {
    blankAnswers.value = new Array(currentQuestion.value.blanks.length).fill('');
  }
});
</script>

<style scoped>
/* 全局样式重置 */
.exercise-container {
  background: #F5F7FA;
  min-height: 100vh;
  padding-bottom: 120rpx;
}

/* 顶部导航栏 */
.top-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 30rpx 40rpx;
  background: #FFFFFF;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
  position: sticky;
  top: 0;
  z-index: 100;
}

.back-btn, .menu-btn {
  font-size: 28rpx;
  color: #409EFF;
}

.nav-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333333;
}

/* 进度条 */
.progress-section {
  background: #FFFFFF;
  padding: 20rpx 40rpx 30rpx;
  margin-bottom: 20rpx;
}

.progress-bar {
  height: 10rpx;
  background: #E6E6E6;
  border-radius: 5rpx;
  overflow: hidden;
  margin-bottom: 10rpx;
}

.progress-fill {
  height: 100%;
  background: #409EFF;
  border-radius: 5rpx;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 24rpx;
  color: #666666;
  text-align: right;
}

/* 题目区域 */
.question-section {
  background: #FFFFFF;
  padding: 40rpx;
  margin-bottom: 20rpx;
  min-height: 500rpx;
}

.question-header {
  display: flex;
  gap: 20rpx;
  margin-bottom: 30rpx;
  flex-wrap: wrap;
}

.question-type-tag {
  padding: 8rpx 20rpx;
  border-radius: 15rpx;
  font-size: 24rpx;
  color: #FFFFFF;
  background: #409EFF;
}

.question-type-tag.type-single {
  background: #409EFF;
}

.question-type-tag.type-multiple {
  background: #67C23A;
}

.question-type-tag.type-judge {
  background: #E6A23C;
}

.question-type-tag.type-blank {
  background: #909399;
}

.question-type-tag.type-essay {
  background: #F56C6C;
}

.difficulty-tag {
  padding: 8rpx 20rpx;
  border-radius: 15rpx;
  font-size: 24rpx;
  color: #FFFFFF;
}

.difficulty-tag.difficulty-1 {
  background: #67C23A;
}

.difficulty-tag.difficulty-2 {
  background: #95BFFF;
}

.difficulty-tag.difficulty-3 {
  background: #E6A23C;
}

.difficulty-tag.difficulty-4 {
  background: #F56C6C;
}

.difficulty-tag.difficulty-5 {
  background: #909399;
}

.category-tag {
  padding: 8rpx 20rpx;
  border-radius: 15rpx;
  font-size: 24rpx;
  color: #FFFFFF;
  background: #909399;
}

.question-content {
  width: 100%;
}

.question-text {
  font-size: 32rpx;
  line-height: 1.6;
  color: #333333;
  margin-bottom: 40rpx;
  display: block;
}

/* 选项样式 */
.options-section {
  display: flex;
  flex-direction: column;
  gap: 25rpx;
}

.option-item {
  display: flex;
  align-items: center;
  padding: 30rpx;
  border: 2rpx solid #E6E6E6;
  border-radius: 20rpx;
  transition: all 0.3s ease;
}

.option-item.selected {
  border-color: #409EFF;
  background: #ECF5FF;
}

.option-marker {
  width: 50rpx;
  height: 50rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #FFFFFF;
  border: 2rpx solid #E6E6E6;
  color: #666666;
  font-size: 28rpx;
  font-weight: bold;
  margin-right: 25rpx;
  flex-shrink: 0;
}

.option-marker.selected {
  background: #409EFF;
  border-color: #409EFF;
  color: #FFFFFF;
}

.option-marker.multiple {
  border-radius: 10rpx;
  width: 45rpx;
  height: 45rpx;
}

.option-text {
  flex: 1;
  font-size: 30rpx;
  color: #333333;
  line-height: 1.5;
}

/* 判断题样式 */
.judge-section {
  display: flex;
  gap: 30rpx;
}

.judge-option {
  flex: 1;
  padding: 35rpx;
  border: 2rpx solid #E6E6E6;
  border-radius: 20rpx;
  text-align: center;
  transition: all 0.3s ease;
}

.judge-option.selected {
  border-color: #409EFF;
  background: #ECF5FF;
}

.judge-text {
  font-size: 32rpx;
  color: #333333;
  font-weight: bold;
}

/* 填空题样式 */
.blank-section {
  display: flex;
  flex-direction: column;
  gap: 30rpx;
}

.blank-item {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
}

.blank-label {
  font-size: 28rpx;
  color: #666666;
}

.blank-input {
  padding: 25rpx;
  border: 2rpx solid #E6E6E6;
  border-radius: 15rpx;
  font-size: 30rpx;
  color: #333333;
  background: #F9F9F9;
}

/* 简答题样式 */
.essay-section {
  position: relative;
}

.essay-input {
  width: 100%;
  padding: 25rpx;
  border: 2rpx solid #E6E6E6;
  border-radius: 15rpx;
  font-size: 30rpx;
  color: #333333;
  background: #F9F9F9;
  min-height: 300rpx;
  resize: none;
}

.char-count {
  position: absolute;
  right: 20rpx;
  bottom: 20rpx;
  font-size: 24rpx;
  color: #999999;
}

/* 底部操作按钮 */
.bottom-actions {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  padding: 30rpx;
  background: #FFFFFF;
  box-shadow: 0 -2rpx 20rpx rgba(0, 0, 0, 0.1);
  gap: 30rpx;
  z-index: 100;
}

.prev-btn, .next-btn {
  flex: 1;
  padding: 30rpx;
  border-radius: 50rpx;
  font-size: 32rpx;
  font-weight: bold;
  border: none;
  transition: all 0.3s ease;
}

.prev-btn {
  background: #FFFFFF;
  color: #409EFF;
  border: 2rpx solid #409EFF;
}

.prev-btn:disabled {
  background: #F5F5F5;
  color: #C0C4CC;
  border-color: #E6E6E6;
}

.next-btn {
  background: #409EFF;
  color: #FFFFFF;
}

.next-btn.completed {
  background: #67C23A;
}

.next-btn:active {
  opacity: 0.8;
}

/* 弹窗样式 */
.dialog-overlay, .menu-overlay {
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

.dialog-content {
  background: #FFFFFF;
  border-radius: 30rpx;
  width: 85%;
  padding: 40rpx;
  text-align: center;
}

.menu-content {
  background: #FFFFFF;
  border-radius: 30rpx;
  width: 85%;
  position: absolute;
  bottom: 120rpx;
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 35rpx 40rpx;
  border-bottom: 1rpx solid #F5F5F5;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-icon {
  font-size: 40rpx;
  margin-right: 30rpx;
}

.menu-text {
  font-size: 32rpx;
  color: #333333;
}

.dialog-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333333;
  margin-bottom: 25rpx;
  display: block;
}

.dialog-text {
  font-size: 28rpx;
  color: #666666;
  line-height: 1.6;
  margin-bottom: 40rpx;
  display: block;
}

.dialog-actions {
  display: flex;
  gap: 20rpx;
}

.dialog-btn {
  flex: 1;
  padding: 25rpx;
  border-radius: 10rpx;
  font-size: 30rpx;
  font-weight: bold;
  border: none;
}

.dialog-btn.cancel {
  background: #F5F7FA;
  color: #666666;
}

.dialog-btn.confirm {
  background: #409EFF;
  color: #FFFFFF;
}

/* 结果弹窗样式 */
.result-icon {
  font-size: 100rpx;
  margin-bottom: 20rpx;
  display: block;
}

.result-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333333;
  margin-bottom: 20rpx;
  display: block;
}

.correct-answer {
  font-size: 28rpx;
  color: #67C23A;
  margin-bottom: 25rpx;
  display: block;
  font-weight: bold;
}

.result-analysis {
  font-size: 26rpx;
  color: #666666;
  line-height: 1.6;
  text-align: left;
  padding: 25rpx;
  background: #F5F7FA;
  border-radius: 15rpx;
  margin-bottom: 40rpx;
  display: block;
}

/* 响应式调整 */
@media (max-width: 375px) {
  .question-section {
    padding: 30rpx 25rpx;
  }
  
  .question-text {
    font-size: 30rpx;
  }
  
  .option-item {
    padding: 25rpx;
  }
  
  .bottom-actions {
    padding: 20rpx;
  }
}
</style>