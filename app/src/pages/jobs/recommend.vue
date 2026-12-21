<template>
  <view class="jobs-page">
    <view class="hero">
      <view>
        <text class="eyebrow">实时岗位雷达</text>
        <text class="title">按当前招聘趋势推荐面试方向</text>
        <text class="subtitle">结合目标岗位、公司类型、技能热度和你的练习记录生成优先级。</text>
      </view>
      <view class="sync-badge">
        <text class="sync-dot"></text>
        <text>{{ lastSyncText }}</text>
      </view>
    </view>

    <scroll-view class="filters" scroll-x="true" show-scrollbar="false">
      <view
        v-for="filter in filters"
        :key="filter.value"
        class="filter-chip"
        :class="{ active: selectedFilter === filter.value }"
        @click="selectedFilter = filter.value"
      >
        <text>{{ filter.label }}</text>
      </view>
    </scroll-view>

    <view class="summary-grid">
      <view class="summary-card">
        <text class="summary-value">{{ visibleJobs.length }}</text>
        <text class="summary-label">匹配岗位</text>
      </view>
      <view class="summary-card">
        <text class="summary-value">{{ topSkill }}</text>
        <text class="summary-label">最高频技能</text>
      </view>
      <view class="summary-card">
        <text class="summary-value">{{ averageSalary }}</text>
        <text class="summary-label">薪资区间</text>
      </view>
    </view>

    <view class="trend-panel">
      <view class="section-head">
        <text class="section-title">近 7 天面试热度</text>
        <text class="section-link" @click="refreshJobs">刷新</text>
      </view>
      <view class="trend-row" v-for="item in trends" :key="item.name">
        <view class="trend-label">
          <text>{{ item.name }}</text>
          <text>{{ item.score }}%</text>
        </view>
        <view class="trend-track">
          <view class="trend-fill" :style="{ width: item.score + '%' }"></view>
        </view>
      </view>
    </view>

    <view class="job-list">
      <view class="section-head">
        <text class="section-title">推荐岗位</text>
        <text class="section-note">按匹配度排序</text>
      </view>
      <view v-for="job in visibleJobs" :key="job.id" class="job-card">
        <view class="job-top">
          <view>
            <text class="job-title">{{ job.title }}</text>
            <text class="job-company">{{ job.company }} · {{ job.companyType }} · {{ job.city }}</text>
          </view>
          <view class="match">
            <text>{{ job.match }}%</text>
            <text>匹配</text>
          </view>
        </view>
        <view class="salary-row">
          <text class="salary">{{ job.salary }}</text>
          <text class="freshness">{{ job.freshness }}</text>
        </view>
        <view class="tags">
          <text v-for="tag in job.tags" :key="tag" class="tag">{{ tag }}</text>
        </view>
        <view class="gap-panel">
          <text class="gap-title">面试准备重点</text>
          <text class="gap-text">{{ job.focus }}</text>
        </view>
        <view class="card-actions">
          <button class="ghost-btn" @click="saveJob(job)">收藏岗位</button>
          <button class="primary-btn" @click="makePlan(job)">生成计划</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

interface JobItem {
  id: number;
  title: string;
  company: string;
  companyType: string;
  city: string;
  salary: string;
  freshness: string;
  match: number;
  tags: string[];
  focus: string;
}

const selectedFilter = ref('all');
const lastSyncText = ref('刚刚更新');

const filters = [
  { label: '全部', value: 'all' },
  { label: '大厂', value: '大厂' },
  { label: '中小厂', value: '中小厂' },
  { label: '国企', value: '国企' },
  { label: '外企', value: '外企' },
  { label: '实习', value: '实习' }
];

const jobs = ref<JobItem[]>([
  {
    id: 1,
    title: '前端开发工程师',
    company: '云栖科技',
    companyType: '大厂',
    city: '杭州',
    salary: '18K-28K',
    freshness: '2 小时前',
    match: 92,
    tags: ['Vue3', 'TypeScript', '性能优化', '工程化'],
    focus: '重点准备组件设计、首屏优化、状态管理、低代码/AI 工具协同。'
  },
  {
    id: 2,
    title: 'Java 后端开发',
    company: '海川能源信息中心',
    companyType: '国企',
    city: '南京',
    salary: '14K-22K',
    freshness: '今天新增',
    match: 88,
    tags: ['Spring Boot', 'MySQL', 'Redis', '稳定性'],
    focus: '国企更看重项目完整度、数据库事务、接口安全和文档表达。'
  },
  {
    id: 3,
    title: 'AI 应用开发工程师',
    company: 'VectorHub',
    companyType: '外企',
    city: '上海',
    salary: '22K-35K',
    freshness: '1 小时前',
    match: 84,
    tags: ['LLM', 'RAG', 'Python', 'Prompt'],
    focus: '补齐向量检索、Agent 调用链、评测指标和英文技术表达。'
  },
  {
    id: 4,
    title: '全栈开发实习生',
    company: '星火互联',
    companyType: '实习',
    city: '深圳',
    salary: '180-260/天',
    freshness: '今天新增',
    match: 81,
    tags: ['React', 'Node.js', '项目复盘', '协作'],
    focus: '突出可上线项目、代码规范、接口联调和学习速度。'
  },
  {
    id: 5,
    title: '后端开发工程师',
    company: '青石软件',
    companyType: '中小厂',
    city: '成都',
    salary: '12K-20K',
    freshness: '3 小时前',
    match: 79,
    tags: ['Java', '微服务', '消息队列', '排查能力'],
    focus: '中小厂关注能否独立交付，准备线上问题排查和业务建模。'
  }
]);

const trends = ref([
  { name: 'AI 应用开发', score: 94 },
  { name: '前端工程化', score: 87 },
  { name: 'Java 后端', score: 82 },
  { name: '测试开发', score: 73 }
]);

const visibleJobs = computed(() => {
  if (selectedFilter.value === 'all') return jobs.value;
  return jobs.value.filter(job => job.companyType === selectedFilter.value);
});

const topSkill = computed(() => visibleJobs.value[0]?.tags[0] || 'AI');
const averageSalary = computed(() => selectedFilter.value === '实习' ? '180+/天' : '14K+');

const refreshJobs = () => {
  lastSyncText.value = '已更新';
  trends.value = trends.value.map(item => ({
    ...item,
    score: Math.min(99, item.score + Math.floor(Math.random() * 4))
  }));
  uni.showToast({ title: '岗位已刷新', icon: 'success' });
};

const saveJob = (job: JobItem) => {
  const saved = uni.getStorageSync('savedInterviewJobs') || [];
  if (!saved.some((item: JobItem) => item.id === job.id)) {
    saved.unshift(job);
    uni.setStorageSync('savedInterviewJobs', saved.slice(0, 20));
  }
  uni.showToast({ title: '已收藏', icon: 'success' });
};

const makePlan = (job: JobItem) => {
  uni.setStorageSync('targetInterviewJob', job);
  uni.switchTab({ url: '/pages/interview/index' });
};
</script>

<style scoped>
.jobs-page {
  min-height: 100vh;
  padding: 24rpx;
  background: #f6f7fb;
  box-sizing: border-box;
}

.hero {
  display: flex;
  justify-content: space-between;
  gap: 24rpx;
  padding: 34rpx 30rpx;
  border-radius: 28rpx;
  color: #fff;
  background: linear-gradient(135deg, #111827 0%, #1d4ed8 58%, #0891b2 100%);
}

.eyebrow,
.subtitle,
.sync-badge,
.summary-label,
.section-note,
.job-company,
.freshness,
.gap-text {
  display: block;
  font-size: 24rpx;
}

.eyebrow {
  color: #a7f3d0;
  margin-bottom: 12rpx;
}

.title {
  display: block;
  max-width: 480rpx;
  font-size: 42rpx;
  font-weight: 800;
  line-height: 1.2;
}

.subtitle {
  max-width: 520rpx;
  margin-top: 16rpx;
  color: rgba(255,255,255,.78);
  line-height: 1.55;
}

.sync-badge {
  align-self: flex-start;
  white-space: nowrap;
  padding: 10rpx 14rpx;
  border-radius: 999rpx;
  background: rgba(255,255,255,.14);
}

.sync-dot {
  display: inline-block;
  width: 12rpx;
  height: 12rpx;
  margin-right: 8rpx;
  border-radius: 999rpx;
  background: #34d399;
}

.filters {
  white-space: nowrap;
  margin: 24rpx 0;
}

.filter-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 64rpx;
  padding: 0 26rpx;
  margin-right: 16rpx;
  border-radius: 999rpx;
  color: #475569;
  background: #fff;
  box-shadow: 0 8rpx 24rpx rgba(15, 23, 42, .06);
}

.filter-chip.active {
  color: #fff;
  background: #2563eb;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16rpx;
}

.summary-card,
.trend-panel,
.job-card {
  background: #fff;
  border-radius: 24rpx;
  box-shadow: 0 10rpx 30rpx rgba(15, 23, 42, .06);
}

.summary-card {
  padding: 22rpx 16rpx;
  text-align: center;
}

.summary-value {
  display: block;
  color: #111827;
  font-size: 32rpx;
  font-weight: 800;
}

.summary-label {
  margin-top: 6rpx;
  color: #64748b;
}

.trend-panel,
.job-card {
  padding: 26rpx;
  margin-top: 24rpx;
}

.section-head,
.job-top,
.salary-row,
.trend-label,
.card-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.section-title {
  color: #111827;
  font-size: 32rpx;
  font-weight: 800;
}

.section-link {
  color: #2563eb;
  font-size: 26rpx;
}

.section-note {
  color: #94a3b8;
}

.trend-row {
  margin-top: 22rpx;
}

.trend-label {
  color: #334155;
  font-size: 25rpx;
}

.trend-track {
  height: 14rpx;
  margin-top: 10rpx;
  border-radius: 999rpx;
  background: #e5e7eb;
  overflow: hidden;
}

.trend-fill {
  height: 100%;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #2563eb, #14b8a6);
}

.job-title {
  display: block;
  color: #111827;
  font-size: 34rpx;
  font-weight: 800;
}

.job-company {
  margin-top: 8rpx;
  color: #64748b;
}

.match {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 96rpx;
  height: 96rpx;
  border-radius: 24rpx;
  color: #2563eb;
  font-size: 22rpx;
  font-weight: 700;
  background: #eff6ff;
}

.salary-row {
  margin-top: 20rpx;
}

.salary {
  color: #dc2626;
  font-size: 32rpx;
  font-weight: 800;
}

.freshness {
  color: #16a34a;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-top: 18rpx;
}

.tag {
  padding: 8rpx 14rpx;
  border-radius: 12rpx;
  color: #0f766e;
  font-size: 23rpx;
  background: #ccfbf1;
}

.gap-panel {
  margin-top: 20rpx;
  padding: 18rpx;
  border-radius: 18rpx;
  background: #f8fafc;
}

.gap-title {
  display: block;
  color: #111827;
  font-size: 26rpx;
  font-weight: 700;
}

.gap-text {
  margin-top: 8rpx;
  color: #475569;
  line-height: 1.55;
}

.card-actions {
  gap: 16rpx;
  margin-top: 22rpx;
}

.ghost-btn,
.primary-btn {
  flex: 1;
  height: 72rpx;
  border-radius: 16rpx;
  font-size: 26rpx;
  line-height: 72rpx;
}

.ghost-btn {
  color: #2563eb;
  background: #eff6ff;
}

.primary-btn {
  color: #fff;
  background: #2563eb;
}
</style>
