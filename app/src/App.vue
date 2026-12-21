<template>
  <view class="app">
    <!-- uni-app会自动根据pages.json的配置加载对应页面 -->
    <!-- 不需要router-view，使用uni-app的原生页面加载机制 -->
  </view>
</template>

<script setup lang="ts">
import { onLaunch, onShow, onHide } from '@dcloudio/uni-app';
import { userInfo, appConfig, studyStats } from './store';

onLaunch(() => {
  console.log('App Launch');
  // 初始化应用
  initApp();
});

onShow(() => {
  console.log('App Show');
  // 更新应用状态
  updateAppStatus();
});

onHide(() => {
  console.log('App Hide');
});

// 初始化应用
const initApp = async () => {
  try {
    // 检查登录状态
    const isLoggedIn = checkLoginStatus();
    if (isLoggedIn) {
        // 加载用户数据
        try {
          const storedUser = uni.getStorageSync('userInfo');
          if (storedUser) {
            try {
              userInfo.value = JSON.parse(storedUser);
            } catch (e) {
              console.error('解析用户数据失败:', e);
            }
          }
        } catch (error) {
          console.error('加载用户数据失败:', error);
        }
      }
    
    // 加载基础配置 - 配置已经在store中初始化
    console.log('应用配置已加载:', appConfig.value);
    
  } catch (error) {
    console.error('初始化应用失败:', error);
  }
};

// 检查登录状态
const checkLoginStatus = (): boolean => {
  // 模拟检查登录状态
  const token = uni.getStorageSync('token');
  return !!token;
};

// 更新应用状态
const updateAppStatus = () => {
  // 模拟更新状态
  console.log('应用状态已更新');
};
</script>

<style>
/* 全局样式 */
page, view, text, image, navigator, button, input, textarea, switch, radio-group, radio, checkbox-group, checkbox {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

page {
  font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', '微软雅黑', Arial, sans-serif;
  font-size: 28rpx;
  color: #333;
  background-color: #f5f7fa;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* 全局按钮样式 */
button {
  font-size: 28rpx;
  border-radius: 10rpx;
  line-height: 1.5;
}

button::after {
  border: none;
}

/* 输入框样式 */
input, textarea {
  font-size: 28rpx;
  color: #333;
}

/* 链接样式 */
a {
  color: #007AFF;
  text-decoration: none;
}

/* 滚动条样式 */
::-webkit-scrollbar {
  width: 8rpx;
  height: 8rpx;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: #ddd;
  border-radius: 4rpx;
}

::-webkit-scrollbar-thumb:hover {
  background: #bbb;
}

/* 工具类 */
.text-center {
  text-align: center;
}

.text-right {
  text-align: right;
}

.flex {
  display: flex;
}

.flex-center {
  display: flex;
  align-items: center;
  justify-content: center;
}

.flex-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.mt-20 {
  margin-top: 20rpx;
}

.mb-20 {
  margin-bottom: 20rpx;
}

.p-20 {
  padding: 20rpx;
}

/* 动画 */
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.fade-in {
  animation: fadeIn 0.3s ease-in-out;
}

/* 主题色变量 */
:root {
  --primary-color: #007AFF;
  --success-color: #4caf50;
  --warning-color: #ff9800;
  --error-color: #f44336;
  --text-primary: #333;
  --text-secondary: #666;
  --text-placeholder: #999;
  --border-color: #f0f0f0;
  --bg-primary: #fff;
  --bg-secondary: #f5f7fa;
}

page {background:#f3f7f8;color:#19304a}
page button {font-weight:600;padding-inline:12rpx}
page button::after {border:none}
page .bottom-actions,page .input-bar {bottom:calc(14rpx + env(safe-area-inset-bottom));z-index:10}
page .interview-page,page .ai-page {padding-bottom:calc(180rpx + env(safe-area-inset-bottom))}
page .question-card,page .job-card,page .quick-card,page .section-card,page .feature-card,page .mini-card {
 border-radius:16rpx;box-shadow:0 4rpx 12rpx rgba(19,55,67,.05);min-width:0;overflow-wrap:anywhere
}
page .hero-card,page .avatar-stage,page .coach-header,page .top-panel,page .jobs-page .hero {
 background:#143f52;border-radius:16rpx;box-shadow:none
}
page .primary-btn,page .primary-action,page .score-btn,page .send-button,page .filter-chip.active {background:#087e72}
page .pager {position:sticky;bottom:0;background:#f6f7fb;padding:14rpx 0;z-index:2}
</style>
