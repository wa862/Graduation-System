<template>
  <view class="card-editor-container">
    <!-- 页面头部 -->
    <view class="page-header">
      <view class="header-left">
        <view class="back-button" @click="goBack">
          <text>← 返回</text>
        </view>
        <text v-if="!isNewCard" class="card-id">卡片ID: {{ cardId }}</text>
      </view>
      <view class="header-right">
        <view class="action-btn primary" @click="saveCard">
          <text>{{ isSaving ? '保存中...' : '保存' }}</text>
        </view>
      </view>
    </view>
    
    <!-- 卡片编辑器 -->
    <scroll-view class="editor-content" scroll-y="true">
      <!-- 问题输入 -->
      <view class="editor-section">
        <text class="section-label">问题</text>
        <textarea 
          v-model="cardQuestion" 
          class="question-textarea" 
          placeholder="请输入问题..."
          auto-height="true"
        ></textarea>
      </view>
      
      <!-- 答案输入 -->
      <view class="editor-section">
        <text class="section-label">答案</text>
        <textarea 
          v-model="cardAnswer" 
          class="answer-textarea" 
          placeholder="请输入答案..."
          auto-height="true"
        ></textarea>
      </view>
      
      <!-- 分类选择 -->
      <view class="editor-section">
        <text class="section-label">分类</text>
        <view class="category-selector">
          <radio-group :value="selectedCategory" @change="handleCategoryChange">
            <label 
              class="category-option" 
              v-for="category in categories" 
              :key="category.id"
            >
              <radio :value="category.id" />
              <view class="category-info">
                <text class="category-name">{{ category.name }}</text>
                <text class="category-desc">{{ category.description }}</text>
              </view>
            </label>
          </radio-group>
        </view>
      </view>
      
      <!-- 标签输入 -->
      <view class="editor-section">
        <text class="section-label">标签</text>
        <view class="tags-input-area">
          <view 
            v-for="(tag, index) in cardTags" 
            :key="index" 
            class="tag-item"
          >
            <text>#{{ tag }}</text>
            <text class="tag-remove" @click="removeTag(index)">×</text>
          </view>
          <input 
            v-model="tagInput" 
            class="tag-input" 
            placeholder="添加标签"
            @confirm="addTag"
          />
        </view>
      </view>
      
      <!-- 卡片属性 -->
      <view class="editor-section">
        <text class="section-label">卡片属性</text>
        <view class="card-properties">
          <view class="property-item">
            <text class="property-label">难度级别</text>
            <view class="difficulty-selector">
              <text 
                class="difficulty-level" 
                :class="{ active: cardDifficulty === level }"
                v-for="level in [1, 2, 3]" 
                :key="level"
                @click="setDifficulty(level)"
              >
                {{ level }}
              </text>
            </view>
          </view>
          
          <view class="property-item">
            <text class="property-label">重要程度</text>
            <view class="importance-selector">
              <text 
                class="importance-tag" 
                :class="{ active: cardImportance === importance, [importance]: cardImportance === importance }"
                v-for="importance in ['low', 'medium', 'high']" 
                :key="importance"
                @click="setImportance(importance)"
              >
                {{ getImportanceText(importance) }}
              </text>
            </view>
          </view>
          
          <view class="property-item">
            <text class="property-label">自动复习</text>
            <switch :checked="enableAutoReview" @change="onAutoReviewChange" />
          </view>
        </view>
      </view>
      
      <!-- 创建/更新信息 -->
      <view v-if="!isNewCard" class="editor-section">
        <text class="section-label">卡片信息</text>
        <view class="card-meta">
          <text class="meta-item">创建时间: {{ formatDate(cardCreateTime) }}</text>
          <text class="meta-item">最后更新: {{ formatDate(cardUpdateTime) }}</text>
          <text class="meta-item">复习次数: {{ reviewCount }}次</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';

// 处理分类选择变化
const handleCategoryChange = (e: any) => {
  selectedCategory.value = e.detail.value;
};

// 处理自动复习开关变化
const onAutoReviewChange = (e: any) => {
  enableAutoReview.value = e.detail.value;
};

// 页面状态
const isNewCard = ref(true);
const isSaving = ref(false);
const cardId = ref('');

// 卡片数据
const cardQuestion = ref('');
const cardAnswer = ref('');
const selectedCategory = ref('algorithm');
const cardTags = ref<string[]>([]);
const tagInput = ref('');
const cardDifficulty = ref(1);
const cardImportance = ref('medium');
const enableAutoReview = ref(true);

// 卡片元数据
const cardCreateTime = ref('');
const cardUpdateTime = ref('');
const reviewCount = ref(0);

// 分类数据
const categories = ref([
  { id: 'algorithm', name: '算法基础', description: '算法概念、复杂度分析、排序算法等' },
  { id: 'datastructure', name: '数据结构', description: '数组、链表、树、图等数据结构' },
  { id: 'os', name: '操作系统', description: '进程管理、内存管理、文件系统等' },
  { id: 'network', name: '计算机网络', description: '网络协议、TCP/IP、HTTP等' },
  { id: 'database', name: '数据库', description: 'SQL、索引、事务、数据库设计等' },
  { id: 'designpattern', name: '设计模式', description: '常见设计模式及其应用场景' },
  { id: 'programming', name: '编程语言', description: '各编程语言特性、语法等' }
]);

// 初始化
onMounted(() => {
  // 获取页面参数
  const pages = getCurrentPages();
  const currentPage = pages[pages.length - 1] as any;
  const options = currentPage.options;
  const id = options.id as string;
  
  if (id) {
    isNewCard.value = false;
    cardId.value = id;
    loadCardData(id);
  } else {
    // 新建卡片时设置默认值
    cardCreateTime.value = new Date().toISOString();
    cardUpdateTime.value = new Date().toISOString();
  }
});

// 加载卡片数据
const loadCardData = (id: string) => {
  // 模拟加载卡片数据
  const mockCards = [
    {
      id: '1',
      question: '什么是时间复杂度？',
      answer: '时间复杂度是指算法执行时间与输入规模之间的关系，通常用大O符号表示。常见的时间复杂度有O(1)、O(log n)、O(n)、O(n log n)、O(n²)等。',
      categoryId: 'algorithm',
      tags: ['算法', '时间复杂度', '基础'],
      createTime: '2024-01-15T10:30:00',
      updateTime: '2024-01-15T10:30:00',
      difficulty: 1,
      importance: 'medium',
      enableAutoReview: true,
      reviewCount: 0
    }
  ];
  
  const card = mockCards.find(c => c.id === id);
  if (card) {
    cardQuestion.value = card.question;
    cardAnswer.value = card.answer;
    selectedCategory.value = card.categoryId;
    cardTags.value = card.tags;
    cardDifficulty.value = card.difficulty;
    cardImportance.value = card.importance;
    enableAutoReview.value = card.enableAutoReview;
    cardCreateTime.value = card.createTime;
    cardUpdateTime.value = card.updateTime;
    reviewCount.value = card.reviewCount;
  } else {
    uni.showToast({
      title: '卡片不存在',
      icon: 'none'
    });
    uni.navigateBack();
  }
};

// 保存卡片
const saveCard = async () => {
  // 验证表单
  if (!cardQuestion.value.trim()) {
    uni.showToast({
      title: '请输入问题',
      icon: 'none'
    });
    return;
  }
  
  if (!cardAnswer.value.trim()) {
    uni.showToast({
      title: '请输入答案',
      icon: 'none'
    });
    return;
  }
  
  try {
    isSaving.value = true;
    
    // 模拟保存请求
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // 更新时间
    cardUpdateTime.value = new Date().toISOString();
    
    // 如果是新建卡片，生成ID
    if (isNewCard.value) {
      cardId.value = Date.now().toString();
      isNewCard.value = false;
    }
    
    uni.showToast({
      title: isNewCard.value ? '创建成功' : '保存成功',
      icon: 'success'
    });
    
    // 保存成功后返回上一页
    setTimeout(() => {
      uni.navigateBack();
    }, 1500);
    
  } catch (error) {
    console.error('保存失败:', error);
    uni.showToast({
      title: '保存失败，请稍后重试',
      icon: 'none'
    });
  } finally {
    isSaving.value = false;
  }
};

// 返回上一页
const goBack = () => {
  uni.navigateBack();
};

// 添加标签
const addTag = () => {
  const tag = tagInput.value.trim();
  if (tag && !cardTags.value.includes(tag)) {
    cardTags.value.push(tag);
    tagInput.value = '';
  }
};

// 删除标签
const removeTag = (index: number) => {
  cardTags.value.splice(index, 1);
};

// 设置难度
const setDifficulty = (level: number) => {
  cardDifficulty.value = level;
};

// 设置重要程度
const setImportance = (importance: string) => {
  cardImportance.value = importance;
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
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
};
</script>

<style scoped>
.card-editor-container {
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

.card-id {
  font-size: 24rpx;
  opacity: 0.8;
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

.editor-content {
  flex: 1;
  padding: 20rpx;
}

.editor-section {
  background-color: #fff;
  border-radius: 15rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.section-label {
  display: block;
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
}

.question-textarea, .answer-textarea {
  width: 100%;
  border: 1rpx solid #e0e0e0;
  border-radius: 10rpx;
  padding: 20rpx;
  font-size: 28rpx;
  line-height: 1.6;
  color: #333;
  box-sizing: border-box;
}

.answer-textarea {
  min-height: 200rpx;
}

.category-selector {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
}

.category-option {
  display: flex;
  align-items: center;
  padding: 20rpx;
  border: 1rpx solid #e0e0e0;
  border-radius: 10rpx;
}

.category-info {
  margin-left: 20rpx;
}

.category-name {
  display: block;
  font-size: 28rpx;
  color: #333;
  font-weight: bold;
}

.category-desc {
  display: block;
  font-size: 24rpx;
  color: #999;
  margin-top: 5rpx;
}

.tags-input-area {
  display: flex;
  flex-wrap: wrap;
  gap: 15rpx;
  align-items: center;
  padding: 15rpx;
  border: 1rpx solid #e0e0e0;
  border-radius: 10rpx;
  min-height: 80rpx;
}

.tag-item {
  display: flex;
  align-items: center;
  background-color: #e3f2fd;
  padding: 10rpx 20rpx;
  border-radius: 20rpx;
  font-size: 26rpx;
  color: #007AFF;
}

.tag-remove {
  margin-left: 10rpx;
  font-size: 32rpx;
  font-weight: bold;
}

.tag-input {
  flex: 1;
  min-width: 150rpx;
  padding: 10rpx;
  border: none;
  font-size: 26rpx;
}

.card-properties {
  display: flex;
  flex-direction: column;
  gap: 25rpx;
}

.property-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.property-label {
  font-size: 28rpx;
  color: #666;
}

.difficulty-selector {
  display: flex;
  gap: 10rpx;
}

.difficulty-level {
  width: 50rpx;
  height: 50rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f5f5;
  border-radius: 50%;
  font-size: 28rpx;
  color: #666;
}

.difficulty-level.active {
  background-color: #007AFF;
  color: #fff;
  font-weight: bold;
}

.importance-selector {
  display: flex;
  gap: 10rpx;
}

.importance-tag {
  padding: 8rpx 20rpx;
  border-radius: 15rpx;
  font-size: 26rpx;
  background-color: #f5f5f5;
  color: #666;
}

.importance-tag.active {
  font-weight: bold;
}

.importance-tag.active.low {
  background-color: #e8f5e9;
  color: #4caf50;
}

.importance-tag.active.medium {
  background-color: #fff3e0;
  color: #ff9800;
}

.importance-tag.active.high {
  background-color: #ffebee;
  color: #f44336;
}

.card-meta {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
}

.meta-item {
  font-size: 26rpx;
  color: #666;
}
</style>