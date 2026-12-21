<template>
  <view class="card-detail-container">
    <!-- 页面头部 -->
    <view class="page-header">
      <view class="header-left">
        <view class="back-button" @click="goBack">
          <text>← 返回</text>
        </view>
      </view>
      <view class="header-right">
        <view class="action-btn" @click="handleShare">
          <text>分享</text>
        </view>
        <view class="action-btn primary" @click="editCard">
          <text>编辑</text>
        </view>
      </view>
    </view>
    
    <!-- 卡片详情内容 -->
    <scroll-view class="card-detail-content" scroll-y="true">
      <!-- 卡片分类和创建信息 -->
      <view class="card-info">
        <view class="card-category" :class="`category-${card.categoryId}`">
          <text>{{ getCategoryName(card.categoryId) }}</text>
        </view>
        <text class="card-date">创建于 {{ formatDate(card.createTime) }}</text>
      </view>
      
      <!-- 卡片问题 -->
      <view class="card-section question-section">
        <text class="section-title">问题</text>
        <text class="card-question">{{ card.question }}</text>
      </view>
      
      <!-- 卡片答案 -->
      <view class="card-section answer-section">
        <text class="section-title">答案</text>
        <view class="card-answer">
          <text>{{ card.answer }}</text>
        </view>
      </view>
      
      <!-- 卡片标签 -->
      <view v-if="card.tags && card.tags.length > 0" class="card-section tags-section">
        <text class="section-title">标签</text>
        <view class="card-tags">
          <text 
            class="card-tag" 
            v-for="(tag, index) in card.tags" 
            :key="index"
          >
            #{{ tag }}
          </text>
        </view>
      </view>
      
      <!-- 学习数据 -->
      <view class="card-section stats-section">
        <text class="section-title">学习数据</text>
        <view class="learning-stats">
          <view class="stat-item">
            <text class="stat-label">复习次数</text>
            <text class="stat-value">{{ card.reviewCount || 0 }}</text>
          </view>
          <view class="stat-item">
            <text class="stat-label">难度级别</text>
            <text class="stat-value">{{ getDifficultyText(card.difficulty || 1) }}</text>
          </view>
          <view class="stat-item">
            <text class="stat-label">重要程度</text>
            <text class="stat-value" :class="`importance-${card.importance || 'medium'}`">
              {{ getImportanceText(card.importance || 'medium') }}
            </text>
          </view>
        </view>
        
        <view class="mastery-status">
          <text class="status-label">掌握状态：</text>
          <switch :checked="isMastered" @change="updateMasteryStatus" />
          <text class="status-text">{{ isMastered ? '已掌握' : '未掌握' }}</text>
        </view>
      </view>
      
      <!-- 复习记录 -->
      <view class="card-section review-section">
        <text class="section-title">复习记录</text>
        <view v-if="reviewHistory && reviewHistory.length > 0" class="review-history">
          <view 
            class="review-item" 
            v-for="(record, index) in reviewHistory" 
            :key="index"
          >
            <text class="review-date">{{ formatDateTime(record.reviewTime) }}</text>
            <text class="review-status">{{ record.status ? '掌握' : '未掌握' }}</text>
          </view>
        </view>
        <view v-else class="no-history">
          <text>暂无复习记录</text>
        </view>
      </view>
    </scroll-view>
    
    <!-- 底部操作栏 -->
    <view class="bottom-actions">
      <view class="action-button" @click="markAsDifficult">
        <text class="action-icon">⚠️</text>
        <text class="action-text">标记难点</text>
      </view>
      <view class="action-button primary" @click="nextCard">
        <text class="action-icon">▶️</text>
        <text class="action-text">{{ hasNextCard ? '下一张' : '完成学习' }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';

// 卡片数据
const card = ref({
  id: '',
  question: '',
  answer: '',
  categoryId: '',
  tags: [] as string[],
  createTime: '',
  updateTime: '',
  reviewCount: 0,
  lastReviewTime: null as string | null,
  difficulty: 1,
  importance: 'medium',
  isMastered: false
});

// 状态
const isMastered = ref(false);
const hasNextCard = ref(true);
const reviewHistory = ref([
  { reviewTime: '2024-01-15T09:30:00', status: false },
  { reviewTime: '2024-01-14T16:45:00', status: false },
  { reviewTime: '2024-01-13T10:15:00', status: true }
]);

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

// 初始化
onMounted(() => {
  // 获取页面参数 - 方法3：直接使用类型断言
  const pages = getCurrentPages();
  const currentPage = pages[pages.length - 1] as any;
  const id = currentPage?.options?.id as string;
  
  if (id) {
    loadCardData(id);
  } else {
    uni.showToast({
      title: '卡片ID不存在',
      icon: 'none'
    });
    uni.navigateBack();
  }
});

// 加载卡片数据
const loadCardData = (id: string) => {
  // 模拟加载卡片数据
  const mockCards = [
    {
      id: '1',
      question: '什么是时间复杂度？',
      answer: '时间复杂度是指算法执行时间与输入规模之间的关系，通常用大O符号表示。常见的时间复杂度有O(1)、O(log n)、O(n)、O(n log n)、O(n²)等。\n\nO(1)表示常数时间，无论输入规模多大，算法执行时间都保持不变。\nO(log n)表示对数时间，常见于二分查找等算法。\nO(n)表示线性时间，算法执行时间与输入规模成正比。\nO(n log n)是线性对数时间，常见于高效的排序算法如归并排序、快速排序等。\nO(n²)表示平方时间，常见于简单的排序算法如冒泡排序、插入排序等。',
      categoryId: 'algorithm',
      tags: ['算法', '时间复杂度', '基础'],
      createTime: '2024-01-15T10:30:00',
      updateTime: '2024-01-15T10:30:00',
      reviewCount: 3,
      lastReviewTime: '2024-01-15T09:00:00',
      difficulty: 1,
      importance: 'medium',
      isMastered: false
    },
    {
      id: '2',
      question: 'TCP和UDP的区别？',
      answer: 'TCP是面向连接的、可靠的、基于字节流的传输层协议；UDP是无连接的、不可靠的传输层协议。\n\n主要区别：\n1. 连接性：TCP需要三次握手建立连接，UDP不需要\n2. 可靠性：TCP通过确认、重传、流量控制等机制保证可靠性\n3. 传输速度：UDP更快，TCP有更多的开销\n4. 适用场景：TCP适合需要可靠性的场景（如网页浏览、文件传输），UDP适合实时性要求高的场景（如视频通话、在线游戏）',
      categoryId: 'network',
      tags: ['网络', 'TCP', 'UDP'],
      createTime: '2024-01-14T15:20:00',
      updateTime: '2024-01-14T15:20:00',
      reviewCount: 3,
      lastReviewTime: '2024-01-15T09:00:00',
      difficulty: 2,
      importance: 'high',
      isMastered: true
    },
    {
      id: '3',
      question: '什么是二叉树？',
      answer: '二叉树是每个节点最多有两个子节点的树结构。常见的二叉树类型包括满二叉树、完全二叉树、二叉搜索树、平衡二叉树等。\n\n二叉树的遍历方式：\n- 前序遍历：根->左->右\n- 中序遍历：左->根->右\n- 后序遍历：左->右->根\n- 层序遍历：按层次从左到右访问节点',
      categoryId: 'datastructure',
      tags: ['数据结构', '二叉树'],
      createTime: '2024-01-13T09:15:00',
      updateTime: '2024-01-13T09:15:00',
      reviewCount: 1,
      lastReviewTime: '2024-01-14T14:30:00',
      difficulty: 1,
      importance: 'medium',
      isMastered: false
    }
  ];
  
  const cardData = mockCards.find(c => c.id === id);
  if (cardData) {
    card.value = cardData;
    isMastered.value = cardData.isMastered;
    
    // 检查是否有下一张卡片
    const currentIndex = mockCards.findIndex(c => c.id === id);
    hasNextCard.value = currentIndex < mockCards.length - 1;
  } else {
    uni.showToast({
      title: '卡片不存在',
      icon: 'none'
    });
    uni.navigateBack();
  }
};

// 获取分类名称
const getCategoryName = (categoryId: string) => {
  const category = categories.value.find(c => c.id === categoryId);
  return category ? category.name : '未分类';
};

// 获取难度文本
const getDifficultyText = (level: number) => {
  const difficultyMap: Record<number, string> = {
    1: '简单',
    2: '中等',
    3: '困难'
  };
  return difficultyMap[level] || '简单';
};

// 获取重要程度文本
const getImportanceText = (importance: string) => {
  const importanceMap: Record<string, string> = {
    'low': '低',
    'medium': '中',
    'high': '高'
  };
  return importanceMap[importance] || '中';
};

// 格式化日期
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

// 格式化日期时间
const formatDateTime = (dateString: string) => {
  const date = new Date(dateString);
  return `${formatDate(dateString)} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
};

// 更新掌握状态
const updateMasteryStatus = (e: any) => {
  isMastered.value = e.detail.value;
  
  // 记录这次复习
  reviewHistory.value.unshift({
    reviewTime: new Date().toISOString(),
    status: isMastered.value
  });
  
  // 更新复习次数
  card.value.reviewCount++;
  card.value.lastReviewTime = new Date().toISOString();
  
  uni.showToast({
    title: isMastered.value ? '已标记为掌握' : '已标记为未掌握',
    icon: 'success'
  });
};

// 标记为难点
const markAsDifficult = () => {
  if (card.value.difficulty < 3) {
    card.value.difficulty++;
    uni.showToast({
      title: '已提升难度等级',
      icon: 'success'
    });
  } else {
    uni.showToast({
      title: '已经是最高难度',
      icon: 'none'
    });
  }
};

// 下一张卡片
const nextCard = () => {
  if (hasNextCard.value) {
    const nextId = String(parseInt(card.value.id) + 1);
    uni.redirectTo({
      url: `/pages/cards/detail?id=${nextId}`
    });
  } else {
    // 完成学习
    uni.showToast({
      title: '学习完成！',
      icon: 'success'
    });
    setTimeout(() => {
      uni.switchTab({
        url: '/pages/cards/index'
      });
    }, 1500);
  }
};

// 编辑卡片
const editCard = () => {
  uni.navigateTo({
    url: `/pages/cards/edit?id=${card.value.id}`
  });
};

// 分享卡片
const handleShare = () => {
  uni.showToast({
    title: '分享功能开发中',
    icon: 'none'
  });
};

// 返回上一页
const goBack = () => {
  uni.navigateBack();
};
</script>

<style scoped>
.card-detail-container {
  height: 100vh;
  background-color: #f5f7fa;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #007AFF;
  padding: 30rpx;
  color: #fff;
}

.header-left, .header-right {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.back-button {
  font-size: 28rpx;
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

.card-detail-content {
  flex: 1;
  padding: 20rpx;
}

.card-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.card-category {
  padding: 8rpx 25rpx;
  border-radius: 20rpx;
  font-size: 26rpx;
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
  color: #666;
}

.card-section {
  background-color: #fff;
  border-radius: 15rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.section-title {
  display: block;
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
}

.card-question {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  line-height: 1.6;
}

.card-answer {
  font-size: 28rpx;
  color: #666;
  line-height: 1.8;
}

.card-answer text {
  white-space: pre-wrap;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 15rpx;
}

.card-tag {
  font-size: 26rpx;
  color: #007AFF;
  background-color: #e3f2fd;
  padding: 10rpx 20rpx;
  border-radius: 20rpx;
}

.learning-stats {
  display: flex;
  justify-content: space-around;
  margin-bottom: 25rpx;
}

.stat-item {
  text-align: center;
}

.stat-label {
  display: block;
  font-size: 26rpx;
  color: #666;
  margin-bottom: 10rpx;
}

.stat-value {
  display: block;
  font-size: 40rpx;
  font-weight: bold;
  color: #333;
}

.stat-value.importance-low {
  color: #4caf50;
}

.stat-value.importance-medium {
  color: #ff9800;
}

.stat-value.importance-high {
  color: #f44336;
}

.mastery-status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20rpx;
  padding-top: 20rpx;
  border-top: 1rpx solid #e0e0e0;
}

.status-label {
  font-size: 28rpx;
  color: #666;
}

.status-text {
  font-size: 28rpx;
  font-weight: bold;
  color: #007AFF;
}

.review-history {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
}

.review-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15rpx;
  background-color: #f9f9f9;
  border-radius: 10rpx;
}

.review-date {
  font-size: 26rpx;
  color: #666;
}

.review-status {
  font-size: 26rpx;
  color: #4caf50;
  font-weight: bold;
}

.no-history {
  text-align: center;
  color: #999;
  font-size: 26rpx;
  padding: 30rpx;
}

.bottom-actions {
  display: flex;
  background-color: #fff;
  padding: 20rpx;
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.action-button {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  padding: 25rpx;
  border-radius: 15rpx;
  margin: 0 10rpx;
  background-color: #f5f5f5;
}

.action-button.primary {
  background-color: #007AFF;
  color: #fff;
}

.action-icon {
  font-size: 36rpx;
}

.action-text {
  font-size: 28rpx;
  font-weight: bold;
}
</style>