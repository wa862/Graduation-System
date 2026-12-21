<template>
  <view class="result-container">
    <!-- 顶部导航栏 -->
    <view class="top-nav">
      <view class="nav-left">
        <text class="back-btn" @click="goBack">← 返回</text>
      </view>
      <view class="nav-title">练习结果</view>
      <view class="nav-right"></view>
    </view>

    <!-- 总体得分卡片 -->
    <view class="score-card">
      <view class="score-circle">
        <text class="score-number">{{ score }}</text>
        <text class="score-unit">分</text>
      </view>
      <text class="score-title">本次练习得分</text>
      <view class="score-info">
        <text class="info-item">正确 {{ correctCount }} 题 / 错误 {{ wrongCount }} 题</text>
        <text class="info-item">用时 {{ formatDuration(totalDuration) }}</text>
      </view>
    </view>

    <!-- 练习统计信息 -->
    <view class="stats-section">
      <text class="section-title">练习统计</text>
      <view class="stats-grid">
        <view class="stat-item">
          <text class="stat-number">{{ totalQuestions }}</text>
          <text class="stat-label">总题数</text>
        </view>
        <view class="stat-item">
          <text class="stat-number correct">{{ correctCount }}</text>
          <text class="stat-label">正确题数</text>
        </view>
        <view class="stat-item">
          <text class="stat-number wrong">{{ wrongCount }}</text>
          <text class="stat-label">错误题数</text>
        </view>
        <view class="stat-item">
          <text class="stat-number">{{ accuracyRate }}%</text>
          <text class="stat-label">正确率</text>
        </view>
      </view>
    </view>

    <!-- 题型统计 -->
    <view class="question-type-stats">
      <text class="section-title">题型统计</text>
      <view class="type-stats-list">
        <view v-for="(stat, index) in questionTypeStats" :key="index" class="type-stat-item">
          <view class="type-info">
            <text class="type-name">{{ stat.typeName }}</text>
            <text class="type-count">{{ stat.correct }}/{{ stat.total }}</text>
          </view>
          <view class="type-progress">
            <view class="progress-bar">
              <view 
                class="progress-fill" 
                :class="stat.correct === stat.total ? 'correct' : stat.correct === 0 ? 'wrong' : 'partial'"
                :style="{ width: stat.accuracy + '%' }"
              ></view>
            </view>
            <text class="accuracy-text">{{ stat.accuracy }}%</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 分类统计 -->
    <view class="category-stats">
      <text class="section-title">分类统计</text>
      <view class="category-stats-list">
        <view v-for="(stat, index) in categoryStats" :key="index" class="category-stat-item">
          <view class="category-info">
            <text class="category-name">{{ stat.categoryName }}</text>
            <text class="category-count">{{ stat.correct }}/{{ stat.total }}</text>
          </view>
          <view class="category-progress">
            <view class="progress-bar">
              <view 
                class="progress-fill" 
                :class="stat.correct === stat.total ? 'correct' : stat.correct === 0 ? 'wrong' : 'partial'"
                :style="{ width: stat.accuracy + '%' }"
              ></view>
            </view>
            <text class="accuracy-text">{{ stat.accuracy }}%</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 错题回顾 -->
    <view class="wrong-questions-section">
      <text class="section-title">错题回顾</text>
      <view v-if="wrongQuestions.length > 0" class="wrong-questions-list">
        <view 
          v-for="(question, index) in wrongQuestions" 
          :key="index"
          class="wrong-question-item"
          @click="reviewQuestion(question.id)"
        >
          <view class="question-basic">
            <text class="question-number">第 {{ index + 1 }} 题</text>
            <view class="question-tags">
              <text class="question-type-tag">{{ getQuestionTypeLabel(question.type) }}</text>
              <text class="question-category-tag">{{ question.category }}</text>
            </view>
          </view>
          <text class="question-text">{{ truncateText(question.text, 50) }}</text>
          <view class="question-answers">
            <text class="answer-label">你的答案：</text>
            <text class="your-answer">{{ getAnswerDisplay(question, false) }}</text>
          </view>
          <view class="question-answers">
            <text class="answer-label">正确答案：</text>
            <text class="correct-answer">{{ getAnswerDisplay(question, true) }}</text>
          </view>
        </view>
      </view>
      <view v-else class="empty-state">
        <text class="empty-icon">🎉</text>
        <text class="empty-text">太棒了！没有错题</text>
      </view>
    </view>

    <!-- 练习建议 -->
    <view class="suggestion-section">
      <text class="section-title">练习建议</text>
      <view class="suggestion-content">
        <text class="suggestion-text">{{ practiceSuggestion }}</text>
      </view>
    </view>

    <!-- 底部操作按钮 -->
    <view class="bottom-actions">
      <button class="action-btn review-btn" @click="reviewAllQuestions">
        查看全部题目
      </button>
      <button class="action-btn retry-btn" @click="retryWrongQuestions">
        重做错题
      </button>
      <button class="action-btn new-btn" @click="startNewPractice">
        开始新练习
      </button>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

// 模拟练习结果数据
const totalQuestions = ref(17);
const correctCount = ref(12);
const wrongCount = ref(5);
const totalDuration = ref(1250); // 秒
const score = ref(85);

// 错题数据
const wrongQuestions = ref([
  {
    id: 3,
    type: 'judge',
    category: '算法基础',
    text: '贪心算法总是能得到全局最优解。',
    options: ['正确', '错误'],
    userAnswer: 0,
    correctAnswer: 1,
    analysis: '贪心算法并不总是能得到全局最优解，它只在某些特定条件下（如贪心选择性质）才能得到最优解。'
  },
  {
    id: 6,
    type: 'multiple',
    category: '数据结构',
    text: '下列哪些数据结构可以用数组实现？',
    options: ['A 栈', 'B 队列', 'C 哈希表', 'D 二叉树'],
    userAnswer: [0, 1],
    correctAnswer: [0, 1, 2],
    analysis: '栈、队列和哈希表都可以用数组实现，而二叉树通常用链式结构实现，虽然也可以用数组表示完全二叉树。'
  },
  {
    id: 9,
    type: 'judge',
    category: '操作系统',
    text: '死锁产生的四个必要条件必须同时满足。',
    userAnswer: 1,
    correctAnswer: 0,
    analysis: '死锁产生的四个必要条件：互斥、持有并等待、不可抢占、循环等待，必须同时满足才会发生死锁。'
  },
  {
    id: 13,
    type: 'blank',
    category: '数据库',
    text: '数据库的三大范式分别是______、______和______。',
    blanks: ['第一范式', '第二范式', '第三范式'],
    userAnswer: ['第一范式', '第二范式', 'BCNF'],
    correctAnswer: ['第一范式', '第二范式', '第三范式'],
    analysis: '数据库规范化设计中的三大范式：第一范式要求属性原子性；第二范式要求非主属性完全依赖于主键；第三范式要求非主属性不传递依赖于主键。'
  },
  {
    id: 15,
    type: 'essay',
    category: '设计模式',
    text: '请简述工厂方法模式和抽象工厂模式的区别。',
    userAnswer: '工厂方法模式创建单一产品，抽象工厂模式创建多个产品。',
    correctAnswer: '工厂方法模式针对一个产品等级结构，提供一个创建接口，由子类决定实例化哪个类；抽象工厂模式针对多个产品等级结构，提供一个创建一系列相关或依赖对象的接口，而无需指定它们具体的类。',
    analysis: '工厂方法模式针对一个产品等级结构，提供一个创建接口，由子类决定实例化哪个类；抽象工厂模式针对多个产品等级结构，提供一个创建一系列相关或依赖对象的接口，而无需指定它们具体的类。'
  }
]);

// 题型统计数据
const questionTypeStats = ref([
  {
    typeName: '单选题',
    total: 8,
    correct: 7,
    accuracy: 87.5
  },
  {
    typeName: '多选题',
    total: 4,
    correct: 2,
    accuracy: 50
  },
  {
    typeName: '判断题',
    total: 3,
    correct: 1,
    accuracy: 33.3
  },
  {
    typeName: '填空题',
    total: 1,
    correct: 0,
    accuracy: 0
  },
  {
    typeName: '简答题',
    total: 1,
    correct: 0,
    accuracy: 0
  }
]);

// 分类统计数据
const categoryStats = ref([
  {
    categoryName: '算法基础',
    total: 4,
    correct: 3,
    accuracy: 75
  },
  {
    categoryName: '数据结构',
    total: 3,
    correct: 2,
    accuracy: 66.7
  },
  {
    categoryName: '操作系统',
    total: 2,
    correct: 1,
    accuracy: 50
  },
  {
    categoryName: '计算机网络',
    total: 2,
    correct: 2,
    accuracy: 100
  },
  {
    categoryName: '数据库',
    total: 2,
    correct: 1,
    accuracy: 50
  },
  {
    categoryName: '设计模式',
    total: 2,
    correct: 1,
    accuracy: 50
  },
  {
    categoryName: '编程语言',
    total: 2,
    correct: 2,
    accuracy: 100
  }
]);

// 计算属性
const accuracyRate = computed(() => {
  return Math.round((correctCount.value / totalQuestions.value) * 100);
});

const practiceSuggestion = computed(() => {
  if (accuracyRate.value >= 90) {
    return '表现优秀！继续保持这样的学习状态，你可以尝试挑战更难的题目来进一步提升自己。';
  } else if (accuracyRate.value >= 70) {
    return '表现良好！建议重点复习错题涉及的知识点，加强对薄弱环节的练习。从分类统计来看，你在操作系统、数据库和设计模式方面需要加强。';
  } else if (accuracyRate.value >= 60) {
    return '还需努力！建议重新学习相关基础知识，然后再进行针对性练习。特别是填空题和简答题需要更多练习。';
  } else {
    return '需要加强基础知识学习！建议先系统学习相关内容，再进行练习巩固。重点关注算法基础和数据结构部分。';
  }
});

// 方法
const goBack = () => {
  router.back();
};

const formatDuration = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}分${secs}秒`;
};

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

const truncateText = (text, maxLength) => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

const getAnswerDisplay = (question, isCorrect) => {
  const answer = isCorrect ? question.correctAnswer : question.userAnswer;
  
  if (question.type === 'single') {
    return question.options[answer];
  } else if (question.type === 'multiple') {
    return answer.map(index => question.options[index]).join('、');
  } else if (question.type === 'judge') {
    return answer === 0 ? '正确' : '错误';
  } else if (question.type === 'blank') {
    return Array.isArray(answer) ? answer.join('、') : answer;
  }
  return answer;
};

const reviewQuestion = (questionId) => {
  // 跳转到题目详情或重新打开该题目
  console.log('查看题目:', questionId);
};

const reviewAllQuestions = () => {
  // 查看全部题目
  console.log('查看全部题目');
};

const retryWrongQuestions = () => {
  // 重做错题
  console.log('重做错题');
  // 保存错题ID列表，然后跳转到练习页面
  const wrongIds = wrongQuestions.value.map(q => q.id);
  uni.setStorageSync('retryWrongQuestions', JSON.stringify(wrongIds));
  router.push('/practice/exercise?mode=retry');
};

const startNewPractice = () => {
  // 开始新练习
  router.push('/practice');
};

// 生命周期
onMounted(() => {
  // 这里可以从本地存储或API获取实际的练习结果数据
  // 目前使用的是模拟数据
});
</script>

<style scoped>
/* 全局样式重置 */
.result-container {
  background: #F5F7FA;
  min-height: 100vh;
  padding-bottom: 200rpx;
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

.back-btn {
  font-size: 28rpx;
  color: #409EFF;
}

.nav-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333333;
}

.nav-right {
  width: 100rpx;
}

/* 得分卡片 */
.score-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  margin: 40rpx;
  padding: 60rpx 40rpx;
  border-radius: 30rpx;
  text-align: center;
  color: #FFFFFF;
}

.score-circle {
  display: flex;
  align-items: baseline;
  justify-content: center;
  margin-bottom: 20rpx;
}

.score-number {
  font-size: 100rpx;
  font-weight: bold;
  line-height: 1;
}

.score-unit {
  font-size: 36rpx;
  margin-left: 10rpx;
}

.score-title {
  font-size: 32rpx;
  margin-bottom: 30rpx;
  opacity: 0.9;
}

.score-info {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.info-item {
  font-size: 26rpx;
  opacity: 0.8;
}

/* 通用section样式 */
.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333333;
  margin-bottom: 25rpx;
  padding-left: 40rpx;
  display: block;
}

/* 统计信息 */
.stats-section {
  margin: 40rpx 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  background: #FFFFFF;
  padding: 30rpx 0;
  border-radius: 20rpx;
  margin: 0 40rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20rpx 0;
}

.stat-number {
  font-size: 40rpx;
  font-weight: bold;
  color: #333333;
  margin-bottom: 10rpx;
}

.stat-number.correct {
  color: #67C23A;
}

.stat-number.wrong {
  color: #F56C6C;
}

.stat-label {
  font-size: 24rpx;
  color: #666666;
}

/* 题型统计 */
.question-type-stats,
.category-stats {
  margin: 40rpx 0;
}

.type-stats-list,
.category-stats-list {
  background: #FFFFFF;
  margin: 0 40rpx;
  border-radius: 20rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.type-stat-item,
.category-stat-item {
  margin-bottom: 30rpx;
}

.type-stat-item:last-child,
.category-stat-item:last-child {
  margin-bottom: 0;
}

.type-info,
.category-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 15rpx;
}

.type-name,
.category-name {
  font-size: 28rpx;
  color: #333333;
  font-weight: 500;
}

.type-count,
.category-count {
  font-size: 26rpx;
  color: #666666;
}

.type-progress,
.category-progress {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.progress-bar {
  flex: 1;
  height: 12rpx;
  background: #F0F0F0;
  border-radius: 6rpx;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 6rpx;
  transition: width 0.3s ease;
}

.progress-fill.correct {
  background: #67C23A;
}

.progress-fill.partial {
  background: #E6A23C;
}

.progress-fill.wrong {
  background: #F56C6C;
}

.accuracy-text {
  font-size: 24rpx;
  color: #666666;
  min-width: 60rpx;
  text-align: right;
}

/* 错题回顾 */
.wrong-questions-section {
  margin: 40rpx 0;
}

.wrong-questions-list {
  background: #FFFFFF;
  margin: 0 40rpx;
  border-radius: 20rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.wrong-question-item {
  padding: 30rpx;
  border-bottom: 1rpx solid #F5F5F5;
}

.wrong-question-item:last-child {
  border-bottom: none;
}

.question-basic {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.question-number {
  font-size: 28rpx;
  font-weight: bold;
  color: #333333;
}

.question-tags {
  display: flex;
  gap: 10rpx;
}

.question-type-tag {
  padding: 5rpx 15rpx;
  background: #F5F7FA;
  border-radius: 15rpx;
  font-size: 22rpx;
  color: #606266;
}

.question-category-tag {
  padding: 5rpx 15rpx;
  background: #ECF5FF;
  border-radius: 15rpx;
  font-size: 22rpx;
  color: #409EFF;
}

.question-text {
  font-size: 30rpx;
  color: #333333;
  line-height: 1.6;
  margin-bottom: 20rpx;
  display: block;
}

.question-answers {
  display: flex;
  margin-bottom: 15rpx;
  align-items: flex-start;
}

.answer-label {
  font-size: 26rpx;
  color: #606266;
  margin-right: 10rpx;
  flex-shrink: 0;
}

.your-answer {
  font-size: 26rpx;
  color: #F56C6C;
  flex: 1;
  line-height: 1.5;
}

.correct-answer {
  font-size: 26rpx;
  color: #67C23A;
  flex: 1;
  line-height: 1.5;
}

/* 空状态 */
.empty-state {
  background: #FFFFFF;
  margin: 0 40rpx;
  padding: 60rpx 0;
  border-radius: 20rpx;
  text-align: center;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.empty-icon {
  font-size: 100rpx;
  margin-bottom: 20rpx;
  display: block;
}

.empty-text {
  font-size: 28rpx;
  color: #909399;
}

/* 练习建议 */
.suggestion-section {
  margin: 40rpx 0;
}

.suggestion-content {
  background: linear-gradient(135deg, #FFECD2 0%, #FCB69F 100%);
  margin: 0 40rpx;
  padding: 30rpx;
  border-radius: 20rpx;
}

.suggestion-text {
  font-size: 28rpx;
  color: #663F1D;
  line-height: 1.6;
}

/* 底部操作按钮 */
.bottom-actions {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #FFFFFF;
  padding: 30rpx;
  box-shadow: 0 -2rpx 20rpx rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  z-index: 100;
}

.action-btn {
  padding: 30rpx;
  border-radius: 50rpx;
  font-size: 32rpx;
  font-weight: bold;
  border: none;
  transition: all 0.3s ease;
}

.review-btn {
  background: #FFFFFF;
  color: #409EFF;
  border: 2rpx solid #409EFF;
}

.retry-btn {
  background: #E6A23C;
  color: #FFFFFF;
}

.new-btn {
  background: #409EFF;
  color: #FFFFFF;
}

.action-btn:active {
  opacity: 0.8;
}

/* 响应式调整 */
@media (max-width: 375px) {
  .score-card {
    margin: 20rpx;
    padding: 40rpx 30rpx;
  }
  
  .score-number {
    font-size: 80rpx;
  }
  
  .stats-grid,
  .type-stats-list,
  .category-stats-list,
  .wrong-questions-list,
  .suggestion-content {
    margin: 0 20rpx;
  }
  
  .section-title {
    padding-left: 20rpx;
  }
}
</style>