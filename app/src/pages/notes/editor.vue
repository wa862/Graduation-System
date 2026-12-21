<template>
  <view class="note-editor-container">
    <!-- 顶部操作栏 -->
    <view class="editor-header">
      <view class="header-actions">
        <button class="back-btn" plain @click="goBack">返回</button>
        <button class="save-btn" @click="saveNote">保存</button>
      </view>
      
      <!-- Markdown工具栏 -->
      <view v-if="noteType === 'markdown'" class="markdown-toolbar">
        <view class="toolbar-group">
          <view class="toolbar-item" @click="insertMarkdown('#')" title="标题">
            <text>H</text>
          </view>
          <view class="toolbar-item" @click="insertMarkdown('**')" title="加粗">
            <text>粗</text>
          </view>
          <view class="toolbar-item" @click="insertMarkdown('*')" title="斜体">
            <text>斜</text>
          </view>
          <view class="toolbar-item" @click="insertMarkdown('`')" title="代码">
            <text>代</text>
          </view>
          <view class="toolbar-item" @click="insertMarkdown('```')" title="代码块">
            <text>块</text>
          </view>
          <view class="toolbar-item" @click="insertMarkdown('>')" title="引用">
            <text>引</text>
          </view>
        </view>
        <view class="toolbar-group">
          <view class="toolbar-item" @click="insertMarkdown('-')" title="列表">
            <text>列</text>
          </view>
          <view class="toolbar-item" @click="insertMarkdown('[](url)')" title="链接">
            <text>链</text>
          </view>
          <view class="toolbar-item" @click="insertMarkdown('![alt](url)')" title="图片">
            <text>图</text>
          </view>
          <view class="toolbar-item" @click="insertMarkdown('|')" title="表格">
            <text>表</text>
          </view>
          <view class="toolbar-item" @click="insertMarkdown('---')" title="分割线">
            <text>分</text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 编辑区域 -->
    <scroll-view class="editor-content" scroll-y="true" show-scrollbar="false">
      <!-- Markdown编辑 -->
      <view v-if="noteType === 'markdown'" class="markdown-editor">
        <input 
          class="note-title-input" 
          v-model="noteData.title" 
          placeholder="请输入标题" 
          maxlength="50"
        />
        
        <view class="editor-tabs">
          <view 
            class="editor-tab" 
            :class="{ active: editorMode === 'edit' }"
            @click="switchEditorMode('edit')"
          >
            <text>编辑</text>
          </view>
          <view 
            class="editor-tab" 
            :class="{ active: editorMode === 'preview' }"
            @click="switchEditorMode('preview')"
          >
            <text>预览</text>
          </view>
        </view>
        
        <textarea 
          v-if="editorMode === 'edit'"
          class="markdown-textarea" 
          v-model="noteData.content" 
          placeholder="请输入Markdown内容..."
          auto-height
          :show-confirm-bar="false"
        ></textarea>
        
        <view v-if="editorMode === 'preview'" class="markdown-preview" v-html="parseMarkdown(noteData.content)"></view>
        
        <view class="tags-section">
          <text class="tags-label">标签：</text>
          <view class="tags-input">
            <input 
              class="tag-input" 
              v-model="tagInput" 
              placeholder="输入标签，按回车添加" 
              @confirm="addTag"
            />
            <button class="add-tag-btn" size="mini" @click="addTag">添加</button>
          </view>
          <view class="tags-list">
            <view 
              class="tag-item" 
              v-for="(tag, index) in noteData.tags" 
              :key="index"
            >
              <text>{{ tag }}</text>
              <view class="tag-remove" @click="removeTag(index)">×</view>
            </view>
          </view>
        </view>
      </view>
      
      <!-- 知识卡片编辑 -->
      <view v-if="noteType === 'card'" class="card-editor">
        <view class="card-section">
          <text class="section-label">问题：</text>
          <textarea 
            class="card-textarea" 
            v-model="noteData.question" 
            placeholder="请输入问题..."
            auto-height
            :show-confirm-bar="false"
          ></textarea>
        </view>
        
        <view class="card-section">
          <text class="section-label">答案：</text>
          <textarea 
            class="card-textarea answer-textarea" 
            v-model="noteData.answer" 
            placeholder="请输入答案..."
            auto-height
            :show-confirm-bar="false"
            :style="{ height: '300rpx' }"
          ></textarea>
        </view>
        
        <view class="card-section">
          <text class="section-label">分类：</text>
          <picker bindchange="changeCategory" :value="categoryIndex" :range="categories">
            <view class="category-picker">
              {{ noteData.category || '选择分类' }}
            </view>
          </picker>
        </view>
        
        <view class="tags-section">
          <text class="tags-label">标签：</text>
          <view class="tags-input">
            <input 
              class="tag-input" 
              v-model="tagInput" 
              placeholder="输入标签，按回车添加" 
              @confirm="addTag"
            />
            <button class="add-tag-btn" size="mini" @click="addTag">添加</button>
          </view>
          <view class="tags-list">
            <view 
              class="tag-item" 
              v-for="(tag, index) in noteData.tags" 
              :key="index"
            >
              <text>{{ tag }}</text>
              <view class="tag-remove" @click="removeTag(index)">×</view>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
// 在uni-app中使用uni.navigateTo等API而不是Vue Router

// 编辑模式
const editorMode = ref('edit');
const tagInput = ref('');
const categoryIndex = ref(0);

// 分类选项
const categories = ref([
  '数据结构', '操作系统', '计算机网络', '数据库', 
  '软件工程', '设计模式', '算法基础', '其他'
]);

// 从页面参数获取类型和模式
const pages = getCurrentPages();
const currentPage = pages[pages.length - 1] as any;
const noteType = ref((currentPage?.options?.type as string) || 'markdown');
const mode = ref((currentPage?.options?.mode as string) || 'edit');
const noteId = ref(currentPage?.options?.id as string);

// 笔记数据
const noteData = reactive<any>({
  title: '',
  content: '',
  tags: [],
  date: new Date().toISOString().split('T')[0],
  // 知识卡片特有字段
  question: '',
  answer: '',
  category: ''
});

// 切换编辑模式
const switchEditorMode = (mode: string) => {
  editorMode.value = mode;
};

// 插入Markdown格式
const insertMarkdown = (format: string) => {
  if (editorMode.value !== 'edit') return;
  
  const textarea = document.querySelector('.markdown-textarea') as HTMLTextAreaElement;
  if (!textarea) return;
  
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const selectedText = noteData.content.substring(start, end);
  
  let newText = '';
  
  switch (format) {
    case '#':
      newText = '# ' + selectedText;
      break;
    case '**':
    case '*':
    case '`':
      newText = format + selectedText + format;
      break;
    case '```':
      newText = '```\n' + selectedText + '\n```';
      break;
    case '>':
      newText = '> ' + selectedText;
      break;
    case '-':
      newText = '- ' + selectedText;
      break;
    default:
      newText = format;
  }
  
  noteData.content = noteData.content.substring(0, start) + newText + noteData.content.substring(end);
  
  // 重新聚焦
  setTimeout(() => {
    textarea.focus();
    const newCursorPos = start + newText.length;
    textarea.setSelectionRange(newCursorPos, newCursorPos);
  }, 0);
};

// 简单的Markdown解析（实际应用中应使用专门的解析库）
const parseMarkdown = (text: string) => {
  // 这里使用简单的正则替换，实际项目中应使用更完善的解析库
  let html = text;
  
  // 标题
  html = html.replace(/^### (.*$)/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.*$)/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.*$)/gm, '<h1>$1</h1>');
  
  // 加粗
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  
  // 斜体
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
  
  // 代码块
  html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
  
  // 行内代码
  html = html.replace(/`(.*?)`/g, '<code>$1</code>');
  
  // 引用
  html = html.replace(/^> (.*$)/gm, '<blockquote>$1</blockquote>');
  
  // 列表
  html = html.replace(/^- (.*$)/gm, '<li>$1</li>');
  html = html.replace(/<\/li>\s*<li>/g, '</li><li>');
  html = html.replace(/<li>(.*?)<\/li>/g, '<ul><li>$1</li></ul>');
  
  // 段落
  html = html.replace(/^(?!<h|<pre|<blockquote|<ul)(.*$)/gm, '<p>$1</p>');
  
  // 换行
  html = html.replace(/\n/g, '<br>');
  
  return html;
};

// 添加标签
const addTag = () => {
  const tag = tagInput.value.trim();
  if (tag && !noteData.tags.includes(tag)) {
    noteData.tags.push(tag);
    tagInput.value = '';
  }
};

// 移除标签
const removeTag = (index: number) => {
  noteData.tags.splice(index, 1);
};

// 保存笔记
const saveNote = () => {
  if (noteType.value === 'markdown') {
    if (!noteData.title.trim()) {
      showToast({
        title: '请输入标题',
        icon: 'none'
      });
      return;
    }
  } else {
    if (!noteData.question.trim() || !noteData.answer.trim()) {
      showToast({
        title: '请填写问题和答案',
        icon: 'none'
      });
      return;
    }
  }
  
  showToast({
    title: '保存成功',
    icon: 'success'
  });
  
  // 延迟返回
  setTimeout(() => {
    goBack();
  }, 1500);
};

// 返回上一页
const goBack = () => {
  router.back();
};

// 初始化数据
onMounted(() => {
  // 如果是编辑模式，加载笔记数据
  if (mode.value === 'edit' && noteId.value) {
    // 这里应该从API获取数据，现在使用模拟数据
    if (noteType.value === 'markdown') {
      // 模拟加载Markdown笔记
      noteData.title = '编辑Markdown笔记';
      noteData.content = '# 编辑笔记\n\n这里是笔记内容...';
      noteData.tags = ['编辑', '示例'];
    } else {
      // 模拟加载知识卡片
      noteData.question = '编辑知识卡片问题';
      noteData.answer = '编辑知识卡片答案';
      noteData.category = '数据结构';
      noteData.tags = ['编辑', '知识卡片'];
    }
  }
});
</script>

<style scoped>
.note-editor-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f5f7fa;
}

.editor-header {
  background-color: #fff;
  padding: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.header-actions {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.back-btn, .save-btn {
  font-size: 28rpx;
  padding: 0 30rpx;
}

.save-btn {
  background-color: #007AFF;
  color: #fff;
}

.markdown-toolbar {
  border-top: 1rpx solid #f0f0f0;
  padding-top: 15rpx;
}

.toolbar-group {
  display: flex;
  gap: 10rpx;
  margin-bottom: 15rpx;
}

.toolbar-item {
  padding: 10rpx 20rpx;
  background-color: #f5f5f5;
  border-radius: 8rpx;
  font-size: 24rpx;
  color: #666;
  text-align: center;
}

.toolbar-item:active {
  background-color: #e0e0e0;
}

.editor-content {
  flex: 1;
  padding: 20rpx;
  overflow-y: auto;
}

/* Markdown编辑器样式 */
.markdown-editor .note-title-input {
  width: 100%;
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  padding: 20rpx 0;
  border-bottom: 2rpx solid #f0f0f0;
  margin-bottom: 20rpx;
}

.editor-tabs {
  display: flex;
  background-color: #fff;
  border-radius: 10rpx;
  margin-bottom: 20rpx;
  overflow: hidden;
}

.editor-tab {
  flex: 1;
  padding: 20rpx 0;
  text-align: center;
  font-size: 28rpx;
  color: #666;
  background-color: #f5f5f5;
}

.editor-tab.active {
  background-color: #007AFF;
  color: #fff;
}

.markdown-textarea {
  width: 100%;
  min-height: 500rpx;
  font-size: 28rpx;
  color: #333;
  line-height: 1.6;
  background-color: #fff;
  border-radius: 10rpx;
  padding: 20rpx;
}

.markdown-preview {
  min-height: 500rpx;
  background-color: #fff;
  border-radius: 10rpx;
  padding: 20rpx;
  font-size: 28rpx;
  line-height: 1.6;
}

.markdown-preview :deep(h1),
.markdown-preview :deep(h2),
.markdown-preview :deep(h3) {
  margin: 20rpx 0;
  color: #333;
}

.markdown-preview :deep(p) {
  margin-bottom: 20rpx;
}

.markdown-preview :deep(code) {
  background-color: #f0f0f0;
  padding: 2rpx 10rpx;
  border-radius: 5rpx;
  font-family: monospace;
}

.markdown-preview :deep(pre) {
  background-color: #f5f5f5;
  padding: 20rpx;
  border-radius: 10rpx;
  overflow-x: auto;
}

.markdown-preview :deep(blockquote) {
  border-left: 4rpx solid #007AFF;
  padding-left: 20rpx;
  color: #666;
}

.markdown-preview :deep(ul) {
  padding-left: 40rpx;
}

/* 知识卡片编辑器样式 */
.card-editor .card-section {
  margin-bottom: 30rpx;
}

.card-editor .section-label {
  display: block;
  font-size: 28rpx;
  color: #333;
  font-weight: bold;
  margin-bottom: 10rpx;
}

.card-editor .card-textarea {
  width: 100%;
  min-height: 150rpx;
  font-size: 28rpx;
  color: #333;
  line-height: 1.6;
  background-color: #fff;
  border-radius: 10rpx;
  padding: 20rpx;
}

.card-editor .answer-textarea {
  min-height: 300rpx;
}

.card-editor .category-picker {
  padding: 20rpx;
  background-color: #fff;
  border-radius: 10rpx;
  font-size: 28rpx;
  color: #333;
}

/* 标签样式 */
.tags-section {
  margin-top: 30rpx;
  padding-top: 20rpx;
  border-top: 2rpx solid #f0f0f0;
}

.tags-label {
  display: block;
  font-size: 28rpx;
  color: #333;
  font-weight: bold;
  margin-bottom: 15rpx;
}

.tags-input {
  display: flex;
  gap: 15rpx;
  margin-bottom: 20rpx;
}

.tag-input {
  flex: 1;
  height: 70rpx;
  font-size: 28rpx;
  border: 1rpx solid #ddd;
  border-radius: 8rpx;
  padding: 0 20rpx;
}

.add-tag-btn {
  background-color: #007AFF;
  color: #fff;
  font-size: 24rpx;
  height: 70rpx;
  line-height: 70rpx;
}

.tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
}

.tag-item {
  display: flex;
  align-items: center;
  background-color: #e3f2fd;
  padding: 8rpx 20rpx;
  border-radius: 15rpx;
  font-size: 24rpx;
  color: #007AFF;
}

.tag-remove {
  margin-left: 10rpx;
  font-size: 32rpx;
  font-weight: bold;
  cursor: pointer;
}
</style>