<template>
  <view class="interview-records-container">
    <!-- 顶部导航栏 -->
    <view class="top-nav">
      <view class="nav-left">
        <text class="back-btn" @click="navigateBack">返回</text>
      </view>
      <view class="nav-title">面试记录</view>
      <view class="nav-right">
        <text class="delete-btn" @click="showDeleteAllDialog" :disabled="records.length === 0">
          删除全部
        </text>
      </view>
    </view>

    <!-- 筛选区域 -->
    <view class="filter-section">
      <view class="filter-tabs">
        <text 
          v-for="tab in filterTabs" 
          :key="tab.value"
          class="filter-tab"
          :class="{ active: activeFilter === tab.value }"
          @click="setFilter(tab.value)"
        >
          {{ tab.label }}
        </text>
      </view>
      
      <!-- 类型筛选 -->
      <view class="type-filter">
        <text class="filter-label">面试类型：</text>
        <view class="type-options">
          <text 
            v-for="type in interviewTypes" 
            :key="type.value"
            class="type-option"
            :class="{ active: selectedType === type.value }"
            @click="setInterviewType(type.value)"
          >
            {{ type.name }}
          </text>
        </view>
      </view>
    </view>

    <!-- 记录列表 -->
    <view v-if="filteredRecords.length > 0" class="records-list">
      <view 
        v-for="record in filteredRecords" 
        :key="record.id"
        class="record-card"
        @click="viewRecordDetails(record)"
      >
        <!-- 记录头部 -->
        <view class="record-header">
          <view class="record-info">
            <text class="record-type">{{ getInterviewTypeName(record.type) }}</text>
            <text class="record-date">{{ formatDate(record.date) }}</text>
          </view>
          <text class="record-status" :class="record.completed ? 'completed' : 'incomplete'">
            {{ record.completed ? '已完成' : '未完成' }}
          </text>
        </view>
        
        <!-- 记录内容 -->
        <view class="record-content">
          <view class="record-stats">
            <view class="stat-item">
              <text class="stat-label">时长</text>
              <text class="stat-value">{{ record.duration }}分钟</text>
            </view>
            <view class="stat-item">
              <text class="stat-label">题目数</text>
              <text class="stat-value">{{ record.questionCount }}</text>
            </view>
            <view v-if="record.completed && record.score !== null" class="stat-item score-item">
              <text class="stat-label">得分</text>
              <text class="stat-value score">{{ record.score }}分</text>
            </view>
          </view>
          
          <!-- 简短反馈 -->
          <text v-if="record.completed && record.feedback" class="record-feedback">
            {{ truncateText(record.feedback, 60) }}
          </text>
        </view>
        
        <!-- 操作按钮 -->
        <view class="record-actions">
          <text class="action-btn view-btn">查看详情</text>
          <text class="action-btn delete-btn" @click.stop="confirmDeleteRecord(record.id)">
            删除
          </text>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view v-else class="empty-state">
      <text class="empty-icon">📝</text>
      <text class="empty-text">暂无面试记录</text>
      <text class="empty-subtext">开始你的第一次面试吧！</text>
      <button class="start-btn" @click="goToInterview">开始面试</button>
    </view>

    <!-- 记录详情弹窗 -->
    <view v-if="showRecordDetails && selectedRecord" class="dialog-overlay" @click="closeRecordDetails">
      <view class="dialog-content details-dialog" @click.stop>
        <text class="dialog-title">面试详情</text>
        
        <!-- 详情头部 -->
        <view class="details-header">
          <text class="details-type">{{ getInterviewTypeName(selectedRecord.type) }}</text>
          <text class="details-date">{{ formatDate(selectedRecord.date) }}</text>
          <text class="details-status" :class="selectedRecord.completed ? 'completed' : 'incomplete'">
            {{ selectedRecord.completed ? '已完成' : '未完成' }}
          </text>
        </view>
        
        <!-- 详情内容 -->
        <view class="details-content">
          <view class="details-stats">
            <view class="stat-item">
              <text class="stat-label">面试时长</text>
              <text class="stat-value">{{ selectedRecord.duration }}分钟</text>
            </view>
            <view class="stat-item">
              <text class="stat-label">题目数量</text>
              <text class="stat-value">{{ selectedRecord.questionCount }}</text>
            </view>
            <view v-if="selectedRecord.completed && selectedRecord.score !== null" class="stat-item">
              <text class="stat-label">最终得分</text>
              <text class="stat-value score">{{ selectedRecord.score }}分</text>
            </view>
          </view>
          
          <!-- 反馈信息 -->
          <view v-if="selectedRecord.completed && selectedRecord.feedback" class="feedback-section">
            <text class="section-title">面试反馈</text>
            <text class="feedback-text">{{ selectedRecord.feedback }}</text>
          </view>
          
          <!-- 答案列表 -->
          <view v-if="selectedRecord.answers && selectedRecord.answers.length > 0" class="answers-section">
            <text class="section-title">我的答案</text>
            <view class="answers-list">
              <view 
                v-for="(answer, index) in selectedRecord.answers" 
                :key="index"
                class="answer-item"
              >
                <text class="answer-number">问题 {{ index + 1 }}</text>
                <text class="answer-content">{{ answer || '未作答' }}</text>
              </view>
            </view>
          </view>
        </view>
        
        <!-- 操作按钮 -->
        <view class="dialog-actions">
          <button class="close-btn" @click="closeRecordDetails">关闭</button>
          <button v-if="!selectedRecord.completed" class="continue-btn" @click="continueInterview">
            继续面试
          </button>
        </view>
      </view>
    </view>

    <!-- 删除确认弹窗 -->
    <view v-if="showDeleteDialog" class="dialog-overlay" @click="cancelDelete">
      <view class="dialog-content" @click.stop>
        <text class="dialog-title">确认删除？</text>
        <text class="dialog-text">
          删除后无法恢复，是否继续？
        </text>
        <view class="dialog-actions">
          <button class="cancel-btn" @click="cancelDelete">取消</button>
          <button class="delete-confirm-btn" @click="deleteRecord">删除</button>
        </view>
      </view>
    </view>

    <!-- 删除全部确认弹窗 -->
    <view v-if="showDeleteAllDialogFlag" class="dialog-overlay" @click="cancelDeleteAll">
      <view class="dialog-content" @click.stop>
        <text class="dialog-title">确认删除全部记录？</text>
        <text class="dialog-text">
          此操作将删除所有面试记录，删除后无法恢复，是否继续？
        </text>
        <view class="dialog-actions">
          <button class="cancel-btn" @click="cancelDeleteAll">取消</button>
          <button class="delete-confirm-btn" @click="deleteAllRecords">删除全部</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

// 响应式数据
const records = ref([]);
const activeFilter = ref('all'); // 'all', 'completed', 'incomplete'
const selectedType = ref('all'); // 面试类型筛选
const showRecordDetails = ref(false);
const selectedRecord = ref(null);
const showDeleteDialog = ref(false);
const recordToDelete = ref(null);
const showDeleteAllDialogFlag = ref(false);

// 面试类型选项
const interviewTypes = [
  { name: '全部', value: 'all' },
  { name: '基础知识面试', value: 'basic' },
  { name: '综合应用面试', value: 'comprehensive' },
  { name: '升学面试模拟', value: 'entrance' },
  { name: '竞赛面试准备', value: 'competition' },
  { name: '职业规划面试', value: 'career' },
  { name: '自由主题面试', value: 'free' }
];

// 筛选标签
const filterTabs = [
  { label: '全部', value: 'all' },
  { label: '已完成', value: 'completed' },
  { label: '未完成', value: 'incomplete' }
];

// 计算属性：筛选后的记录
const filteredRecords = computed(() => {
  let filtered = [...records.value];
  
  // 按状态筛选
  if (activeFilter.value === 'completed') {
    filtered = filtered.filter(record => record.completed);
  } else if (activeFilter.value === 'incomplete') {
    filtered = filtered.filter(record => !record.completed);
  }
  
  // 按类型筛选
  if (selectedType.value !== 'all') {
    filtered = filtered.filter(record => record.type === selectedType.value);
  }
  
  // 按日期排序（最新的在前）
  return filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
});

// 方法
const navigateBack = () => {
  router.back();
};

const getInterviewTypeName = (typeValue) => {
  const type = interviewTypes.find(t => t.value === typeValue);
  return type ? type.name : '未知类型';
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
};

const truncateText = (text, maxLength) => {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

const setFilter = (filterValue) => {
  activeFilter.value = filterValue;
};

const setInterviewType = (typeValue) => {
  selectedType.value = typeValue;
};

const viewRecordDetails = (record) => {
  selectedRecord.value = record;
  showRecordDetails.value = true;
};

const closeRecordDetails = () => {
  showRecordDetails.value = false;
  selectedRecord.value = null;
};

const continueInterview = () => {
  // 继续面试逻辑
  closeRecordDetails();
  router.push('/interview/session');
};

const confirmDeleteRecord = (recordId) => {
  recordToDelete.value = recordId;
  showDeleteDialog.value = true;
};

const cancelDelete = () => {
  showDeleteDialog.value = false;
  recordToDelete.value = null;
};

const deleteRecord = () => {
  if (recordToDelete.value) {
    const recordIndex = records.value.findIndex(r => r.id === recordToDelete.value);
    if (recordIndex !== -1) {
      records.value.splice(recordIndex, 1);
      saveRecords();
    }
  }
  cancelDelete();
};

const showDeleteAllDialog = () => {
  if (records.value.length > 0) {
    showDeleteAllDialogFlag.value = true;
  }
};

const cancelDeleteAll = () => {
  showDeleteAllDialogFlag.value = false;
};

const deleteAllRecords = () => {
  records.value = [];
  saveRecords();
  cancelDeleteAll();
};

const goToInterview = () => {
  router.push('/interview');
};

const loadRecords = () => {
  try {
    const savedRecords = uni.getStorageSync('interviewRecords');
    if (savedRecords) {
      try {
        const parsedRecords = JSON.parse(savedRecords);
        // 确保是数组
        if (Array.isArray(parsedRecords)) {
          records.value = parsedRecords;
        } else {
          console.warn('Stored records is not an array, using mock data');
          records.value = getMockRecords();
          saveRecords();
        }
      } catch (parseError) {
        console.error('Failed to parse stored records:', parseError);
        records.value = getMockRecords();
        saveRecords();
      }
    } else {
      // 如果没有记录，添加一些模拟数据
      records.value = getMockRecords();
      saveRecords();
    }
  } catch (e) {
    console.error('Failed to load interview records:', e);
    // 加载失败时使用模拟数据
    records.value = getMockRecords();
  }
};

const saveRecords = () => {
  try {
    uni.setStorageSync('interviewRecords', JSON.stringify(records.value));
  } catch (e) {
    console.error('Failed to save interview records:', e);
  }
};

// 模拟数据生成函数
const getMockRecords = () => {
  return [
    {
      id: 'mock_1',
      type: 'basic',
      date: new Date(Date.now() - 86400000).toISOString(), // 昨天
      duration: 30,
      questionCount: 10,
      completed: true,
      score: 85,
      feedback: '表现良好！您的回答基本完整，但可以在某些问题上提供更详细的分析和例子。',
      answers: [
        '数据结构是计算机中组织数据的方式。常见的数据结构包括线性结构（如数组、链表、栈、队列）和非线性结构（如树、图、堆、哈希表）。',
        'OSI七层模型从下到上依次是：物理层、数据链路层、网络层、传输层、会话层、表示层和应用层。',
        '算法复杂度用于衡量算法执行效率，包括时间复杂度和空间复杂度。时间复杂度分析通常考虑最坏情况下的操作次数。',
        '面向对象编程的三大特性是封装、继承和多态。封装隐藏内部实现，继承实现代码复用，多态允许不同对象对同一消息做出不同响应。',
        '数据库索引是一种数据结构，用于提高数据库表中数据查询的速度，类似于书籍的目录。',
        'API是应用程序编程接口，RESTful API是一种基于REST架构风格的API设计方式，具有无状态、资源导向等特点。',
        '内存泄漏是指程序在动态分配内存后，没有释放已不再使用的内存的情况。避免方法包括正确管理内存、使用智能指针等。',
        '浏览器渲染过程包括HTML解析、CSS解析、DOM和CSSOM构建、布局、绘制等步骤。',
        '异步编程是一种非阻塞的编程方式，常见实现方式包括回调函数、Promise、async/await等。',
        '缓存是将频繁访问的数据存储在快速访问的位置，Web开发中可通过浏览器缓存、CDN等方式优化性能。'
      ]
    },
    {
      id: 'mock_2',
      type: 'career',
      date: new Date(Date.now() - 172800000).toISOString(), // 前天
      duration: 20,
      questionCount: 8,
      completed: true,
      score: 92,
      feedback: '表现优秀！您的回答全面且深入，展现了扎实的知识基础和出色的表达能力。',
      answers: [
        '我选择技术领域是因为从小就对计算机感兴趣，喜欢解决问题的过程和创造的成就感。',
        '未来5年，我希望先成为技术专家，然后逐步向技术管理方向发展，最终能够带领团队完成有挑战性的项目。',
        '优秀工程师应具备扎实的技术基础、持续学习能力、良好的沟通能力、团队协作精神以及解决问题的思维方式。',
        '处理压力和deadline时，我会先进行任务分解，确定优先级，必要时寻求帮助，确保关键任务按时完成。',
        '我认为加班应该是偶尔的情况，而不是常态。更重要的是提高工作效率和合理规划，保持工作和生活的平衡。',
        '我希望从团队和公司中获得学习和成长的机会，与优秀的同事一起工作，参与有意义的项目。',
        '我具有良好的团队协作能力，在之前的项目中，我经常与团队成员积极沟通，共同解决问题。',
        '技术是为业务服务的，应该根据业务需求选择合适的技术方案，同时也要考虑技术的可扩展性和未来发展。'
      ]
    },
    {
      id: 'mock_3',
      type: 'competition',
      date: new Date(Date.now() - 259200000).toISOString(), // 3天前
      duration: 45,
      questionCount: 5,
      completed: false,
      score: null,
      feedback: null,
      answers: [
        '要在O(n)时间复杂度内找到数组中的最大和最小元素，可以采用成对比较的方法：将数组元素两两分组，比较每组的两个元素，然后将较大的与当前最大值比较，较小的与当前最小值比较。这样可以将比较次数减少到约3n/2次。',
        '判断字符串是否为回文的算法可以使用双指针技术：一个指针从字符串开头向后移动，另一个指针从字符串末尾向前移动，每次比较两个指针指向的字符是否相同。如果在任何时刻两个字符不同，则不是回文；否则，当两个指针相遇时，字符串是回文。',
        '归并排序是一种分治算法，将数组分成两半，分别对两部分进行排序，然后将排序好的两部分合并。时间复杂度为O(n log n)。',
        '',
        ''
      ]
    }
  ];
};

// 生命周期钩子
onMounted(() => {
  loadRecords();
});
</script>

<style scoped>
.interview-records-container {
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

.back-btn {
  font-size: 28rpx;
  color: #409EFF;
}

.delete-btn {
  font-size: 28rpx;
  color: #FF6B6B;
  text-align: right;
  display: block;
}

.delete-btn:disabled {
  color: #ccc;
}

.nav-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
}

/* 筛选区域 */
.filter-section {
  background: #fff;
  padding: 30rpx 40rpx;
  margin-bottom: 20rpx;
}

.filter-tabs {
  display: flex;
  gap: 40rpx;
  margin-bottom: 20rpx;
}

.filter-tab {
  font-size: 30rpx;
  color: #666;
  padding-bottom: 10rpx;
  position: relative;
}

.filter-tab.active {
  color: #409EFF;
  font-weight: bold;
}

.filter-tab.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 4rpx;
  background-color: #409EFF;
}

/* 类型筛选 */
.type-filter {
  margin-top: 20rpx;
}

.filter-label {
  font-size: 28rpx;
  color: #666;
  margin-bottom: 15rpx;
  display: block;
}

.type-options {
  display: flex;
  flex-wrap: wrap;
  gap: 15rpx;
}

.type-option {
  font-size: 26rpx;
  color: #666;
  padding: 10rpx 25rpx;
  background-color: #f0f0f0;
  border-radius: 40rpx;
}

.type-option.active {
  color: #fff;
  background-color: #409EFF;
}

/* 记录列表 */
.records-list {
  padding: 0 40rpx;
}

.record-card {
  background: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20rpx;
}

.record-info {
  flex: 1;
}

.record-type {
  display: block;
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 8rpx;
}

.record-date {
  font-size: 24rpx;
  color: #999;
}

.record-status {
  font-size: 24rpx;
  padding: 5rpx 15rpx;
  border-radius: 30rpx;
}

.record-status.completed {
  background-color: #F0FFF0;
  color: #52C41A;
}

.record-status.incomplete {
  background-color: #FFF3E0;
  color: #FA8C16;
}

.record-content {
  margin-bottom: 20rpx;
}

.record-stats {
  display: flex;
  gap: 30rpx;
  margin-bottom: 15rpx;
}

.stat-item {
  display: flex;
  flex-direction: column;
}

.stat-label {
  font-size: 24rpx;
  color: #999;
  margin-bottom: 5rpx;
}

.stat-value {
  font-size: 28rpx;
  color: #333;
  font-weight: bold;
}

.stat-value.score {
  color: #409EFF;
}

.record-feedback {
  font-size: 26rpx;
  color: #666;
  line-height: 1.5;
}

.record-actions {
  display: flex;
  justify-content: flex-end;
  gap: 20rpx;
  padding-top: 20rpx;
  border-top: 2rpx solid #f0f0f0;
}

.action-btn {
  font-size: 26rpx;
  padding: 10rpx 20rpx;
  border-radius: 15rpx;
}

.view-btn {
  color: #409EFF;
  background-color: #ECF5FF;
}

.delete-btn {
  color: #FF6B6B;
  background-color: #FFEBEB;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100rpx 0;
}

.empty-icon {
  font-size: 120rpx;
  margin-bottom: 30rpx;
}

.empty-text {
  font-size: 32rpx;
  color: #333;
  margin-bottom: 10rpx;
}

.empty-subtext {
  font-size: 26rpx;
  color: #999;
  margin-bottom: 40rpx;
}

.start-btn {
  background-color: #409EFF;
  color: #fff;
  border: none;
  border-radius: 40rpx;
  padding: 20rpx 60rpx;
  font-size: 30rpx;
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

.cancel-btn, .delete-confirm-btn, .close-btn, .continue-btn {
  flex: 1;
  padding: 25rpx 0;
  border-radius: 15rpx;
  font-size: 30rpx;
  font-weight: bold;
}

.cancel-btn, .close-btn {
  background-color: #f0f0f0;
  color: #666;
  border: none;
}

.delete-confirm-btn {
  background-color: #FF6B6B;
  color: #fff;
  border: none;
}

.continue-btn {
  background-color: #409EFF;
  color: #fff;
  border: none;
}

/* 详情弹窗样式 */
.details-dialog {
  max-height: 90vh;
  overflow-y: auto;
}

.details-header {
  text-align: center;
  padding-bottom: 30rpx;
  border-bottom: 2rpx solid #f0f0f0;
  margin-bottom: 30rpx;
}

.details-type {
  display: block;
  font-size: 34rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 10rpx;
}

.details-date {
  display: block;
  font-size: 26rpx;
  color: #999;
  margin-bottom: 10rpx;
}

.details-status {
  display: inline-block;
  font-size: 24rpx;
  padding: 5rpx 20rpx;
  border-radius: 30rpx;
}

.details-stats {
  display: flex;
  justify-content: space-around;
  margin-bottom: 30rpx;
  padding: 20rpx 0;
  background-color: #f8f8f8;
  border-radius: 15rpx;
}

.section-title {
  display: block;
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 15rpx;
  padding-bottom: 10rpx;
  border-bottom: 2rpx solid #f0f0f0;
}

.feedback-section {
  margin-bottom: 30rpx;
}

.feedback-text {
  display: block;
  font-size: 28rpx;
  color: #666;
  line-height: 1.6;
}

.answers-section {
  margin-bottom: 30rpx;
}

.answers-list {
  max-height: 400rpx;
  overflow-y: auto;
}

.answer-item {
  margin-bottom: 20rpx;
  padding: 20rpx;
  background-color: #f8f8f8;
  border-radius: 15rpx;
}

.answer-number {
  display: block;
  font-size: 26rpx;
  color: #409EFF;
  font-weight: bold;
  margin-bottom: 10rpx;
}

.answer-content {
  display: block;
  font-size: 26rpx;
  color: #666;
  line-height: 1.5;
  white-space: pre-wrap;
}
</style>