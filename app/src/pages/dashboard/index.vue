<template>
  <view class="dashboard-page">
    <view class="hero-card">
      <view class="hero-copy">
        <text class="hello">下午好，准备冲面试</text>
        <text class="hero-title">今天优先攻克 {{ todayFocus }}</text>
        <text class="hero-subtitle">系统已按岗位热度、企业类型和你的薄弱项生成今日训练。</text>
      </view>
      <view class="hero-score">
        <text class="score">{{ readinessScore }}</text>
        <text class="score-label">面试准备度</text>
      </view>
    </view>

    <view class="quick-grid">
      <view class="quick-card primary" @click="goInterview">
        <text class="quick-icon">AI</text>
        <text class="quick-title">AI实战模拟</text>
        <text class="quick-desc">语音作答 · 关键点评分</text>
      </view>
      <view class="quick-card" @click="goQuestions">
        <text class="quick-icon">Q</text>
        <text class="quick-title">八股文快练</text>
        <text class="quick-desc">按公司类型刷题</text>
      </view>
      <view class="quick-card" @click="goJobs">
        <text class="quick-icon">JOB</text>
        <text class="quick-title">岗位推荐</text>
        <text class="quick-desc">实时热招方向</text>
      </view>
      <view class="quick-card" @click="goAi">
        <text class="quick-icon">BOT</text>
        <text class="quick-title">AI追问</text>
        <text class="quick-desc">项目复盘润色</text>
      </view>
    </view>

    <view class="section-card">
      <view class="section-head">
        <text class="section-title">今日面试计划</text>
        <text class="section-link" @click="goInterview">开始</text>
      </view>
      <view v-for="task in todayTasks" :key="task.id" class="task-row">
        <view class="task-check" :class="{ done: task.done }"></view>
        <view class="task-main">
          <text class="task-title">{{ task.title }}</text>
          <text class="task-meta">{{ task.time }} · {{ task.scene }}</text>
        </view>
        <text class="task-tag">{{ task.weight }}</text>
      </view>
    </view>

    <view class="section-card">
      <view class="section-head">
        <text class="section-title">能力短板</text>
        <text class="section-note">AI评估</text>
      </view>
      <view v-for="skill in weakSkills" :key="skill.name" class="skill-row">
        <view class="skill-top">
          <text>{{ skill.name }}</text>
          <text>{{ skill.score }}%</text>
        </view>
        <view class="bar-track">
          <view class="bar-fill" :style="{ width: skill.score + '%' }"></view>
        </view>
      </view>
    </view>

    <view class="split-row">
      <view class="mini-card" @click="startVoicePractice">
        <text class="mini-title">语音快练</text>
        <text class="mini-desc">60 秒回答一道高频题</text>
        <text class="mini-action">{{ isRecording ? '录音中...' : '开始录音' }}</text>
      </view>
      <view class="mini-card" @click="startPairInterview">
        <text class="mini-title">双人联动</text>
        <text class="mini-desc">邀请同学在线互面</text>
        <text class="mini-action">创建房间</text>
      </view>
    </view>

    <view class="section-card">
      <view class="section-head">
        <text class="section-title">岗位变化</text>
        <text class="section-link" @click="goJobs">更多</text>
      </view>
      <view v-for="job in jobSignals" :key="job.name" class="job-signal">
        <view>
          <text class="job-name">{{ job.name }}</text>
          <text class="job-meta">{{ job.companyType }} · {{ job.keyword }}</text>
        </view>
        <text class="job-hot">+{{ job.hot }}%</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

const readinessScore = ref(76);
const isRecording = ref(false);

const todayTasks = ref([
  { id: 1, title: '前端性能优化八股文', time: '12题', scene: '大厂高频', weight: '必练', done: false },
  { id: 2, title: '项目难点 STAR 表达', time: '15分钟', scene: 'HR/主管面', weight: '提分', done: false },
  { id: 3, title: 'MySQL 索引与事务追问', time: '8题', scene: '中小厂', weight: '补弱', done: true }
]);

const weakSkills = ref([
  { name: '系统设计表达', score: 48 },
  { name: '并发与缓存', score: 56 },
  { name: '项目复盘深度', score: 62 }
]);

const jobSignals = ref([
  { name: 'AI应用开发', companyType: '外企/大厂', keyword: 'RAG、Agent', hot: 31 },
  { name: 'Java后端', companyType: '国企/私企', keyword: '稳定性、事务', hot: 18 },
  { name: '前端工程化', companyType: '中小厂', keyword: '低代码、性能', hot: 14 }
]);

const todayFocus = computed(() => todayTasks.value.find(item => !item.done)?.title || '项目复盘');

const goInterview = () => {
  uni.switchTab({ url: '/pages/interview/index' });
};

const goQuestions = () => {
  uni.switchTab({ url: '/pages/questions/index' });
};

const goJobs = () => {
  uni.switchTab({ url: '/pages/jobs/recommend' });
};

const goAi = () => {
  uni.switchTab({ url: '/pages/ai/tutor' });
};

const startVoicePractice = () => {
  isRecording.value = !isRecording.value;
  uni.showToast({
    title: isRecording.value ? '开始语音快练' : '已结束录音',
    icon: 'none'
  });
};

const startPairInterview = () => {
  uni.setStorageSync('pairInterviewRoom', {
    roomId: `MI-${Date.now().toString().slice(-6)}`,
    createdAt: Date.now()
  });
  uni.switchTab({ url: '/pages/interview/index' });
};
</script>

<style scoped>
.dashboard-page {
  min-height: 100vh;
  padding: 24rpx;
  background: #f6f7fb;
  box-sizing: border-box;
}

.hero-card {
  display: flex;
  justify-content: space-between;
  gap: 24rpx;
  padding: 34rpx 30rpx;
  border-radius: 30rpx;
  color: #fff;
  background: linear-gradient(135deg, #111827 0%, #2563eb 58%, #0f766e 100%);
  box-shadow: 0 20rpx 50rpx rgba(37, 99, 235, .24);
}

.hello,
.hero-subtitle,
.score-label,
.quick-desc,
.task-meta,
.task-tag,
.section-note,
.mini-desc,
.mini-action,
.job-meta {
  display: block;
  font-size: 24rpx;
}

.hello {
  color: #a7f3d0;
  margin-bottom: 12rpx;
}

.hero-title {
  display: block;
  max-width: 470rpx;
  font-size: 42rpx;
  font-weight: 800;
  line-height: 1.2;
}

.hero-subtitle {
  max-width: 500rpx;
  margin-top: 16rpx;
  color: rgba(255,255,255,.78);
  line-height: 1.55;
}

.hero-score {
  width: 150rpx;
  height: 150rpx;
  flex: 0 0 150rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 34rpx;
  background: rgba(255,255,255,.15);
}

.score {
  font-size: 48rpx;
  font-weight: 900;
}

.score-label {
  margin-top: 6rpx;
  color: rgba(255,255,255,.72);
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 18rpx;
  margin-top: 24rpx;
}

.quick-card,
.section-card,
.mini-card {
  background: #fff;
  border-radius: 24rpx;
  box-shadow: 0 10rpx 30rpx rgba(15, 23, 42, .06);
}

.quick-card {
  min-height: 162rpx;
  padding: 24rpx;
}

.quick-card.primary {
  color: #fff;
  background: linear-gradient(135deg, #1d4ed8, #06b6d4);
}

.quick-icon {
  display: inline-flex;
  min-width: 54rpx;
  height: 42rpx;
  align-items: center;
  justify-content: center;
  padding: 0 10rpx;
  border-radius: 12rpx;
  color: #2563eb;
  font-size: 20rpx;
  font-weight: 800;
  background: #eff6ff;
}

.quick-card.primary .quick-icon {
  color: #fff;
  background: rgba(255,255,255,.18);
}

.quick-title {
  display: block;
  margin-top: 18rpx;
  color: #111827;
  font-size: 30rpx;
  font-weight: 800;
}

.quick-card.primary .quick-title,
.quick-card.primary .quick-desc {
  color: #fff;
}

.quick-desc {
  margin-top: 8rpx;
  color: #64748b;
}

.section-card {
  margin-top: 24rpx;
  padding: 26rpx;
}

.section-head,
.task-row,
.skill-top,
.split-row,
.job-signal {
  display: flex;
  align-items: center;
}

.section-head,
.skill-top,
.job-signal {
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

.task-row {
  gap: 18rpx;
  padding: 22rpx 0;
  border-bottom: 1rpx solid #edf2f7;
}

.task-row:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.task-check {
  width: 30rpx;
  height: 30rpx;
  border-radius: 50%;
  border: 4rpx solid #cbd5e1;
}

.task-check.done {
  border-color: #10b981;
  background: #10b981;
}

.task-main {
  min-width: 0;
  flex: 1;
}

.task-title {
  display: block;
  color: #111827;
  font-size: 28rpx;
  font-weight: 700;
}

.task-meta {
  margin-top: 6rpx;
  color: #64748b;
}

.task-tag {
  padding: 8rpx 14rpx;
  border-radius: 999rpx;
  color: #0f766e;
  background: #ccfbf1;
}

.skill-row {
  margin-top: 22rpx;
}

.skill-top {
  color: #334155;
  font-size: 26rpx;
}

.bar-track {
  height: 14rpx;
  margin-top: 10rpx;
  border-radius: 999rpx;
  background: #e5e7eb;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #ef4444, #f59e0b, #22c55e);
}

.split-row {
  gap: 18rpx;
  margin-top: 24rpx;
}

.mini-card {
  flex: 1;
  min-height: 176rpx;
  padding: 24rpx;
  box-sizing: border-box;
}

.mini-title {
  display: block;
  color: #111827;
  font-size: 30rpx;
  font-weight: 800;
}

.mini-desc {
  margin-top: 10rpx;
  color: #64748b;
  line-height: 1.45;
}

.mini-action {
  margin-top: 20rpx;
  color: #2563eb;
  font-weight: 700;
}

.job-signal {
  padding: 20rpx 0;
  border-bottom: 1rpx solid #edf2f7;
}

.job-signal:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.job-name {
  display: block;
  color: #111827;
  font-size: 28rpx;
  font-weight: 700;
}

.job-meta {
  margin-top: 6rpx;
  color: #64748b;
}

.job-hot {
  color: #dc2626;
  font-size: 30rpx;
  font-weight: 800;
}
</style>
