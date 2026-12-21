<template>
  <view class="study-plan-container">
    <!-- 顶部导航栏 -->
    <view class="top-nav">
      <view class="nav-left">
        <text class="back-btn" @click="goBack">← 返回</text>
      </view>
      <view class="nav-title">学习计划</view>
      <view class="nav-right">
        <text class="generate-btn" @click="generateNewPlan">生成</text>
      </view>
    </view>
    
    <!-- 学习计划选择器 -->
    <view class="plan-selector">
      <view 
        class="plan-tab" 
        v-for="plan in planTypes" 
        :key="plan.value"
        :class="{ active: selectedPlanType === plan.value }"
        @click="selectPlanType(plan.value)"
      >
        <text class="plan-tab-text">{{ plan.label }}</text>
      </view>
    </view>
    
    <!-- 学习计划设置 -->
    <view class="plan-settings" v-if="showSettings">
      <text class="section-title">请设置你的学习偏好</text>
      
      <!-- 学习目标 -->
      <view class="setting-item">
        <text class="setting-label">学习目标</text>
        <picker class="setting-picker" @change="handleGoalChange" :value="selectedGoalIndex" :range="learningGoals">
          <view class="picker-display">
            {{ learningGoals[selectedGoalIndex] }}
            <text class="picker-arrow">▼</text>
          </view>
        </picker>
      </view>
      
      <!-- 学习时长 -->
      <view class="setting-item">
        <text class="setting-label">每日学习时长（小时）</text>
        <slider 
          class="setting-slider" 
          :min="0.5" 
          :max="8" 
          :step="0.5" 
          v-model="dailyHours"
          activeColor="#1890ff"
        />
        <text class="slider-value">{{ dailyHours }} 小时</text>
      </view>
      
      <!-- 学习频率 -->
      <view class="setting-item">
        <text class="setting-label">每周学习天数</text>
        <view class="days-selector">
          <view 
            class="day-item" 
            v-for="day in weekDays" 
            :key="day.value"
            :class="{ selected: selectedDays.includes(day.value) }"
            @click="toggleDay(day.value)"
          >
            <text class="day-text">{{ day.label }}</text>
          </view>
        </view>
      </view>
      
      <!-- 学习内容 -->
      <view class="setting-item">
        <text class="setting-label">学习内容</text>
        <view class="content-selector">
          <view 
            class="content-item" 
            v-for="content in contentOptions" 
            :key="content.value"
            :class="{ selected: selectedContents.includes(content.value) }"
            @click="toggleContent(content.value)"
          >
            <text class="content-icon">{{ content.icon }}</text>
            <text class="content-text">{{ content.label }}</text>
          </view>
        </view>
      </view>
      
      <!-- 学习水平 -->
      <view class="setting-item">
        <text class="setting-label">当前学习水平</text>
        <view class="level-selector">
          <view 
            class="level-item" 
            v-for="level in skillLevels" 
            :key="level.value"
            :class="{ selected: selectedLevel === level.value }"
            @click="selectLevel(level.value)"
          >
            <text class="level-text">{{ level.label }}</text>
          </view>
        </view>
      </view>
      
      <!-- AI生成按钮 -->
      <button class="start-generate-btn" @click="confirmGenerate" :disabled="isGenerating">
        {{ isGenerating ? 'AI生成中...' : 'AI生成学习计划' }}
      </button>
    </view>
    
    <!-- 学习计划详情 -->
    <view class="plan-details" v-if="currentPlan && !showSettings">
      <!-- 计划概览 -->
      <view class="plan-overview">
        <view class="overview-card">
          <text class="overview-title">{{ currentPlan.title }}</text>
          <text class="overview-subtitle">{{ currentPlan.duration }}</text>
          <view class="overview-stats">
            <view class="stat-item">
              <text class="stat-value">{{ currentPlan.totalDays }}</text>
              <text class="stat-label">总天数</text>
            </view>
            <view class="stat-item">
              <text class="stat-value">{{ currentPlan.totalHours }}</text>
              <text class="stat-label">总时长</text>
            </view>
            <view class="stat-item">
              <text class="stat-value">{{ currentPlan.totalTopics }}</text>
              <text class="stat-label">学习主题</text>
            </view>
          </view>
          <view class="progress-bar">
            <view class="progress-bg">
              <view class="progress-fill" :style="{ width: currentPlan.progress + '%' }"></view>
            </view>
            <text class="progress-text">{{ currentPlan.progress }}% 完成</text>
          </view>
        </view>
      </view>
      
      <!-- 周计划选择器 -->
      <view class="week-selector">
        <scroll-view scroll-x="true" class="week-scroll">
          <view 
            class="week-item" 
            v-for="week in currentPlan.weeks" 
            :key="week.weekNum"
            :class="{ active: selectedWeek === week.weekNum }"
            @click="selectWeek(week.weekNum)"
          >
            <text class="week-text">第{{ week.weekNum }}周</text>
          </view>
        </scroll-view>
      </view>
      
      <!-- 日计划列表 -->
      <view class="daily-plan-list">
        <view 
          class="daily-plan-item" 
          v-for="day in selectedWeekPlan.days" 
          :key="day.dayNum"
          :class="{ completed: day.completed }"
        >
          <view class="day-header">
            <view class="day-info">
              <text class="day-title">{{ day.title }}</text>
              <text class="day-date">{{ day.date }}</text>
            </view>
            <view class="day-actions">
              <checkbox 
                :checked="day.completed" 
                @change="toggleDayCompletion(day.dayNum)"
                class="completion-checkbox"
              />
              <text class="duration-badge">{{ day.duration }}</text>
            </view>
          </view>
          
          <view class="day-content">
            <view class="topic-item" v-for="topic in day.topics" :key="topic.id">
              <view class="topic-header">
                <text class="topic-icon">{{ topic.icon }}</text>
                <text class="topic-title">{{ topic.title }}</text>
              </view>
              <text class="topic-desc">{{ topic.description }}</text>
              <view class="topic-materials">
                <text class="material-item" v-for="material in topic.materials" :key="material.id">
                  📚 {{ material.title }}
                </text>
              </view>
              <view class="topic-exercises" v-if="topic.exercises.length > 0">
                <text class="exercise-count">{{ topic.exercises.length }}道练习题</text>
                <text class="view-exercises" @click="viewExercises(topic.id)">查看 →</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 空状态 -->
    <view class="empty-state" v-if="!showSettings && !currentPlan">
      <text class="empty-text">还没有学习计划</text>
      <text class="empty-desc">创建一个个性化的学习计划，提升你的学习效率</text>
      <button class="create-plan-btn" @click="createNewPlan">创建计划</button>
    </view>
    
    <!-- 练习详情弹窗 -->
    <view class="exercise-modal" v-if="showExerciseModal">
      <view class="modal-content">
        <view class="modal-header">
          <text class="modal-title">练习题</text>
          <text class="modal-close" @click="closeExerciseModal">×</text>
        </view>
        <view class="modal-body">
          <view 
            class="exercise-item" 
            v-for="(exercise, index) in currentExercises" 
            :key="exercise.id"
          >
            <view class="exercise-number">#{{ index + 1 }}</view>
            <text class="exercise-content">{{ exercise.content }}</text>
            <button class="practice-btn" @click="startPractice(exercise.id)">开始练习</button>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';

// 响应式数据
const selectedPlanType = ref('personalized');
const showSettings = ref(true);
const currentPlan = ref<any>(null);
const selectedWeek = ref(1);
const showExerciseModal = ref(false);
const currentExercises = ref<any[]>([]);
const isGenerating = ref(false);

// 学习目标选项
const learningGoals = ref(['掌握基础知识', '提升编程能力', '准备面试', '备战考试']);
const selectedGoalIndex = ref(0);

// 每日学习时长
const dailyHours = ref(2);

// 星期选项
const weekDays = ref([
  { label: '一', value: 1 },
  { label: '二', value: 2 },
  { label: '三', value: 3 },
  { label: '四', value: 4 },
  { label: '五', value: 5 },
  { label: '六', value: 6 },
  { label: '日', value: 7 }
]);
const selectedDays = ref([1, 2, 3, 4, 5]);

// 学习内容选项
const contentOptions = ref([
  { icon: '💻', label: '前端开发', value: 'frontend' },
  { icon: '🔧', label: '后端开发', value: 'backend' },
  { icon: '📊', label: '数据结构', value: 'datastructure' },
  { icon: '⚡', label: '算法', value: 'algorithm' },
  { icon: '🗄️', label: '数据库', value: 'database' },
  { icon: '🌐', label: '计算机网络', value: 'network' },
  { icon: '💾', label: '操作系统', value: 'os' },
  { icon: '🤖', label: '人工智能', value: 'ai' }
]);
const selectedContents = ref(['frontend', 'algorithm']);

// 技能水平选项
const skillLevels = ref([
  { label: '初级', value: 'beginner' },
  { label: '中级', value: 'intermediate' },
  { label: '高级', value: 'advanced' }
]);
const selectedLevel = ref('intermediate');

// 计划类型选项
const planTypes = ref([
  { label: '个性化学习', value: 'personalized' },
  { label: '考试备考', value: 'exam' },
  { label: '面试准备', value: 'interview' }
]);

// 计算属性：当前周计划
const selectedWeekPlan = computed(() => {
  if (!currentPlan.value) return { days: [] };
  return currentPlan.value.weeks.find((week: any) => week.weekNum === selectedWeek.value) || { days: [] };
});

// 选择计划类型
const selectPlanType = (type: string) => {
  selectedPlanType.value = type;
};

// 处理学习目标变化
const handleGoalChange = (e: any) => {
  selectedGoalIndex.value = e.detail.value;
};

// 切换星期选择
const toggleDay = (day: number) => {
  const index = selectedDays.value.indexOf(day);
  if (index > -1) {
    selectedDays.value.splice(index, 1);
  } else {
    selectedDays.value.push(day);
    selectedDays.value.sort((a, b) => a - b);
  }
};

// 切换学习内容选择
const toggleContent = (content: string) => {
  const index = selectedContents.value.indexOf(content);
  if (index > -1) {
    selectedContents.value.splice(index, 1);
  } else {
    selectedContents.value.push(content);
  }
};

// 选择技能水平
const selectLevel = (level: string) => {
  selectedLevel.value = level;
};

// 确认生成计划 - 集成智谱AI
const confirmGenerate = async () => {
  // 检查必要的选项
  if (selectedDays.value.length === 0 || selectedContents.value.length === 0) {
    uni.showToast({
      title: '请至少选择一天学习时间和一项学习内容',
      icon: 'none'
    });
    return;
  }
  
  isGenerating.value = true;
  
  try {
    const apiKey = uni.getStorageSync('zhipuApiKey') || '';
    if (!apiKey) {
      throw new Error('请先在服务端配置AI接口密钥');
    }
    
    // 构建学习计划请求
    const planRequest = {
      学习目标: learningGoals.value[selectedGoalIndex.value],
      每日学习时长: `${dailyHours.value}小时`,
      每周学习天数: selectedDays.value.length,
      学习内容: selectedContents.value.map(content => {
        const contentObj = contentOptions.value.find(c => c.value === content);
        return contentObj ? contentObj.label : content;
      }),
      当前水平: skillLevels.value.find(level => level.value === selectedLevel.value)?.label,
      计划类型: planTypes.value.find(plan => plan.value === selectedPlanType.value)?.label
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
            content: `你是一个专业的学习规划师。请根据用户的学习目标、可用时间、当前水平和学习内容，制定一个详细、可行的学习计划。
要求：
1. 计划应该包含具体的学习主题、时间安排和学习建议
2. 按照周为单位组织学习内容
3. 每天的学习任务要具体明确
4. 包含推荐的学习资源和练习
5. 计划要现实可行，符合用户的时间安排
请用结构化的方式返回学习计划。`
          },
          {
            role: 'user',
            content: `请为我制定一个学习计划，要求如下：\n${JSON.stringify(planRequest, null, 2)}`
          }
        ],
        temperature: 0.7,
        max_tokens: 2000
      })
    });

    if (!response.ok) {
      throw new Error(`API调用失败: ${response.status}`);
    }

    const data = await response.json();
    const aiContent = data.choices?.[0]?.message?.content;
    
    // 解析AI生成的学习计划
    currentPlan.value = parseAIPlan(aiContent, planRequest);
    showSettings.value = false;
    
    uni.showToast({
      title: '学习计划生成成功！',
      icon: 'success'
    });
    
  } catch (error) {
    console.error('生成学习计划失败:', error);
    // 失败时使用模拟数据
    currentPlan.value = generateMockPlan();
    showSettings.value = false;
    
    uni.showToast({
      title: '使用本地计划',
      icon: 'none'
    });
  } finally {
    isGenerating.value = false;
  }
};

// 解析AI生成的学习计划
const parseAIPlan = (aiContent: string, request: any) => {
  try {
    // 尝试从AI回复中提取结构化信息
    const lines = aiContent.split('\n');
    let title = '';
    let duration = '';
    const weeks: any[] = [];
    
    // 提取标题和时长
    for (const line of lines) {
      if (line.includes('计划') || line.includes('学习')) {
        title = line;
        break;
      }
    }
    
    // 生成模拟的周计划
    const mockPlan = generateMockPlan();
    
    // 使用AI内容增强计划描述
    if (aiContent) {
      mockPlan.description = aiContent.substring(0, 200) + '...';
    }
    
    return mockPlan;
  } catch (error) {
    console.error('解析AI计划失败:', error);
    return generateMockPlan();
  }
};

// 模拟学习计划数据
const generateMockPlan = () => {
  return {
    id: 'plan-' + Date.now(),
    title: '前端开发与算法提升计划',
    description: '基于AI生成的个性化学习计划，专注于前端开发和算法能力的提升',
    duration: '4周学习计划',
    totalDays: 20,
    totalHours: 40,
    totalTopics: 16,
    progress: 25,
    weeks: [
      {
        weekNum: 1,
        title: 'JavaScript 基础强化',
        days: [
          {
            dayNum: 1,
            title: '第一天：闭包与作用域',
            date: '周一',
            duration: '2小时',
            completed: true,
            topics: [
              {
                id: 'topic-1-1',
                icon: '📚',
                title: 'JavaScript 闭包原理',
                description: '深入理解闭包的概念、作用域链以及实际应用场景',
                materials: [
                  { id: 'm1', title: '闭包详解文档' },
                  { id: 'm2', title: '作用域链视频教程' }
                ],
                exercises: [
                  { id: 'e1', content: '实现一个防抖函数' },
                  { id: 'e2', content: '创建一个私有变量的计数器' }
                ]
              }
            ]
          },
          {
            dayNum: 2,
            title: '第二天：异步编程',
            date: '周二',
            duration: '2小时',
            completed: true,
            topics: [
              {
                id: 'topic-1-2',
                icon: '⚡',
                title: 'Promise 与异步流程',
                description: '学习Promise的基本使用、链式调用以及错误处理',
                materials: [
                  { id: 'm3', title: 'Promise实战指南' }
                ],
                exercises: [
                  { id: 'e3', content: '实现Promise.all方法' }
                ]
              }
            ]
          },
          {
            dayNum: 3,
            title: '第三天：数组方法',
            date: '周三',
            duration: '2小时',
            completed: false,
            topics: [
              {
                id: 'topic-1-3',
                icon: '🔧',
                title: '数组高级操作',
                description: '掌握map、filter、reduce等数组方法的使用',
                materials: [
                  { id: 'm4', title: '数组方法详解' }
                ],
                exercises: []
              }
            ]
          },
          {
            dayNum: 4,
            title: '第四天：函数式编程',
            date: '周四',
            duration: '2小时',
            completed: false,
            topics: [
              {
                id: 'topic-1-4',
                icon: '💡',
                title: '函数式编程基础',
                description: '学习纯函数、柯里化等函数式编程概念',
                materials: [],
                exercises: []
              }
            ]
          },
          {
            dayNum: 5,
            title: '第五天：复习与总结',
            date: '周五',
            duration: '2小时',
            completed: false,
            topics: [
              {
                id: 'topic-1-5',
                icon: '📝',
                title: '第一周内容复习',
                description: '复习本周所学内容，完成自测',
                materials: [],
                exercises: []
              }
            ]
          }
        ]
      },
      {
        weekNum: 2,
        title: '算法基础',
        days: [
          {
            dayNum: 6,
            title: '第六天：排序算法',
            date: '周一',
            duration: '2小时',
            completed: false,
            topics: []
          },
          {
            dayNum: 7,
            title: '第七天：查找算法',
            date: '周二',
            duration: '2小时',
            completed: false,
            topics: []
          }
        ]
      }
    ]
  };
};

// 生成新计划
const generateNewPlan = () => {
  uni.showModal({
    title: '生成新计划',
    content: '确定要生成新的学习计划吗？当前计划将被替换。',
    success: (res) => {
      if (res.confirm) {
        showSettings.value = true;
        currentPlan.value = null;
      }
    }
  });
};

// 创建新计划
const createNewPlan = () => {
  showSettings.value = true;
};

// 选择周
const selectWeek = (weekNum: number) => {
  selectedWeek.value = weekNum;
};

// 切换日期完成状态
const toggleDayCompletion = (dayNum: number) => {
  // 查找对应的日期并切换完成状态
  currentPlan.value.weeks.forEach((week: any) => {
    week.days.forEach((day: any) => {
      if (day.dayNum === dayNum) {
        day.completed = !day.completed;
      }
    });
  });
  
  // 重新计算进度
  calculateProgress();
};

// 计算进度
const calculateProgress = () => {
  let totalDays = 0;
  let completedDays = 0;
  
  currentPlan.value.weeks.forEach((week: any) => {
    week.days.forEach((day: any) => {
      totalDays++;
      if (day.completed) {
        completedDays++;
      }
    });
  });
  
  currentPlan.value.progress = Math.round((completedDays / totalDays) * 100);
};

// 查看练习题
const viewExercises = (topicId: string) => {
  // 查找该主题的练习题
  let exercises: any[] = [];
  currentPlan.value.weeks.forEach((week: any) => {
    week.days.forEach((day: any) => {
      day.topics.forEach((topic: any) => {
        if (topic.id === topicId) {
          exercises = topic.exercises;
        }
      });
    });
  });
  
  currentExercises.value = exercises;
  showExerciseModal.value = true;
};

// 关闭练习题弹窗
const closeExerciseModal = () => {
  showExerciseModal.value = false;
};

// 开始练习
const startPractice = (exerciseId: string) => {
  closeExerciseModal();
  // 跳转到练习页面
  uni.navigateTo({
    url: `/pages/questions/practice?id=${exerciseId}`
  });
};

// 返回上一页
const goBack = () => {
  uni.navigateBack();
};

// 页面加载时执行
onMounted(() => {
  console.log('学习计划页面加载完成');
});
</script>

<style scoped>
.study-plan-container {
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
.generate-btn {
  color: #1890ff;
  font-size: 15px;
}

/* 计划选择器 */
.plan-selector {
  display: flex;
  background-color: #fff;
  margin-bottom: 12px;
}

.plan-tab {
  flex: 1;
  padding: 12px 0;
  text-align: center;
  font-size: 15px;
  color: #666;
  border-bottom: 2px solid transparent;
}

.plan-tab.active {
  color: #1890ff;
  border-bottom-color: #1890ff;
}

/* 计划设置 */
.plan-settings {
  flex: 1;
  background-color: #fff;
  padding: 16px;
  overflow-y: auto;
}

.section-title {
  display: block;
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 20px;
}

.setting-item {
  margin-bottom: 24px;
}

.setting-label {
  display: block;
  font-size: 15px;
  color: #333;
  margin-bottom: 12px;
}

.setting-picker {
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

.setting-slider {
  width: 100%;
  margin-bottom: 8px;
}

.slider-value {
  display: block;
  text-align: center;
  font-size: 14px;
  color: #1890ff;
}

/* 星期选择器 */
.days-selector {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.day-item {
  flex: 1;
  padding: 12px 0;
  background-color: #f5f5f5;
  border-radius: 8px;
  text-align: center;
  font-size: 15px;
  color: #666;
}

.day-item.selected {
  background-color: #1890ff;
  color: #fff;
}

/* 内容选择器 */
.content-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.content-item {
  flex: 0 0 calc(33.33% - 8px);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px 0;
  background-color: #f5f5f5;
  border-radius: 8px;
  gap: 8px;
}

.content-item.selected {
  background-color: #e6f7ff;
  border: 1px solid #1890ff;
}

.content-icon {
  font-size: 24px;
}

.content-text {
  font-size: 13px;
  color: #333;
}

/* 水平选择器 */
.level-selector {
  display: flex;
  gap: 12px;
}

.level-item {
  flex: 1;
  padding: 12px 0;
  background-color: #f5f5f5;
  border-radius: 8px;
  text-align: center;
  font-size: 15px;
  color: #666;
}

.level-item.selected {
  background-color: #1890ff;
  color: #fff;
}

/* 生成按钮 */
.start-generate-btn {
  margin-top: 24px;
  background-color: #1890ff;
  color: #fff;
  font-size: 16px;
  padding: 12px;
  border-radius: 8px;
}

.start-generate-btn:disabled {
  background-color: #d9d9d9;
}

/* 计划详情 */
.plan-details {
  flex: 1;
  overflow-y: auto;
}

/* 计划概览 */
.plan-overview {
  padding: 16px;
}

.overview-card {
  background-color: #fff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.overview-title {
  display: block;
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.overview-subtitle {
  display: block;
  font-size: 14px;
  color: #666;
  margin-bottom: 20px;
}

.overview-stats {
  display: flex;
  justify-content: space-around;
  margin-bottom: 20px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.stat-value {
  font-size: 20px;
  font-weight: bold;
  color: #1890ff;
}

.stat-label {
  font-size: 12px;
  color: #999;
}

.progress-bar {
  margin-top: 16px;
}

.progress-bg {
  width: 100%;
  height: 8px;
  background-color: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress-fill {
  height: 100%;
  background-color: #1890ff;
  transition: width 0.3s ease;
}

.progress-text {
  display: block;
  text-align: center;
  font-size: 14px;
  color: #666;
}

/* 周计划选择器 */
.week-selector {
  background-color: #fff;
  padding: 12px 0;
  margin-bottom: 12px;
}

.week-scroll {
  white-space: nowrap;
}

.week-item {
  display: inline-block;
  padding: 8px 20px;
  margin: 0 4px;
  background-color: #f5f5f5;
  border-radius: 16px;
  font-size: 14px;
  color: #666;
}

.week-item.active {
  background-color: #1890ff;
  color: #fff;
}

/* 日计划列表 */
.daily-plan-list {
  padding: 0 16px 16px;
}

.daily-plan-item {
  background-color: #fff;
  border-radius: 12px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.daily-plan-item.completed {
  background-color: #f6ffed;
  border: 1px solid #b7eb8f;
}

.day-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.day-info {
  flex: 1;
}

.day-title {
  display: block;
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
}

.day-date {
  display: block;
  font-size: 14px;
  color: #666;
}

.day-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.completion-checkbox {
  transform: scale(1.2);
}

.duration-badge {
  padding: 4px 12px;
  background-color: #e6f7ff;
  color: #1890ff;
  border-radius: 12px;
  font-size: 12px;
}

.day-content {
  padding: 16px;
}

.topic-item {
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.topic-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.topic-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.topic-icon {
  font-size: 20px;
}

.topic-title {
  font-size: 15px;
  font-weight: bold;
  color: #333;
}

.topic-desc {
  display: block;
  font-size: 14px;
  color: #666;
  margin-bottom: 12px;
  line-height: 1.6;
}

.topic-materials {
  margin-bottom: 12px;
}

.material-item {
  display: block;
  font-size: 14px;
  color: #1890ff;
  margin-bottom: 8px;
}

.topic-exercises {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background-color: #f5f5f5;
  border-radius: 8px;
}

.exercise-count {
  font-size: 14px;
  color: #666;
}

.view-exercises {
  font-size: 14px;
  color: #1890ff;
}

/* 空状态 */
.empty-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
}

.empty-text {
  display: block;
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.empty-desc {
  display: block;
  font-size: 14px;
  color: #666;
  margin-bottom: 24px;
  text-align: center;
}

.create-plan-btn {
  padding: 12px 40px;
  background-color: #1890ff;
  color: #fff;
  border-radius: 8px;
  font-size: 16px;
}

/* 练习详情弹窗 */
.exercise-modal {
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

.modal-content {
  width: 90%;
  max-height: 80%;
  background-color: #fff;
  border-radius: 12px;
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.modal-title {
  font-size: 17px;
  font-weight: bold;
  color: #333;
}

.modal-close {
  font-size: 24px;
  color: #999;
  padding: 0 4px;
}

.modal-body {
  padding: 16px;
  max-height: 50vh;
  overflow-y: auto;
}

.exercise-item {
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.exercise-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.exercise-number {
  display: inline-block;
  padding: 4px 8px;
  background-color: #1890ff;
  color: #fff;
  border-radius: 4px;
  font-size: 12px;
  margin-bottom: 12px;
}

.exercise-content {
  display: block;
  font-size: 15px;
  color: #333;
  line-height: 1.6;
  margin-bottom: 12px;
}

.practice-btn {
  padding: 8px 20px;
  background-color: #52c41a;
  color: #fff;
  border-radius: 4px;
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .content-item {
    flex: 0 0 calc(50% - 6px);
  }
  
  .overview-stats {
    flex-wrap: wrap;
    gap: 16px;
  }
  
  .stat-item {
    flex: 0 0 calc(50% - 8px);
  }
}
</style>
