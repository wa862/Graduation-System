<template>
  <view class="questions-bank-container">
    <!-- 顶部导航栏 -->
    <view class="top-nav">
      <text class="nav-title">题库中心</text>
      <view class="nav-right">
        <text class="nav-icon">🔍</text>
        <text class="nav-icon">...</text>
      </view>
    </view>
    
    <view class="main-layout">
      <!-- 侧边分类导航 -->
      <scroll-view class="side-category-nav" scroll-y="true" show-scrollbar="false">
        <view class="category-title">分类</view>
        <view 
          class="category-item" 
          :class="{ active: currentCategory === category.id }"
          v-for="category in categories" 
          :key="category.id"
          @click="switchCategory(category.id)"
        >
          <text class="category-icon">{{ category.icon }}</text>
          <text class="category-text">{{ category.name }}</text>
        </view>
      </scroll-view>
      
      <!-- 主内容区域 -->
      <view class="main-content">
        <!-- 模式切换 -->
        <view class="mode-switcher">
          <view class="mode-tabs">
            <view 
              class="mode-tab" 
              :class="{ active: currentMode === 'practice' }"
              @click="switchMode('practice')"
            >
              练习
            </view>
            <view 
              class="mode-tab" 
              :class="{ active: currentMode === 'exam' }"
              @click="switchMode('exam')"
            >
              考试
            </view>
            <view 
              class="mode-tab" 
              :class="{ active: currentMode === 'error' }"
              @click="switchMode('error')"
            >
              错题
            </view>
          </view>
        </view>
        
        <!-- 题目列表 -->
        <scroll-view class="questions-list" scroll-y="true" show-scrollbar="false">
          <view class="list-title">题目列表</view>
          <view 
            class="question-item" 
            v-for="(question, index) in filteredQuestions" 
            :key="index"
            @click="startPractice(question.id)"
          >
            <view class="question-header">
              <text class="question-type">{{ getTypeName(question.type) }}</text>
              <text class="question-difficulty">{{ question.difficulty }}</text>
            </view>
            <view class="question-content">
              {{ question.title }}
            </view>
            <view class="question-footer">
              <text class="attempts">{{ question.attempts }}次练习</text>
              <view class="question-actions">
                <text class="action-btn" @click.stop="collectQuestion(question.id)">⭐</text>
                <text class="action-btn" @click.stop="showAIExplanation(question.id)">AI</text>
              </view>
            </view>
          </view>
        </scroll-view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

// 分类数据
const categories = ref([
  { id: 'all', name: '全部', icon: '📚' },
  { id: 'computer', name: '计算机基础', icon: '💻' },
  { id: 'frontend', name: '前端面试', icon: '🎨' },
  { id: 'backend', name: '后端面试', icon: '⚙️' },
  { id: 'ds', name: '数据结构', icon: '📊' },
  { id: 'algo', name: '算法', icon: '🔢' }
]);

// 当前选中的分类和模式
const currentCategory = ref('all');
const currentMode = ref('practice');

// 模拟题目数据
const questions = ref([
  {
    id: '1',
    title: '下列哪种数据结构是线性结构？',
    type: 'single',
    category: 'computer',
    difficulty: '简单',
    attempts: 156
  },
  {
    id: '2',
    title: '请解释闭包的概念及其应用场景',
    type: 'essay',
    category: 'frontend',
    difficulty: '中等',
    attempts: 89
  },
  {
    id: '3',
    title: 'TCP协议的三次握手过程',
    type: 'single',
    category: 'backend',
    difficulty: '中等',
    attempts: 123
  },
  {
    id: '4',
    title: '快速排序算法的时间复杂度是多少？',
    type: 'single',
    category: 'algo',
    difficulty: '困难',
    attempts: 76
  }
]);

// 筛选后的题目列表
const filteredQuestions = computed(() => {
  return questions.value.filter(q => {
    return currentCategory.value === 'all' || q.category === currentCategory.value;
  });
});

// 切换分类
const switchCategory = (categoryId: string) => {
  currentCategory.value = categoryId;
};

// 切换模式
const switchMode = (mode: string) => {
  currentMode.value = mode;
  // 根据模式跳转到对应页面
  switch(mode) {
    case 'practice':
      uni.navigateTo({ url: '/pages/questions/practice' });
      break;
    case 'exam':
      uni.navigateTo({ url: '/pages/questions/exam' });
      break;
    case 'error':
      uni.navigateTo({ url: '/pages/questions/error' });
      break;
  }
};

// 获取题型名称
const getTypeName = (typeId: string) => {
  const typeMap: Record<string, string> = {
    'single': '单选题',
    'multiple': '多选题',
    'judge': '判断题',
    'essay': '简答题'
  };
  return typeMap[typeId] || typeId;
};

// 开始练习
const startPractice = (questionId: string) => {
  uni.navigateTo({
    url: `/pages/questions/practice?id=${questionId}`
  });
};

// AI讲解
const showAIExplanation = (questionId: string) => {
  uni.showToast({
    title: 'AI讲解功能开发中',
    icon: 'none'
  });
};

// 收藏题目
const collectQuestion = (questionId: string) => {
  uni.showToast({
    title: '收藏成功',
    icon: 'success'
  });
};
</script>

<style scoped>
.questions-bank-container {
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

.nav-right {
  display: flex;
  gap: 30rpx;
}

.nav-icon {
  font-size: 36rpx;
}

/* 主布局 */
.main-layout {
  flex: 1;
  display: flex;
}

/* 侧边分类导航 */
.side-category-nav {
  width: 240rpx;
  background-color: #fff;
  border-right: 1rpx solid #e0e0e0;
}

.category-title {
  padding: 30rpx 20rpx;
  font-size: 28rpx;
  color: #999;
  border-bottom: 1rpx solid #f0f0f0;
}

.category-item {
  display: flex;
  align-items: center;
  padding: 24rpx 20rpx;
  border-bottom: 1rpx solid #f0f0f0;
  transition: all 0.3s ease;
}

.category-item.active {
  background-color: #e3f2fd;
  color: #1890ff;
  border-right: 4rpx solid #1890ff;
}

.category-icon {
  font-size: 32rpx;
  margin-right: 16rpx;
}

.category-text {
  font-size: 28rpx;
}

/* 主内容区域 */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

/* 模式切换 */
.mode-switcher {
  background-color: #fff;
  padding: 20rpx 30rpx;
  border-bottom: 1rpx solid #e0e0e0;
}

.mode-tabs {
  display: flex;
  background-color: #f5f5f5;
  border-radius: 8rpx;
  padding: 4rpx;
}

.mode-tab {
  flex: 1;
  text-align: center;
  padding: 16rpx;
  font-size: 28rpx;
  color: #666;
  border-radius: 6rpx;
  transition: all 0.3s ease;
}

.mode-tab.active {
  background-color: #1890ff;
  color: #fff;
}

/* 题目列表 */
.questions-list {
  flex: 1;
  padding: 30rpx;
}

.list-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
}

.question-item {
  background-color: #fff;
  border-radius: 12rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
  border: 1rpx solid #f0f0f0;
}

.question-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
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

.question-content {
  font-size: 30rpx;
  color: #333;
  line-height: 1.6;
  margin-bottom: 20rpx;
}

.question-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.attempts {
  font-size: 24rpx;
  color: #999;
}

.question-actions {
  display: flex;
  gap: 20rpx;
}

.action-btn {
  font-size: 28rpx;
  padding: 8rpx 16rpx;
  background-color: #f5f5f5;
  border-radius: 6rpx;
}
</style>