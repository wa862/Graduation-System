<template>
  <view class="code-explain-container">
    <!-- 顶部导航栏 -->
    <view class="top-nav">
      <view class="nav-left">
        <text class="back-btn" @click="goBack">← 返回</text>
      </view>
      <view class="nav-title">代码解释</view>
      <view class="nav-right">
        <text class="history-btn" @click="showHistory">历史</text>
      </view>
    </view>
    
    <!-- 主要内容区域 -->
    <view class="main-content">
      <!-- 左侧输入区域 -->
      <view class="input-section">
        <!-- 语言选择器 -->
        <view class="language-selector">
          <picker class="language-picker" @change="handleLanguageChange" :value="selectedLanguageIndex" :range="languageOptions">
            <view class="picker-display">
              {{ languageOptions[selectedLanguageIndex] }}
              <text class="picker-arrow">▼</text>
            </view>
          </picker>
        </view>
        
        <!-- 代码输入框 -->
        <view class="code-input-wrapper">
          <textarea 
            v-model="codeInput" 
            class="code-textarea"
            placeholder="请输入或粘贴代码..."
            :auto-height="true"
            maxlength="5000"
          ></textarea>
          <text class="code-count">{{ codeInput.length }}/5000</text>
        </view>
        
        <!-- 操作按钮 -->
        <view class="action-buttons">
          <button class="clear-btn" @click="clearCode">清空</button>
          <button class="explain-btn" :disabled="!canExplain || isExplaining" @click="explainCode">
            {{ isExplaining ? '解析中...' : '开始解析' }}
          </button>
        </view>
        
        <!-- 快捷示例 -->
        <view class="quick-examples">
          <text class="section-title">快捷示例</text>
          <view class="example-list">
            <text 
              class="example-item" 
              v-for="(example, index) in quickExamples" 
              :key="index"
              @click="loadExample(index)"
            >
              {{ example.name }}
            </text>
          </view>
        </view>
      </view>
      
      <!-- 右侧结果区域 -->
      <view class="result-section">
        <view class="result-header">
          <text class="result-title">解析结果</text>
          <text class="copy-result-btn" @click="copyResult" v-if="!isExplaining && explanationResult">复制</text>
        </view>
        
        <!-- 结果内容 -->
        <scroll-view class="result-content" scroll-y="true">
          <!-- 空状态 -->
          <view v-if="!explanationResult && !isExplaining" class="empty-result">
            <text class="empty-text">输入代码并点击解析按钮</text>
          </view>
          
          <!-- 加载状态 -->
          <view v-if="isExplaining" class="loading-result">
            <view class="loading-spinner"></view>
            <text class="loading-text">正在分析代码...</text>
          </view>
          
          <!-- 解析结果 -->
          <view v-if="explanationResult && !isExplaining" class="explanation-details">
            <!-- 代码功能总览 -->
            <view class="explanation-section">
              <text class="section-header">📋 代码功能总览</text>
              <text class="section-content">{{ explanationResult.overview }}</text>
            </view>
            
            <!-- 代码结构分析 -->
            <view class="explanation-section">
              <text class="section-header">🏗️ 代码结构分析</text>
              <text class="section-content">{{ explanationResult.structure }}</text>
            </view>
            
            <!-- 关键函数解析 -->
            <view class="explanation-section" v-if="explanationResult.functions && explanationResult.functions.length > 0">
              <text class="section-header">🔍 关键函数解析</text>
              <view class="function-list">
                <view 
                  class="function-item" 
                  v-for="(func, index) in explanationResult.functions" 
                  :key="index"
                  :class="{ expanded: expandedFunctions.includes(index) }"
                >
                  <view class="function-header" @click="toggleFunction(index)">
                    <text class="function-name">{{ func.name }}</text>
                    <text class="function-arrow">{{ expandedFunctions.includes(index) ? '▲' : '▼' }}</text>
                  </view>
                  <view class="function-content" v-if="expandedFunctions.includes(index)">
                    <text class="function-desc">{{ func.description }}</text>
                    <text class="function-params" v-if="func.parameters && func.parameters.length > 0">参数: {{ func.parameters.join(', ') }}</text>
                    <text class="function-return" v-if="func.returnValue">返回值: {{ func.returnValue }}</text>
                  </view>
                </view>
              </view>
            </view>
            
            <!-- 代码优化建议 -->
            <view class="explanation-section" v-if="explanationResult.optimizations && explanationResult.optimizations.length > 0">
              <text class="section-header">💡 优化建议</text>
              <view class="optimization-list">
                <view class="optimization-item" v-for="(opt, index) in explanationResult.optimizations" :key="index">
                  <text class="optimization-number">#{{ index + 1 }}</text>
                  <text class="optimization-content">{{ opt }}</text>
                </view>
              </view>
            </view>
            
            <!-- 示例代码 -->
            <view class="explanation-section" v-if="explanationResult.exampleCode">
              <text class="section-header">📝 优化示例</text>
              <view class="example-code-block">
                <view class="code-header">
                  <text class="code-language">{{ languageOptions[selectedLanguageIndex] }}</text>
                  <text class="copy-code-btn" @click="copyExampleCode">复制</text>
                </view>
                <text class="code-content">{{ explanationResult.exampleCode }}</text>
              </view>
            </view>
            
            <!-- 相关知识点 -->
            <view class="explanation-section" v-if="explanationResult.relatedTopics && explanationResult.relatedTopics.length > 0">
              <text class="section-header">🔗 相关知识点</text>
              <view class="topic-list">
                <text class="topic-tag" v-for="(topic, index) in explanationResult.relatedTopics" :key="index">
                  {{ topic }}
                </text>
              </view>
            </view>
          </view>
        </scroll-view>
      </view>
    </view>
    
    <!-- 历史记录弹窗 -->
    <view class="history-modal" v-if="showHistoryModal">
      <view class="modal-content">
        <view class="modal-header">
          <text class="modal-title">历史记录</text>
          <text class="modal-close" @click="closeHistory">×</text>
        </view>
        <view class="modal-body">
          <view 
            class="history-item" 
            v-for="(record, index) in historyRecords" 
            :key="index"
            @click="loadHistoryRecord(index)"
          >
            <text class="history-name">{{ getRecordName(record) }}</text>
            <text class="history-date">{{ formatDate(record.timestamp) }}</text>
          </view>
          <view v-if="historyRecords.length === 0" class="empty-history">
            <text>暂无历史记录</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';

// 类型定义
interface QuickExample {
  name: string;
  languageIndex: number;
  code: string;
}

interface FunctionInfo {
  name: string;
  description: string;
  parameters: string[];
  returnValue: string;
}

interface ExplanationResult {
  overview: string;
  structure: string;
  functions: FunctionInfo[];
  optimizations: string[];
  relatedTopics: string[];
  exampleCode?: string;
}

interface HistoryRecord {
  timestamp: number;
  languageIndex: number;
  code: string;
  result: ExplanationResult;
}

// 响应式数据
const codeInput = ref('');
const selectedLanguageIndex = ref(0);
const isExplaining = ref(false);
const explanationResult = ref<ExplanationResult | null>(null);
const showHistoryModal = ref(false);
const expandedFunctions = ref<number[]>([]);

// 语言选项
const languageOptions = ref([
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 
  'C#', 'PHP', 'Go', 'Ruby', 'Swift', 'Kotlin'
]);

// 快捷示例
// 快捷示例 - 修复模板字符串问题
const quickExamples = ref<QuickExample[]>([
  {
    name: 'JavaScript闭包示例',
    languageIndex: 0,
    code: `function createCounter() {
  let count = 0;
  return {
    increment: function() {
      count++;
      return count;
    },
    decrement: function() {
      count--;
      return count;
    },
    getCount: function() {
      return count;
    }
  };
}

const counter = createCounter();
console.log(counter.increment()); // 1
console.log(counter.increment()); // 2
console.log(counter.decrement()); // 1
console.log(counter.getCount()); // 1`
  },
  {
    name: 'Python快速排序',
    languageIndex: 2,
    code: `def quicksort(arr):
    if len(arr) <= 1:
        return arr
    
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    
    return quicksort(left) + middle + quicksort(right)

# 测试
numbers = [3, 6, 8, 10, 1, 2, 1]
print(quicksort(numbers))`
  },
  {
    name: 'Vue组件示例',
    languageIndex: 0,
    code: `<template>
  <div class="counter">
    <h2>{{ title }}</h2>
    <p>Count: {{ count }}</p>
    <button @click="increment">Increment</button>
    <button @click="decrement">Decrement</button>
  </div>
</template>

<script>
export default {
  props: {
    title: {
      type: String,
      default: 'Counter'
    }
  },
  data() {
    return {
      count: 0
    }
  },
  methods: {
    increment() {
      this.count++;
      this.$emit('countChanged', this.count);
    },
    decrement() {
      if (this.count > 0) {
        this.count--;
        this.$emit('countChanged', this.count);
      }
    }
  }
}
</script>`
  },
  {
    name: 'React Hook示例',
    languageIndex: 0,
    code: `import React, { useState, useEffect } from 'react';

function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setLoading(true);
        const response = await fetch(\`https://api.example.com/users/\${userId}\`);
        if (!response.ok) {
          throw new Error('Failed to fetch user');
        }
        const data = await response.json();
        setUser(data);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [userId]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!user) return <div>No user found</div>;

  return (
    <div className="user-profile">
      <h2>{user.name}</h2>
      <p>Email: {user.email}</p>
      <p>Role: {user.role}</p>
    </div>
  );
}`
  }
]);

// 历史记录（模拟）
const historyRecords = ref<HistoryRecord[]>([
  {
    timestamp: Date.now() - 86400000, // 1天前
    languageIndex: 0,
    code: 'const hello = () => { console.log("Hello World"); }',
    result: { 
      overview: '简单的Hello World函数',
      structure: '这是一个箭头函数',
      functions: [],
      optimizations: [],
      relatedTopics: []
    }
  },
  {
    timestamp: Date.now() - 172800000, // 2天前
    languageIndex: 2,
    code: 'print("Python is awesome")',
    result: { 
      overview: 'Python打印语句',
      structure: '简单的打印语句',
      functions: [],
      optimizations: [],
      relatedTopics: []
    }
  }
]);

// 计算属性
const canExplain = computed(() => {
  return codeInput.value.trim().length > 0 && !isExplaining.value;
});

// 处理语言变化
const handleLanguageChange = (e: any) => {
  selectedLanguageIndex.value = Number(e.detail.value);
};

// 清空代码
const clearCode = () => {
  uni.showModal({
    title: '清空代码',
    content: '确定要清空当前输入的代码吗？',
    success: (res) => {
      if (res.confirm) {
        codeInput.value = '';
        explanationResult.value = null;
        expandedFunctions.value = [];
      }
    }
  });
};

// 解释代码
const explainCode = async () => {
  if (!codeInput.value.trim() || isExplaining.value) return;
  
  isExplaining.value = true;
  explanationResult.value = null;
  expandedFunctions.value = [];
  
  try {
    // 模拟API调用延迟
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // 生成模拟的解析结果
    explanationResult.value = {
      overview: `这段${languageOptions.value[selectedLanguageIndex.value]}代码实现了一个特定的功能逻辑，包含了基本的编程结构和算法思想。`,
      structure: '代码结构清晰，包含了必要的函数定义、变量声明和逻辑控制流程。',
      functions: [
        {
          name: 'mainFunction',
          description: '主要的功能函数，负责协调整个程序的执行流程',
          parameters: ['inputData - 输入数据'],
          returnValue: '处理后的结果'
        }
      ],
      optimizations: [
        '可以考虑添加错误处理机制来提高代码的健壮性',
        '建议优化代码的可读性，添加适当的注释',
        '可以提取重复逻辑为独立的函数，提高代码复用性',
        '考虑使用更高效的算法来提升性能'
      ],
      relatedTopics: [
        '编程基础',
        '算法思维', 
        '代码规范',
        `${languageOptions.value[selectedLanguageIndex.value]}语法`,
        '函数式编程',
        '面向对象编程'
      ],
      exampleCode: `// 优化后的代码示例
function optimizedFunction(input) {
  try {
    // 添加输入验证
    if (!input) {
      throw new Error('输入不能为空');
    }
    
    // 使用更高效的算法
    const result = input
      .filter(item => item.isValid)
      .map(item => item.value)
      .reduce((sum, value) => sum + value, 0);
    
    return result;
  } catch (error) {
    console.error('处理失败:', error);
    return null;
  }
}`
    };
    
    // 保存到历史记录
    saveToHistory();
    
  } catch (error) {
    console.error('代码解释失败:', error);
    explanationResult.value = {
      overview: '解释失败，请检查网络连接后重试',
      structure: '',
      functions: [],
      optimizations: [],
      relatedTopics: []
    };
    uni.showToast({
      title: '解释失败',
      icon: 'none'
    });
  } finally {
    isExplaining.value = false;
  }
};

// 切换函数展开状态
const toggleFunction = (index: number) => {
  const funcIndex = expandedFunctions.value.indexOf(index);
  if (funcIndex > -1) {
    expandedFunctions.value.splice(funcIndex, 1);
  } else {
    expandedFunctions.value.push(index);
  }
};

// 加载示例代码
const loadExample = (index: number) => {
  const example = quickExamples.value[index];
  codeInput.value = example.code;
  selectedLanguageIndex.value = example.languageIndex;
  explanationResult.value = null;
  expandedFunctions.value = [];
};

// 复制结果
const copyResult = () => {
  if (!explanationResult.value) return;
  
  const textToCopy = `【代码功能总览】\n${explanationResult.value.overview}\n\n` +
                    `【代码结构分析】\n${explanationResult.value.structure}\n\n` +
                    (explanationResult.value.optimizations && explanationResult.value.optimizations.length > 0 ? 
                     `【优化建议】\n${explanationResult.value.optimizations.join('\n')}\n\n` : '');
  
  uni.setClipboardData({
    data: textToCopy,
    success: () => {
      uni.showToast({
        title: '复制成功',
        icon: 'success'
      });
    }
  });
};

// 复制示例代码
const copyExampleCode = () => {
  if (!explanationResult.value?.exampleCode) return;
  
  uni.setClipboardData({
    data: explanationResult.value.exampleCode,
    success: () => {
      uni.showToast({
        title: '复制成功',
        icon: 'success'
      });
    }
  });
};

// 保存到历史记录
const saveToHistory = () => {
  if (!explanationResult.value) return;
  
  const newRecord: HistoryRecord = {
    timestamp: Date.now(),
    languageIndex: selectedLanguageIndex.value,
    code: codeInput.value,
    result: explanationResult.value
  };
  
  historyRecords.value.unshift(newRecord);
  
  // 限制历史记录数量
  if (historyRecords.value.length > 10) {
    historyRecords.value = historyRecords.value.slice(0, 10);
  }
};

// 显示历史记录
const showHistory = () => {
  showHistoryModal.value = true;
};

// 关闭历史记录
const closeHistory = () => {
  showHistoryModal.value = false;
};

// 获取记录名称
const getRecordName = (record: HistoryRecord) => {
  if (record.result?.overview) {
    return record.result.overview.length > 20 
      ? record.result.overview.substring(0, 20) + '...' 
      : record.result.overview;
  }
  return `${languageOptions.value[record.languageIndex]}代码`;
};

// 格式化日期
const formatDate = (timestamp: number) => {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  
  if (diff < 3600000) { // 小于1小时
    return `${Math.floor(diff / 60000)}分钟前`;
  } else if (diff < 86400000) { // 小于1天
    return `${Math.floor(diff / 3600000)}小时前`;
  } else if (diff < 604800000) { // 小于7天
    return `${Math.floor(diff / 86400000)}天前`;
  } else {
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  }
};

// 加载历史记录
const loadHistoryRecord = (index: number) => {
  const record = historyRecords.value[index];
  codeInput.value = record.code;
  selectedLanguageIndex.value = record.languageIndex;
  explanationResult.value = record.result;
  showHistoryModal.value = false;
};

// 返回上一页
const goBack = () => {
  uni.navigateBack();
};

// 页面加载时执行
onMounted(() => {
  console.log('代码解释页面加载完成');
});
</script>

<style scoped>
.code-explain-container {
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
  position: relative;
  z-index: 100;
}

.nav-title {
  font-size: 17px;
  font-weight: bold;
  color: #333;
}

.back-btn,
.history-btn {
  color: #1890ff;
  font-size: 15px;
  padding: 8px 0;
}

/* 主要内容区域 */
.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
  position: relative;
}

/* 左侧输入区域 */
.input-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 16px;
  background-color: #fff;
  border-right: 1px solid #e8e8e8;
  min-width: 0;
}

/* 语言选择器 */
.language-selector {
  margin-bottom: 16px;
  flex-shrink: 0;
}

.language-picker {
  display: block;
}

.picker-display {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background-color: #f5f5f5;
  border-radius: 8px;
  font-size: 15px;
  color: #333;
  min-height: 44px;
  box-sizing: border-box;
}

.picker-arrow {
  color: #999;
  font-size: 12px;
}

/* 代码输入框 */
.code-input-wrapper {
  flex: 1;
  position: relative;
  background-color: #f5f5f5;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
  min-height: 200px;
  display: flex;
  flex-direction: column;
}

.code-textarea {
  width: 100%;
  flex: 1;
  font-family: 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.5;
  color: #333;
  background-color: transparent;
  border: none;
  outline: none;
  resize: none;
  white-space: pre-wrap;
  word-break: break-all;
  min-height: 120px;
}

.code-textarea::placeholder {
  color: #999;
}

.code-count {
  position: absolute;
  bottom: 8px;
  right: 16px;
  font-size: 12px;
  color: #999;
  background-color: rgba(255, 255, 255, 0.8);
  padding: 2px 6px;
  border-radius: 4px;
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
  flex-shrink: 0;
}

.clear-btn,
.explain-btn {
  flex: 1;
  padding: 12px;
  font-size: 15px;
  border-radius: 8px;
  border: none;
  min-height: 44px;
}

.clear-btn {
  background-color: #fff;
  color: #666;
  border: 1px solid #d9d9d9;
}

.clear-btn:active {
  background-color: #f0f0f0;
}

.explain-btn {
  background-color: #1890ff;
  color: #fff;
}

.explain-btn:active {
  background-color: #096dd9;
}

.explain-btn:disabled {
  background-color: #d9d9d9;
  color: #fff;
}

/* 快捷示例 */
.quick-examples {
  border-top: 1px solid #e8e8e8;
  padding-top: 16px;
  flex-shrink: 0;
}

.section-title {
  display: block;
  font-size: 15px;
  font-weight: bold;
  color: #333;
  margin-bottom: 12px;
}

.example-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.example-item {
  padding: 12px 16px;
  background-color: #f5f5f5;
  border-radius: 8px;
  font-size: 14px;
  color: #333;
  transition: background-color 0.2s;
  cursor: pointer;
}

.example-item:active {
  background-color: #e8e8e8;
}

/* 右侧结果区域 */
.result-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #fff;
  min-width: 0;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #e8e8e8;
  flex-shrink: 0;
}

.result-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.copy-result-btn {
  font-size: 14px;
  color: #1890ff;
  padding: 6px 12px;
}

.copy-result-btn:active {
  opacity: 0.7;
}

/* 结果内容 */
.result-content {
  flex: 1;
  padding: 16px;
}

/* 空状态 */
.empty-result {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #999;
  text-align: center;
}

.empty-text {
  font-size: 15px;
  margin-top: 16px;
}

/* 加载状态 */
.loading-result {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  text-align: center;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #1890ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-text {
  font-size: 15px;
  color: #666;
}

/* 解析结果 */
.explanation-details {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding-bottom: 20px;
}

.explanation-section {
  padding: 16px;
  background-color: #f5f5f5;
  border-radius: 8px;
  border-left: 4px solid #1890ff;
}

.section-header {
  display: block;
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 12px;
  line-height: 1.4;
}

.section-content {
  display: block;
  font-size: 14px;
  color: #666;
  line-height: 1.6;
  text-align: justify;
}

/* 函数列表 */
.function-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.function-item {
  background-color: #fff;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #e8e8e8;
}

.function-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background-color: #e6f7ff;
  cursor: pointer;
  transition: background-color 0.2s;
}

.function-header:active {
  background-color: #d0e8ff;
}

.function-name {
  font-size: 15px;
  font-weight: bold;
  color: #1890ff;
}

.function-arrow {
  color: #999;
  font-size: 12px;
}

.function-content {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  background-color: #fafafa;
}

.function-desc {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
}

.function-params,
.function-return {
  font-size: 13px;
  color: #999;
  font-family: monospace;
}

/* 优化建议 */
.optimization-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.optimization-item {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.optimization-number {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  background-color: #1890ff;
  color: #fff;
  border-radius: 50%;
  text-align: center;
  line-height: 1;
  font-size: 12px;
  flex-shrink: 0;
  margin-top: 2px;
}

.optimization-content {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
  flex: 1;
}

/* 示例代码块 */
.example-code-block {
  background-color: #282c34;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #434853;
}

.code-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  background-color: #21252b;
  border-bottom: 1px solid #434853;
}

.code-language {
  font-size: 12px;
  color: #abb2bf;
  font-family: monospace;
}

.copy-code-btn {
  font-size: 12px;
  color: #61afef;
  padding: 4px 8px;
  background-color: rgba(97, 175, 239, 0.1);
  border-radius: 4px;
}

.copy-code-btn:active {
  background-color: rgba(97, 175, 239, 0.2);
}

.code-content {
  display: block;
  padding: 16px;
  font-family: 'Courier New', monospace;
  font-size: 13px;
  color: #abb2bf;
  white-space: pre-wrap;
  word-break: break-all;
  line-height: 1.5;
  overflow-x: auto;
}

/* 相关知识点 */
.topic-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.topic-tag {
  padding: 6px 12px;
  background-color: #e6f7ff;
  color: #1890ff;
  border-radius: 16px;
  font-size: 13px;
  border: 1px solid #91d5ff;
}

/* 历史记录弹窗 */
.history-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-content {
  width: 100%;
  max-width: 400px;
  max-height: 70vh;
  background-color: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  background-color: #fafafa;
}

.modal-title {
  font-size: 17px;
  font-weight: bold;
  color: #333;
}

.modal-close {
  font-size: 24px;
  color: #999;
  padding: 4px 8px;
  line-height: 1;
}

.modal-close:active {
  background-color: #f0f0f0;
  border-radius: 4px;
}

.modal-body {
  padding: 16px;
  max-height: 50vh;
  overflow-y: auto;
}

.history-item {
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background-color 0.2s;
}

.history-item:active {
  background-color: #f5f5f5;
}

.history-item:last-child {
  border-bottom: none;
}

.history-name {
  display: block;
  font-size: 15px;
  color: #333;
  margin-bottom: 4px;
  line-height: 1.4;
}

.history-date {
  display: block;
  font-size: 13px;
  color: #999;
}

.empty-history {
  text-align: center;
  padding: 40px 20px;
  color: #999;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .main-content {
    flex-direction: column;
  }
  
  .input-section {
    border-right: none;
    border-bottom: 1px solid #e8e8e8;
    min-height: 50vh;
  }
  
  .code-input-wrapper {
    min-height: 200px;
  }
  
  .result-section {
    min-height: 40vh;
  }
  
  .modal-content {
    width: 90%;
    max-width: none;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .clear-btn,
  .explain-btn {
    min-height: 48px;
  }
}

/* 小屏幕手机优化 */
@media (max-width: 375px) {
  .top-nav {
    padding: 0 12px;
  }
  
  .input-section,
  .result-content {
    padding: 12px;
  }
  
  .explanation-section {
    padding: 12px;
  }
  
  .section-header {
    font-size: 15px;
  }
  
  .section-content {
    font-size: 13px;
  }
  
  .optimization-item {
    gap: 8px;
  }
  
  .topic-tag {
    font-size: 12px;
    padding: 4px 10px;
  }
}

/* 防止文本溢出 */
.function-name,
.history-name,
.section-header {
  word-break: break-word;
  overflow-wrap: break-word;
}

/* 滚动条样式优化 */
.modal-body::-webkit-scrollbar {
  width: 4px;
}

.modal-body::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 2px;
}

.modal-body::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 2px;
}

.modal-body::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>