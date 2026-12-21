<template>
  <view class="error-container">
    <!-- 顶部导航栏 -->
    <view class="top-nav">
      <view class="nav-left">
        <text class="back-btn" @click="goBack">← 返回</text>
      </view>
      <view class="nav-title">错题模式</view>
      <view class="nav-right">
        <text class="settings-btn" @click="showSettings = true">设置</text>
      </view>
    </view>

    <!-- 错题概览 -->
    <view class="error-overview">
      <view class="overview-card">
        <text class="overview-icon">📊</text>
        <text class="overview-number">{{ totalErrorCount }}</text>
        <text class="overview-label">总错题数</text>
      </view>
      <view class="overview-card">
        <text class="overview-icon">🔄</text>
        <text class="overview-number">{{ pendingReviewCount }}</text>
        <text class="overview-label">待复习</text>
      </view>
      <view class="overview-card">
        <text class="overview-icon">✅</text>
        <text class="overview-number">{{ masteredCount }}</text>
        <text class="overview-label">已掌握</text>
      </view>
      <view class="overview-card">
        <text class="overview-icon">📈</text>
        <text class="overview-number">{{ masteryRate }}%</text>
        <text class="overview-label">掌握率</text>
      </view>
    </view>

    <!-- 筛选条件 -->
    <view class="filter-section">
      <!-- 科目筛选 -->
      <view class="filter-group">
        <text class="filter-label">科目</text>
        <scroll-view scroll-x class="filter-scroll">
          <text 
            v-for="(subject, index) in subjects" 
            :key="index"
            class="filter-tag"
            :class="{ active: selectedSubjects.includes(subject.name) }"
            @click="toggleSubject(subject.name)"
          >
            {{ subject.name }}
          </text>
        </scroll-view>
      </view>

      <!-- 难度筛选 -->
      <view class="filter-group">
        <text class="filter-label">难度</text>
        <view class="difficulty-filter">
          <text 
            v-for="level in difficultyLevels" 
            :key="level.value"
            class="difficulty-tag"
            :class="{ active: selectedDifficulty === level.value }"
            @click="selectDifficulty(level.value)"
          >
            {{ level.label }}
          </text>
        </view>
      </view>

      <!-- 状态筛选 -->
      <view class="filter-group">
        <text class="filter-label">状态</text>
        <view class="status-filter">
          <text 
            v-for="status in statusOptions" 
            :key="status.value"
            class="status-tag"
            :class="{ active: selectedStatus === status.value }"
            @click="selectStatus(status.value)"
          >
            {{ status.label }}
          </text>
        </view>
      </view>
    </view>

    <!-- 错题列表 -->
    <view class="error-list-section">
      <view class="section-header">
        <text class="section-title">错题列表</text>
        <text class="result-count">共 {{ filteredErrors.length }} 题</text>
      </view>

      <!-- 排序选项 -->
      <view class="sort-options">
        <text 
          v-for="option in sortOptions" 
          :key="option.value"
          class="sort-option"
          :class="{ active: currentSort === option.value }"
          @click="sortErrors(option.value)"
        >
          {{ option.label }}
        </text>
      </view>

      <!-- 错题项 -->
      <view v-if="filteredErrors.length > 0" class="error-list">
        <view 
          v-for="(error, index) in filteredErrors" 
          :key="error.id"
          class="error-item"
          @click="viewQuestionDetail(error)"
        >
          <view class="error-header">
            <text class="error-subject">{{ error.subject }}</text>
            <view class="error-meta">
              <text class="error-date">{{ formatDate(error.errorDate) }}</text>
              <text class="error-difficulty" :class="getDifficultyClass(error.difficulty)">
                {{ getDifficultyText(error.difficulty) }}
              </text>
            </view>
          </view>
          
          <view class="error-content">
            <text class="question-text">{{ error.questionText }}</text>
            <view class="options-preview">
              <text 
                v-for="(option, idx) in error.options.slice(0, 3)" 
                :key="idx"
                class="option-preview"
                :class="{ 
                  correct: option.isCorrect, 
                  wrong: error.selectedOption === idx 
                }"
              >
                {{ String.fromCharCode(65 + idx) }}. {{ option.text }}
              </text>
              <text v-if="error.options.length > 3" class="more-options">...</text>
            </view>
          </view>
          
          <view class="error-footer">
            <view class="error-tags">
              <text 
                v-for="tag in error.tags" 
                :key="tag"
                class="error-tag"
              >
                {{ tag }}
              </text>
            </view>
            <view class="error-actions">
              <text 
                class="review-btn"
                :class="{ reviewed: error.reviewed }"
                @click.stop="toggleReview(error)"
              >
                {{ error.reviewed ? '已复习' : '标记复习' }}
              </text>
              <text class="delete-btn" @click.stop="confirmDelete(error.id)">
                删除
              </text>
            </view>
          </view>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-else class="empty-state">
        <text class="empty-icon">📝</text>
        <text class="empty-text">暂无符合条件的错题</text>
        <text class="empty-tip">尝试调整筛选条件或去练习更多题目</text>
      </view>
    </view>

    <!-- 批量操作 -->
    <view v-if="filteredErrors.length > 0" class="batch-actions">
      <view class="action-buttons">
        <button class="batch-btn" @click="batchReview">批量复习</button>
        <button class="batch-btn review" @click="startReviewSession">开始复习</button>
        <button class="batch-btn delete" @click="confirmBatchDelete">批量删除</button>
      </view>
    </view>

    <!-- 删除确认弹窗 -->
    <view v-if="showDeleteDialog" class="dialog-overlay" @click="cancelDelete">
      <view class="dialog-content" @click.stop>
        <text class="dialog-title">确认删除</text>
        <text class="dialog-text">
          {{ isBatchDelete ? '确定要删除选中的所有错题吗？' : '确定要删除这道错题吗？' }}
        </text>
        <view class="dialog-actions">
          <button class="cancel-btn" @click="cancelDelete">取消</button>
          <button class="delete-btn" @click="confirmDeleteAction">删除</button>
        </view>
      </view>
    </view>

    <!-- 设置弹窗 -->
    <view v-if="showSettings" class="dialog-overlay" @click="showSettings = false">
      <view class="dialog-content settings-dialog" @click.stop>
        <text class="dialog-title">错题设置</text>
        
        <view class="setting-item">
          <text class="setting-label">自动加入错题本</text>
          <switch v-model="autoAddToErrorBook" color="#409EFF"></switch>
        </view>
        
        <view class="setting-item">
          <text class="setting-label">复习提醒</text>
          <switch v-model="enableReviewReminder" color="#409EFF"></switch>
        </view>
        
        <view class="setting-item">
          <text class="setting-label">掌握标准</text>
          <radio-group v-model="masteryCriteria" class="criteria-options">
            <label class="criteria-option">
              <radio value="once" /> 一次答对
            </label>
            <label class="criteria-option">
              <radio value="twice" /> 两次答对
            </label>
            <label class="criteria-option">
              <radio value="three_times" /> 三次答对
            </label>
          </radio-group>
        </view>
        
        <button class="save-btn" @click="saveSettings">保存设置</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

// 科目数据
const subjects = ref([
  { name: '数学', icon: '🔢' },
  { name: '语文', icon: '📚' },
  { name: '英语', icon: '🌎' },
  { name: '物理', icon: '⚛️' },
  { name: '化学', icon: '🧪' },
  { name: '生物', icon: '🧬' },
  { name: '历史', icon: '🏛️' },
  { name: '地理', icon: '🌍' },
  { name: '政治', icon: '⚖️' }
]);

// 难度等级
const difficultyLevels = ref([
  { label: '全部', value: 0 },
  { label: '简单', value: 1 },
  { label: '中等', value: 2 },
  { label: '困难', value: 3 }
]);

// 状态选项
const statusOptions = ref([
  { label: '全部', value: 'all' },
  { label: '待复习', value: 'pending' },
  { label: '已复习', value: 'reviewed' },
  { label: '已掌握', value: 'mastered' }
]);

// 排序选项
const sortOptions = ref([
  { label: '错误时间', value: 'errorDate' },
  { label: '难度', value: 'difficulty' },
  { label: '复习次数', value: 'reviewCount' }
]);

// 模拟错题数据
const errorQuestions = ref([
  {
    id: 'error_001',
    subject: '数学',
    questionText: '函数f(x) = x² - 4x + 3的最小值是多少？',
    options: [
      { text: '-1', isCorrect: true },
      { text: '0', isCorrect: false },
      { text: '1', isCorrect: false },
      { text: '2', isCorrect: false }
    ],
    selectedOption: 1,
    errorDate: new Date(Date.now() - 86400000).toISOString(), // 昨天
    reviewed: false,
    reviewedDate: null,
    reviewCount: 0,
    difficulty: 2,
    tags: ['函数', '二次函数', '最值问题'],
    status: 'pending'
  },
  {
    id: 'error_002',
    subject: '英语',
    questionText: 'Choose the correct sentence:',
    options: [
      { text: 'I have been living here since 10 years.', isCorrect: false },
      { text: 'I have been living here for 10 years.', isCorrect: true },
      { text: 'I am living here since 10 years.', isCorrect: false },
      { text: 'I live here since 10 years.', isCorrect: false }
    ],
    selectedOption: 0,
    errorDate: new Date(Date.now() - 172800000).toISOString(), // 前天
    reviewed: true,
    reviewedDate: new Date(Date.now() - 86400000).toISOString(),
    reviewCount: 1,
    difficulty: 1,
    tags: ['时态', '现在完成进行时', '介词'],
    status: 'reviewed'
  },
  {
    id: 'error_003',
    subject: '物理',
    questionText: '一个物体从高处自由下落，忽略空气阻力，下列说法正确的是：',
    options: [
      { text: '速度均匀增加', isCorrect: true },
      { text: '加速度均匀增加', isCorrect: false },
      { text: '位移均匀增加', isCorrect: false },
      { text: '动能均匀增加', isCorrect: false }
    ],
    selectedOption: 3,
    errorDate: new Date(Date.now() - 259200000).toISOString(), // 3天前
    reviewed: false,
    reviewedDate: null,
    reviewCount: 0,
    difficulty: 3,
    tags: ['自由落体', '运动学', '牛顿运动定律'],
    status: 'pending'
  },
  {
    id: 'error_004',
    subject: '化学',
    questionText: '下列物质中，属于电解质的是：',
    options: [
      { text: '酒精', isCorrect: false },
      { text: '蔗糖', isCorrect: false },
      { text: '氯化钠', isCorrect: true },
      { text: '汽油', isCorrect: false }
    ],
    selectedOption: 1,
    errorDate: new Date(Date.now() - 604800000).toISOString(), // 一周前
    reviewed: true,
    reviewedDate: new Date(Date.now() - 345600000).toISOString(), // 4天前
    reviewCount: 2,
    difficulty: 2,
    tags: ['电解质', '化学基础', '溶液'],
    status: 'mastered'
  },
  {
    id: 'error_005',
    subject: '数学',
    questionText: '已知等比数列{aₙ}中，a₁=2，a₃=8，则公比q=？',
    options: [
      { text: '2', isCorrect: true },
      { text: '3', isCorrect: false },
      { text: '4', isCorrect: false },
      { text: '1/2', isCorrect: false }
    ],
    selectedOption: 2,
    errorDate: new Date(Date.now() - 864000000).toISOString(), // 10天前
    reviewed: true,
    reviewedDate: new Date(Date.now() - 777600000).toISOString(), // 9天前
    reviewCount: 1,
    difficulty: 2,
    tags: ['等比数列', '数列', '公比'],
    status: 'reviewed'
  }
]);

// 响应式数据
const selectedSubjects = ref(['数学', '英语', '物理', '化学']);
const selectedDifficulty = ref(0);
const selectedStatus = ref('all');
const currentSort = ref('errorDate');
const showDeleteDialog = ref(false);
const showSettings = ref(false);
const autoAddToErrorBook = ref(true);
const enableReviewReminder = ref(true);
const masteryCriteria = ref('twice');
const itemToDelete = ref(null);
const isBatchDelete = ref(false);

// 计算属性
const totalErrorCount = computed(() => errorQuestions.value.length);

const pendingReviewCount = computed(() => {
  return errorQuestions.value.filter(q => q.status === 'pending').length;
});

const masteredCount = computed(() => {
  return errorQuestions.value.filter(q => q.status === 'mastered').length;
});

const masteryRate = computed(() => {
  if (totalErrorCount.value === 0) return 0;
  return Math.round((masteredCount.value / totalErrorCount.value) * 100);
});

const filteredErrors = computed(() => {
  let result = [...errorQuestions.value];
  
  // 科目筛选
  if (selectedSubjects.value.length > 0) {
    result = result.filter(q => selectedSubjects.value.includes(q.subject));
  }
  
  // 难度筛选
  if (selectedDifficulty.value > 0) {
    result = result.filter(q => q.difficulty === selectedDifficulty.value);
  }
  
  // 状态筛选
  if (selectedStatus.value !== 'all') {
    result = result.filter(q => q.status === selectedStatus.value);
  }
  
  // 排序
  result.sort((a, b) => {
    if (currentSort.value === 'errorDate') {
      return new Date(b.errorDate) - new Date(a.errorDate);
    } else if (currentSort.value === 'difficulty') {
      return b.difficulty - a.difficulty;
    } else if (currentSort.value === 'reviewCount') {
      return b.reviewCount - a.reviewCount;
    }
    return 0;
  });
  
  return result;
});

// 方法
const goBack = () => {
  router.back();
};

const toggleSubject = (subject) => {
  // 确保selectedSubjects.value始终是一个有效的数组
  if (!Array.isArray(selectedSubjects.value)) {
    console.warn('selectedSubjects.value is not an array, initializing with empty array');
    selectedSubjects.value = [];
  }
  
  const index = selectedSubjects.value.indexOf(subject);
  if (index > -1) {
    selectedSubjects.value.splice(index, 1);
  } else {
    selectedSubjects.value.push(subject);
  }
};

const selectDifficulty = (difficulty) => {
  selectedDifficulty.value = difficulty;
};

const selectStatus = (status) => {
  selectedStatus.value = status;
};

const sortErrors = (sortBy) => {
  currentSort.value = sortBy;
};

const getDifficultyClass = (difficulty) => {
  return {
    'easy': difficulty === 1,
    'medium': difficulty === 2,
    'hard': difficulty === 3
  };
};

const getDifficultyText = (difficulty) => {
  const texts = ['', '简单', '中等', '困难'];
  return texts[difficulty];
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

const toggleReview = (error) => {
  error.reviewed = !error.reviewed;
  if (error.reviewed) {
    error.reviewedDate = new Date().toISOString();
    error.reviewCount += 1;
    
    // 根据复习次数更新状态
    if (error.reviewCount >= 2) {
      error.status = 'mastered';
    } else {
      error.status = 'reviewed';
    }
  } else {
    error.status = 'pending';
  }
};

const viewQuestionDetail = (error) => {
  // 跳转到题目详情页面
  router.push(`/error/detail?id=${error.id}`);
};

const confirmDelete = (id) => {
  itemToDelete.value = id;
  isBatchDelete.value = false;
  showDeleteDialog.value = true;
};

const confirmBatchDelete = () => {
  isBatchDelete.value = true;
  showDeleteDialog.value = true;
};

const cancelDelete = () => {
  showDeleteDialog.value = false;
  itemToDelete.value = null;
};

const confirmDeleteAction = () => {
  if (isBatchDelete.value) {
    // 批量删除当前筛选的错题
    const idsToDelete = filteredErrors.value.map(q => q.id);
    errorQuestions.value = errorQuestions.value.filter(q => !idsToDelete.includes(q.id));
  } else if (itemToDelete.value) {
    // 删除单个错题
    errorQuestions.value = errorQuestions.value.filter(q => q.id !== itemToDelete.value);
  }
  showDeleteDialog.value = false;
  itemToDelete.value = null;
};

const batchReview = () => {
  // 批量标记为已复习
  filteredErrors.value.forEach(error => {
    if (!error.reviewed) {
      error.reviewed = true;
      error.reviewedDate = new Date().toISOString();
      error.reviewCount += 1;
      
      if (error.reviewCount >= 2) {
        error.status = 'mastered';
      } else {
        error.status = 'reviewed';
      }
    }
  });
};

const startReviewSession = () => {
  // 开始复习会话
  const reviewQuestions = filteredErrors.value.slice(0, 10); // 取前10题进行复习
  if (reviewQuestions.length > 0) {
    uni.setStorageSync('reviewQuestions', JSON.stringify(reviewQuestions));
    router.push('/error/review');
  }
};

const saveSettings = () => {
  // 保存设置到本地存储
  const settings = {
    autoAddToErrorBook: autoAddToErrorBook.value,
    enableReviewReminder: enableReviewReminder.value,
    masteryCriteria: masteryCriteria.value
  };
  uni.setStorageSync('errorBookSettings', JSON.stringify(settings));
  showSettings.value = false;
};

// 组件挂载时加载设置
onMounted(() => {
  const savedSettings = uni.getStorageSync('errorBookSettings');
  if (savedSettings) {
    const settings = JSON.parse(savedSettings);
    autoAddToErrorBook.value = settings.autoAddToErrorBook;
    enableReviewReminder.value = settings.enableReviewReminder;
    masteryCriteria.value = settings.masteryCriteria;
  }
});
</script>

<style scoped>
.error-container {
  padding-bottom: 100rpx;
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
.settings-btn {
  font-size: 28rpx;
  color: #409EFF;
}

.nav-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
}

/* 错题概览 */
.error-overview {
  display: flex;
  justify-content: space-around;
  background: #fff;
  margin: 20rpx;
  padding: 30rpx 0;
  border-radius: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.overview-card {
  text-align: center;
}

.overview-icon {
  display: block;
  font-size: 60rpx;
  margin-bottom: 10rpx;
}

.overview-number {
  display: block;
  font-size: 40rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 5rpx;
}

.overview-label {
  font-size: 24rpx;
  color: #666;
}

/* 筛选条件 */
.filter-section {
  background: #fff;
  margin: 20rpx;
  padding: 30rpx;
  border-radius: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.filter-group {
  margin-bottom: 30rpx;
}

.filter-group:last-child {
  margin-bottom: 0;
}

.filter-label {
  display: block;
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
}

.filter-scroll {
  white-space: nowrap;
}

.filter-tag,
.difficulty-tag,
.status-tag {
  display: inline-block;
  padding: 10rpx 30rpx;
  border: 2rpx solid #E6E6E6;
  border-radius: 50rpx;
  font-size: 24rpx;
  color: #666;
  margin-right: 15rpx;
  margin-bottom: 15rpx;
}

.filter-tag.active,
.difficulty-tag.active,
.status-tag.active {
  border-color: #409EFF;
  background: #ECF5FF;
  color: #409EFF;
}

.difficulty-filter,
.status-filter {
  display: flex;
  flex-wrap: wrap;
}

/* 错题列表 */
.error-list-section {
  margin: 20rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.result-count {
  font-size: 24rpx;
  color: #666;
}

.sort-options {
  display: flex;
  background: #fff;
  padding: 20rpx 30rpx;
  border-radius: 15rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.sort-option {
  margin-right: 40rpx;
  font-size: 26rpx;
  color: #666;
}

.sort-option.active {
  color: #409EFF;
  font-weight: bold;
}

/* 错题项 */
.error-item {
  background: #fff;
  margin-bottom: 20rpx;
  padding: 30rpx;
  border-radius: 15rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.error-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.error-subject {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
}

.error-meta {
  display: flex;
  align-items: center;
}

.error-date {
  font-size: 22rpx;
  color: #999;
  margin-right: 20rpx;
}

.error-difficulty {
  padding: 3rpx 15rpx;
  border-radius: 50rpx;
  font-size: 20rpx;
}

.error-difficulty.easy {
  background: #F0F9EB;
  color: #67C23A;
}

.error-difficulty.medium {
  background: #ECF5FF;
  color: #409EFF;
}

.error-difficulty.hard {
  background: #FEF0F0;
  color: #F56C6C;
}

.error-content {
  margin-bottom: 20rpx;
}

.question-text {
  display: block;
  font-size: 28rpx;
  color: #333;
  line-height: 1.5;
  margin-bottom: 15rpx;
}

.options-preview {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.option-preview {
  font-size: 24rpx;
  color: #666;
  padding: 10rpx 20rpx;
  border-left: 4rpx solid #E6E6E6;
}

.option-preview.correct {
  color: #67C23A;
  border-left-color: #67C23A;
}

.option-preview.wrong {
  color: #F56C6C;
  border-left-color: #F56C6C;
}

.more-options {
  font-size: 24rpx;
  color: #999;
  text-align: center;
  padding: 10rpx;
}

.error-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.error-tags {
  flex: 1;
}

.error-tag {
  display: inline-block;
  padding: 5rpx 20rpx;
  background: #F5F7FA;
  border-radius: 50rpx;
  font-size: 20rpx;
  color: #606266;
  margin-right: 10rpx;
}

.error-actions {
  display: flex;
  align-items: center;
}

.review-btn,
.delete-btn {
  font-size: 24rpx;
  padding: 8rpx 20rpx;
  border-radius: 50rpx;
  margin-left: 15rpx;
}

.review-btn {
  border: 2rpx solid #409EFF;
  color: #409EFF;
}

.review-btn.reviewed {
  background: #F0F9EB;
  border-color: #67C23A;
  color: #67C23A;
}

.delete-btn {
  border: 2rpx solid #F56C6C;
  color: #F56C6C;
}

/* 空状态 */
.empty-state {
  background: #fff;
  padding: 80rpx 0;
  text-align: center;
  border-radius: 15rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.empty-icon {
  display: block;
  font-size: 100rpx;
  margin-bottom: 20rpx;
}

.empty-text {
  display: block;
  font-size: 28rpx;
  color: #333;
  margin-bottom: 10rpx;
}

.empty-tip {
  display: block;
  font-size: 24rpx;
  color: #999;
}

/* 批量操作 */
.batch-actions {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fff;
  padding: 20rpx;
  box-shadow: 0 -2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.action-buttons {
  display: flex;
  gap: 20rpx;
}

.batch-btn {
  flex: 1;
  padding: 20rpx;
  border-radius: 50rpx;
  font-size: 28rpx;
  border: none;
}

.batch-btn {
  background: #409EFF;
  color: #fff;
}

.batch-btn.review {
  background: #67C23A;
  color: #fff;
}

.batch-btn.delete {
  background: #F56C6C;
  color: #fff;
}

/* 弹窗样式 */
.dialog-overlay {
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
  background: #fff;
  border-radius: 20rpx;
  width: 80%;
  padding: 40rpx;
}

.settings-dialog {
  width: 90%;
}

.dialog-title {
  display: block;
  text-align: center;
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 30rpx;
}

.dialog-text {
  display: block;
  font-size: 26rpx;
  color: #666;
  line-height: 1.5;
  margin-bottom: 40rpx;
  text-align: center;
}

.dialog-actions {
  display: flex;
  gap: 20rpx;
}

.cancel-btn,
.delete-btn,
.save-btn,
.confirm-btn {
  flex: 1;
  padding: 20rpx;
  border-radius: 10rpx;
  font-size: 28rpx;
  border: none;
}

.cancel-btn {
  background: #F5F7FA;
  color: #606266;
}

.delete-btn {
  background: #F56C6C;
  color: #fff;
}

.confirm-btn {
  background: #409EFF;
  color: #fff;
}

.save-btn {
  background: #409EFF;
  color: #fff;
  width: 100%;
  margin-top: 20rpx;
}

/* 设置项 */
.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f5f5f5;
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-label {
  font-size: 28rpx;
  color: #333;
}

.criteria-options {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
}

.criteria-option {
  font-size: 26rpx;
  color: #666;
  display: flex;
  align-items: center;
}

/* 响应式调整 */
@media (max-width: 375px) {
  .error-overview {
    flex-wrap: wrap;
  }
  
  .overview-card {
    width: 50%;
    margin-bottom: 20rpx;
  }
  
  .error-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10rpx;
  }
  
  .error-footer {
    flex-direction: column;
    align-items: flex-start;
    gap: 15rpx;
  }
  
  .action-buttons {
    flex-wrap: wrap;
  }
  
  .batch-btn {
    width: 100%;
  }
}
</style>