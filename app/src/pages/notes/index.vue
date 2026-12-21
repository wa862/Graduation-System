<template>
  <view class="notes-container">
    <!-- 页面头部 -->
    <view class="page-header">
      <text class="page-title">我的笔记</text>
      <view class="header-actions">
        <view class="action-btn" @click="handleSearch">
          <text>搜索</text>
        </view>
        <view class="action-btn primary" @click="handleCreateNote">
          <text>+ 新建</text>
        </view>
      </view>
    </view>
    
    <!-- 筛选工具栏 -->
    <view class="filter-toolbar">
      <view 
        class="filter-item" 
        :class="{ active: currentFilter === 'all' }"
        @click="setFilter('all')"
      >
        <text>全部</text>
      </view>
      <view 
        class="filter-item" 
        :class="{ active: currentFilter === 'question' }"
        @click="setFilter('question')"
      >
        <text>题目笔记</text>
      </view>
      <view 
        class="filter-item" 
        :class="{ active: currentFilter === 'summary' }"
        @click="setFilter('summary')"
      >
        <text>知识总结</text>
      </view>
    </view>
    
    <!-- 笔记列表 -->
    <view class="notes-list">
      <view 
        class="note-item" 
        v-for="(note, index) in filteredNotes" 
        :key="note.id"
        @click="editNote(note.id)"
      >
        <view class="note-header">
          <text class="note-title">{{ note.title }}</text>
          <text class="note-date">{{ formatDate(note.createTime) }}</text>
        </view>
        <text class="note-content">{{ truncateText(note.content, 80) }}</text>
        <view class="note-tags">
          <text 
            class="note-tag" 
            v-for="(tag, tagIndex) in note.tags" 
            :key="tagIndex"
          >
            #{{ tag }}
          </text>
        </view>
        <view class="note-footer">
          <text class="note-type" :class="note.type">
            {{ note.type === 'question' ? '题目笔记' : '知识总结' }}
          </text>
          <view class="note-actions">
            <view class="action-icon" @click.stop="shareNote(note.id)">📤</view>
            <view class="action-icon" @click.stop="deleteNote(note.id)">🗑️</view>
          </view>
        </view>
      </view>
      
      <!-- 空状态 -->
      <view v-if="filteredNotes.length === 0" class="empty-state">
        <text class="empty-icon">📝</text>
        <text class="empty-text">暂无笔记</text>
        <text class="empty-desc">点击右上角新建按钮创建你的第一条笔记</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
// 使用uni.showToast和uni.showModal直接调用
import store from '../../store';
// 在uni-app中使用uni.navigateTo等API而不是Vue Router

// 当前筛选条件
const currentFilter = ref('all');

// 模拟笔记数据
const notes = ref([
  {
    id: '1',
    title: '数据结构 - 链表知识点总结',
    content: '链表是一种常见的数据结构，它通过指针将一系列节点连接起来。链表的主要优点是插入和删除操作不需要移动大量元素，时间复杂度为O(1)。常见的链表类型包括单链表、双向链表和循环链表...',
    createTime: '2024-01-15T10:30:00',
    updateTime: '2024-01-15T10:30:00',
    type: 'summary',
    tags: ['数据结构', '链表', '基础']
  },
  {
    id: '2',
    title: '哈希表与冲突解决算法',
    content: '哈希表是一种通过哈希函数将键映射到值的数据结构。哈希冲突是不可避免的，常见的解决方法包括链地址法、开放寻址法、再哈希法和建立公共溢出区等。链地址法是最简单的一种...',
    createTime: '2024-01-14T15:20:00',
    updateTime: '2024-01-14T15:20:00',
    type: 'summary',
    tags: ['数据结构', '哈希表', '算法']
  },
  {
    id: '3',
    title: 'OS - 进程调度算法题目分析',
    content: '这道题考察了进程调度算法中的优先级调度。需要注意的是，优先级调度可能会导致低优先级进程的饥饿问题。解决方法可以是使用优先级老化技术，随着时间的推移提高低优先级进程的优先级...',
    createTime: '2024-01-13T09:15:00',
    updateTime: '2024-01-13T09:15:00',
    type: 'question',
    tags: ['操作系统', '进程调度', '错题']
  }
]);

// 根据筛选条件过滤笔记
const filteredNotes = computed(() => {
  if (currentFilter.value === 'all') {
    return notes.value;
  }
  return notes.value.filter(note => note.type === currentFilter.value);
});

// 设置筛选条件
const setFilter = (filter: string) => {
  currentFilter.value = filter;
};

// 处理搜索
const handleSearch = () => {
  showToast({
    title: '搜索功能开发中',
    icon: 'none'
  });
};

// 创建新笔记
const handleCreateNote = () => {
  uni.navigateTo({
    url: '/pages/notes/edit'
  });
};

// 编辑笔记
const editNote = (noteId: string) => {
  uni.navigateTo({
    url: `/pages/notes/edit?id=${noteId}`
  });
};

// 分享笔记
const shareNote = (noteId: string) => {
  showToast({
    title: '分享功能开发中',
    icon: 'none'
  });
};

// 删除笔记
const deleteNote = (noteId: string) => {
  showModal({
    title: '确认删除',
    content: '确定要删除这条笔记吗？此操作不可撤销。',
    success: (res) => {
      if (res.confirm) {
        // 在实际项目中，这里应该调用API删除笔记
        const index = notes.value.findIndex(note => note.id === noteId);
        if (index !== -1) {
          notes.value.splice(index, 1);
          showToast({
            title: '删除成功',
            icon: 'success'
          });
        }
      }
    }
  });
};

// 格式化日期
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    return '今天';
  } else if (diffDays === 1) {
    return '昨天';
  } else if (diffDays < 7) {
    return `${diffDays}天前`;
  } else {
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  }
};

// 截断文本
const truncateText = (text: string, maxLength: number) => {
  if (text.length <= maxLength) {
    return text;
  }
  return text.substring(0, maxLength) + '...';
};
</script>

<style scoped>
.notes-container {
  height: 100vh;
  background-color: #f5f7fa;
  display: flex;
  flex-direction: column;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #007AFF;
  padding: 30rpx;
  color: #fff;
}

.page-title {
  font-size: 36rpx;
  font-weight: bold;
}

.header-actions {
  display: flex;
  gap: 20rpx;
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

.filter-toolbar {
  display: flex;
  background-color: #fff;
  padding: 0 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.filter-item {
  flex: 1;
  padding: 20rpx 0;
  text-align: center;
  font-size: 28rpx;
  color: #666;
  position: relative;
}

.filter-item.active {
  color: #007AFF;
  font-weight: bold;
}

.filter-item.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 40rpx;
  height: 4rpx;
  background-color: #007AFF;
  border-radius: 2rpx;
}

.notes-list {
  flex: 1;
  overflow-y: auto;
  padding: 20rpx;
}

.note-item {
  background-color: #fff;
  border-radius: 15rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.note-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 15rpx;
}

.note-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  flex: 1;
  margin-right: 20rpx;
}

.note-date {
  font-size: 24rpx;
  color: #999;
}

.note-content {
  font-size: 28rpx;
  color: #666;
  line-height: 1.5;
  margin-bottom: 20rpx;
}

.note-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
  margin-bottom: 15rpx;
}

.note-tag {
  font-size: 24rpx;
  color: #007AFF;
  background-color: #e3f2fd;
  padding: 5rpx 15rpx;
  border-radius: 15rpx;
}

.note-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.note-type {
  font-size: 24rpx;
  padding: 5rpx 15rpx;
  border-radius: 15rpx;
}

.note-type.question {
  background-color: #fff3e0;
  color: #ff9800;
}

.note-type.summary {
  background-color: #e8f5e9;
  color: #4caf50;
}

.note-actions {
  display: flex;
  gap: 20rpx;
}

.action-icon {
  font-size: 32rpx;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 50vh;
  color: #999;
}

.empty-icon {
  font-size: 120rpx;
  margin-bottom: 30rpx;
}

.empty-text {
  font-size: 32rpx;
  margin-bottom: 20rpx;
  font-weight: bold;
}

.empty-desc {
  font-size: 28rpx;
  text-align: center;
  padding: 0 60rpx;
}
</style>