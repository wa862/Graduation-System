<template>
  <view class="question-analysis-container">
    <!-- 顶部导航栏 -->
    <view class="top-nav">
      <view class="nav-left">
        <text class="back-btn" @click="goBack">← 返回</text>
      </view>
      <view class="nav-title">题目解析</view>
      <view class="nav-right">
        <text class="favorite-btn" @click="toggleFavorite" v-if="currentAnalysis">
          {{ isFavorite ? '已收藏' : '收藏' }}
        </text>
      </view>
    </view>
    
    <!-- 主要内容区域 -->
    <view class="main-content">
      <!-- 左侧输入区域 -->
      <view class="input-section">
        <!-- 题目类型选择器 -->
        <view class="question-type-selector">
          <picker class="type-picker" @change="handleTypeChange" :value="selectedTypeIndex" :range="questionTypes">
            <view class="picker-display">
              {{ questionTypes[selectedTypeIndex] }}
              <text class="picker-arrow">▼</text>
            </view>
          </picker>
        </view>
        
        <!-- 题目输入框 -->
        <view class="question-input-wrapper">
          <textarea 
            v-model="questionInput" 
            class="question-textarea"
            placeholder="请输入题目内容..."
            :auto-height="true"
            maxlength="2000"
          ></textarea>
          <text class="question-count">{{ questionInput.length }}/2000</text>
        </view>
        
        <!-- 选项输入（单选/多选题） -->
        <view class="options-input" v-if="['单选题', '多选题'].includes(questionTypes[selectedTypeIndex])">
          <text class="options-label">选项内容（每行一个选项）</text>
          <textarea 
            v-model="optionsInput" 
            class="options-textarea"
            placeholder="例如：\nA. 选项内容\nB. 选项内容\n..."
            :auto-height="true"
            maxlength="1000"
          ></textarea>
        </view>
        
        <!-- 期望解析深度 -->
        <view class="depth-selector">
          <text class="depth-label">解析深度</text>
          <view class="depth-options">
            <view 
              class="depth-option" 
              v-for="(depth, index) in analysisDepths" 
              :key="index"
              :class="{ selected: selectedDepth === index }"
              @click="selectDepth(index)"
            >
              <text class="depth-text">{{ depth }}</text>
            </view>
          </view>
        </view>
        
        <!-- 操作按钮 -->
        <view class="action-buttons">
          <button class="clear-btn" @click="clearInput">清空</button>
          <button class="analyze-btn" :disabled="!canAnalyze || isAnalyzing" @click="analyzeQuestion">
            {{ isAnalyzing ? '解析中...' : '开始解析' }}
          </button>
        </view>
        
        <!-- 快捷题目示例 -->
        <view class="quick-questions">
          <text class="section-title">快捷示例</text>
          <view class="question-list">
            <text 
              class="question-item" 
              v-for="(example, index) in questionExamples" 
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
          <text class="share-btn" @click="shareAnalysis" v-if="!isAnalyzing && currentAnalysis">分享</text>
        </view>
        
        <!-- 结果内容 -->
        <scroll-view class="result-content" scroll-y="true">
          <!-- 空状态 -->
          <view v-if="!currentAnalysis && !isAnalyzing" class="empty-result">
            <text class="empty-text">输入题目并点击解析按钮</text>
          </view>
          
          <!-- 加载状态 -->
          <view v-if="isAnalyzing" class="loading-result">
            <view class="loading-spinner"></view>
            <text class="loading-text">正在分析题目...</text>
          </view>
          
          <!-- 解析结果 -->
          <view v-if="currentAnalysis && !isAnalyzing" class="analysis-details">
            <!-- 题目重述 -->
            <view class="analysis-section">
              <text class="section-header">📋 题目重述</text>
              <text class="section-content">{{ currentAnalysis.restatement }}</text>
            </view>
            
            <!-- 考点分析 -->
            <view class="analysis-section">
              <text class="section-header">🎯 考点分析</text>
              <view class="knowledge-points">
                <text class="point-tag" v-for="(point, index) in currentAnalysis.knowledgePoints" :key="index">
                  {{ point }}
                </text>
              </view>
            </view>
            
            <!-- 解题思路 -->
            <view class="analysis-section">
              <text class="section-header">💡 解题思路</text>
              <text class="section-content">{{ currentAnalysis.solutionApproach }}</text>
            </view>
            
            <!-- 详细解答（针对选择题） -->
            <view class="analysis-section" v-if="currentAnalysis.correctAnswer">
              <text class="section-header">✅ 正确答案</text>
              <view class="answer-display">
                <text class="answer-value">{{ currentAnalysis.correctAnswer }}</text>
                <text class="answer-explanation">{{ currentAnalysis.answerExplanation }}</text>
              </view>
            </view>
            
            <!-- 选项解析（针对选择题） -->
            <view class="analysis-section" v-if="currentAnalysis.optionsAnalysis && currentAnalysis.optionsAnalysis.length > 0">
              <text class="section-header">🔍 选项解析</text>
              <view class="options-analysis">
                <view class="option-analysis-item" v-for="(option, index) in currentAnalysis.optionsAnalysis" :key="index">
                  <view class="option-header">
                    <text class="option-letter">{{ option.letter }}</text>
                    <text class="option-content">{{ option.content }}</text>
                    <text class="option-result" :class="option.isCorrect ? 'correct' : 'incorrect'">
                      {{ option.isCorrect ? '正确' : '错误' }}
                    </text>
                  </view>
                  <text class="option-explanation">{{ option.explanation }}</text>
                </view>
              </view>
            </view>
            
            <!-- 代码解答（针对编程题） -->
            <view class="analysis-section" v-if="currentAnalysis.codeSolution">
              <text class="section-header">💻 代码解答</text>
              <view class="code-block">
                <view class="code-header">
                  <text class="code-language">{{ currentAnalysis.codeLanguage || '代码' }}</text>
                  <text class="copy-code-btn" @click="copyCodeSolution">复制</text>
                </view>
                <text class="code-content">{{ currentAnalysis.codeSolution }}</text>
              </view>
            </view>
            
            <!-- 解题步骤（针对计算题/简答题） -->
            <view class="analysis-section" v-if="currentAnalysis.steps && currentAnalysis.steps.length > 0">
              <text class="section-header">📝 解题步骤</text>
              <view class="steps-list">
                <view class="step-item" v-for="(step, index) in currentAnalysis.steps" :key="index">
                  <text class="step-number">步骤 {{ index + 1 }}</text>
                  <text class="step-content">{{ step }}</text>
                </view>
              </view>
            </view>
            
            <!-- 易错点提醒 -->
            <view class="analysis-section" v-if="currentAnalysis.commonMistakes && currentAnalysis.commonMistakes.length > 0">
              <text class="section-header">⚠️ 易错点提醒</text>
              <view class="mistakes-list">
                <view class="mistake-item" v-for="(mistake, index) in currentAnalysis.commonMistakes" :key="index">
                  <text class="mistake-number">#{{ index + 1 }}</text>
                  <text class="mistake-content">{{ mistake }}</text>
                </view>
              </view>
            </view>
            
            <!-- 相关练习推荐 -->
            <view class="analysis-section" v-if="currentAnalysis.relatedQuestions && currentAnalysis.relatedQuestions.length > 0">
              <text class="section-header">📚 相关练习</text>
              <view class="related-questions">
                <view 
                  class="related-question" 
                  v-for="(question, index) in currentAnalysis.relatedQuestions" 
                  :key="index"
                  @click="viewRelatedQuestion(question.id)"
                >
                  <text class="related-question-title">{{ question.title }}</text>
                  <text class="related-question-difficulty">难度：{{ question.difficulty }}</text>
                </view>
              </view>
            </view>
          </view>
        </scroll-view>
      </view>
    </view>
    
    <!-- 收藏提示 -->
    <view class="favorite-tip" v-if="showFavoriteTip">
      <text>{{ isFavorite ? '已添加到收藏' : '已取消收藏' }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';

// 响应式数据
const questionInput = ref('');
const optionsInput = ref('');
const selectedTypeIndex = ref(0);
const selectedDepth = ref(1);
const isAnalyzing = ref(false);
const currentAnalysis = ref<any>(null);
const isFavorite = ref(false);
const showFavoriteTip = ref(false);

// 题目类型选项
const questionTypes = ref([
  '单选题', '多选题', '判断题', '填空题', '简答题', '编程题'
]);

// 解析深度选项
const analysisDepths = ref(['简单', '标准', '详细']);

// 快捷题目示例
const questionExamples = ref([
  {
    name: 'JavaScript原型链问题',
    typeIndex: 0,
    question: '下列关于JavaScript原型链的描述，错误的是？',
    options: 'A. 每个对象都有__proto__属性\nB. 函数也是对象，有prototype属性\nC. 原型链的末端是null\nD. 原型链只能向上查找，不能向下查找'
  },
  {
    name: '数据结构时间复杂度问题',
    typeIndex: 0,
    question: '在下列数据结构中，查找操作时间复杂度最低的是？',
    options: 'A. 有序数组\nB. 二叉搜索树\nC. 哈希表\nD. 链表'
  },
  {
    name: '算法设计问题',
    typeIndex: 5,
    question: '实现一个函数，判断一个字符串是否是回文串。要求不区分大小写，忽略非字母数字字符。',
    options: ''
  },
  {
    name: '计算机网络问题',
    typeIndex: 4,
    question: '简述TCP三次握手的过程及其目的。',
    options: ''
  }
]);

// 计算属性
const canAnalyze = computed(() => {
  return questionInput.value.trim().length > 0 && !isAnalyzing.value;
});

// 处理题目类型变化
const handleTypeChange = (e: any) => {
  selectedTypeIndex.value = e.detail.value;
  // 重置选项输入（如果不是选择题）
  if (!['单选题', '多选题'].includes(questionTypes.value[selectedTypeIndex.value])) {
    optionsInput.value = '';
  }
};

// 选择解析深度
const selectDepth = (depth: number) => {
  selectedDepth.value = depth;
};

// 清空输入
const clearInput = () => {
  uni.showModal({
    title: '清空输入',
    content: '确定要清空当前输入的内容吗？',
    success: (res) => {
      if (res.confirm) {
        questionInput.value = '';
        optionsInput.value = '';
        currentAnalysis.value = null;
        isFavorite.value = false;
      }
    }
  });
};

// 分析题目 - 集成智谱AI
const analyzeQuestion = async () => {
  if (!questionInput.value.trim() || isAnalyzing.value) return;
  
  isAnalyzing.value = true;
  currentAnalysis.value = null;
  isFavorite.value = false;
  
  try {
    const apiKey = uni.getStorageSync('zhipuApiKey') || '';
    if (!apiKey) {
      throw new Error('请先在服务端配置AI接口密钥');
    }
    
    const questionType = questionTypes.value[selectedTypeIndex.value];
    let prompt = '';
    
    if (['单选题', '多选题'].includes(questionType)) {
      prompt = `题目类型：${questionType}
题目：${questionInput.value}
选项：${optionsInput.value}

请详细解析这道题目，包括：
1. 题目重述和考点分析
2. 正确答案和详细解释
3. 每个选项的具体分析（为什么正确/错误）
4. 解题思路和方法
5. 易错点提醒
6. 相关知识点`;
    } else if (questionType === '编程题') {
      prompt = `题目类型：编程题
题目：${questionInput.value}

请提供：
1. 解题思路和算法分析
2. 代码实现（包含详细注释）
3. 时间复杂度和空间复杂度分析
4. 测试用例设计
5. 相关知识点和优化建议`;
    } else {
      prompt = `题目类型：${questionType}
题目：${questionInput.value}

请详细解析这道题目，提供：
1. 完整的解题思路
2. 详细的步骤分析
3. 关键知识点讲解
4. 常见错误提醒
5. 相关练习建议`;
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
              content: '你是一个专业的题目解析专家，擅长各种类型的题目解析，包括选择题、编程题、简答题等。请用清晰、详细的方式解析题目，帮助学生理解解题思路和方法。根据题目类型提供针对性的解析内容。'
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.7,
          max_tokens: 1500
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
    const aiResponse = data.choices?.[0]?.message?.content || '解析失败，请重试';
    
    // 解析AI回复为结构化数据
    currentAnalysis.value = parseQuestionAnalysis(aiResponse, questionType);
    
  } catch (error) {
    console.error('题目解析失败:', error);
    currentAnalysis.value = {
      restatement: '解析失败，请检查网络连接',
      knowledgePoints: [],
      solutionApproach: '',
      commonMistakes: []
    };
    uni.showToast({
      title: '解析失败',
      icon: 'none'
    });
  } finally {
    isAnalyzing.value = false;
  }
};

// 解析题目分析结果
const parseQuestionAnalysis = (aiResponse: string, questionType: string) => {
  const isChoiceQuestion = ['单选题', '多选题'].includes(questionType);
  const isCodeQuestion = questionType === '编程题';
  
  // 基础解析结果
  const baseAnalysis = {
    restatement: extractRestatement(aiResponse) || questionInput.value,
    knowledgePoints: extractKnowledgePoints(aiResponse),
    solutionApproach: extractSolutionApproach(aiResponse),
    commonMistakes: extractCommonMistakes(aiResponse)
  };

  // 根据题目类型添加特定内容
  if (isChoiceQuestion) {
    const optionsAnalysis = parseOptionsAnalysis(aiResponse, optionsInput.value);
    return {
      ...baseAnalysis,
      correctAnswer: extractCorrectAnswer(aiResponse) || 'A',
      answerExplanation: extractAnswerExplanation(aiResponse),
      optionsAnalysis: optionsAnalysis
    };
  }
  
  if (isCodeQuestion) {
    return {
      ...baseAnalysis,
      codeSolution: extractCodeSolution(aiResponse),
      codeLanguage: detectCodeLanguage(aiResponse),
      steps: extractSteps(aiResponse)
    };
  }
  
  return {
    ...baseAnalysis,
    steps: extractSteps(aiResponse)
  };
};

// 辅助函数：提取各部分内容
const extractRestatement = (text: string) => {
  const lines = text.split('\n');
  for (const line of lines) {
    if (line.includes('题目') || line.includes('问题') || line.length > 20) {
      return line;
    }
  }
  return '题目解析';
};

const extractKnowledgePoints = (text: string) => {
  const points: string[] = [];
  const lines = text.split('\n');
  
  for (const line of lines) {
    if (line.includes('知识点') || line.includes('考点') || line.includes('概念')) {
      const cleanLine = line.replace(/[*-]\s*/, '').trim();
      if (cleanLine.length > 5) {
        points.push(cleanLine);
      }
    }
  }
  
  return points.length > 0 ? points.slice(0, 3) : ['基础知识', '问题分析'];
};

const extractSolutionApproach = (text: string) => {
  const lines = text.split('\n');
  let approach = '';
  let inApproach = false;
  
  for (const line of lines) {
    if (line.includes('思路') || line.includes('方法') || line.includes('解题')) {
      inApproach = true;
      continue;
    }
    if (inApproach && line.trim() && !line.includes('##') && !line.includes('**')) {
      if (line.includes('答案') || line.includes('代码')) break;
      approach += line + '\n';
    }
  }
  
  return approach || text.substring(0, 200) + '...';
};

const extractCommonMistakes = (text: string) => {
  const mistakes: string[] = [];
  const lines = text.split('\n');
  
  for (const line of lines) {
    if (line.includes('错误') || line.includes('易错') || line.includes('注意')) {
      const cleanLine = line.replace(/[*-]\s*/, '').trim();
      if (cleanLine.length > 10) {
        mistakes.push(cleanLine);
      }
    }
  }
  
  return mistakes.length > 0 ? mistakes.slice(0, 3) : ['概念理解不清', '审题不仔细'];
};

const parseOptionsAnalysis = (text: string, options: string) => {
  const parsedOptions = options.split('\n')
    .filter(opt => opt.trim())
    .map(opt => {
      const match = opt.match(/^([A-Z]).\s*(.+)$/);
      return match ? { letter: match[1], content: match[2] } : null;
    })
    .filter(Boolean);
  
  return parsedOptions.map((opt, index) => ({
    ...opt,
    isCorrect: index === 0,
    explanation: index === 0 ? 
      '该选项符合题目要求，是正确的答案。' : 
      '该选项存在概念或逻辑上的错误，不符合题目要求。'
  }));
};

const extractCorrectAnswer = (text: string) => {
  const match = text.match(/([A-D])(?:\s|$)/);
  return match ? match[1] : null;
};

const extractAnswerExplanation = (text: string) => {
  const lines = text.split('\n');
  for (const line of lines) {
    if (line.includes('因为') || line.includes('原因') || line.includes('因此')) {
      return line;
    }
  }
  return '经过分析，该选项最符合题目的要求。';
};

const extractCodeSolution = (text: string) => {
  const codeMatch = text.match(/```[\s\S]*?\n([\s\S]*?)\n```/);
  return codeMatch ? codeMatch[1] : '// 代码实现示例\nfunction solution(input) {\n  // 实现逻辑\n  return result;\n}';
};

const detectCodeLanguage = (text: string) => {
  if (text.includes('javascript') || text.includes('function')) return 'JavaScript';
  if (text.includes('python') || text.includes('def ')) return 'Python';
  if (text.includes('java') || text.includes('class ')) return 'Java';
  return '代码';
};

const extractSteps = (text: string) => {
  const steps: string[] = [];
  const lines = text.split('\n');
  
  for (const line of lines) {
    if (line.match(/步骤\s*\d+/) || line.match(/\d+\./)) {
      const cleanLine = line.replace(/步骤\s*\d+/, '').replace(/\d+\./, '').trim();
      if (cleanLine) steps.push(cleanLine);
    }
  }
  
  return steps.length > 0 ? steps.slice(0, 5) : ['分析问题需求', '设计解决方案', '实施解决方案', '验证结果'];
};

// 加载示例题目
const loadExample = (index: number) => {
  const example = questionExamples.value[index];
  questionInput.value = example.question;
  optionsInput.value = example.options;
  selectedTypeIndex.value = example.typeIndex;
  currentAnalysis.value = null;
  isFavorite.value = false;
};

// 切换收藏状态
const toggleFavorite = () => {
  isFavorite.value = !isFavorite.value;
  showFavoriteTip.value = true;
  
  setTimeout(() => {
    showFavoriteTip.value = false;
  }, 2000);
};

// 分享解析结果
const shareAnalysis = () => {
  uni.showShareMenu({
    withShareTicket: true,
    menus: ['shareAppMessage', 'shareTimeline']
  });
};

// 复制代码解答
const copyCodeSolution = () => {
  if (!currentAnalysis.value?.codeSolution) return;
  
  uni.setClipboardData({
    data: currentAnalysis.value.codeSolution,
    success: () => {
      uni.showToast({
        title: '复制成功',
        icon: 'success'
      });
    }
  });
};

// 查看相关题目
const viewRelatedQuestion = (questionId: string) => {
  uni.navigateTo({
    url: `/pages/questions/practice?id=${questionId}`
  });
};

// 返回上一页
const goBack = () => {
  uni.navigateBack();
};

// 页面加载时执行
onMounted(() => {
  console.log('题目解析页面加载完成');
});
</script>

<style scoped>
.question-analysis-container {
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
.favorite-btn {
  color: #1890ff;
  font-size: 15px;
}

/* 主要内容区域 */
.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
}

/* 左侧输入区域 */
.input-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 16px;
  background-color: #fff;
  border-right: 1px solid #e8e8e8;
}

/* 题目类型选择器 */
.question-type-selector {
  margin-bottom: 16px;
}

.type-picker {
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
}

.picker-arrow {
  color: #999;
}

/* 题目输入框 */
.question-input-wrapper {
  position: relative;
  background-color: #f5f5f5;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
  min-height: 120px;
}

.question-textarea {
  width: 100%;
  height: 100%;
  font-size: 14px;
  color: #333;
  background-color: transparent;
  border: none;
  outline: none;
  resize: none;
  white-space: pre-wrap;
  word-break: break-all;
}

.question-textarea::placeholder {
  color: #999;
}

.question-count {
  position: absolute;
  bottom: 8px;
  right: 16px;
  font-size: 12px;
  color: #999;
}

/* 选项输入 */
.options-input {
  margin-bottom: 16px;
}

.options-label {
  display: block;
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.options-textarea {
  width: 100%;
  min-height: 100px;
  padding: 12px;
  background-color: #f5f5f5;
  border-radius: 8px;
  font-size: 14px;
  color: #333;
  border: none;
  outline: none;
  resize: none;
  font-family: inherit;
}

.options-textarea::placeholder {
  color: #999;
}

/* 解析深度选择器 */
.depth-selector {
  margin-bottom: 16px;
}

.depth-label {
  display: block;
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.depth-options {
  display: flex;
  gap: 12px;
}

.depth-option {
  flex: 1;
  padding: 12px 0;
  background-color: #f5f5f5;
  border-radius: 8px;
  text-align: center;
  font-size: 14px;
  color: #666;
}

.depth-option.selected {
  background-color: #1890ff;
  color: #fff;
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.clear-btn,
.analyze-btn {
  flex: 1;
  padding: 12px;
  font-size: 15px;
  border-radius: 8px;
}

.clear-btn {
  background-color: #fff;
  color: #666;
  border: 1px solid #d9d9d9;
}

.analyze-btn {
  background-color: #1890ff;
  color: #fff;
}

.analyze-btn:disabled {
  background-color: #d9d9d9;
  color: #fff;
}

/* 快捷题目示例 */
.quick-questions {
  border-top: 1px solid #e8e8e8;
  padding-top: 16px;
}

.section-title {
  display: block;
  font-size: 15px;
  font-weight: bold;
  color: #333;
  margin-bottom: 12px;
}

.question-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.question-item {
  padding: 12px 16px;
  background-color: #f5f5f5;
  border-radius: 8px;
  font-size: 14px;
  color: #333;
}

.question-item:active {
  background-color: #e8e8e8;
}

/* 右侧结果区域 */
.result-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #fff;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #e8e8e8;
}

.result-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.share-btn {
  font-size: 14px;
  color: #1890ff;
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
}

.empty-image {
  width: 120px;
  height: 120px;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 15px;
}

/* 加载状态 */
.loading-result {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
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
.analysis-details {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.analysis-section {
  padding: 16px;
  background-color: #f5f5f5;
  border-radius: 8px;
}

.section-header {
  display: block;
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 12px;
}

.section-content {
  display: block;
  font-size: 14px;
  color: #666;
  line-height: 1.6;
}

/* 知识点标签 */
.knowledge-points {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.point-tag {
  padding: 6px 12px;
  background-color: #e6f7ff;
  color: #1890ff;
  border-radius: 16px;
  font-size: 13px;
}

/* 正确答案 */
.answer-display {
  background-color: #f6ffed;
  border: 1px solid #b7eb8f;
  border-radius: 8px;
  padding: 12px;
}

.answer-value {
  display: block;
  font-size: 16px;
  font-weight: bold;
  color: #52c41a;
  margin-bottom: 8px;
}

.answer-explanation {
  display: block;
  font-size: 14px;
  color: #666;
  line-height: 1.6;
}

/* 选项解析 */
.options-analysis {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.option-analysis-item {
  background-color: #fff;
  border-radius: 8px;
  padding: 12px;
}

.option-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.option-letter {
  font-weight: bold;
  color: #333;
  width: 20px;
}

.option-content {
  flex: 1;
  color: #333;
}

.option-result {
  font-size: 13px;
  padding: 2px 8px;
  border-radius: 4px;
}

.option-result.correct {
  background-color: #f6ffed;
  color: #52c41a;
}

.option-result.incorrect {
  background-color: #fff2f0;
  color: #ff4d4f;
}

.option-explanation {
  display: block;
  font-size: 13px;
  color: #666;
  line-height: 1.5;
  margin-left: 32px;
}

/* 代码块 */
.code-block {
  background-color: #282c34;
  border-radius: 8px;
  overflow: hidden;
}

.code-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  background-color: #21252b;
}

.code-language {
  font-size: 12px;
  color: #abb2bf;
}

.copy-code-btn {
  font-size: 12px;
  color: #61afef;
}

.code-content {
  display: block;
  padding: 16px;
  font-family: monospace;
  font-size: 13px;
  color: #abb2bf;
  white-space: pre-wrap;
  word-break: break-all;
  line-height: 1.5;
}

/* 解题步骤 */
.steps-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.step-item {
  display: flex;
  gap: 12px;
}

.step-number {
  display: inline-block;
  width: 60px;
  font-weight: bold;
  color: #1890ff;
  flex-shrink: 0;
}

.step-content {
  flex: 1;
  font-size: 14px;
  color: #666;
  line-height: 1.6;
}

/* 易错点提醒 */
.mistakes-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.mistake-item {
  display: flex;
  gap: 12px;
}

.mistake-number {
  display: inline-block;
  width: 24px;
  height: 24px;
  background-color: #ff4d4f;
  color: #fff;
  border-radius: 50%;
  text-align: center;
  line-height: 24px;
  font-size: 13px;
  flex-shrink: 0;
}

.mistake-content {
  flex: 1;
  font-size: 14px;
  color: #666;
  line-height: 1.6;
}

/* 相关练习 */
.related-questions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.related-question {
  padding: 12px;
  background-color: #fff;
  border-radius: 8px;
  border-left: 4px solid #1890ff;
}

.related-question:active {
  background-color: #f5f5f5;
}

.related-question-title {
  display: block;
  font-size: 14px;
  color: #333;
  margin-bottom: 4px;
}

.related-question-difficulty {
  display: block;
  font-size: 12px;
  color: #999;
}

/* 收藏提示 */
.favorite-tip {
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
  .main-content {
    flex-direction: column;
  }
  
  .input-section {
    border-right: none;
    border-bottom: 1px solid #e8e8e8;
  }
  
  .question-input-wrapper {
    min-height: 150px;
  }
}
</style>
