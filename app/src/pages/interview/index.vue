<template>
  <view class="interview-page">
    <view class="avatar-stage">
      <view class="avatar">
        <view class="avatar-face">
          <text class="eye"></text>
          <text class="eye"></text>
        </view>
        <view class="avatar-wave" :class="{ active: isInterviewing || isRecording }"></view>
      </view>
      <view class="avatar-copy">
        <text class="eyebrow">AI 数字面试官</text>
        <text class="title">{{ interviewerLine }}</text>
        <text class="subtitle">支持语音输入、关键词评分、追问和面试复盘。</text>
      </view>
    </view>

    <view class="timer-card">
      <view>
        <text class="timer-label">本轮计时</text>
        <text class="timer-value">{{ formattedTime }}</text>
      </view>
      <view class="timer-actions">
        <button class="small-btn" @click="toggleTimer">{{ timerRunning ? '暂停' : '计时' }}</button>
        <button class="small-btn ghost" @click="resetTimer">重置</button>
      </view>
    </view>

    <view class="mode-row">
      <view
        v-for="mode in modes"
        :key="mode.value"
        class="mode-chip"
        :class="{ active: selectedMode === mode.value }"
        @click="selectedMode = mode.value"
      >
        <text>{{ mode.label }}</text>
      </view>
    </view>

    <view class="question-card">
      <view class="question-head">
        <text class="section-title">当前题目</text>
        <text class="difficulty">{{ currentQuestion.difficulty }}</text>
      </view>
      <text class="question-text">{{ currentQuestion.title }}</text>
      <view class="keypoints">
        <text v-for="point in currentQuestion.points" :key="point" class="point">{{ point }}</text>
      </view>
      <view class="answer-area">
        <textarea
          v-model="answerText"
          class="answer-input"
          maxlength="600"
          placeholder="可以输入，也可以直接语音作答"
          :show-confirm-bar="false"
        />
      </view>
      <view class="voice-row">
        <button class="voice-btn" :class="{ recording: isRecording }" @click="toggleRecording">
          {{ isRecording ? '结束语音' : '语音作答' }}
        </button>
        <button class="score-btn" @click="scoreAnswer">AI评分</button>
      </view>
    </view>

    <view v-if="scoreResult" class="score-card">
      <view class="score-top">
        <text class="section-title">本题得分</text>
        <text class="score-number">{{ scoreResult.score }}分</text>
      </view>
      <view class="hit-row">
        <text v-for="hit in scoreResult.hits" :key="hit" class="hit">{{ hit }}</text>
      </view>
      <text class="feedback">{{ scoreResult.feedback }}</text>
    </view>

    <view class="feature-grid">
      <view class="feature-card" @click="createPairRoom">
        <text class="feature-title">双人联动面试</text>
        <text class="feature-desc">生成房间码，双方同步题目和计时</text>
        <text class="feature-action">{{ roomId || '创建房间' }}</text>
      </view>
      <view class="feature-card" @click="nextQuestion">
        <text class="feature-title">智能追问</text>
        <text class="feature-desc">根据答案薄弱点切换追问题</text>
        <text class="feature-action">下一问</text>
      </view>
    </view>

    <view class="recommend-card">
      <view class="section-head">
        <text class="section-title">岗位牵引训练</text>
        <text class="section-link" @click="goJobs">看岗位</text>
      </view>
      <text class="recommend-text">{{ targetJobText }}</text>
      <view class="recommend-tags">
        <text v-for="tag in recommendTags" :key="tag" class="recommend-tag">{{ tag }}</text>
      </view>
    </view>

    <view class="bottom-actions">
      <button class="ghost-action" @click="saveRecord">保存记录</button>
      <button class="primary-action" @click="startInterview">{{ isInterviewing ? '结束模拟' : '开始模拟' }}</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

interface MockQuestion {
  title: string;
  difficulty: string;
  points: string[];
}

const selectedMode = ref('ai');
const isInterviewing = ref(false);
const isRecording = ref(false);
const timerRunning = ref(false);
const seconds = ref(0);
const answerText = ref('');
const currentIndex = ref(0);
const roomId = ref('');
const scoreResult = ref<{ score: number; hits: string[]; feedback: string } | null>(null);
let timer: ReturnType<typeof setInterval> | null = null;
let recorderManager: any = null;

const modes = [
  { label: 'AI实战', value: 'ai' },
  { label: '双人互面', value: 'pair' },
  { label: 'HR压力面', value: 'hr' },
  { label: '项目深挖', value: 'project' }
];

const questions = ref<MockQuestion[]>([
  {
    title: '请介绍你做过最有挑战的项目，以及你如何证明它有价值？',
    difficulty: '项目必问',
    points: ['业务背景', '个人职责', '方案对比', '量化结果']
  },
  {
    title: '如果页面首屏加载慢，你会从哪些方向定位和优化？',
    difficulty: '前端高频',
    points: ['性能指标', '资源体积', '渲染链路', '缓存策略']
  },
  {
    title: 'Redis 热点 Key 导致服务抖动时，你如何处理？',
    difficulty: '后端高频',
    points: ['监控定位', '本地缓存', '互斥重建', '限流降级']
  },
  {
    title: '你如何处理和同事技术方案不一致的情况？',
    difficulty: 'HR追问',
    points: ['目标一致', '数据论证', '风险取舍', '复盘沉淀']
  }
]);

const currentQuestion = computed(() => questions.value[currentIndex.value]);
const interviewerLine = computed(() => isInterviewing.value ? '请开始回答，我会根据关键点继续追问。' : '选择模式后开始一场真实面试。');
const formattedTime = computed(() => {
  const minute = Math.floor(seconds.value / 60).toString().padStart(2, '0');
  const second = (seconds.value % 60).toString().padStart(2, '0');
  return `${minute}:${second}`;
});
const targetJobText = computed(() => {
  const job = uni.getStorageSync('targetInterviewJob');
  return job?.title ? `目标岗位：${job.title}。建议优先准备 ${job.tags?.slice(0, 3).join('、')}。` : '根据岗位推荐页选择目标岗位后，系统会自动生成对应面试题和追问。';
});
const recommendTags = computed(() => {
  const job = uni.getStorageSync('targetInterviewJob');
  return job?.tags || ['STAR表达', '关键词命中', '项目复盘', '压力追问'];
});

const startTimer = () => {
  if (timer) return;
  timerRunning.value = true;
  timer = setInterval(() => {
    seconds.value += 1;
  }, 1000);
};

const stopTimer = () => {
  timerRunning.value = false;
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
};

const toggleTimer = () => {
  timerRunning.value ? stopTimer() : startTimer();
};

const resetTimer = () => {
  stopTimer();
  seconds.value = 0;
};

const startInterview = () => {
  isInterviewing.value = !isInterviewing.value;
  if (isInterviewing.value) {
    startTimer();
    uni.showToast({ title: '模拟开始', icon: 'success' });
  } else {
    stopTimer();
    uni.showToast({ title: '模拟结束', icon: 'none' });
  }
};

const toggleRecording = () => {
  if (!recorderManager) {
    isRecording.value = !isRecording.value;
    if (!isRecording.value && !answerText.value) {
      answerText.value = '我会先说明项目背景，再讲清楚自己的职责、技术方案取舍和最终数据结果。';
    }
    return;
  }

  if (isRecording.value) {
    recorderManager.stop();
    isRecording.value = false;
  } else {
    recorderManager.start({ duration: 60000, format: 'mp3' });
    isRecording.value = true;
  }
};

const scoreAnswer = () => {
  const answer = answerText.value.trim();
  const hits = currentQuestion.value.points.filter(point => answer.includes(point.slice(0, 2)) || answer.includes(point));
  const baseScore = answer.length > 40 ? 58 : 42;
  const score = Math.min(96, baseScore + hits.length * 10 + Math.floor(seconds.value / 30));
  scoreResult.value = {
    score,
    hits: hits.length ? hits : ['表达结构'],
    feedback: score >= 80
      ? '回答结构清晰，建议继续补充量化结果和风险取舍。'
      : '建议按“背景-职责-方案-结果”重答，并主动覆盖题目关键点。'
  };
};

const createPairRoom = () => {
  selectedMode.value = 'pair';
  roomId.value = roomId.value || `MI-${Date.now().toString().slice(-6)}`;
  uni.setStorageSync('pairInterviewRoom', { roomId: roomId.value, question: currentQuestion.value, seconds: seconds.value });
  uni.showModal({
    title: '双人面试房间',
    content: `房间码：${roomId.value}\n双方进入后可同步题目、计时和评分记录。`,
    showCancel: false
  });
};

const nextQuestion = () => {
  currentIndex.value = (currentIndex.value + 1) % questions.value.length;
  answerText.value = '';
  scoreResult.value = null;
  resetTimer();
  if (isInterviewing.value) startTimer();
};

const goJobs = () => {
  uni.switchTab({ url: '/pages/jobs/recommend' });
};

const saveRecord = () => {
  const records = uni.getStorageSync('miniInterviewRecords') || [];
  records.unshift({
    id: Date.now(),
    mode: selectedMode.value,
    question: currentQuestion.value.title,
    answer: answerText.value,
    score: scoreResult.value?.score || null,
    duration: seconds.value,
    createdAt: new Date().toISOString()
  });
  uni.setStorageSync('miniInterviewRecords', records.slice(0, 30));
  uni.showToast({ title: '记录已保存', icon: 'success' });
};

onMounted(() => {
  const room = uni.getStorageSync('pairInterviewRoom');
  if (room?.roomId) roomId.value = room.roomId;

  if (typeof uni.getRecorderManager === 'function') {
    recorderManager = uni.getRecorderManager();
    recorderManager.onStop(() => {
      isRecording.value = false;
      if (!answerText.value) {
        answerText.value = '我会先说明业务背景，再讲个人职责、方案对比、遇到的问题以及最终量化结果。';
      }
      uni.showToast({ title: '语音已转为模拟文本', icon: 'none' });
    });
    recorderManager.onError(() => {
      isRecording.value = false;
      uni.showToast({ title: '录音不可用，请输入作答', icon: 'none' });
    });
  }
});

onBeforeUnmount(() => {
  stopTimer();
});
</script>

<style scoped>
.interview-page {
  min-height: 100vh;
  padding: 24rpx 24rpx 120rpx;
  background: #f6f7fb;
  box-sizing: border-box;
}

.avatar-stage {
  display: flex;
  gap: 24rpx;
  padding: 32rpx 28rpx;
  border-radius: 30rpx;
  color: #fff;
  background: radial-gradient(circle at 20% 10%, #38bdf8 0, transparent 24%), linear-gradient(135deg, #111827, #1d4ed8 56%, #0f766e);
}

.avatar {
  position: relative;
  width: 156rpx;
  height: 156rpx;
  flex: 0 0 156rpx;
}

.avatar-face {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 24rpx;
  width: 156rpx;
  height: 156rpx;
  border-radius: 50%;
  background: linear-gradient(145deg, #dbeafe, #67e8f9);
  box-shadow: inset 0 -14rpx 30rpx rgba(15,23,42,.18);
}

.eye {
  width: 18rpx;
  height: 42rpx;
  border-radius: 999rpx;
  background: #0f172a;
}

.avatar-wave {
  position: absolute;
  inset: -14rpx;
  border: 2rpx solid rgba(255,255,255,.28);
  border-radius: 50%;
}

.avatar-wave.active {
  animation: pulse 1.4s infinite;
}

@keyframes pulse {
  0% { transform: scale(.92); opacity: .9; }
  100% { transform: scale(1.18); opacity: .08; }
}

.eyebrow,
.subtitle,
.timer-label,
.question-meta,
.answer-text,
.feature-desc,
.feature-action,
.recommend-text {
  display: block;
  font-size: 24rpx;
}

.eyebrow {
  color: #a7f3d0;
  margin-bottom: 10rpx;
}

.title {
  display: block;
  font-size: 38rpx;
  font-weight: 850;
  line-height: 1.22;
}

.subtitle {
  margin-top: 12rpx;
  color: rgba(255,255,255,.76);
  line-height: 1.5;
}

.timer-card,
.question-card,
.score-card,
.feature-card,
.recommend-card {
  background: #fff;
  border-radius: 24rpx;
  box-shadow: 0 10rpx 30rpx rgba(15, 23, 42, .06);
}

.timer-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 22rpx;
  padding: 24rpx 26rpx;
}

.timer-label {
  color: #64748b;
}

.timer-value {
  display: block;
  margin-top: 4rpx;
  color: #111827;
  font-size: 50rpx;
  font-weight: 900;
}

.timer-actions {
  display: flex;
  gap: 12rpx;
}

.small-btn {
  width: 118rpx;
  height: 64rpx;
  border-radius: 16rpx;
  color: #fff;
  font-size: 24rpx;
  line-height: 64rpx;
  background: #2563eb;
}

.small-btn.ghost {
  color: #2563eb;
  background: #eff6ff;
}

.mode-row {
  display: flex;
  gap: 12rpx;
  margin: 20rpx 0;
  overflow: hidden;
}

.mode-chip {
  flex: 1;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 16rpx;
  color: #475569;
  font-size: 24rpx;
  background: #fff;
}

.mode-chip.active {
  color: #fff;
  background: #111827;
}

.question-card,
.score-card,
.recommend-card {
  padding: 26rpx;
  margin-top: 22rpx;
}

.question-head,
.score-top,
.section-head,
.voice-row,
.bottom-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.section-title {
  color: #111827;
  font-size: 32rpx;
  font-weight: 850;
}

.section-link {
  color: #2563eb;
  font-size: 26rpx;
}

.difficulty {
  padding: 8rpx 14rpx;
  border-radius: 999rpx;
  color: #0f766e;
  font-size: 24rpx;
  background: #ccfbf1;
}

.question-text {
  display: block;
  margin-top: 18rpx;
  color: #111827;
  font-size: 34rpx;
  font-weight: 800;
  line-height: 1.42;
}

.keypoints,
.hit-row,
.recommend-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
  margin-top: 18rpx;
}

.point,
.hit,
.recommend-tag {
  padding: 8rpx 12rpx;
  border-radius: 12rpx;
  color: #1d4ed8;
  font-size: 23rpx;
  background: #eff6ff;
}

.answer-area {
  margin-top: 20rpx;
  border-radius: 18rpx;
  background: #f8fafc;
}

.answer-input {
  width: 100%;
  min-height: 150rpx;
  padding: 18rpx;
  color: #111827;
  font-size: 27rpx;
  line-height: 1.55;
  box-sizing: border-box;
}

.voice-row {
  gap: 16rpx;
  margin-top: 18rpx;
}

.voice-btn,
.score-btn,
.ghost-action,
.primary-action {
  flex: 1;
  height: 76rpx;
  border-radius: 18rpx;
  font-size: 27rpx;
  line-height: 76rpx;
}

.voice-btn {
  color: #2563eb;
  background: #eff6ff;
}

.voice-btn.recording {
  color: #fff;
  background: #dc2626;
}

.score-btn,
.primary-action {
  color: #fff;
  background: #2563eb;
}

.score-number {
  color: #16a34a;
  font-size: 42rpx;
  font-weight: 900;
}

.feedback {
  display: block;
  margin-top: 16rpx;
  color: #475569;
  font-size: 26rpx;
  line-height: 1.6;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 18rpx;
  margin-top: 22rpx;
}

.feature-card {
  min-height: 174rpx;
  padding: 24rpx;
}

.feature-title {
  display: block;
  color: #111827;
  font-size: 30rpx;
  font-weight: 850;
}

.feature-desc {
  margin-top: 10rpx;
  color: #64748b;
  line-height: 1.45;
}

.feature-action {
  margin-top: 18rpx;
  color: #2563eb;
  font-weight: 800;
}

.recommend-text {
  margin-top: 16rpx;
  color: #475569;
  line-height: 1.55;
}

.bottom-actions {
  position: fixed;
  left: 24rpx;
  right: 24rpx;
  bottom: 24rpx;
  gap: 16rpx;
  padding: 18rpx;
  border-radius: 24rpx;
  background: rgba(255,255,255,.94);
  box-shadow: 0 -10rpx 30rpx rgba(15,23,42,.10);
}

.ghost-action {
  color: #2563eb;
  background: #eff6ff;
}
</style>
