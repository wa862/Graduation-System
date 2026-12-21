<template>
  <view class="cards-container">
    <!-- 页面头部 -->
    <view class="page-header">
      <text class="page-title">知识卡片</text>
      <view class="header-actions">
        <view class="action-btn" @click="handleSearch">
          <text>搜索</text>
        </view>
        <view class="action-btn primary" @click="handleCreateCard">
          <text>+ 新建</text>
        </view>
      </view>
    </view>
    
    <!-- 分类筛选栏 -->
    <view class="category-filter">
      <scroll-view scroll-x="true" show-scrollbar="false" class="category-scroll">
        <view 
          class="category-item" 
          :class="{ active: currentCategory === 'all' }"
          @click="setCategory('all')"
        >
          <text>全部</text>
        </view>
        <view 
          class="category-item" 
          :class="{ active: currentCategory === category.id }"
          v-for="category in categories" 
          :key="category.id"
          @click="setCategory(category.id)"
        >
          <text>{{ category.name }}</text>
        </view>
      </scroll-view>
    </view>
    
    <!-- 卡片学习模式切换 -->
    <view class="learning-mode">
      <view class="mode-item" :class="{ active: learningMode === 'review' }" @click="setMode('review')">
        <text>复习模式</text>
      </view>
      <view class="mode-item" :class="{ active: learningMode === 'test' }" @click="setMode('test')">
        <text>测试模式</text>
      </view>
    </view>
    
    <!-- 卡片列表 -->
    <view class="cards-list">
      <view 
        class="card-item" 
        v-for="(card, index) in filteredCards" 
        :key="card.id"
        @click="openCard(card.id)"
      >
        <view class="card-header">
          <view class="card-category" :class="`category-${card.categoryId}`">
            <text>{{ getCategoryName(card.categoryId) }}</text>
          </view>
          <text class="card-date">{{ formatDate(card.createTime) }}</text>
        </view>
        <view class="card-content">
          <text class="card-question">{{ card.question }}</text>
          <view class="card-answer-preview">
            <view class="answer-toggle" @click.stop="toggleAnswer(index)">
              <text>{{ showAnswers[index] ? '收起答案' : '查看答案' }}</text>
              <text class="toggle-icon">{{ showAnswers[index] ? '▲' : '▼' }}</text>
            </view>
            <text v-if="showAnswers[index]" class="card-answer">{{ card.answer }}</text>
          </view>
        </view>
        <view class="card-footer">
          <view class="card-tags">
            <text 
              class="card-tag" 
              v-for="(tag, tagIndex) in card.tags" 
              :key="tagIndex"
            >
              #{{ tag }}
            </text>
          </view>
          <view class="card-actions">
            <view class="action-icon" @click.stop="markAsMastered(card.id)">✅</view>
            <view class="action-icon" @click.stop="editCard(card.id)">✏️</view>
          </view>
        </view>
      </view>
      
      <!-- 空状态 -->
      <view v-if="filteredCards.length === 0" class="empty-state">
        <text class="empty-icon">🗂️</text>
        <text class="empty-text">暂无知识卡片</text>
        <text class="empty-desc">点击右上角新建按钮创建你的第一张知识卡片</text>
      </view>
    </view>
    
    <!-- 学习统计 -->
    <view class="learning-stats">
      <view class="stat-item">
        <text class="stat-value">{{ totalCards }}</text>
        <text class="stat-label">总卡片数</text>
      </view>
      <view class="stat-item">
        <text class="stat-value">{{ masteredCards }}</text>
        <text class="stat-label">已掌握</text>
      </view>
      <view class="stat-item">
        <text class="stat-value">{{ todayReviewed }}</text>
        <text class="stat-label">今日复习</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

// 当前状态
const currentCategory = ref('all');
const learningMode = ref('review');
const showAnswers = ref<boolean[]>([]);

// 分类数据
const categories = ref([
  { id: 'algorithm', name: '算法基础' },
  { id: 'datastructure', name: '数据结构' },
  { id: 'os', name: '操作系统' },
  { id: 'network', name: '计算机网络' },
  { id: 'database', name: '数据库' },
  { id: 'designpattern', name: '设计模式' },
  { id: 'programming', name: '编程语言' }
]);

// 模拟卡片数据
const cards = ref([
  {
    id: '1',
    question: '什么是时间复杂度？',
    answer: '时间复杂度是指算法执行时间与输入规模之间的关系，通常用大O符号表示。常见的时间复杂度有O(1)、O(log n)、O(n)、O(n log n)、O(n²)等。',
    categoryId: 'algorithm',
    tags: ['算法', '时间复杂度', '基础'],
    createTime: '2024-01-15T10:30:00',
    updateTime: '2024-01-15T10:30:00',
    isMastered: false,
    reviewCount: 0,
    lastReviewTime: null
  },
  {
    id: '2',
    question: 'TCP和UDP的区别？',
    answer: 'TCP是面向连接的、可靠的、基于字节流的传输层协议；UDP是无连接的、不可靠的传输层协议。TCP提供流量控制、拥塞控制和数据重传机制，适用于对可靠性要求高的场景；UDP速度更快，适用于实时通信。',
    categoryId: 'network',
    tags: ['网络', 'TCP', 'UDP'],
    createTime: '2024-01-14T15:20:00',
    updateTime: '2024-01-14T15:20:00',
    isMastered: true,
    reviewCount: 3,
    lastReviewTime: '2024-01-15T09:00:00'
  },
  {
    id: '3',
    question: '什么是二叉树？',
    answer: '二叉树是每个节点最多有两个子节点的树结构。常见的二叉树类型包括满二叉树、完全二叉树、二叉搜索树、平衡二叉树等。二叉树的遍历方式有前序遍历、中序遍历、后序遍历和层序遍历。',
    categoryId: 'datastructure',
    tags: ['数据结构', '二叉树'],
    createTime: '2024-01-13T09:15:00',
    updateTime: '2024-01-13T09:15:00',
    isMastered: false,
    reviewCount: 1,
    lastReviewTime: '2024-01-14T14:30:00'
  },
  {
    id: '4',
    question: '进程和线程的区别？',
    answer: '进程是资源分配的基本单位，线程是CPU调度的基本单位。一个进程可以包含多个线程，进程之间相互独立，而同一进程内的线程共享进程资源。进程切换开销较大，线程切换开销较小。',
    categoryId: 'os',
    tags: ['操作系统', '进程', '线程'],
    createTime: '2024-01-12T11:45:00',
    updateTime: '2024-01-12T11:45:00',
    isMastered: false,
    reviewCount: 0,
    lastReviewTime: null
  }
]);

// 计算属性
const filteredCards = computed(() => {
  let result = cards.value;
  
  // 按分类筛选
  if (currentCategory.value !== 'all') {
    result = result.filter(card => card.categoryId === currentCategory.value);
  }
  
  // 按学习模式排序
  if (learningMode.value === 'review') {
    // 复习模式：未掌握的卡片优先，然后按最后复习时间排序
    result.sort((a, b) => {
      if (a.isMastered !== b.isMastered) {
        return a.isMastered ? 1 : -1;
      }
      if (!a.lastReviewTime && !b.lastReviewTime) return 0;
      if (!a.lastReviewTime) return -1;
      if (!b.lastReviewTime) return 1;
      return new Date(a.lastReviewTime).getTime() - new Date(b.lastReviewTime).getTime();
    });
  } else {
    // 测试模式：随机排序
    result = [...result].sort(() => Math.random() - 0.5);
  }
  
  return result;
});

const totalCards = computed(() => cards.value.length);
const masteredCards = computed(() => cards.value.filter(card => card.isMastered).length);
const todayReviewed = computed(() => {
  const today = new Date().toDateString();
  return cards.value.filter(card => {
    if (!card.lastReviewTime) return false;
    return new Date(card.lastReviewTime).toDateString() === today;
  }).length;
});

// 设置分类
const setCategory = (categoryId: string) => {
  currentCategory.value = categoryId;
  // 重置答案显示状态
  showAnswers.value = [];
};

// 设置学习模式
const setMode = (mode: string) => {
  learningMode.value = mode;
  // 重置答案显示状态
  showAnswers.value = [];
};

// 处理搜索
const handleSearch = () => {
  uni.showToast({
    title: '搜索功能开发中',
    icon: 'none'
  });
};

// 创建新卡片
const handleCreateCard = () => {
  uni.navigateTo({
    url: '/pages/cards/edit'
  });
};

// 打开卡片详情
const openCard = (cardId: string) => {
  uni.navigateTo({
    url: `/pages/cards/detail?id=${cardId}`
  });
};

// 编辑卡片
const editCard = (cardId: string) => {
  uni.navigateTo({
    url: `/pages/cards/edit?id=${cardId}`
  });
};

// 切换答案显示
const toggleAnswer = (index: number) => {
  if (showAnswers.value[index] === undefined) {
    showAnswers.value[index] = false;
  }
  showAnswers.value[index] = !showAnswers.value[index];
  
  // 更新复习次数
  const card = filteredCards.value[index];
  const cardIndex = cards.value.findIndex(c => c.id === card.id);
  if (cardIndex !== -1) {
    cards.value[cardIndex].reviewCount++;
    cards.value[cardIndex].lastReviewTime = new Date().toISOString();
  }
};

// 标记为已掌握
const markAsMastered = (cardId: string) => {
  const cardIndex = cards.value.findIndex(card => card.id === cardId);
  if (cardIndex !== -1) {
    cards.value[cardIndex].isMastered = true;
    uni.showToast({
      title: '已标记为掌握',
      icon: 'success'
    });
  }
};

// 获取分类名称
const getCategoryName = (categoryId: string) => {
  const category = categories.value.find(c => c.id === categoryId);
  return category ? category.name : '未分类';
};

// 格式化日期
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  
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
.cards-container {
  height: 100vh;
  background-color: #f5f7fa;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #007AFF;
  padding: 30rpx;
  color: #fff;
}

.page-title {
  font-size: 36rpx;
  font-weight: bold;
}

.header-actions {
  display: flex;
  gap: 20rpx;
}

.action-btn {
  padding: 10rpx 20rpx;
  font-size: 28rpx;
  border-radius: 20rpx;
  background-color: rgba(255, 255, 255, 0.2);
}

.action-btn.primary {
  background-color: #fff;
  color: #007AFF;
  font-weight: bold;
}

.category-filter {
  background-color: #fff;
  padding: 20rpx 0;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.category-scroll {
  padding: 0 20rpx;
}

.category-item {
  padding: 10rpx 30rpx;
  margin-right: 20rpx;
  font-size: 28rpx;
  border-radius: 20rpx;
  background-color: #f5f5f5;
  color: #666;
  display: inline-block;
}

.category-item.active {
  background-color: #007AFF;
  color: #fff;
}

.learning-mode {
  display: flex;
  background-color: #fff;
  margin: 10rpx 20rpx;
  border-radius: 10rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.mode-item {
  flex: 1;
  padding: 20rpx 0;
  text-align: center;
  font-size: 28rpx;
  color: #666;
}

.mode-item.active {
  background-color: #007AFF;
  color: #fff;
  font-weight: bold;
}

.cards-list {
  flex: 1;
  overflow-y: auto;
  padding: 20rpx;
}

.card-item {
  background-color: #fff;
  border-radius: 15rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.card-category {
  padding: 5rpx 20rpx;
  border-radius: 15rpx;
  font-size: 24rpx;
  font-weight: bold;
}

.category-algorithm { background-color: #e3f2fd; color: #1976d2; }
.category-datastructure { background-color: #e8f5e9; color: #388e3c; }
.category-os { background-color: #fff3e0; color: #f57c00; }
.category-network { background-color: #f3e5f5; color: #7b1fa2; }
.category-database { background-color: #e0f2f1; color: #00695c; }
.category-designpattern { background-color: #fff9c4; color: #fbc02d; }
.category-programming { background-color: #ffebee; color: #c62828; }

.card-date {
  font-size: 24rpx;
  color: #999;
}

.card-content {
  margin-bottom: 20rpx;
}

.card-question {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
  line-height: 1.6;
  display: block;
  margin-bottom: 20rpx;
}

.card-answer-preview {
  background-color: #f9f9f9;
  padding: 20rpx;
  border-radius: 10rpx;
}

.answer-toggle {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 26rpx;
  color: #007AFF;
  padding: 10rpx 0;
}

.toggle-icon {
  font-size: 22rpx;
}

.card-answer {
  font-size: 28rpx;
  color: #666;
  line-height: 1.6;
  margin-top: 15rpx;
  display: block;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
  flex: 1;
}

.card-tag {
  font-size: 24rpx;
  color: #007AFF;
  background-color: #e3f2fd;
  padding: 5rpx 15rpx;
  border-radius: 15rpx;
}

.card-actions {
  display: flex;
  gap: 20rpx;
}

.action-icon {
  font-size: 32rpx;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 50vh;
  color: #999;
}

.empty-icon {
  font-size: 120rpx;
  margin-bottom: 30rpx;
}

.empty-text {
  font-size: 32rpx;
  margin-bottom: 20rpx;
  font-weight: bold;
}

.empty-desc {
  font-size: 28rpx;
  text-align: center;
  padding: 0 60rpx;
}

.learning-stats {
  display: flex;
  background-color: #fff;
  padding: 20rpx;
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.stat-item {
  flex: 1;
  text-align: center;
}

.stat-value {
  display: block;
  font-size: 40rpx;
  font-weight: bold;
  color: #007AFF;
}

.stat-label {
  display: block;
  font-size: 24rpx;
  color: #666;
  margin-top: 5rpx;
}
</style>