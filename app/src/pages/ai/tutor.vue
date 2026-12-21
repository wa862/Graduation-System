<template>
  <view class="ai-page">
    <view class="coach-header">
      <view class="coach-avatar">
        <view class="lens"></view>
      </view>
      <view class="coach-copy">
        <text class="eyebrow">AI 面试官</text>
        <text class="title">我会按真实面试节奏追问</text>
        <text class="subtitle">支持项目复盘、八股文追问、HR 压力面和答案打磨。</text>
      </view>
    </view>

    <view class="scenario-row">
      <view
        v-for="scenario in scenarios"
        :key="scenario.value"
        class="scenario-chip"
        :class="{ active: currentScenario === scenario.value }"
        @click="currentScenario = scenario.value"
      >
        <text>{{ scenario.label }}</text>
      </view>
    </view>

    <scroll-view class="chat-list" scroll-y="true" :scroll-into-view="scrollToView" show-scrollbar="false">
      <view class="suggest-panel">
        <text class="suggest-title">高频快捷追问</text>
        <view class="suggest-grid">
          <view v-for="item in quickPrompts" :key="item" class="suggest-item" @click="sendQuick(item)">
            <text>{{ item }}</text>
          </view>
        </view>
      </view>

      <view
        v-for="(message, index) in messages"
        :id="`msg-${index}`"
        :key="message.id"
        class="message"
        :class="message.role"
      >
        <view class="bubble">
          <text>{{ message.content }}</text>
        </view>
      </view>
    </scroll-view>

    <view class="analysis-card">
      <view class="analysis-head">
        <text class="section-title">回答质量</text>
        <text class="analysis-score">{{ latestScore }}分</text>
      </view>
      <view class="analysis-bars">
        <view v-for="item in dimensions" :key="item.name" class="dimension">
          <view class="dimension-top">
            <text>{{ item.name }}</text>
            <text>{{ item.score }}%</text>
          </view>
          <view class="track">
            <view class="fill" :style="{ width: item.score + '%' }"></view>
          </view>
        </view>
      </view>
    </view>

    <view class="input-bar">
      <button class="voice-button" :class="{ active: isRecording }" @click="toggleVoice">
        {{ isRecording ? '停止' : '语音' }}
      </button>
      <textarea
        v-model="inputText"
        class="input"
        maxlength="500"
        placeholder="输入你的回答或问题"
        :show-confirm-bar="false"
      />
      <button class="send-button" @click="sendMessage">发送</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue';

interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  content: string;
}

const currentScenario = ref('project');
const inputText = ref('');
const isRecording = ref(false);
const scrollToView = ref('');
const latestScore = ref(78);
let recorderManager: any = null;

const scenarios = [
  { label: '项目复盘', value: 'project' },
  { label: '技术追问', value: 'tech' },
  { label: 'HR压力面', value: 'hr' },
  { label: '外企英文面', value: 'english' }
];

const quickPrompts = [
  '请追问我的项目难点',
  '帮我按 STAR 优化表达',
  '模拟大厂一面技术追问',
  '检查我的回答是否命中关键点'
];

const dimensions = ref([
  { name: '结构', score: 82 },
  { name: '关键点', score: 76 },
  { name: '项目深度', score: 68 }
]);

const messages = ref<ChatMessage[]>([
  {
    id: 'welcome',
    role: 'ai',
    content: '你好，我是你的 AI 面试官。先用 1 分钟介绍一个你最有代表性的项目，我会继续追问技术细节和业务价值。'
  }
]);

const sendQuick = (text: string) => {
  inputText.value = text;
  sendMessage();
};

const sendMessage = async () => {
  const content = inputText.value.trim();
  if (!content) return;

  messages.value.push({
    id: `user-${Date.now()}`,
    role: 'user',
    content
  });
  inputText.value = '';
  updateScore(content);

  messages.value.push({
    id: `ai-${Date.now()}`,
    role: 'ai',
    content: buildReply(content)
  });
  await nextTick();
  scrollToView.value = `msg-${messages.value.length - 1}`;
};

const buildReply = (content: string) => {
  if (content.includes('STAR') || currentScenario.value === 'project') {
    return '你的回答可以继续补强两点：第一，把个人职责说得更具体；第二，用指标证明结果。请补充：这个项目上线后带来了什么可量化变化？';
  }
  if (currentScenario.value === 'hr') {
    return '我会从稳定性和动机继续追问：为什么你认为这个岗位比之前的选择更适合你？请避免空泛表达，结合岗位要求回答。';
  }
  if (currentScenario.value === 'english') {
    return 'Please summarize your strongest project contribution in three sentences, and include one measurable result.';
  }
  return '回答方向是对的。下一问：如果面试官要求你从原理、工程落地和线上风险三个层面解释，你会如何组织答案？';
};

const updateScore = (content: string) => {
  const lengthBonus = Math.min(18, Math.floor(content.length / 20));
  const structureBonus = content.includes('首先') || content.includes('第一') || content.includes('背景') ? 8 : 0;
  latestScore.value = Math.min(96, 62 + lengthBonus + structureBonus);
  dimensions.value = [
    { name: '结构', score: Math.min(96, 58 + structureBonus + lengthBonus) },
    { name: '关键点', score: Math.min(92, 64 + lengthBonus) },
    { name: '项目深度', score: Math.min(90, content.includes('数据') || content.includes('指标') ? 82 : 66) }
  ];
};

const toggleVoice = () => {
  if (!recorderManager) {
    isRecording.value = !isRecording.value;
    if (!isRecording.value) {
      inputText.value = '我的项目背景是业务转化率偏低，我负责前端性能优化和流程重构，最终首屏耗时降低并提升了用户完成率。';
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

onMounted(() => {
  const storedQuestion = uni.getStorageSync('aiTutorQuestion');
  if (storedQuestion?.title) {
    messages.value.push({
      id: `question-${Date.now()}`,
      role: 'ai',
      content: `题目：${storedQuestion.title}。请先回答，我会按关键点继续追问：${storedQuestion.keyPoints?.join('、') || ''}`
    });
  }

  if (typeof uni.getRecorderManager === 'function') {
    recorderManager = uni.getRecorderManager();
    recorderManager.onStop(() => {
      isRecording.value = false;
      inputText.value = '我的回答会先讲背景、职责和方案，再用数据说明结果。';
    });
    recorderManager.onError(() => {
      isRecording.value = false;
      uni.showToast({ title: '录音不可用，请输入回答', icon: 'none' });
    });
  }
});
</script>

<style scoped>
.ai-page {
  min-height: 100vh;
  padding: 24rpx 24rpx 180rpx;
  background: #f6f7fb;
  box-sizing: border-box;
}

.coach-header {
  display: flex;
  gap: 24rpx;
  padding: 32rpx 28rpx;
  border-radius: 30rpx;
  color: #fff;
  background: linear-gradient(135deg, #111827, #1d4ed8 58%, #0f766e);
}

.coach-avatar {
  width: 132rpx;
  height: 132rpx;
  flex: 0 0 132rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 34rpx;
  background: rgba(255,255,255,.16);
}

.lens {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  background: radial-gradient(circle, #fff 0 18%, #67e8f9 20% 44%, #0f172a 46%);
}

.eyebrow,
.subtitle,
.suggest-title,
.dimension-top {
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

.scenario-row {
  display: flex;
  gap: 12rpx;
  margin-top: 20rpx;
}

.scenario-chip {
  flex: 1;
  height: 62rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 16rpx;
  color: #475569;
  font-size: 24rpx;
  background: #fff;
}

.scenario-chip.active {
  color: #fff;
  background: #111827;
}

.chat-list {
  height: 600rpx;
  margin-top: 22rpx;
}

.suggest-panel,
.analysis-card {
  padding: 24rpx;
  border-radius: 24rpx;
  background: #fff;
  box-shadow: 0 10rpx 30rpx rgba(15, 23, 42, .06);
}

.suggest-title {
  color: #111827;
  font-weight: 800;
}

.suggest-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12rpx;
  margin-top: 16rpx;
}

.suggest-item {
  min-height: 68rpx;
  display: flex;
  align-items: center;
  padding: 0 16rpx;
  border-radius: 16rpx;
  color: #2563eb;
  font-size: 24rpx;
  background: #eff6ff;
}

.message {
  display: flex;
  margin-top: 18rpx;
}

.message.user {
  justify-content: flex-end;
}

.bubble {
  max-width: 82%;
  padding: 20rpx 22rpx;
  border-radius: 22rpx;
  color: #334155;
  font-size: 27rpx;
  line-height: 1.6;
  background: #fff;
  box-shadow: 0 8rpx 24rpx rgba(15, 23, 42, .05);
}

.message.user .bubble {
  color: #fff;
  background: #2563eb;
}

.analysis-card {
  margin-top: 22rpx;
}

.analysis-head,
.dimension-top,
.input-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.section-title {
  color: #111827;
  font-size: 32rpx;
  font-weight: 850;
}

.analysis-score {
  color: #16a34a;
  font-size: 40rpx;
  font-weight: 900;
}

.dimension {
  margin-top: 18rpx;
}

.dimension-top {
  color: #475569;
}

.track {
  height: 14rpx;
  margin-top: 10rpx;
  border-radius: 999rpx;
  background: #e5e7eb;
  overflow: hidden;
}

.fill {
  height: 100%;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #2563eb, #14b8a6);
}

.input-bar {
  position: fixed;
  left: 24rpx;
  right: 24rpx;
  bottom: 24rpx;
  gap: 12rpx;
  padding: 16rpx;
  border-radius: 26rpx;
  background: rgba(255,255,255,.95);
  box-shadow: 0 -10rpx 30rpx rgba(15,23,42,.10);
}

.voice-button,
.send-button {
  width: 108rpx;
  height: 76rpx;
  border-radius: 18rpx;
  font-size: 26rpx;
  line-height: 76rpx;
}

.voice-button {
  color: #2563eb;
  background: #eff6ff;
}

.voice-button.active {
  color: #fff;
  background: #dc2626;
}

.send-button {
  color: #fff;
  background: #2563eb;
}

.input {
  flex: 1;
  height: 76rpx;
  padding: 14rpx 16rpx;
  border-radius: 18rpx;
  color: #111827;
  font-size: 26rpx;
  line-height: 1.4;
  background: #f8fafc;
  box-sizing: border-box;
}
</style>
