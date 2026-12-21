<template>
  <view class="settings-container">
    <!-- 页面头部 -->
    <view class="page-header">
      <view class="back-button" @click="goBack">
        <text>← 返回</text>
      </view>
      <text class="page-title">设置</text>
      <view class="header-placeholder"></view>
    </view>
    
    <!-- 用户信息卡片 -->
    <view class="user-card">
      <view class="user-avatar">
        <!-- 图片已删除 -->
      </view>
      <view class="user-info">
        <text class="user-name">{{ userName }}</text>
        <text class="user-level">学习等级：Lv.{{ userLevel }}</text>
      </view>
      <view class="edit-profile" @click="editProfile">
        <text>编辑资料</text>
      </view>
    </view>
    
    <!-- 设置项分组 -->
    <view class="settings-group">
      <text class="group-title">学习设置</text>
      
      <!-- AI模型选择 -->
      <view class="setting-item" @click="showAIModelSelect">
        <view class="setting-label">
          <view class="setting-icon">🤖</view>
          <text class="setting-text">AI模型选择</text>
        </view>
        <view class="setting-value">
          <text>{{ selectedAIModel }}</text>
          <text class="arrow">→</text>
        </view>
      </view>
      
      <!-- 主题设置 -->
      <view class="setting-item" @click="toggleTheme">
        <view class="setting-label">
          <view class="setting-icon">🎨</view>
          <text class="setting-text">深色模式</text>
        </view>
        <switch :checked="isDarkTheme" @change="toggleTheme"></switch>
      </view>
      
      <!-- 通知设置 -->
      <view class="setting-item">
        <view class="setting-label">
          <view class="setting-icon">🔔</view>
          <text class="setting-text">每日学习提醒</text>
        </view>
        <switch :checked="isNotificationEnabled" @change="toggleNotification"></switch>
      </view>
      
      <!-- 自动保存 -->
      <view class="setting-item">
        <view class="setting-label">
          <view class="setting-icon">💾</view>
          <text class="setting-text">自动保存笔记</text>
        </view>
        <switch :checked="isAutoSaveEnabled" @change="toggleAutoSave"></switch>
      </view>
    </view>
    
    <view class="settings-group">
      <text class="group-title">数据管理</text>
      
      <!-- 导出笔记 -->
      <view class="setting-item" @click="exportNotes">
        <view class="setting-label">
          <view class="setting-icon">📤</view>
          <text class="setting-text">导出笔记</text>
        </view>
        <view class="setting-value">
          <text>PDF/Markdown</text>
          <text class="arrow">→</text>
        </view>
      </view>
      
      <!-- 数据同步 -->
      <view class="setting-item" @click="syncData">
        <view class="setting-label">
          <view class="setting-icon">🔄</view>
          <text class="setting-text">同步数据</text>
        </view>
        <view class="setting-value">
          <text>{{ lastSyncTime }}</text>
          <text class="arrow">→</text>
        </view>
      </view>
      
      <!-- 清除缓存 -->
      <view class="setting-item" @click="clearCache">
        <view class="setting-label">
          <view class="setting-icon">🧹</view>
          <text class="setting-text">清除缓存</text>
        </view>
        <view class="setting-value">
          <text>{{ cacheSize }}</text>
          <text class="arrow">→</text>
        </view>
      </view>
    </view>
    
    <view class="settings-group">
      <text class="group-title">关于</text>
      
      <!-- 关于我们 -->
      <view class="setting-item" @click="showAbout">
        <view class="setting-label">
          <view class="setting-icon">ℹ️</view>
          <text class="setting-text">关于我们</text>
        </view>
        <view class="setting-value">
          <text class="arrow">→</text>
        </view>
      </view>
      
      <!-- 版本信息 -->
      <view class="setting-item">
        <view class="setting-label">
          <view class="setting-icon">📱</view>
          <text class="setting-text">版本信息</text>
        </view>
        <view class="setting-value">
          <text>{{ appVersion }}</text>
        </view>
      </view>
      
      <!-- 隐私政策 -->
      <view class="setting-item" @click="showPrivacyPolicy">
        <view class="setting-label">
          <view class="setting-icon">🔒</view>
          <text class="setting-text">隐私政策</text>
        </view>
        <view class="setting-value">
          <text class="arrow">→</text>
        </view>
      </view>
      
      <!-- 用户协议 -->
      <view class="setting-item" @click="showUserAgreement">
        <view class="setting-label">
          <view class="setting-icon">📄</view>
          <text class="setting-text">用户协议</text>
        </view>
        <view class="setting-value">
          <text class="arrow">→</text>
        </view>
      </view>
    </view>
    
    <!-- 退出登录按钮 -->
    <view class="logout-section">
      <button class="logout-btn" @click="logout">退出登录</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { showToast, showModal } from '@dcloudio/uni-app';
// 在uni-app中使用uni.navigateTo等API而不是Vue Router

// 用户信息
const userName = ref('学习达人');
const userLevel = ref(3);

// 设置项状态
const selectedAIModel = ref('GPT-3.5');
const isDarkTheme = ref(false);
const isNotificationEnabled = ref(true);
const isAutoSaveEnabled = ref(true);
const lastSyncTime = ref('2024-01-15 10:30');
const cacheSize = ref('12.5MB');
const appVersion = ref('v1.0.0');

// AI模型选项
const aiModels = ref(['GPT-3.5', 'GPT-4', '文心一言', '通义千问', 'ChatGLM']);

// 切换主题
const toggleTheme = () => {
  isDarkTheme.value = !isDarkTheme.value;
  showToast({
    title: isDarkTheme.value ? '已切换到深色模式' : '已切换到浅色模式',
    icon: 'none'
  });
  // 实际项目中这里应该调用UniApp的主题设置API
};

// 切换通知
const toggleNotification = () => {
  isNotificationEnabled.value = !isNotificationEnabled.value;
};

// 切换自动保存
const toggleAutoSave = () => {
  isAutoSaveEnabled.value = !isAutoSaveEnabled.value;
};

// 显示AI模型选择
const showAIModelSelect = () => {
  // 实际项目中应该使用UniApp的选择器组件
  showToast({
    title: 'AI模型选择功能开发中',
    icon: 'none'
  });
};

// 导出笔记
const exportNotes = () => {
  showModal({
    title: '导出笔记',
    content: '请选择导出格式',
    confirmText: 'PDF',
    cancelText: 'Markdown',
    success: (res) => {
      if (res.confirm) {
        showToast({
          title: '正在导出PDF...',
          icon: 'none'
        });
      } else if (res.cancel) {
        showToast({
          title: '正在导出Markdown...',
          icon: 'none'
        });
      }
    }
  });
};

// 同步数据
const syncData = () => {
  showToast({
    title: '正在同步数据...',
    icon: 'loading'
  });
  
  // 模拟同步延迟
  setTimeout(() => {
    lastSyncTime.value = new Date().toLocaleString('zh-CN');
    showToast({
      title: '同步成功',
      icon: 'success'
    });
  }, 1500);
};

// 清除缓存
const clearCache = () => {
  showModal({
    title: '清除缓存',
    content: '确定要清除所有缓存数据吗？',
    success: (res) => {
      if (res.confirm) {
        cacheSize.value = '0KB';
        showToast({
          title: '缓存已清除',
          icon: 'success'
        });
      }
    }
  });
};

// 编辑资料
const editProfile = () => {
  showToast({
    title: '编辑资料功能开发中',
    icon: 'none'
  });
};

// 显示关于
const showAbout = () => {
  showToast({
    title: '关于我们功能开发中',
    icon: 'none'
  });
};

// 显示隐私政策
const showPrivacyPolicy = () => {
  showToast({
    title: '隐私政策功能开发中',
    icon: 'none'
  });
};

// 显示用户协议
const showUserAgreement = () => {
  showToast({
    title: '用户协议功能开发中',
    icon: 'none'
  });
};

// 退出登录
const logout = () => {
  showModal({
    title: '退出登录',
    content: '确定要退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        // 实际项目中这里应该清除登录状态和相关数据
        uni.reLaunch({
          url: '/pages/login/index'
        });
      }
    }
  });
};

// 返回上一页
const goBack = () => {
  uni.navigateBack();
};
</script>

<style scoped>
.settings-container {
  height: 100vh;
  background-color: #f5f7fa;
  padding-bottom: 30rpx;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: #fff;
  padding: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.back-button {
  font-size: 28rpx;
  color: #007AFF;
}

.page-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
}

.header-placeholder {
  width: 60rpx;
}

.user-card {
  display: flex;
  align-items: center;
  background-color: #fff;
  margin: 20rpx;
  padding: 30rpx;
  border-radius: 15rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.user-avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 30rpx;
}

.user-avatar image {
  width: 100%;
  height: 100%;
}

.user-info {
  flex: 1;
}

.user-name {
  display: block;
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 10rpx;
}

.user-level {
  display: block;
  font-size: 26rpx;
  color: #666;
}

.edit-profile {
  padding: 10rpx 20rpx;
  font-size: 26rpx;
  color: #007AFF;
  background-color: #e3f2fd;
  border-radius: 15rpx;
}

.settings-group {
  background-color: #fff;
  margin: 20rpx;
  border-radius: 15rpx;
  overflow: hidden;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.group-title {
  display: block;
  font-size: 26rpx;
  color: #999;
  padding: 20rpx 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-label {
  display: flex;
  align-items: center;
}

.setting-icon {
  font-size: 36rpx;
  margin-right: 20rpx;
}

.setting-text {
  font-size: 28rpx;
  color: #333;
}

.setting-value {
  display: flex;
  align-items: center;
  font-size: 26rpx;
  color: #999;
}

.arrow {
  margin-left: 10rpx;
  font-size: 24rpx;
}

.logout-section {
  padding: 30rpx 20rpx;
}

.logout-btn {
  width: 100%;
  background-color: #fff;
  color: #ff4444;
  font-size: 32rpx;
  border-radius: 15rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}
</style>