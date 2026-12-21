<template>
  <view class="capability-container">
    <view class="page-header">
      <text class="page-title">能力图谱</text>
      <view class="header-actions">
        <view class="export-btn" @click="exportCapabilityMap">
          <text>导出</text>
        </view>
      </view>
    </view>
    
    <!-- 总体能力评分 -->
    <view class="overall-score">
      <view class="score-circle">
        <text class="score-value">{{ overallScore }}</text>
        <text class="score-label">综合评分</text>
      </view>
      <view class="score-info">
        <text class="score-description">{{ scoreDescription }}</text>
        <text class="score-update">{{ lastUpdateTime }}</text>
      </view>
    </view>
    
    <!-- AI分析区域 -->
    <view class="ai-analysis-section">
      <view class="section-header">
        <text class="section-title">AI能力分析</text>
        <button class="refresh-btn" @click="refreshAIAnalysis" :disabled="isAnalyzing">
          {{ isAnalyzing ? '分析中...' : '重新分析' }}
        </button>
      </view>
      
      <view class="ai-analysis-content">
        <text class="analysis-text" v-if="aiAnalysis">{{ aiAnalysis }}</text>
        <text class="analysis-placeholder" v-else>点击重新分析获取AI能力评估</text>
      </view>
    </view>
    
    <!-- 知识领域掌握度 -->
    <view class="knowledge-domains">
      <view class="section-header">
        <text class="section-title">知识领域掌握度</text>
      </view>
      
      <!-- 雷达图 -->
      <view class="radar-chart-container">
        <canvas id="radarCanvas" type="2d" :style="canvasStyle" @click="onCanvasClick"></canvas>
      </view>
      
      <!-- 领域列表 -->
      <view class="domain-list">
        <view 
          class="domain-item" 
          v-for="domain in knowledgeDomains" 
          :key="domain.id"
          @click="viewDomainDetail(domain.id)"
        >
          <view class="domain-info">
            <text class="domain-name">{{ domain.name }}</text>
            <text class="domain-score">{{ domain.score }}分</text>
          </view>
          <view class="domain-progress">
            <view 
              class="progress-bar" 
              :style="{ width: domain.score + '%' }"
              :class="getProgressClass(domain.score)"
            ></view>
          </view>
          <view class="domain-status">
            <text class="status-icon">{{ getStatusIcon(domain.score) }}</text>
            <text class="status-text">{{ getStatusText(domain.score) }}</text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 知识点掌握情况 -->
    <view class="knowledge-points">
      <view class="section-header">
        <text class="section-title">知识点掌握情况</text>
        <view class="filter-tabs">
          <view 
            class="tab-item" 
            :class="{ active: activeTab === 'all' }"
            @click="switchTab('all')"
          >
            全部
          </view>
          <view 
            class="tab-item" 
            :class="{ active: activeTab === 'strong' }"
            @click="switchTab('strong')"
          >
            优势
          </view>
          <view 
            class="tab-item" 
            :class="{ active: activeTab === 'weak' }"
            @click="switchTab('weak')"
          >
            薄弱
          </view>
        </view>
      </view>
      
      <view class="points-list">
        <view 
          v-for="point in filteredPoints" 
          :key="point.id"
          class="point-item"
          :class="getPointClass(point.masteryLevel)"
        >
          <view class="point-header">
            <text class="point-name">{{ point.name }}</text>
            <text class="mastery-level">掌握度: {{ point.masteryLevel }}%</text>
          </view>
          <text class="point-category">{{ getDomainName(point.domainId) }}</text>
          <text class="point-description">{{ point.description }}</text>
          <view class="point-stats">
            <text class="stat">正确题数: {{ point.correctCount }}</text>
            <text class="stat">总题数: {{ point.totalCount }}</text>
            <text class="stat">正确率: {{ point.correctRate }}%</text>
          </view>
          <view class="point-actions">
            <text class="review-btn" @click="reviewPoint(point.id)">立即复习</text>
            <text class="related-btn" @click="viewRelatedPoints(point.id)">相关知识点</text>
          </view>
        </view>
      </view>
      
      <!-- 加载更多 -->
      <view v-if="showLoadMore" class="load-more" @click="loadMorePoints">
        <text>加载更多...</text>
      </view>
    </view>
    
    <!-- AI提升建议 -->
    <view class="improvement-suggestions">
      <view class="section-header">
        <text class="section-title">AI提升建议</text>
      </view>
      
      <view class="suggestion-cards">
        <view class="suggestion-card" v-for="suggestion in improvementSuggestions" :key="suggestion.id">
          <view class="suggestion-icon">{{ suggestion.icon }}</view>
          <view class="suggestion-content">
            <text class="suggestion-title">{{ suggestion.title }}</text>
            <text class="suggestion-text">{{ suggestion.content }}</text>
            <text class="suggestion-action" @click="executeSuggestion(suggestion.id)">{{ suggestion.actionText }} →</text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 学习路径建议 -->
    <view class="learning-path">
      <view class="section-header">
        <text class="section-title">推荐学习路径</text>
      </view>
      
      <view class="path-steps">
        <view 
          v-for="(step, index) in learningPathSteps" 
          :key="step.id"
          class="path-step"
        >
          <view class="step-number">{{ index + 1 }}</view>
          <view class="step-content">
            <text class="step-title">{{ step.title }}</text>
            <text class="step-description">{{ step.description }}</text>
            <text class="step-estimate">预计时间: {{ step.estimatedTime }}</text>
          </view>
          <view v-if="index < learningPathSteps.length - 1" class="step-line"></view>
        </view>
      </view>
      
      <view class="path-action" @click="startLearningPath">
        <text>开始学习</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue';

// 页面数据
const overallScore = ref(72);
const scoreDescription = ref('良好 - 基础扎实，有明显进步空间');
const lastUpdateTime = ref('更新于: 2024-01-15 14:30');
const aiAnalysis = ref('');
const isAnalyzing = ref(false);

// 知识领域数据
const knowledgeDomains = ref([
  { id: 'datastructure', name: '数据结构', score: 85 },
  { id: 'algorithm', name: '算法基础', score: 78 },
  { id: 'os', name: '操作系统', score: 65 },
  { id: 'network', name: '计算机网络', score: 60 },
  { id: 'database', name: '数据库', score: 80 },
  { id: 'designpattern', name: '设计模式', score: 55 }
]);

// 知识点数据
const knowledgePoints = ref([
  {
    id: 'dp001',
    name: '二叉树遍历',
    domainId: 'datastructure',
    description: '掌握二叉树的前序、中序、后序遍历方法和应用场景',
    masteryLevel: 92,
    correctCount: 46,
    totalCount: 50,
    correctRate: 92
  },
  {
    id: 'dp002',
    name: '动态规划',
    domainId: 'algorithm',
    description: '理解动态规划的基本思想和解题步骤',
    masteryLevel: 65,
    correctCount: 26,
    totalCount: 40,
    correctRate: 65
  },
  {
    id: 'os001',
    name: '进程调度',
    domainId: 'os',
    description: '掌握各种进程调度算法及其特点',
    masteryLevel: 55,
    correctCount: 11,
    totalCount: 20,
    correctRate: 55
  },
  {
    id: 'db001',
    name: 'SQL查询优化',
    domainId: 'database',
    description: '学习SQL查询优化技巧和索引设计',
    masteryLevel: 88,
    correctCount: 44,
    totalCount: 50,
    correctRate: 88
  },
  {
    id: 'np001',
    name: 'TCP/IP协议栈',
    domainId: 'network',
    description: '理解TCP/IP协议栈的层次结构和各层功能',
    masteryLevel: 52,
    correctCount: 13,
    totalCount: 25,
    correctRate: 52
  },
  {
    id: 'dp003',
    name: '快速排序',
    domainId: 'algorithm',
    description: '掌握快速排序算法的原理、实现和优化',
    masteryLevel: 80,
    correctCount: 28,
    totalCount: 35,
    correctRate: 80
  }
]);

// 学习建议数据
const improvementSuggestions = ref([
  {
    id: 'sug001',
    icon: '📚',
    title: '重点复习计算机网络',
    content: '建议重点学习TCP/IP协议和网络层知识，可以通过实际案例加深理解',
    actionText: '查看学习资料'
  },
  {
    id: 'sug002',
    icon: '🎯',
    title: '强化设计模式练习',
    content: '设计模式是你的薄弱环节，建议从常见设计模式开始系统学习',
    actionText: '开始练习'
  },
  {
    id: 'sug003',
    icon: '⚡',
    title: '保持数据结构优势',
    content: '数据结构是你的强项，可以尝试挑战更复杂的高级数据结构问题',
    actionText: '挑战难题'
  }
]);

// 学习路径数据
const learningPathSteps = ref([
  {
    id: 'path001',
    title: '设计模式基础',
    description: '学习常见的设计模式，包括创建型、结构型和行为型设计模式',
    estimatedTime: '3天'
  },
  {
    id: 'path002',
    title: '网络协议强化',
    description: '深入理解TCP/IP协议栈，重点学习网络层和传输层协议',
    estimatedTime: '4天'
  },
  {
    id: 'path003',
    title: '动态规划专题',
    description: '系统学习动态规划解题思路和经典问题',
    estimatedTime: '5天'
  },
  {
    id: 'path004',
    title: '综合实战练习',
    description: '通过实战项目巩固所学知识，提升综合应用能力',
    estimatedTime: '7天'
  }
]);

// 页面状态
const activeTab = ref('all');
const displayCount = ref(5);
const showLoadMore = ref(true);
const canvasStyle = {
  width: '750rpx',
  height: '600rpx'
};

// 初始化
onMounted(async () => {
  // 加载能力图谱数据
  await loadCapabilityData();
  
  // 等待DOM渲染完成后绘制雷达图
  await nextTick();
  drawRadarChart();
});

// 加载能力数据
const loadCapabilityData = async () => {
  try {
    // 模拟API请求
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('加载能力图谱数据完成');
  } catch (error) {
    console.error('加载数据失败:', error);
    uni.showToast({
      title: '加载数据失败，请稍后重试',
      icon: 'none'
    });
  }
};

// 绘制雷达图
const drawRadarChart = () => {
  // 实际项目中，这里应该使用ECharts等图表库绘制雷达图
  // 由于在小程序环境中，这里只做简单模拟
  console.log('绘制雷达图');
  // 实际代码示例：
  // const chart = echarts.init(canvasElement);
  // chart.setOption(radarOption);
};

// 调用智谱AI进行能力分析
const refreshAIAnalysis = async () => {
  if (isAnalyzing.value) return;
  
  isAnalyzing.value = true;
  
  try {
    const apiKey = uni.getStorageSync('zhipuApiKey') || '';
    if (!apiKey) {
      throw new Error('请先在服务端配置AI接口密钥');
    }
    
    // 构建分析数据
    const analysisData = {
      domains: knowledgeDomains.value,
      overallScore: overallScore.value,
      description: scoreDescription.value
    };
    
    const response = await fetch('https://open.bigmodel.cn/api/paas/v4/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'glm-4-flash',
        messages: [
          {
            role: 'system',
            content: '你是一个专业的学习能力分析师。请根据用户的学习数据，提供专业的能力分析和提升建议。分析要具体、有针对性，包含优点、不足和改进建议。'
          },
          {
            role: 'user',
            content: `请分析以下学习能力数据：\n综合评分：${analysisData.overallScore}\n评价：${analysisData.description}\n各领域掌握情况：${JSON.stringify(analysisData.domains)}\n请给出详细的能力分析和具体改进建议。`
          }
        ],
        temperature: 0.7,
        max_tokens: 1000
      })
    });

    if (!response.ok) {
      throw new Error(`API调用失败: ${response.status}`);
    }

    const data = await response.json();
    aiAnalysis.value = data.choices?.[0]?.message?.content || '分析失败，请重试';
    
  } catch (error) {
    console.error('AI分析失败:', error);
    aiAnalysis.value = '分析失败，请检查网络连接后重试';
    uni.showToast({
      title: '分析失败',
      icon: 'none'
    });
  } finally {
    isAnalyzing.value = false;
  }
};

// 计算属性：过滤后的知识点
const filteredPoints = computed(() => {
  let result = [...knowledgePoints.value];
  
  // 按标签筛选
  if (activeTab.value === 'strong') {
    result = result.filter(p => p.masteryLevel >= 80);
  } else if (activeTab.value === 'weak') {
    result = result.filter(p => p.masteryLevel < 60);
  }
  
  // 按掌握度排序
  result.sort((a, b) => {
    if (activeTab.value === 'strong') {
      return b.masteryLevel - a.masteryLevel;
    } else if (activeTab.value === 'weak') {
      return a.masteryLevel - b.masteryLevel;
    }
    return b.masteryLevel - a.masteryLevel;
  });
  
  // 限制显示数量
  return result.slice(0, displayCount.value);
});

// 获取进度条样式
const getProgressClass = (score: number) => {
  if (score >= 80) return 'progress-excellent';
  if (score >= 60) return 'progress-good';
  return 'progress-poor';
};

// 获取状态图标
const getStatusIcon = (score: number) => {
  if (score >= 90) return '🎉';
  if (score >= 80) return '👍';
  if (score >= 60) return '📈';
  return '⚠️';
};

// 获取状态文本
const getStatusText = (score: number) => {
  if (score >= 90) return '优秀';
  if (score >= 80) return '良好';
  if (score >= 60) return '需提升';
  return '需努力';
};

// 获取知识点样式
const getPointClass = (masteryLevel: number) => {
  if (masteryLevel >= 80) return 'point-strong';
  if (masteryLevel < 60) return 'point-weak';
  return 'point-normal';
};

// 获取领域名称
const getDomainName = (domainId: string) => {
  const domain = knowledgeDomains.value.find(d => d.id === domainId);
  return domain ? domain.name : '未知领域';
};

// 切换标签
const switchTab = (tab: string) => {
  activeTab.value = tab;
  displayCount.value = 5;
  showLoadMore.value = true;
};

// 加载更多知识点
const loadMorePoints = () => {
  if (displayCount.value < filteredPoints.value.length) {
    displayCount.value += 5;
  } else {
    showLoadMore.value = false;
  }
};

// 查看领域详情
const viewDomainDetail = (domainId: string) => {
  uni.navigateTo({
    url: `/pages/ai/domain-detail?id=${domainId}`
  });
};

// 复习知识点
const reviewPoint = (pointId: string) => {
  uni.navigateTo({
    url: `/pages/questions/practice?pointId=${pointId}`
  });
};

// 查看相关知识点
const viewRelatedPoints = (pointId: string) => {
  uni.navigateTo({
    url: `/pages/ai/related-points?id=${pointId}`
  });
};

// 执行建议
const executeSuggestion = (suggestionId: string) => {
  uni.showToast({
    title: '功能开发中',
    icon: 'none'
  });
};

// 开始学习路径
const startLearningPath = () => {
  uni.navigateTo({
    url: '/pages/ai/learning-path'
  });
};

// 导出能力图谱
const exportCapabilityMap = () => {
  uni.showToast({
    title: '导出功能开发中',
    icon: 'none'
  });
};

// 画布点击事件
const onCanvasClick = () => {
  // 可以实现雷达图交互功能
  console.log('点击了雷达图');
};
</script>

<style scoped>
.capability-container {
  background-color: #f5f7fa;
  min-height: 100vh;
  padding-bottom: 40rpx;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #007AFF;
  padding: 30rpx;
  color: #fff;
}

.page-title {
  font-size: 36rpx;
  font-weight: bold;
}

.export-btn {
  font-size: 28rpx;
  background-color: rgba(255, 255, 255, 0.2);
  padding: 10rpx 20rpx;
  border-radius: 15rpx;
}

/* 总体评分 */
.overall-score {
  background-color: #fff;
  margin: 20rpx;
  border-radius: 15rpx;
  padding: 30rpx;
  display: flex;
  align-items: center;
  gap: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.score-circle {
  width: 180rpx;
  height: 180rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #007AFF 0%, #0056cc 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.score-value {
  font-size: 60rpx;
  font-weight: bold;
}

.score-label {
  font-size: 26rpx;
  opacity: 0.9;
}

.score-info {
  flex: 1;
}

.score-description {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  display: block;
  margin-bottom: 10rpx;
}

.score-update {
  font-size: 24rpx;
  color: #999;
}

/* AI分析区域 */
.ai-analysis-section {
  background-color: #fff;
  margin: 20rpx;
  border-radius: 15rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.refresh-btn {
  background-color: #007AFF;
  color: #fff;
  padding: 8rpx 20rpx;
  border-radius: 15rpx;
  font-size: 24rpx;
}

.refresh-btn:disabled {
  background-color: #ccc;
}

.ai-analysis-content {
  margin-top: 20rpx;
  padding: 20rpx;
  background-color: #f8f9fa;
  border-radius: 10rpx;
  min-height: 120rpx;
}

.analysis-text {
  font-size: 26rpx;
  color: #333;
  line-height: 1.6;
}

.analysis-placeholder {
  font-size: 26rpx;
  color: #999;
  text-align: center;
  display: block;
  padding: 40rpx 0;
}

/* 知识领域 */
.knowledge-domains {
  background-color: #fff;
  margin: 20rpx;
  border-radius: 15rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.radar-chart-container {
  margin-bottom: 30rpx;
  display: flex;
  justify-content: center;
}

.domain-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.domain-item {
  padding: 20rpx;
  background-color: #f8f9fa;
  border-radius: 10rpx;
}

.domain-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15rpx;
}

.domain-name {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
}

.domain-score {
  font-size: 28rpx;
  font-weight: bold;
  color: #007AFF;
}

.domain-progress {
  height: 12rpx;
  background-color: #e0e0e0;
  border-radius: 6rpx;
  overflow: hidden;
  margin-bottom: 10rpx;
}

.progress-bar {
  height: 100%;
  transition: width 0.3s ease;
}

.progress-excellent {
  background-color: #4caf50;
}

.progress-good {
  background-color: #2196f3;
}

.progress-poor {
  background-color: #ff9800;
}

.domain-status {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.status-icon {
  font-size: 30rpx;
}

.status-text {
  font-size: 24rpx;
  color: #666;
}

/* 知识点 */
.knowledge-points {
  background-color: #fff;
  margin: 20rpx;
  border-radius: 15rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.filter-tabs {
  display: flex;
  gap: 15rpx;
}

.tab-item {
  padding: 8rpx 20rpx;
  font-size: 26rpx;
  background-color: #f0f0f0;
  border-radius: 15rpx;
  color: #666;
}

.tab-item.active {
  background-color: #007AFF;
  color: #fff;
}

.points-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.point-item {
  padding: 25rpx;
  border-radius: 10rpx;
  border-left: 8rpx solid #007AFF;
}

.point-strong {
  background-color: #f1f8e9;
  border-left-color: #4caf50;
}

.point-normal {
  background-color: #e3f2fd;
  border-left-color: #2196f3;
}

.point-weak {
  background-color: #fff3e0;
  border-left-color: #ff9800;
}

.point-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15rpx;
}

.point-name {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
}

.mastery-level {
  font-size: 26rpx;
  font-weight: bold;
}

.point-strong .mastery-level {
  color: #4caf50;
}

.point-normal .mastery-level {
  color: #2196f3;
}

.point-weak .mastery-level {
  color: #ff9800;
}

.point-category {
  font-size: 24rpx;
  color: #666;
  background-color: rgba(255, 255, 255, 0.5);
  padding: 4rpx 12rpx;
  border-radius: 12rpx;
  display: inline-block;
  margin-bottom: 15rpx;
}

.point-description {
  font-size: 26rpx;
  color: #333;
  line-height: 1.5;
  margin-bottom: 20rpx;
}

.point-stats {
  display: flex;
  gap: 20rpx;
  margin-bottom: 20rpx;
}

.stat {
  font-size: 24rpx;
  color: #666;
}

.point-actions {
  display: flex;
  gap: 20rpx;
}

.review-btn,
.related-btn {
  padding: 10rpx 20rpx;
  font-size: 24rpx;
  border-radius: 15rpx;
}

.review-btn {
  background-color: #007AFF;
  color: #fff;
}

.related-btn {
  background-color: #f0f0f0;
  color: #333;
}

.load-more {
  text-align: center;
  padding: 20rpx 0;
  color: #007AFF;
  font-size: 28rpx;
}

/* 提升建议 */
.improvement-suggestions {
  background-color: #fff;
  margin: 20rpx;
  border-radius: 15rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.suggestion-cards {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.suggestion-card {
  display: flex;
  gap: 20rpx;
  padding: 25rpx;
  background-color: #f8f9fa;
  border-radius: 10rpx;
}

.suggestion-icon {
  font-size: 60rpx;
  flex-shrink: 0;
}

.suggestion-content {
  flex: 1;
}

.suggestion-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 10rpx;
  display: block;
}

.suggestion-text {
  font-size: 26rpx;
  color: #666;
  line-height: 1.5;
  margin-bottom: 15rpx;
  display: block;
}

.suggestion-action {
  font-size: 24rpx;
  color: #007AFF;
}

/* 学习路径 */
.learning-path {
  background-color: #fff;
  margin: 20rpx;
  border-radius: 15rpx;
  padding: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.path-steps {
  padding-left: 40rpx;
  margin-bottom: 30rpx;
}

.path-step {
  position: relative;
  padding-bottom: 40rpx;
}

.step-number {
  position: absolute;
  left: -40rpx;
  width: 60rpx;
  height: 60rpx;
  background-color: #007AFF;
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  font-weight: bold;
}

.step-content {
  padding-left: 20rpx;
}

.step-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 10rpx;
  display: block;
}

.step-description {
  font-size: 26rpx;
  color: #666;
  line-height: 1.5;
  margin-bottom: 10rpx;
  display: block;
}

.step-estimate {
  font-size: 24rpx;
  color: #999;
  background-color: #f0f0f0;
  padding: 4rpx 12rpx;
  border-radius: 12rpx;
  display: inline-block;
}

.step-line {
  position: absolute;
  left: -10rpx;
  top: 60rpx;
  width: 2rpx;
  height: calc(100% - 60rpx);
  background-color: #e0e0e0;
}

.path-action {
  background-color: #007AFF;
  color: #fff;
  text-align: center;
  padding: 25rpx 0;
  border-radius: 15rpx;
  font-size: 32rpx;
  font-weight: bold;
}
</style>
