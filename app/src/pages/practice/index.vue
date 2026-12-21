<template>
  <view class="practice-container">
    <!-- 顶部导航栏 -->
    <view class="top-nav">
      <view class="nav-left">
        <text class="back-btn" @click="goBack">← 返回</text>
      </view>
      <view class="nav-title">练习模式</view>
      <view class="nav-right">
        <text class="tips-btn" @click="showTips = true">提示</text>
      </view>
    </view>

    <!-- 科目选择 -->
    <view class="subject-select">
      <scroll-view scroll-x class="subject-scroll">
        <view 
          v-for="(subject, index) in subjects" 
          :key="index"
          class="subject-item"
          :class="{ active: currentSubject === subject.name }"
          @click="selectSubject(subject.name)"
        >
          <text class="subject-icon">{{ subject.icon }}</text>
          <text class="subject-name">{{ subject.name }}</text>
        </view>
      </scroll-view>
    </view>

    <!-- 分类选择 -->
    <view class="category-select">
      <scroll-view scroll-x class="category-scroll">
        <view 
          v-for="(category, index) in categories" 
          :key="index"
          class="category-item"
          :class="{ active: currentCategory === category.name }"
          @click="selectCategory(category.name)"
        >
          <text class="category-name">{{ category.name }}</text>
        </view>
      </scroll-view>
    </view>

    <!-- 练习设置 -->
    <view class="practice-settings">
      <view class="setting-item">
        <text class="setting-label">题型选择</text>
        <view class="question-types">
          <text 
            v-for="(type, idx) in questionTypes" 
            :key="idx"
            class="type-tag"
            :class="{ active: selectedTypes.includes(type.value) }"
            @click="toggleType(type.value)"
          >
            {{ type.label }}
          </text>
        </view>
      </view>

      <view class="setting-item">
        <text class="setting-label">难度选择</text>
        <slider 
          v-model="difficultyLevel" 
          :min="1" 
          :max="5" 
          :step="1"
          :activeColor="'#409EFF'"
          :backgroundColor="'#E6E6E6'"
          :show-value="true"
        />
        <text class="difficulty-text">{{ getDifficultyText() }}</text>
      </view>

      <view class="setting-item">
        <text class="setting-label">题目数量</text>
        <view class="count-selector">
          <text class="count-btn" @click="decreaseCount" :class="{ disabled: questionCount <= 5 }">-</text>
          <text class="count-display">{{ questionCount }}</text>
          <text class="count-btn" @click="increaseCount" :class="{ disabled: questionCount >= 50 }">+</text>
        </view>
      </view>

      <view class="setting-item">
        <text class="setting-label">练习模式</text>
        <radio-group v-model="practiceMode" class="mode-options">
          <label class="mode-option">
            <radio value="sequential" /> 顺序练习
          </label>
          <label class="mode-option">
            <radio value="random" /> 随机练习
          </label>
          <label class="mode-option">
            <radio value="timed" /> 计时练习
          </label>
        </radio-group>
      </view>
    </view>

    <!-- 开始练习按钮 -->
    <view class="start-container">
      <button class="start-btn" @click="startPractice">开始练习</button>
    </view>

    <!-- 推荐练习 -->
    <view class="recommended-section">
      <text class="section-title">推荐练习</text>
      <view class="recommended-list">
        <view 
          v-for="(item, idx) in recommendedExercises" 
          :key="idx"
          class="recommended-item"
          @click="startRecommendedPractice(item)"
        >
          <text class="recommended-icon">{{ item.icon }}</text>
          <text class="recommended-title">{{ item.title }}</text>
          <text class="recommended-desc">{{ item.description }}</text>
        </view>
      </view>
    </view>

    <!-- 最近练习记录 -->
    <view class="history-section">
      <text class="section-title">最近练习</text>
      <view v-if="practiceHistory.length > 0" class="history-list">
        <view 
          v-for="(record, idx) in practiceHistory" 
          :key="idx"
          class="history-item"
          @click="continuePractice(record)"
        >
          <view class="history-info">
            <text class="history-subject">{{ record.subject }}</text>
            <text class="history-category">{{ record.category }}</text>
            <text class="history-date">{{ formatDate(record.date) }}</text>
          </view>
          <view class="history-stats">
            <text class="history-progress">{{ record.completed }}/{{ record.total }}</text>
            <text class="continue-btn">继续</text>
          </view>
        </view>
      </view>
      <view v-else class="empty-history">
        <text class="empty-text">暂无练习记录</text>
      </view>
    </view>

    <!-- 提示弹窗 -->
    <view v-if="showTips" class="tips-overlay" @click="showTips = false">
      <view class="tips-content" @click.stop>
        <text class="tips-title">练习模式说明</text>
        <view class="tips-text">
          <text>• 练习模式提供多种题型和难度选择</text>
          <text>• 可自定义题目数量和练习方式</text>
          <text>• 计时练习将限制答题时间，提升效率</text>
          <text>• 完成练习后可查看详细解析</text>
          <text>• 错题会自动加入错题本</text>
        </view>
        <button class="tips-close" @click="showTips = false">我知道了</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

// 科目数据
const subjects = ref([
  { name: '全部', icon: '📚' },
  { name: '计算机基础', icon: '💻' },
  { name: '数学', icon: '🔢' },
  { name: '英语', icon: '🌎' },
  { name: '物理', icon: '⚛️' },
  { name: '化学', icon: '🧪' },
  { name: '生物', icon: '🧬' },
  { name: '历史', icon: '🏛️' },
  { name: '地理', icon: '🌍' },
  { name: '政治', icon: '⚖️' }
]);

// 分类数据（计算机基础细分）
const categories = ref([
  { name: '全部' },
  { name: '算法基础' },
  { name: '数据结构' },
  { name: '操作系统' },
  { name: '计算机网络' },
  { name: '数据库' },
  { name: '设计模式' },
  { name: '编程语言' }
]);

// 题型数据
const questionTypes = ref([
  { label: '单选题', value: 'single' },
  { label: '多选题', value: 'multiple' },
  { label: '判断题', value: 'judge' },
  { label: '填空题', value: 'blank' },
  { label: '简答题', value: 'essay' }
]);

// 推荐练习
const recommendedExercises = ref([
  {
    icon: '🏆',
    title: '每日挑战',
    description: '精选10道高难度题目，挑战你的极限',
    subject: '计算机基础',
    category: '全部',
    types: ['single', 'multiple', 'judge'],
    difficulty: 4,
    count: 10
  },
  {
    icon: '💪',
    title: '基础巩固',
    description: '20道基础题目，巩固知识点',
    subject: '计算机基础',
    category: '数据结构',
    types: ['single', 'judge'],
    difficulty: 2,
    count: 20
  },
  {
    icon: '⏱️',
    title: '速度训练',
    description: '计时模式，提升答题速度',
    subject: '计算机基础',
    category: '算法基础',
    types: ['single', 'multiple'],
    difficulty: 3,
    count: 30
  }
]);

// 练习历史
const practiceHistory = ref([
  {
    subject: '计算机基础',
    category: '数据结构',
    date: new Date().toISOString(),
    total: 20,
    completed: 10,
    id: 'history_1'
  },
  {
    subject: '计算机基础',
    category: '算法基础',
    date: new Date(Date.now() - 86400000).toISOString(), // 昨天
    total: 15,
    completed: 15,
    id: 'history_2'
  },
  {
    subject: '计算机基础',
    category: '操作系统',
    date: new Date(Date.now() - 172800000).toISOString(), // 前天
    total: 25,
    completed: 18,
    id: 'history_3'
  }
]);

// 响应式数据
const currentSubject = ref('计算机基础');
const currentCategory = ref('全部');
const selectedTypes = ref(['single', 'multiple']);
const difficultyLevel = ref(3);
const questionCount = ref(20);
const practiceMode = ref('random');
const showTips = ref(false);

// 方法
const goBack = () => {
  router.back();
};

const selectSubject = (subject) => {
  currentSubject.value = subject;
};

const selectCategory = (category) => {
  currentCategory.value = category;
};

const toggleType = (type) => {
  const index = selectedTypes.value.indexOf(type);
  if (index > -1) {
    if (selectedTypes.value.length > 1) {
      selectedTypes.value.splice(index, 1);
    }
  } else {
    selectedTypes.value.push(type);
  }
};

const decreaseCount = () => {
  if (questionCount.value > 5) {
    questionCount.value -= 5;
  }
};

const increaseCount = () => {
  if (questionCount.value < 50) {
    questionCount.value += 5;
  }
};

const getDifficultyText = () => {
  const texts = ['', '简单', '较易', '中等', '较难', '困难'];
  return texts[difficultyLevel.value];
};

const startPractice = () => {
  // 构建练习配置
  const practiceConfig = {
    subject: currentSubject.value,
    category: currentCategory.value,
    types: selectedTypes.value,
    difficulty: difficultyLevel.value,
    count: questionCount.value,
    mode: practiceMode.value
  };
  
  // 存储配置并跳转到练习页面
  uni.setStorageSync('practiceConfig', JSON.stringify(practiceConfig));
  router.push('/practice/exercise');
};

const startRecommendedPractice = (exercise) => {
  // 构建推荐练习配置
  const practiceConfig = {
    subject: exercise.subject,
    category: exercise.category,
    types: exercise.types,
    difficulty: exercise.difficulty,
    count: exercise.count,
    mode: 'random',
    recommended: true,
    title: exercise.title
  };
  
  // 存储配置并跳转到练习页面
  uni.setStorageSync('practiceConfig', JSON.stringify(practiceConfig));
  router.push('/practice/exercise');
};

const continuePractice = (record) => {
  // 继续之前的练习
  router.push(`/practice/exercise?id=${record.id}`);
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now - date);
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    return '今天';
  } else if (diffDays === 1) {
    return '昨天';
  } else if (diffDays < 7) {
    return `${diffDays}天前`;
  } else {
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  }
};
</script>

<style scoped>
.practice-container {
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
.tips-btn {
  font-size: 28rpx;
  color: #409EFF;
}

.nav-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
}

/* 科目选择 */
.subject-select {
  margin: 20rpx 0 0;
  padding: 20rpx 0;
  background: #fff;
}

.subject-scroll {
  padding: 0 30rpx;
  white-space: nowrap;
}

.subject-item {
  display: inline-block;
  text-align: center;
  margin-right: 40rpx;
  padding: 15rpx;
  border-radius: 10rpx;
}

.subject-item.active {
  background: #ECF5FF;
}

.subject-icon {
  display: block;
  font-size: 60rpx;
  margin-bottom: 10rpx;
}

.subject-name {
  font-size: 24rpx;
  color: #333;
}

/* 分类选择 */
.category-select {
  margin: 0 0 20rpx;
  padding: 15rpx 0;
  background: #fff;
}

.category-scroll {
  padding: 0 30rpx;
  white-space: nowrap;
}

.category-item {
  display: inline-block;
  text-align: center;
  margin-right: 30rpx;
  padding: 12rpx 25rpx;
  border-radius: 20rpx;
  border: 2rpx solid #E6E6E6;
  color: #666;
}

.category-item.active {
  border-color: #409EFF;
  background: #ECF5FF;
  color: #409EFF;
}

.category-name {
  font-size: 26rpx;
}

/* 练习设置 */
.practice-settings {
  background: #fff;
  margin: 20rpx;
  padding: 30rpx;
  border-radius: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.setting-item {
  margin-bottom: 30rpx;
}

.setting-item:last-child {
  margin-bottom: 0;
}

.setting-label {
  display: block;
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
}

/* 题型选择 */
.question-types {
  display: flex;
  flex-wrap: wrap;
  gap: 15rpx;
}

.type-tag {
  display: inline-block;
  padding: 10rpx 30rpx;
  border: 2rpx solid #E6E6E6;
  border-radius: 50rpx;
  font-size: 24rpx;
  color: #666;
}

.type-tag.active {
  border-color: #409EFF;
  background: #ECF5FF;
  color: #409EFF;
}

/* 难度选择 */
.difficulty-text {
  display: block;
  text-align: center;
  margin-top: 10rpx;
  font-size: 24rpx;
  color: #666;
}

/* 题目数量选择 */
.count-selector {
  display: flex;
  align-items: center;
  justify-content: center;
}

.count-btn {
  width: 80rpx;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  color: #409EFF;
  border: 2rpx solid #409EFF;
  border-radius: 50%;
}

.count-btn.disabled {
  color: #C0C4CC;
  border-color: #C0C4CC;
}

.count-display {
  margin: 0 60rpx;
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  min-width: 80rpx;
  text-align: center;
}

/* 练习模式 */
.mode-options {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.mode-option {
  display: flex;
  align-items: center;
  font-size: 26rpx;
  color: #333;
}

/* 开始练习按钮 */
.start-container {
  margin: 40rpx 20rpx;
}

.start-btn {
  background: #409EFF;
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
  border-radius: 50rpx;
  padding: 25rpx;
  border: none;
}

.start-btn:active {
  background: #66B1FF;
}

/* 推荐练习 */
.recommended-section,
.history-section {
  margin: 40rpx 20rpx;
}

.section-title {
  display: block;
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
}

.recommended-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
}

.recommended-item {
  background: #fff;
  padding: 30rpx 20rpx;
  border-radius: 15rpx;
  text-align: center;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.recommended-icon {
  display: block;
  font-size: 60rpx;
  margin-bottom: 15rpx;
}

.recommended-title {
  display: block;
  font-size: 26rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 10rpx;
}

.recommended-desc {
  display: block;
  font-size: 20rpx;
  color: #666;
  line-height: 1.4;
}

/* 练习历史 */
.history-list {
  background: #fff;
  border-radius: 15rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.history-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 25rpx 30rpx;
  border-bottom: 1rpx solid #f5f5f5;
}

.history-item:last-child {
  border-bottom: none;
}

.history-subject {
  display: block;
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 5rpx;
}

.history-category {
  display: block;
  font-size: 24rpx;
  color: #409EFF;
  margin-bottom: 5rpx;
}

.history-date {
  font-size: 22rpx;
  color: #999;
}

.history-progress {
  font-size: 24rpx;
  color: #666;
  margin-right: 20rpx;
}

.continue-btn {
  font-size: 24rpx;
  color: #409EFF;
  padding: 10rpx 20rpx;
  border: 2rpx solid #409EFF;
  border-radius: 50rpx;
}

.empty-history {
  background: #fff;
  padding: 60rpx 0;
  text-align: center;
  border-radius: 15rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.empty-text {
  font-size: 26rpx;
  color: #999;
}

/* 提示弹窗 */
.tips-overlay {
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

.tips-content {
  background: #fff;
  border-radius: 20rpx;
  width: 80%;
  padding: 40rpx;
}

.tips-title {
  display: block;
  text-align: center;
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 30rpx;
}

.tips-text {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
  margin-bottom: 30rpx;
}

.tips-text text {
  font-size: 26rpx;
  color: #666;
  line-height: 1.5;
}

.tips-close {
  width: 100%;
  background: #409EFF;
  color: #fff;
  border: none;
  padding: 20rpx;
  border-radius: 10rpx;
  font-size: 28rpx;
}

/* 响应式调整 */
@media (max-width: 375px) {
  .recommended-list {
    grid-template-columns: 1fr;
  }
  
  .count-display {
    margin: 0 30rpx;
  }
}
</style>