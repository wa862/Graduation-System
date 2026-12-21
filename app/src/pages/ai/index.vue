<template>
  <view class="ai-assistant-container">
    <!-- 顶部导航栏 -->
    <view class="top-nav">
      <view class="nav-left">
        <text class="back-btn" @click="goBack">← 返回</text>
      </view>
      <view class="nav-title">AI学习助手</view>
      <view class="nav-right">
        <text class="clear-btn" @click="clearChat">清空</text>
      </view>
    </view>
    
    <!-- 助手信息 -->
    <view class="assistant-info">
      <view class="avatar-container">
        <view class="status-indicator" :class="{ online: assistantStatus === 'online' }"></view>
      </view>
      <view class="assistant-details">
        <text class="assistant-name">智学助手</text>
        <text class="assistant-status">{{ getStatusText(assistantStatus) }}</text>
      </view>
    </view>
    
    <!-- 对话内容区域 -->
    <scroll-view 
      class="chat-container" 
      :scroll-y="true" 
      :scroll-into-view="scrollToMessage"
      @scrolltoupper="loadMoreHistory"
    >
      <!-- 历史消息提示 -->
      <view v-if="hasMoreHistory" class="history-tip" @click="loadMoreHistory">
        <text>加载更多历史消息</text>
      </view>
      
      <!-- 欢迎消息 -->
      <view v-if="messages.length === 0" class="welcome-message">
        <text class="welcome-text">你好！我是你的AI学习助手，有什么可以帮助你的吗？</text>
        <view class="quick-questions">
          <text 
            class="quick-question" 
            v-for="(question, index) in quickQuestions" 
            :key="index"
            @click="sendQuickQuestion(question)"
          >
            {{ question }}
          </text>
        </view>
      </view>
      
      <!-- 消息列表 -->
      <view 
        v-for="message in messages" 
        :key="message.id"
        :id="`message-${message.id}`"
        class="message-item"
        :class="{ 'user-message': message.role === 'user', 'ai-message': message.role === 'assistant' }"
      >
        <!-- 用户消息 -->
        <template v-if="message.role === 'user'">
          <view class="message-content">
            <text class="message-text">{{ message.content }}</text>
            <text class="message-time">{{ message.time }}</text>
          </view>
          <view class="message-avatar">
            <text class="avatar-text">👤</text>
          </view>
        </template>
        
        <!-- AI消息 -->
        <template v-if="message.role === 'assistant'">
          <view class="message-avatar">
            <text class="avatar-text">🤖</text>
          </view>
          <view class="message-content">
            <!-- 加载状态 -->
            <view v-if="message.status === 'loading'" class="loading-indicator">
              <text class="loading-dot"></text>
              <text class="loading-dot"></text>
              <text class="loading-dot"></text>
            </view>
            
            <!-- 文本内容 -->
            <text v-else-if="message.type === 'text'" class="message-text">{{ message.content }}</text>
            
            <!-- 代码内容 -->
            <view v-else-if="message.type === 'code'" class="code-block">
              <view class="code-header">
                <text class="code-language">{{ message.language || '代码' }}</text>
                <text class="copy-btn" @click="copyCode(message.content)">复制</text>
              </view>
              <text class="code-content">{{ message.content }}</text>
            </view>
            
            <!-- 知识卡片 -->
            <view v-else-if="message.type === 'card'" class="knowledge-card">
              <text class="card-title">{{ message.title }}</text>
              <text class="card-content">{{ message.content }}</text>
              <view class="card-tags">
                <text 
                  class="card-tag" 
                  v-for="(tag, tagIndex) in message.tags" 
                  :key="tagIndex"
                >
                  {{ tag }}
                </text>
              </view>
            </view>
            
            <!-- 学习建议 -->
            <view v-else-if="message.type === 'suggestion'" class="suggestion-card">
              <text class="suggestion-title">💡 学习建议</text>
              <text class="suggestion-content">{{ message.content }}</text>
            </view>
            
            <text class="message-time">{{ message.time }}</text>
            
            <!-- 消息操作 -->
            <view v-if="message.status !== 'loading'" class="message-actions">
              <text class="action-btn" @click="copyMessage(message.content)">复制</text>
              <text class="action-btn" @click="feedbackMessage(message.id, 'helpful')">有用</text>
              <text class="action-btn" @click="feedbackMessage(message.id, 'notHelpful')">没用</text>
            </view>
          </view>
        </template>
      </view>
    </scroll-view>
    
    <!-- 输入区域 -->
    <view class="input-container">
      <view class="input-wrapper">
        <textarea 
          v-model="inputText" 
          class="input-textarea"
          placeholder="请输入你的问题..."
          :auto-height="true"
          maxlength="500"
          @input="handleInput"
        ></textarea>
        <text class="input-count">{{ inputText.length }}/500</text>
      </view>
      <button 
        class="send-btn" 
        :disabled="!canSend || isSending"
        @click="sendMessage"
      >
        {{ isSending ? '发送中...' : '发送' }}
      </button>
    </view>
    
    <!-- 功能快捷入口 -->
    <view class="quick-features">
      <view class="feature-item" @click="showStudyPlan">
        <text class="feature-icon">📚</text>
        <text class="feature-text">学习计划</text>
      </view>
      <view class="feature-item" @click="showCodeExplain">
        <text class="feature-icon">💻</text>
        <text class="feature-text">代码解释</text>
      </view>
      <view class="feature-item" @click="showQuestionAnalysis">
        <text class="feature-icon">🔍</text>
        <text class="feature-text">题目解析</text>
      </view>
      <view class="feature-item" @click="showInterviewHelp">
        <text class="feature-icon">🎯</text>
        <text class="feature-text">面试辅导</text>
      </view>
    </view>
    
    <!-- 复制成功提示 -->
    <view v-if="showCopyTip" class="copy-tip">
      <text>复制成功</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, onMounted } from 'vue';

// 消息类型定义
interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  time: string;
  status?: 'loading' | 'sent' | 'error';
  type?: 'text' | 'code' | 'card' | 'suggestion';
  language?: string;
  title?: string;
  tags?: string[];
}

// 响应式数据
const messages = ref<Message[]>([]);
const inputText = ref('');
const assistantStatus = ref('online');
const isSending = ref(false);
const hasMoreHistory = ref(true);
const scrollToMessage = ref('');
const showCopyTip = ref(false);

// 快捷问题
const quickQuestions = ref([
  '什么是闭包？请用简单的例子说明',
  '如何优化Vue项目的性能？',
  '解释RESTful API的设计原则',
  '推荐学习算法的资源'
]);

// 计算属性
const canSend = computed(() => {
  return inputText.value.trim().length > 0 && !isSending.value;
});

// 获取状态文本
const getStatusText = (status: string): string => {
  const statusMap: Record<string, string> = {
    'online': '在线，随时为你解答',
    'busy': '正在思考中...',
    'offline': '暂时离线'
  };
  return statusMap[status] || '未知状态';
};

// 发送消息 - 集成智谱AI
const sendMessage = async () => {
  const content = inputText.value.trim();
  if (!content || isSending.value) return;
  
  // 添加用户消息
  const userMessage: Message = {
    id: `msg-${Date.now()}`,
    role: 'user',
    content: content,
    time: formatTime(new Date())
  };
  
  if (!Array.isArray(messages.value)) {
    messages.value = [];
  }
  messages.value.push(userMessage);
  
  // 清空输入框
  inputText.value = '';
  isSending.value = true;
  assistantStatus.value = 'busy';
  
  // 滚动到底部
  await nextTick();
  scrollToMessage.value = `message-${userMessage.id}`;
  
  // 添加AI正在输入的提示
  const aiLoadingMessage: Message = {
    id: `msg-${Date.now()}-loading`,
    role: 'assistant',
    content: '',
    time: formatTime(new Date()),
    status: 'loading'
  };
  
  if (!Array.isArray(messages.value)) {
    messages.value = [];
  }
  messages.value.push(aiLoadingMessage);
  
  try {
    const apiKey = uni.getStorageSync('zhipuApiKey') || '';
    if (!apiKey) {
      throw new Error('请先在服务端配置AI接口密钥');
    }
    
    // 使用uni.request代替fetch以适配小程序环境
    const response = await new Promise<any>((resolve, reject) => {
      uni.request({
        url: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
        method: 'POST',
        header: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        data: {
          model: 'glm-4-flash',
          messages: [
            {
              role: 'system',
              content: '你是一个专业的学习助手，专门帮助学生学习编程、算法、计算机科学等知识。请用清晰、易懂的方式回答问题，提供实用的学习建议和代码示例。根据用户的问题类型，适当使用代码块、知识点卡片等形式来��...'
            },
            {
              role: 'user',
              content: content
            }
          ],
          temperature: 0.7,
          max_tokens: 1000
        },
        success: (res) => {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(res.data);
          } else {
            reject(new Error(`API调用失败: ${res.statusCode}`));
          }
        },
        fail: reject
      });
    });

    const data = response;
    const aiContent = data.choices?.[0]?.message?.content || '抱歉，我暂时无法回答这个问题。';
    
    // 移除加载消息
    messages.value = messages.value.filter(m => m.id !== aiLoadingMessage.id);
    
    // 解析AI回复类型
    const messageType = detectMessageType(aiContent);
    
    // 添加AI回复
    const aiMessage: Message = {
      id: `msg-${Date.now()}-ai`,
      role: 'assistant',
      content: aiContent,
      time: formatTime(new Date()),
      status: 'sent',
      type: messageType
    };
    
    // 如果是代码类型，检测语言
    if (messageType === 'code') {
      aiMessage.language = detectCodeLanguage(aiContent);
    }
    
    // 如果是知识卡片类型，提取标题和标签
    if (messageType === 'card') {
      const cardInfo = extractCardInfo(aiContent);
      aiMessage.title = cardInfo.title;
      aiMessage.tags = cardInfo.tags;
    }
    
    messages.value.push(aiMessage);
    
  } catch (error) {
    console.error('发送消息失败:', error);
    // 移除加载消息
    messages.value = messages.value.filter(m => m.id !== aiLoadingMessage.id);
    
    // 添加错误消息
    const errorMessage: Message = {
      id: `msg-${Date.now()}-error`,
      role: 'assistant',
      content: '抱歉，网络连接出现问题，请稍后重试。',
      time: formatTime(new Date()),
      status: 'sent',
      type: 'text'
    };
    messages.value.push(errorMessage);
    
    uni.showToast({
      title: '发送失败',
      icon: 'none'
    });
  } finally {
    isSending.value = false;
    assistantStatus.value = 'online';
    
    // 滚动到底部
    nextTick(() => {
      if (messages.value.length > 0) {
        const lastMessage = messages.value[messages.value.length - 1];
        scrollToMessage.value = `message-${lastMessage.id}`;
      }
    });
  }
};

// 检测消息类型
const detectMessageType = (content: string): 'text' | 'code' | 'card' | 'suggestion' => {
  if (content.includes('```') || content.includes('代码') || content.includes('function') || content.includes('def ') || content.includes('class ')) {
    return 'code';
  }
  if (content.includes('建议') || content.includes('推荐') || content.includes('应该') || content.includes('可以')) {
    return 'suggestion';
  }
  if (content.includes('知识点') || content.includes('概念') || content.includes('定义') || content.includes('原理')) {
    return 'card';
  }
  return 'text';
};

// 检测代码语言
const detectCodeLanguage = (content: string): string => {
  if (content.includes('javascript') || content.includes('js') || content.includes('function') || content.includes('const ') || content.includes('let ')) {
    return 'JavaScript';
  }
  if (content.includes('python') || content.includes('def ') || content.includes('import ') || content.includes('print(')) {
    return 'Python';
  }
  if (content.includes('java') || content.includes('class ') || content.includes('public ') || content.includes('void ')) {
    return 'Java';
  }
  if (content.includes('html') || content.includes('<div>') || content.includes('<script>')) {
    return 'HTML';
  }
  if (content.includes('css') || content.includes('{') || content.includes('}') || content.includes('color:')) {
    return 'CSS';
  }
  return '代码';
};

// 提取知识卡片信息
const extractCardInfo = (content: string) => {
  const lines = content.split('\n');
  let title = '';
  const tags: string[] = [];
  
  // 尝试提取标题（通常是第一行或包含#的行）
  for (const line of lines) {
    if (line.includes('#') || line.length > 10) {
      title = line.replace(/#/g, '').trim();
      break;
    }
  }
  
  // 提取可能的标签
  if (content.includes('算法')) tags.push('算法');
  if (content.includes('数据结构')) tags.push('数据结构');
  if (content.includes('编程')) tags.push('编程');
  if (content.includes('计算机')) tags.push('计算机科学');
  
  return {
    title: title || '知识点',
    tags: tags.length > 0 ? tags : ['学习', '知识']
  };
};

// 发送快捷问题
const sendQuickQuestion = (question: string) => {
  inputText.value = question;
  sendMessage();
};

// 清空聊天
const clearChat = () => {
  uni.showModal({
    title: '清空聊天',
    content: '确定要清空所有聊天记录吗？',
    success: (res) => {
      if (res.confirm) {
        messages.value = [];
        hasMoreHistory.value = true;
      }
    }
  });
};

// 加载更多历史
const loadMoreHistory = () => {
  if (!hasMoreHistory.value) return;
  
  // 模拟加载历史消息
  const historyMessages: Message[] = [
    {
      id: `history-1`,
      role: 'assistant',
      content: '欢迎使用AI学习助手！你可以问我任何学习相关的问题。',
      time: '昨天 18:30',
      status: 'sent',
      type: 'text'
    },
    {
      id: `history-2`,
      role: 'user',
      content: '请解释一下JavaScript中的原型链',
      time: '昨天 18:35'
    },
    {
      id: `history-3`,
      role: 'assistant',
      content: '原型链是JavaScript实现继承的机制。每个对象都有一个__proto__属性，指向其构造函数的prototype。当访问对象的属性时，如果对象本身没有该属性，就会沿着原型链向上查找。',
      time: '昨天 18:36',
      status: 'sent',
      type: 'text'
    }
  ];
  
  messages.value.unshift(...historyMessages);
  hasMoreHistory.value = false;
};

// 复制消息
const copyMessage = (content: string) => {
  uni.setClipboardData({
    data: content,
    success: () => {
      showCopyTipMessage();
    }
  });
};

// 复制代码
const copyCode = (code: string) => {
  uni.setClipboardData({
    data: code,
    success: () => {
      showCopyTipMessage();
    }
  });
};

// 显示复制成功提示
const showCopyTipMessage = () => {
  showCopyTip.value = true;
  setTimeout(() => {
    showCopyTip.value = false;
  }, 2000);
};

// 消息反馈
const feedbackMessage = (messageId: string, type: 'helpful' | 'notHelpful') => {
  uni.showToast({
    title: type === 'helpful' ? '感谢反馈！' : '我们会改进的！',
    icon: 'none'
  });
};

// 快捷功能 - 学习计划
const showStudyPlan = () => {
  uni.navigateTo({
    url: '/pages/ai/study-plan'
  });
};

// 快捷功能 - 代码解释
const showCodeExplain = () => {
  uni.navigateTo({
    url: '/pages/ai/code-explain'
  });
};

// 快捷功能 - 题目解析
const showQuestionAnalysis = () => {
  uni.navigateTo({
    url: '/pages/ai/question-analysis'
  });
};

// 快捷功能 - 面试辅导
const showInterviewHelp = () => {
  uni.navigateTo({
    url: '/pages/ai/interview-help'
  });
};

// 处理输入
const handleInput = () => {
  // 可以在这里添加输入处理逻辑
};

// 格式化时间
const formatTime = (date: Date): string => {
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
};

// 返回上一页
const goBack = () => {
  uni.navigateBack();
};

// 页面加载时执行
onMounted(() => {
  console.log('AI学习助手页面加载完成');
});
</script>

<style scoped>
.ai-assistant-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f5f7fa;
}

/* 顶部导航栏 */
.top-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 50px;
  background-color: #fff;
  padding: 0 16px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.nav-title {
  font-size: 17px;
  font-weight: bold;
  color: #333;
}

.back-btn,
.clear-btn {
  color: #1890ff;
  font-size: 15px;
}

/* 助手信息 */
.assistant-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background-color: #fff;
  margin-bottom: 12px;
}

.avatar-container {
  position: relative;
}

.avatar-text {
  font-size: 24px;
}

.status-indicator {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: #d9d9d9;
  border: 2px solid #fff;
}

.status-indicator.online {
  background-color: #52c41a;
}

.assistant-details {
  flex: 1;
}

.assistant-name {
  display: block;
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
}

.assistant-status {
  display: block;
  font-size: 12px;
  color: #666;
}

/* 聊天容器 */
.chat-container {
  flex: 1;
  padding: 0 16px 16px;
}

.history-tip {
  text-align: center;
  padding: 12px;
  margin-bottom: 12px;
  background-color: #e6f7ff;
  color: #1890ff;
  border-radius: 8px;
  font-size: 14px;
}

/* 欢迎消息 */
.welcome-message {
  text-align: center;
  padding: 20px;
}

.welcome-text {
  display: block;
  font-size: 16px;
  color: #666;
  margin-bottom: 20px;
}

.quick-questions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.quick-question {
  padding: 12px 16px;
  background-color: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  font-size: 14px;
  color: #333;
  text-align: left;
  cursor: pointer;
}

.quick-question:active {
  background-color: #f5f5f5;
}

/* 消息列表 */
.message-item {
  display: flex;
  margin-bottom: 16px;
  align-items: flex-start;
}

.user-message {
  flex-direction: row-reverse;
}

.ai-message {
  flex-direction: row;
}

.message-avatar {
  flex-shrink: 0;
  margin: 0 12px;
}

.message-avatar .avatar-text {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
}

.message-content {
  max-width: 70%;
  position: relative;
}

.user-message .message-content {
  text-align: right;
  background-color: #1890ff;
  color: #fff;
  border-radius: 18px 18px 4px 18px;
  padding: 12px 16px;
}

.ai-message .message-content {
  text-align: left;
  background-color: #fff;
  color: #333;
  border-radius: 18px 18px 18px 4px;
  padding: 12px 16px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.message-text {
  display: block;
  font-size: 15px;
  line-height: 1.6;
  word-break: break-all;
}

.user-message .message-text {
  color: #fff;
}

.message-time {
  display: block;
  font-size: 12px;
  color: #999;
  margin-top: 8px;
}

.user-message .message-time {
  color: rgba(255, 255, 255, 0.8);
}

/* 加载动画 */
.loading-indicator {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.loading-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  background-color: #999;
  border-radius: 50%;
  animation: loading 1.4s infinite ease-in-out both;
}

.loading-dot:nth-child(1) {
  animation-delay: -0.32s;
}

.loading-dot:nth-child(2) {
  animation-delay: -0.16s;
}

@keyframes loading {
  0%, 80%, 100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
  }
}

/* 代码块 */
.code-block {
  background-color: #f5f5f5;
  border-radius: 8px;
  margin: 12px 0;
  overflow: hidden;
}

.code-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background-color: #e8e8e8;
  font-size: 12px;
}

.code-language {
  color: #666;
}

.copy-btn {
  color: #1890ff;
  cursor: pointer;
}

.code-content {
  display: block;
  padding: 12px;
  font-family: monospace;
  font-size: 14px;
  color: #333;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-all;
}

/* 知识卡片 */
.knowledge-card {
  background-color: #e6f7ff;
  border-radius: 8px;
  padding: 16px;
  margin: 12px 0;
}

.card-title {
  display: block;
  font-size: 16px;
  font-weight: bold;
  color: #1890ff;
  margin-bottom: 12px;
}

.card-content {
  display: block;
  font-size: 14px;
  color: #333;
  line-height: 1.6;
  margin-bottom: 12px;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.card-tag {
  padding: 4px 12px;
  background-color: #1890ff;
  color: #fff;
  border-radius: 12px;
  font-size: 12px;
}

/* 学习建议卡片 */
.suggestion-card {
  background-color: #f6ffed;
  border: 1px solid #b7eb8f;
  border-radius: 8px;
  padding: 16px;
  margin: 12px 0;
}

.suggestion-title {
  display: block;
  font-size: 16px;
  font-weight: bold;
  color: #52c41a;
  margin-bottom: 12px;
}

.suggestion-content {
  display: block;
  font-size: 14px;
  color: #333;
  line-height: 1.6;
}

/* 消息操作 */
.message-actions {
  display: flex;
  gap: 16px;
  margin-top: 8px;
}

.action-btn {
  font-size: 12px;
  color: #1890ff;
  cursor: pointer;
}

/* 输入区域 */
.input-container {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  padding: 16px;
  background-color: #fff;
  border-top: 1px solid #e8e8e8;
}

.input-wrapper {
  flex: 1;
  position: relative;
  background-color: #f5f5f5;
  border-radius: 20px;
  padding: 8px 16px;
  max-height: 120px;
}

.input-textarea {
  width: 100%;
  min-height: 28px;
  max-height: 80px;
  font-size: 15px;
  color: #333;
  background-color: transparent;
  border: none;
  outline: none;
  resize: none;
}

.input-textarea::placeholder {
  color: #999;
}

.input-count {
  position: absolute;
  bottom: 8px;
  right: 16px;
  font-size: 12px;
  color: #999;
}

.send-btn {
  padding: 8px 20px;
  font-size: 15px;
  background-color: #1890ff;
  color: #fff;
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.send-btn:disabled {
  background-color: #d9d9d9;
  color: #fff;
}

/* 快捷功能 */
.quick-features {
  display: flex;
  justify-content: space-around;
  padding: 16px;
  background-color: #fff;
  border-top: 1px solid #e8e8e8;
}

.feature-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.feature-icon {
  font-size: 24px;
}

.feature-text {
  font-size: 12px;
  color: #666;
}

/* 复制成功提示 */
.copy-tip {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: rgba(0, 0, 0, 0.7);
  color: #fff;
  padding: 12px 20px;
  border-radius: 4px;
  font-size: 14px;
  z-index: 9999;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .message-content {
    max-width: 80%;
  }
  
  .quick-features {
    flex-wrap: wrap;
    gap: 16px;
  }
  
  .feature-item {
    flex: 1 1 calc(50% - 16px);
  }
}
</style>
