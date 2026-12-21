<template>
  <view class="question-page">
    <view class="top-panel">
      <view>
        <text class="eyebrow">面试八股文</text>
        <text class="title">按岗位和企业类型刷高频题</text>
        <text class="subtitle">每题包含标准答案、关键点命中和口述自测。</text>
      </view>
      <view class="total-pill">{{ filteredQuestions.length }}题</view>
    </view>

    <view class="search-box">
      <text class="search-icon">⌕</text>
      <input v-model="keyword" class="search-input" placeholder="搜索 Vue、MySQL、Redis、项目复盘" />
    </view>

    <scroll-view class="filter-scroll" scroll-x="true" show-scrollbar="false">
      <view
        v-for="item in categories"
        :key="item.value"
        class="filter-chip"
        :class="{ active: selectedCategory === item.value }"
        @click="setCategory(item.value)"
      >
        <text>{{ item.label }}</text>
      </view>
    </scroll-view>

    <scroll-view class="filter-scroll compact" scroll-x="true" show-scrollbar="false">
      <view
        v-for="item in companyTypes"
        :key="item.value"
        class="type-chip"
        :class="{ active: selectedCompanyType === item.value }"
        @click="setCompanyType(item.value)"
      >
        <text>{{ item.label }}</text>
      </view>
    </scroll-view>

    <view class="metric-row">
      <view class="metric-card">
        <text class="metric-value">{{ pageIndex + 1 }}/{{ pageCount }}</text>
        <text class="metric-label">当前页</text>
      </view>
      <view class="metric-card">
        <text class="metric-value">{{ currentPageQuestions.length }}</text>
        <text class="metric-label">本页题目</text>
      </view>
      <view class="metric-card">
        <text class="metric-value">{{ mastery }}%</text>
        <text class="metric-label">掌握度</text>
      </view>
    </view>

    <view class="question-list">
      <view v-for="question in currentPageQuestions" :key="question.id" class="question-card">
        <view class="question-head">
          <view>
            <text class="question-title">{{ question.title }}</text>
            <text class="question-meta">{{ question.category }} · {{ question.companyType }} · {{ question.difficulty }}</text>
          </view>
          <text class="heat">{{ question.heat }}</text>
        </view>
        <view class="keywords">
          <text v-for="point in question.keyPoints" :key="point" class="keyword">{{ point }}</text>
        </view>
        <view class="answer-panel" v-if="expandedId === question.id">
          <text class="answer-title">参考答案</text>
          <text class="answer-text">{{ question.answer }}</text>
          <view class="score-box">
            <text class="score-label">关键词命中</text>
            <text class="score-value">{{ calculateScore(question) }}分</text>
          </view>
        </view>
        <view class="actions">
          <button class="ghost-btn" @click="toggleAnswer(question.id)">
            {{ expandedId === question.id ? '收起答案' : '看答案' }}
          </button>
          <button class="light-btn" @click="startOral(question)">口述自测</button>
          <button class="primary-btn" @click="askAi(question)">AI追问</button>
        </view>
      </view>
    </view>

    <view class="pager">
      <button class="page-btn" :disabled="pageIndex === 0" @click="prevPage">上一页</button>
      <text class="page-text">{{ pageIndex + 1 }} / {{ pageCount }}</text>
      <button class="page-btn" :disabled="pageIndex >= pageCount - 1" @click="nextPage">下一页</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';

interface InterviewQuestion {
  id: number;
  title: string;
  category: string;
  companyType: string;
  difficulty: string;
  heat: string;
  keyPoints: string[];
  answer: string;
}

const keyword = ref('');
const selectedCategory = ref('all');
const selectedCompanyType = ref('all');
const expandedId = ref<number | null>(null);
const pageIndex = ref(0);
const pageSize = 5;

const categories = [
  { label: '全部', value: 'all' },
  { label: '前端', value: '前端' },
  { label: '后端', value: '后端' },
  { label: 'Java', value: 'Java' },
  { label: '数据库', value: '数据库' },
  { label: '算法', value: '算法' },
  { label: '项目复盘', value: '项目复盘' },
  { label: 'HR面', value: 'HR面' }
];

const companyTypes = [
  { label: '全部公司', value: 'all' },
  { label: '大厂', value: '大厂' },
  { label: '中小厂', value: '中小厂' },
  { label: '国企', value: '国企' },
  { label: '外企', value: '外企' },
  { label: '私企', value: '私企' }
];

const questions = ref<InterviewQuestion[]>([
  {
    id: 1,
    title: 'Vue3 响应式原理和 Vue2 有什么区别？',
    category: '前端',
    companyType: '大厂',
    difficulty: '中高频',
    heat: '98%',
    keyPoints: ['Proxy', '依赖收集', '副作用函数', '数组/对象监听'],
    answer: 'Vue3 基于 Proxy 实现响应式，能直接监听对象新增、删除和数组索引变化；通过 effect 收集依赖，在 getter 中 track，在 setter 中 trigger。相比 Vue2 的 Object.defineProperty，覆盖更完整，初始化成本更低，也更利于组合式 API。'
  },
  {
    id: 2,
    title: 'MySQL 索引为什么会失效？',
    category: '数据库',
    companyType: '中小厂',
    difficulty: '高频',
    heat: '95%',
    keyPoints: ['最左前缀', '函数计算', '隐式转换', '范围查询'],
    answer: '常见原因包括没有遵循联合索引最左前缀、在索引列上做函数或表达式计算、字段类型隐式转换、like 前置通配符、范围条件后续列无法继续有序匹配，以及优化器判断全表扫描成本更低。'
  },
  {
    id: 3,
    title: 'Redis 缓存穿透、击穿、雪崩如何处理？',
    category: '后端',
    companyType: '私企',
    difficulty: '高频',
    heat: '96%',
    keyPoints: ['空值缓存', '布隆过滤器', '互斥锁', '过期随机化'],
    answer: '穿透可用布隆过滤器和空值缓存；击穿可用互斥锁、逻辑过期和热点永不过期；雪崩可通过过期时间随机化、多级缓存、限流降级和预热处理。回答时要补充业务场景和一致性取舍。'
  },
  {
    id: 4,
    title: '如何介绍一个你最有价值的项目？',
    category: '项目复盘',
    companyType: '国企',
    difficulty: '必问',
    heat: '91%',
    keyPoints: ['业务背景', '个人职责', '技术难点', '量化结果'],
    answer: '按 STAR 结构回答：先交代业务目标和约束，再说明你负责的模块，重点描述技术难点、方案对比、落地过程，最后用数据说明结果，例如耗时降低、稳定性提升、转化提升或成本下降。'
  },
  {
    id: 5,
    title: 'React 中 useMemo 和 useCallback 的区别？',
    category: '前端',
    companyType: '外企',
    difficulty: '中频',
    heat: '84%',
    keyPoints: ['缓存值', '缓存函数', '依赖数组', '过度优化'],
    answer: 'useMemo 缓存计算结果，useCallback 缓存函数引用，本质上 useCallback(fn, deps) 接近 useMemo(() => fn, deps)。它们主要用于减少昂贵计算或避免子组件因引用变化重渲染，但依赖维护和缓存本身也有成本。'
  },
  {
    id: 6,
    title: 'Java 线程池核心参数如何理解？',
    category: 'Java',
    companyType: '大厂',
    difficulty: '高频',
    heat: '94%',
    keyPoints: ['核心线程', '队列', '最大线程', '拒绝策略'],
    answer: '线程池先创建核心线程，核心满后任务进入队列，队列满后再扩容到最大线程，仍无法处理则触发拒绝策略。需要结合任务类型设置参数：CPU 密集看核心数，IO 密集可适当放大，并关注队列长度和监控告警。'
  },
  {
    id: 7,
    title: 'HTTPS 握手过程是什么？',
    category: '后端',
    companyType: '国企',
    difficulty: '中频',
    heat: '82%',
    keyPoints: ['证书校验', '密钥协商', '对称加密', '完整性'],
    answer: '客户端和服务端先协商 TLS 版本与加密套件，服务端下发证书，客户端校验证书后完成密钥协商，后续使用对称密钥传输数据，并通过 MAC/AEAD 保证完整性。'
  },
  {
    id: 8,
    title: '算法题卡住时如何和面试官沟通？',
    category: '算法',
    companyType: '大厂',
    difficulty: '实战',
    heat: '89%',
    keyPoints: ['澄清边界', '暴力解', '优化思路', '复杂度'],
    answer: '先复述题意和边界条件，再给出可行的暴力解保证思路闭环，随后说明瓶颈并逐步优化。即使没写完，也要持续输出复杂度、数据结构选择和测试用例，体现工程化思维。'
  },
  {
    id: 9,
    title: '离职原因和职业规划怎么回答？',
    category: 'HR面',
    companyType: '私企',
    difficulty: '必问',
    heat: '90%',
    keyPoints: ['正向表达', '岗位匹配', '稳定性', '成长目标'],
    answer: '避免抱怨前公司，围绕成长空间、岗位匹配和长期规划表达。可以说希望在更匹配的业务场景中沉淀某类技术能力，并说明自己对目标公司业务、岗位要求和稳定投入的理解。'
  },
  {
    id: 10,
    title: '如何设计一个在线面试房间？',
    category: '项目复盘',
    companyType: '外企',
    difficulty: '创新题',
    heat: '86%',
    keyPoints: ['WebRTC', '信令', '计时器', '权限控制'],
    answer: '核心模块包括房间管理、音视频通话、信令服务、题目同步、计时器同步、评分记录和权限控制。小程序端可先做房间码、角色切换和题目同步，音视频用微信实时音视频或 WebRTC 能力承接。'
  }
]);

const filteredQuestions = computed(() => {
  const query = keyword.value.trim().toLowerCase();
  return questions.value.filter(item => {
    const categoryMatched = selectedCategory.value === 'all' || item.category === selectedCategory.value;
    const companyMatched = selectedCompanyType.value === 'all' || item.companyType === selectedCompanyType.value;
    const textMatched = !query || [item.title, item.answer, ...item.keyPoints].join(' ').toLowerCase().includes(query);
    return categoryMatched && companyMatched && textMatched;
  });
});

const pageCount = computed(() => Math.max(1, Math.ceil(filteredQuestions.value.length / pageSize)));
const currentPageQuestions = computed(() => {
  const start = pageIndex.value * pageSize;
  return filteredQuestions.value.slice(start, start + pageSize);
});
const mastery = computed(() => Math.min(92, 58 + Math.floor(filteredQuestions.value.length * 2.6)));

watch([keyword, selectedCategory, selectedCompanyType], () => {
  pageIndex.value = 0;
  expandedId.value = null;
});

const setCategory = (value: string) => {
  selectedCategory.value = value;
};

const setCompanyType = (value: string) => {
  selectedCompanyType.value = value;
};

const toggleAnswer = (id: number) => {
  expandedId.value = expandedId.value === id ? null : id;
};

const calculateScore = (question: InterviewQuestion) => {
  return Math.min(100, 62 + question.keyPoints.length * 8);
};

const startOral = (question: InterviewQuestion) => {
  uni.setStorageSync('oralPracticeQuestion', question);
  uni.showToast({ title: '已进入口述自测', icon: 'none' });
};

const askAi = (question: InterviewQuestion) => {
  uni.setStorageSync('aiTutorQuestion', question);
  uni.switchTab({ url: '/pages/ai/tutor' });
};

const prevPage = () => {
  if (pageIndex.value > 0) pageIndex.value -= 1;
};

const nextPage = () => {
  if (pageIndex.value < pageCount.value - 1) pageIndex.value += 1;
};
</script>

<style scoped>
.question-page {
  min-height: 100vh;
  padding: 24rpx;
  background: #f6f7fb;
  box-sizing: border-box;
}

.top-panel {
  display: flex;
  justify-content: space-between;
  gap: 20rpx;
  padding: 32rpx 28rpx;
  border-radius: 28rpx;
  color: #fff;
  background: linear-gradient(135deg, #111827, #1d4ed8 58%, #0891b2);
}

.eyebrow,
.subtitle,
.question-meta,
.metric-label,
.answer-text,
.score-label {
  display: block;
  font-size: 24rpx;
}

.eyebrow {
  color: #a7f3d0;
  margin-bottom: 10rpx;
}

.title {
  display: block;
  font-size: 40rpx;
  font-weight: 850;
  line-height: 1.2;
}

.subtitle {
  margin-top: 14rpx;
  color: rgba(255,255,255,.76);
}

.total-pill {
  align-self: flex-start;
  padding: 12rpx 18rpx;
  border-radius: 999rpx;
  font-size: 26rpx;
  font-weight: 800;
  background: rgba(255,255,255,.16);
}

.search-box {
  display: flex;
  align-items: center;
  gap: 12rpx;
  height: 82rpx;
  margin-top: 22rpx;
  padding: 0 22rpx;
  border-radius: 22rpx;
  background: #fff;
  box-shadow: 0 10rpx 30rpx rgba(15, 23, 42, .06);
}

.search-icon {
  color: #2563eb;
  font-size: 34rpx;
}

.search-input {
  flex: 1;
  color: #111827;
  font-size: 28rpx;
}

.filter-scroll {
  white-space: nowrap;
  margin-top: 20rpx;
}

.filter-scroll.compact {
  margin-top: 14rpx;
}

.filter-chip,
.type-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 62rpx;
  padding: 0 24rpx;
  margin-right: 14rpx;
  border-radius: 999rpx;
  color: #475569;
  font-size: 25rpx;
  background: #fff;
}

.filter-chip.active {
  color: #fff;
  background: #2563eb;
}

.type-chip.active {
  color: #0f766e;
  background: #ccfbf1;
}

.metric-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16rpx;
  margin-top: 22rpx;
}

.metric-card,
.question-card {
  background: #fff;
  border-radius: 24rpx;
  box-shadow: 0 10rpx 30rpx rgba(15, 23, 42, .06);
}

.metric-card {
  padding: 20rpx 14rpx;
  text-align: center;
}

.metric-value {
  display: block;
  color: #111827;
  font-size: 32rpx;
  font-weight: 850;
}

.metric-label {
  margin-top: 6rpx;
  color: #64748b;
}

.question-list {
  margin-top: 22rpx;
}

.question-card {
  padding: 26rpx;
  margin-bottom: 20rpx;
}

.question-head,
.score-box,
.actions,
.pager {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.question-title {
  display: block;
  color: #111827;
  font-size: 31rpx;
  font-weight: 800;
  line-height: 1.38;
}

.question-meta {
  margin-top: 10rpx;
  color: #64748b;
}

.heat {
  flex: 0 0 auto;
  margin-left: 16rpx;
  padding: 10rpx 14rpx;
  border-radius: 14rpx;
  color: #dc2626;
  font-size: 24rpx;
  font-weight: 800;
  background: #fee2e2;
}

.keywords {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
  margin-top: 18rpx;
}

.keyword {
  padding: 8rpx 12rpx;
  border-radius: 12rpx;
  color: #1d4ed8;
  font-size: 23rpx;
  background: #eff6ff;
}

.answer-panel {
  margin-top: 20rpx;
  padding: 20rpx;
  border-radius: 18rpx;
  background: #f8fafc;
}

.answer-title {
  display: block;
  color: #111827;
  font-size: 27rpx;
  font-weight: 800;
}

.answer-text {
  margin-top: 10rpx;
  color: #475569;
  line-height: 1.65;
}

.score-box {
  margin-top: 18rpx;
  padding-top: 16rpx;
  border-top: 1rpx solid #e5e7eb;
}

.score-label {
  color: #64748b;
}

.score-value {
  color: #16a34a;
  font-size: 30rpx;
  font-weight: 850;
}

.actions {
  gap: 12rpx;
  margin-top: 20rpx;
}

.ghost-btn,
.light-btn,
.primary-btn,
.page-btn {
  height: 68rpx;
  border-radius: 16rpx;
  font-size: 24rpx;
  line-height: 68rpx;
}

.ghost-btn,
.light-btn,
.primary-btn {
  flex: 1;
}

.ghost-btn {
  color: #2563eb;
  background: #eff6ff;
}

.light-btn {
  color: #0f766e;
  background: #ccfbf1;
}

.primary-btn {
  color: #fff;
  background: #2563eb;
}

.pager {
  padding: 8rpx 0 28rpx;
}

.page-btn {
  width: 180rpx;
  color: #2563eb;
  background: #fff;
}

.page-btn[disabled] {
  color: #94a3b8;
}

.page-text {
  color: #475569;
  font-size: 27rpx;
  font-weight: 700;
}
</style>
