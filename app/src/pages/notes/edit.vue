<template>
  <view class="editor-container">
    <!-- 页面头部 -->
    <view class="page-header">
      <view class="header-left">
        <view class="back-button" @click="goBack">
          <text>← 返回</text>
        </view>
        <text v-if="!isNewNote" class="note-id">笔记ID: {{ noteId }}</text>
      </view>
      <view class="header-right">
        <view class="action-btn" @click="togglePreview">
          <text>{{ isPreviewMode ? '编辑' : '预览' }}</text>
        </view>
        <view class="action-btn primary" @click="saveNote">
          <text>{{ isSaving ? '保存中...' : '保存' }}</text>
        </view>
      </view>
    </view>
    
    <!-- 编辑模式 -->
    <view v-if="!isPreviewMode" class="edit-mode">
      <!-- 笔记标题 -->
      <input 
        v-model="noteTitle" 
        class="note-title-input" 
        placeholder="请输入笔记标题"
        @input="handleTitleChange"
      />
      
      <!-- 编辑工具栏 -->
      <view class="editor-toolbar">
        <view class="toolbar-section">
          <view class="toolbar-item" @click="insertText('# ')">
            <text>标题</text>
          </view>
          <view class="toolbar-item" @click="insertText('**', '**')">
            <text>粗体</text>
          </view>
          <view class="toolbar-item" @click="insertText('*', '*')">
            <text>斜体</text>
          </view>
          <view class="toolbar-item" @click="insertText('`', '`')">
            <text>代码</text>
          </view>
        </view>
        <view class="toolbar-section">
          <view class="toolbar-item" @click="insertText('- ')">
            <text>列表</text>
          </view>
          <view class="toolbar-item" @click="insertText('> ')">
            <text>引用</text>
          </view>
          <view class="toolbar-item" @click="insertCodeBlock">
            <text>代码块</text>
          </view>
          <view class="toolbar-item" @click="insertLink">
            <text>链接</text>
          </view>
        </view>
        <view class="toolbar-section">
          <view class="toolbar-item" @click="uploadImage">
            <text>图片</text>
          </view>
          <view class="toolbar-item" @click="recordAudio">
            <text>录音</text>
          </view>
          <view class="toolbar-item" @click="toggleBackgroundMusic">
            <text>{{ isMusicPlaying ? '关闭背景音乐' : '背景音乐' }}</text>
          </view>
        </view>
      </view>
      
      <!-- 标签输入 -->
      <view class="tags-container">
        <text class="tags-label">标签：</text>
        <view class="tags-input-area">
          <view 
            v-for="(tag, index) in noteTags" 
            :key="index" 
            class="tag-item"
          >
            <text>#{{ tag }}</text>
            <text class="tag-remove" @click="removeTag(index)">×</text>
          </view>
          <input 
            v-model="tagInput" 
            class="tag-input" 
            placeholder="添加标签"
            @confirm="addTag"
          />
        </view>
      </view>
      
      <!-- 笔记内容编辑器 -->
      <view class="editor-content">
        <textarea 
          ref="editorRef" 
          v-model="noteContent" 
          class="content-textarea" 
          placeholder="在此输入笔记内容，支持Markdown语法..."
          auto-height="true"
        ></textarea>
      </view>
      
      <!-- 提示信息 -->
      <view class="editor-tips">
        <text>💡 提示：支持 #标题 *斜体**粗体`行内代码`-列表>引用 ```代码块</text>
      </view>
    </view>
    
    <!-- 预览模式 -->
    <view v-if="isPreviewMode" class="preview-mode">
      <view class="preview-content">
        <h1 v-if="noteTitle">{{ noteTitle }}</h1>
        <div v-if="noteTags.length > 0" class="preview-tags">
          <span 
            v-for="(tag, index) in noteTags" 
            :key="index" 
            class="preview-tag"
          >
            #{{ tag }}
          </span>
        </div>
        <div v-html="renderedMarkdown" class="markdown-preview"></div>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
// 使用uni.showToast直接调用
// 在uni-app中使用uni.navigateTo等API而不是Vue Router
const editorRef = ref<any>(null);

// 页面状态
const isPreviewMode = ref(false);
const isSaving = ref(false);
const isNewNote = ref(true);
const noteId = ref('');
// 背景音乐相关状态
const isMusicPlaying = ref(false);
const currentBgMusic = ref('');
let bgMusicContext = null;

// 笔记数据
const noteTitle = ref('');
const noteContent = ref('');
const noteTags = ref<string[]>([]);
const tagInput = ref('');
const renderedMarkdown = ref('');

// 初始化
onMounted(() => {
  // 获取页面参数
  const pages = getCurrentPages();
  const currentPage = pages[pages.length - 1] as any;
  const id = currentPage?.options?.id as string;
  if (id) {
    isNewNote.value = false;
    noteId.value = id;
    loadNoteData(id);
  }
});

// 监听内容变化，实时渲染
watch(noteContent, () => {
  renderMarkdown();
});

// 加载笔记数据
const loadNoteData = (id: string) => {
  // 模拟加载笔记数据
  // 在实际项目中，这里应该调用API获取笔记数据
  const mockNotes = [
    {
      id: '1',
      title: '数据结构 - 链表知识点总结',
      content: '链表是一种常见的数据结构，它通过指针将一系列节点连接起来。链表的主要优点是插入和删除操作不需要移动大量元素，时间复杂度为O(1)。\n\n## 常见的链表类型\n\n### 单链表\n单链表中的每个节点只有指向下一个节点的指针。\n\n### 双向链表\n双向链表中的每个节点有两个指针，分别指向前一个节点和后一个节点。\n\n### 循环链表\n循环链表的最后一个节点指向第一个节点，形成一个环。\n\n```javascript\n// 链表节点示例\nclass ListNode {\n  constructor(val) {\n    this.val = val;\n    this.next = null;\n  }\n}\n```',
      tags: ['数据结构', '链表', '基础']
    }
  ];
  
  const note = mockNotes.find(n => n.id === id);
  if (note) {
    noteTitle.value = note.title;
    noteContent.value = note.content;
    noteTags.value = note.tags;
    renderMarkdown();
  } else {
    showToast({
      title: '笔记不存在',
      icon: 'none'
    });
    uni.navigateBack();
  }
};

// 渲染Markdown
const renderMarkdown = () => {
  // 简单的Markdown渲染实现
  // 在实际项目中，应该使用专业的Markdown解析库
  let html = noteContent.value;
  
  // 标题
  html = html.replace(/^#{1,6}\s+([^\n]+)/gm, (match, p1) => {
    const level = match.match(/#/g)?.length || 1;
    return `<h${level}>${p1}</h${level}>`;
  });
  
  // 粗体
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  
  // 斜体
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
  
  // 行内代码
  html = html.replace(/`(.*?)`/g, '<code>$1</code>');
  
  // 代码块
  html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
  
  // 无序列表
  html = html.replace(/^-\s+([^\n]+)/gm, '<li>$1</li>');
  html = html.replace(/<\/li>\s*<li>/g, '</li><li>');
  html = html.replace(/<li>([^<]+)<\/li>/g, '<ul>$&</ul>');
  
  // 引用
  html = html.replace(/^>\s+([^\n]+)/gm, '<blockquote>$1</blockquote>');
  
  // 段落
  html = html.replace(/^(?!<h|<ul|<blockquote|<pre)([^\n]+)/gm, '<p>$1</p>');
  
  // 换行
  html = html.replace(/\n/g, '<br>');
  
  renderedMarkdown.value = html;
};

// 切换预览模式
const togglePreview = () => {
  isPreviewMode.value = !isPreviewMode.value;
};

// 保存笔记
const saveNote = async () => {
  if (!noteTitle.value.trim()) {
    showToast({
      title: '请输入笔记标题',
      icon: 'none'
    });
    return;
  }
  
  try {
    isSaving.value = true;
    
    // 模拟保存请求
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // 在实际项目中，这里应该调用API保存笔记
    
    showToast({
      title: isNewNote.value ? '创建成功' : '保存成功',
      icon: 'success'
    });
    
    // 如果是新建笔记，保存后更新状态
    if (isNewNote.value) {
      isNewNote.value = false;
      noteId.value = Date.now().toString();
    }
    
  } catch (error) {
    console.error('保存失败:', error);
    showToast({
      title: '保存失败，请稍后重试',
      icon: 'none'
    });
  } finally {
    isSaving.value = false;
  }
};

// 返回上一页
const goBack = () => {
  // 如果有未保存的更改，可以在这里提示用户
  router.back();
};

// 处理标题变化
const handleTitleChange = () => {
  // 可以在这里添加标题验证逻辑
};

// 添加标签
const addTag = () => {
  const tag = tagInput.value.trim();
  if (tag && !noteTags.value.includes(tag)) {
    noteTags.value.push(tag);
    tagInput.value = '';
  }
};

// 删除标签
const removeTag = (index: number) => {
  noteTags.value.splice(index, 1);
};

// 在光标位置插入文本
const insertText = (before: string, after: string = '') => {
  if (editorRef.value) {
    const { selectionStart, selectionEnd, value } = editorRef.value;
    const selectedText = value.substring(selectionStart, selectionEnd);
    const newValue = 
      value.substring(0, selectionStart) + 
      before + 
      selectedText + 
      after + 
      value.substring(selectionEnd);
    
    noteContent.value = newValue;
    
    // 尝试设置光标位置（在实际项目中，可能需要更复杂的处理）
    setTimeout(() => {
      if (editorRef.value) {
        // 由于uni-app的textarea组件限制，无法直接设置光标位置
        // 这里只是聚焦
        editorRef.value.focus();
      }
    }, 0);
  }
};

// 插入代码块
const insertCodeBlock = () => {
  const codeBlock = '```javascript\n// 在这里输入代码\n```\n';
  insertText(codeBlock);
};

// 插入链接
const insertLink = () => {
  insertText('[链接文本](', ')');
};

// 上传图片
const uploadImage = () => {
  // 使用微信小程序的选择图片API
  uni.chooseImage({
    count: 9, // 最多选择9张图片
    sizeType: ['original', 'compressed'], // 可以选择原图或压缩图
    sourceType: ['album', 'camera'], // 可以从相册选择或使用相机
    success: (res) => {
      const tempFilePaths = res.tempFilePaths;
      
      // 遍历选择的图片进行上传
      tempFilePaths.forEach((tempFilePath, index) => {
        // 显示上传进度提示
        uni.showLoading({
          title: `上传中(${index + 1}/${tempFilePaths.length})`,
        });
        
        // 模拟上传图片（在实际项目中，这里应该调用真实的上传API）
        setTimeout(() => {
          // 模拟上传成功后的图片URL
          const imageUrl = tempFilePath; // 实际项目中应该是服务器返回的URL
          
          // 在编辑器中插入图片Markdown标签
          insertText(`![图片${index + 1}](${imageUrl})\n`);
          
          // 所有图片上传完成后隐藏加载提示
          if (index === tempFilePaths.length - 1) {
            uni.hideLoading();
            uni.showToast({
              title: '图片上传成功',
              icon: 'success'
            });
          }
        }, 1000);
      });
    },
    fail: (err) => {
      console.error('选择图片失败:', err);
      if (err.errMsg !== 'chooseImage:fail cancel') {
        uni.showToast({
          title: '选择图片失败',
          icon: 'none'
        });
      }
    }
  });
};

// 录音功能
const recordAudio = () => {
  // 初始化录音管理器
  const recorderManager = uni.getRecorderManager();
  const audioContext = uni.createInnerAudioContext();
  
  let isRecording = false;
  
  // 显示操作菜单
  uni.showActionSheet({
    itemList: ['开始录音', '取消'],
    success: (res) => {
      if (res.tapIndex === 0) {
        // 配置录音参数
        const options = {
          duration: 60000, // 最长录音时间60秒
          sampleRate: 44100,
          numberOfChannels: 1,
          encodeBitRate: 128000,
          format: 'mp3',
          frameSize: 50
        };
        
        // 开始录音
        recorderManager.start(options);
        isRecording = true;
        
        // 显示录音中提示
        uni.showToast({
          title: '录音中...',
          icon: 'none',
          duration: 60000
        });
        
        // 录音停止事件处理
        recorderManager.onStop((res) => {
          isRecording = false;
          uni.hideToast();
          
          const tempFilePath = res.tempFilePath;
          const duration = res.duration;
          
          if (tempFilePath) {
            // 显示操作菜单
            uni.showActionSheet({
              itemList: ['播放录音', '插入笔记', '取消'],
              success: (actionRes) => {
                switch (actionRes.tapIndex) {
                  case 0:
                    // 播放录音
                    audioContext.src = tempFilePath;
                    audioContext.play();
                    break;
                  case 1:
                    // 插入到笔记中（这里只是示例，实际项目中应该上传音频文件）
                    const audioUrl = tempFilePath; // 实际项目中应该是服务器返回的URL
                    insertText(`[音频(${Math.floor(duration / 1000)}s)](${audioUrl})\n`);
                    uni.showToast({
                      title: '音频已插入',
                      icon: 'success'
                    });
                    break;
                }
              }
            });
          }
        });
        
        // 录音错误事件处理
        recorderManager.onError((err) => {
          isRecording = false;
          uni.hideToast();
          console.error('录音失败:', err);
          uni.showToast({
            title: '录音失败',
            icon: 'none'
          });
        });
        
        // 3秒后显示停止录音的提示
        setTimeout(() => {
          if (isRecording) {
            uni.showToast({
              title: '点击停止录音',
              icon: 'none'
            });
            
            // 点击屏幕任意位置停止录音
            document.addEventListener('click', stopRecording);
          }
        }, 3000);
      }
    }
  });
  
  // 停止录音的函数
  const stopRecording = () => {
    if (isRecording) {
      recorderManager.stop();
      document.removeEventListener('click', stopRecording);
    }
  };
};

// 渲染Markdown函数增强，支持图片和音频渲染
const enhancedRenderMarkdown = () => {
  // 先调用原有的渲染函数
  renderMarkdown();
  
  // 增强图片和音频的渲染
  let html = renderedMarkdown.value;
  
  // 渲染图片（如果需要特殊处理的话）
  // 这里使用默认的HTML img标签即可
  
  // 渲染音频播放器
  html = html.replace(/\[音频\((\d+)s\)\]\(([^)]+)\)/g, '<audio controls src="$2" style="width: 100%; margin: 20rpx 0;"><source src="$2" type="audio/mpeg">您的浏览器不支持音频播放。</audio>');
  
  renderedMarkdown.value = html;
};

// 替换原有的watch，使用增强的渲染函数
watch(noteContent, () => {
  enhancedRenderMarkdown();
});

// 替换loadNoteData中的渲染调用
const enhancedLoadNoteData = (id: string) => {
  loadNoteData(id);
  // 使用增强的渲染函数重新渲染
  setTimeout(() => {
    enhancedRenderMarkdown();
  }, 0);
};

// 替换原有的loadNoteData调用
onMounted(() => {
  // 获取页面参数
  const pages = getCurrentPages();
  const currentPage = pages[pages.length - 1] as any;
  const id = currentPage?.options?.id as string;
  if (id) {
    isNewNote.value = false;
    noteId.value = id;
    enhancedLoadNoteData(id);
  }
  
  // 初始化背景音乐上下文
  initBgMusic();
});

// 初始化背景音乐
const initBgMusic = () => {
  if (!bgMusicContext) {
    bgMusicContext = uni.createInnerAudioContext();
    bgMusicContext.loop = true; // 设置循环播放
    bgMusicContext.volume = 0.3; // 设置默认音量为30%
    
    // 监听播放完成事件
    bgMusicContext.onEnded(() => {
      if (isMusicPlaying.value) {
        bgMusicContext.play(); // 确保循环播放
      }
    });
    
    // 监听错误事件
    bgMusicContext.onError((err) => {
      console.error('背景音乐播放错误:', err);
      isMusicPlaying.value = false;
      uni.showToast({
        title: '背景音乐播放失败',
        icon: 'none'
      });
    });
  }
};

// 背景音乐选项（实际项目中应替换为真实的音频文件URL）
const bgMusicOptions = [
  { name: '轻松钢琴曲', url: 'https://example.com/music/piano.mp3' },
  { name: '自然雨声', url: 'https://example.com/music/rain.mp3' },
  { name: '冥想音乐', url: 'https://example.com/music/meditation.mp3' },
  { name: '咖啡厅环境音', url: 'https://example.com/music/cafe.mp3' }
];

// 切换背景音乐
const toggleBackgroundMusic = () => {
  if (isMusicPlaying.value) {
    // 如果正在播放，则停止
    stopBackgroundMusic();
  } else {
    // 如果未播放，则显示选择菜单
    showMusicSelectionMenu();
  }
};

// 显示音乐选择菜单
const showMusicSelectionMenu = () => {
  const musicNames = bgMusicOptions.map(music => music.name);
  
  uni.showActionSheet({
    itemList: [...musicNames, '取消'],
    success: (res) => {
      if (res.tapIndex >= 0 && res.tapIndex < bgMusicOptions.length) {
        // 选择了某个音乐
        const selectedMusic = bgMusicOptions[res.tapIndex];
        playBackgroundMusic(selectedMusic.url, selectedMusic.name);
      }
    }
  });
};

// 播放背景音乐
const playBackgroundMusic = (musicUrl, musicName) => {
  if (!bgMusicContext) {
    initBgMusic();
  }
  
  try {
    // 停止当前播放的音乐
    if (isMusicPlaying.value) {
      bgMusicContext.stop();
    }
    
    // 设置新的音乐源
    currentBgMusic.value = musicName;
    bgMusicContext.src = musicUrl;
    
    // 开始播放
    bgMusicContext.play();
    isMusicPlaying.value = true;
    
    uni.showToast({
      title: `正在播放：${musicName}`,
      icon: 'none'
    });
  } catch (error) {
    console.error('播放背景音乐失败:', error);
    isMusicPlaying.value = false;
    uni.showToast({
      title: '播放失败，请重试',
      icon: 'none'
    });
  }
};

// 停止背景音乐
const stopBackgroundMusic = () => {
  if (bgMusicContext && isMusicPlaying.value) {
    bgMusicContext.stop();
    isMusicPlaying.value = false;
    uni.showToast({
      title: '背景音乐已关闭',
      icon: 'none'
    });
  }
};

// 调整背景音乐音量
const adjustMusicVolume = (volume) => {
  if (bgMusicContext) {
    bgMusicContext.volume = volume;
    uni.showToast({
      title: `音量已调整至${Math.round(volume * 100)}%`,
      icon: 'none'
    });
  }
};

// 在页面卸载时停止背景音乐
onUnmounted(() => {
  if (bgMusicContext) {
    bgMusicContext.stop();
    bgMusicContext.destroy();
  }
});
</script>

<style scoped>
.editor-container {
  height: 100vh;
  background-color: #f5f7fa;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #007AFF;
  padding: 30rpx;
  color: #fff;
}

.header-left, .header-right {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.back-button {
  font-size: 28rpx;
}

.note-id {
  font-size: 24rpx;
  opacity: 0.8;
}

.action-btn {
  padding: 10rpx 20rpx;
  font-size: 28rpx;
  border-radius: 20rpx;
  background-color: rgba(255, 255, 255, 0.2);
}

.action-btn.primary {
  background-color: #fff;
  color: #007AFF;
  font-weight: bold;
}

.edit-mode, .preview-mode {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.note-title-input {
  background-color: #fff;
  border: none;
  padding: 30rpx;
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  border-bottom: 1rpx solid #e0e0e0;
}

.editor-toolbar {
  display: flex;
  background-color: #fff;
  padding: 10rpx 20rpx;
  border-bottom: 1rpx solid #e0e0e0;
  flex-wrap: wrap;
}

.toolbar-section {
  display: flex;
  gap: 10rpx;
  margin-right: 30rpx;
}

.toolbar-item {
  padding: 10rpx 20rpx;
  font-size: 26rpx;
  background-color: #f5f5f5;
  border-radius: 15rpx;
  color: #666;
}

.toolbar-item:active {
  background-color: #e0e0e0;
}

.tags-container {
  background-color: #fff;
  padding: 20rpx 30rpx;
  border-bottom: 1rpx solid #e0e0e0;
}

.tags-label {
  font-size: 28rpx;
  color: #666;
  display: block;
  margin-bottom: 15rpx;
}

.tags-input-area {
  display: flex;
  flex-wrap: wrap;
  gap: 15rpx;
  align-items: center;
}

.tag-item {
  display: flex;
  align-items: center;
  background-color: #e3f2fd;
  padding: 10rpx 20rpx;
  border-radius: 20rpx;
  font-size: 26rpx;
  color: #007AFF;
}

.tag-remove {
  margin-left: 10rpx;
  font-size: 32rpx;
  font-weight: bold;
}

.tag-input {
  flex: 1;
  min-width: 150rpx;
  padding: 10rpx;
  border: none;
  font-size: 26rpx;
}

.editor-content {
  flex: 1;
  background-color: #fff;
  overflow-y: auto;
}

.content-textarea {
  width: 100%;
  height: 100%;
  padding: 30rpx;
  border: none;
  font-size: 28rpx;
  line-height: 1.6;
  color: #333;
  box-sizing: border-box;
}

.editor-tips {
  padding: 20rpx 30rpx;
  background-color: #fff3cd;
  color: #856404;
  font-size: 24rpx;
}

.preview-mode {
  background-color: #fff;
}

.preview-content {
  flex: 1;
  padding: 40rpx;
  overflow-y: auto;
}

.markdown-preview {
  font-size: 28rpx;
  line-height: 1.8;
  color: #333;
}

.markdown-preview h1 {
  font-size: 40rpx;
  margin-bottom: 30rpx;
  color: #333;
}

.markdown-preview h2 {
  font-size: 36rpx;
  margin: 30rpx 0 20rpx;
  color: #333;
}

.markdown-preview h3 {
  font-size: 32rpx;
  margin: 25rpx 0 15rpx;
  color: #333;
}

.markdown-preview p {
  margin-bottom: 20rpx;
}

.markdown-preview strong {
  font-weight: bold;
}

.markdown-preview em {
  font-style: italic;
  color: #666;
}

.markdown-preview code {
  background-color: #f5f5f5;
  padding: 2rpx 10rpx;
  border-radius: 5rpx;
  font-family: monospace;
  color: #e91e63;
}

.markdown-preview pre {
  background-color: #f5f5f5;
  padding: 20rpx;
  border-radius: 15rpx;
  overflow-x: auto;
  margin: 20rpx 0;
}

.markdown-preview pre code {
  background-color: transparent;
  padding: 0;
  color: #333;
}

.markdown-preview ul {
  margin-left: 30rpx;
  margin-bottom: 20rpx;
}

.markdown-preview li {
  margin-bottom: 10rpx;
  list-style-type: disc;
}

.markdown-preview blockquote {
  border-left: 5rpx solid #007AFF;
  padding-left: 20rpx;
  color: #666;
  margin: 20rpx 0;
}

.preview-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 15rpx;
  margin-bottom: 30rpx;
}

.preview-tag {
  background-color: #e3f2fd;
  padding: 10rpx 20rpx;
  border-radius: 20rpx;
  font-size: 26rpx;
  color: #007AFF;
}
</style>