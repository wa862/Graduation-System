<template>
  <view class="welcome-container">
    <!-- 顶部logo区域 -->
    <view class="logo-section">
      <view class="app-logo">
        <text class="logo-text">智面</text>
        <text class="logo-subtext">未来</text>
      </view>
      <text class="app-slogan">面试快练 · 项目复盘 · 岗位准备</text>
    </view>
    
    <!-- 中间动画区域 -->
    <view class="animation-section">
      <view class="animated-icons">
        <view class="icon-item" :class="{ active: showIcon1 }">📚</view>
        <view class="icon-item" :class="{ active: showIcon2 }">🧠</view>
        <view class="icon-item" :class="{ active: showIcon3 }">🏆</view>
      </view>
    </view>
    
    <!-- 底部按钮区域 -->
    <view class="buttons-section">
      <button class="login-btn" @click="goToLogin">登录</button>
      <button class="register-btn" @click="goToRegister">注册</button>
      <button class="guest-btn" @click="goToDashboard">游客模式</button>
    </view>
    
    <!-- 底部版权信息 -->
    <view class="footer">
      <text class="copyright">InterviewMind</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';

// 动画状态
const showIcon1 = ref(false);
const showIcon2 = ref(false);
const showIcon3 = ref(false);

// 动画效果
onMounted(() => {
  // 顺序显示图标动画
  setTimeout(() => {
    showIcon1.value = true;
  }, 500);
  
  setTimeout(() => {
    showIcon2.value = true;
  }, 1000);
  
  setTimeout(() => {
    showIcon3.value = true;
  }, 1500);
});

// 导航到登录页面
const goToLogin = () => {
  uni.navigateTo({
    url: '/pages/login/index'
  });
};

// 导航到注册页面
const goToRegister = () => {
  uni.navigateTo({
    url: '/pages/register/index'
  });
};

// 游客模式直接进入首页
const goToDashboard = () => {
  uni.switchTab({
    url: '/pages/dashboard/index'
  });
};
</script>

<style scoped>
.welcome-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: 100rpx 40rpx 60rpx;
  background: linear-gradient(135deg, #136958 0%, #163c52 100%);
  box-sizing: border-box;
}

/* Logo区域样式 */
.logo-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 100rpx;
}

.app-logo {
  width: 200rpx;
  height: 200rpx;
  border-radius: 40rpx;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10rpx 30rpx rgba(0, 0, 0, 0.2);
}

.logo-text {
  font-size: 48rpx;
  font-weight: bold;
  color: #136958;
}

.logo-subtext {
  font-size: 36rpx;
  color: #163c52;
  margin-top: 10rpx;
}

.app-slogan {
  font-size: 32rpx;
  color: rgba(255, 255, 255, 0.9);
  margin-top: 40rpx;
  letter-spacing: 2rpx;
}

/* 动画区域样式 */
.animation-section {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
}

.animated-icons {
  display: flex;
  justify-content: center;
  gap: 80rpx;
  width: 100%;
}

.icon-item {
  font-size: 80rpx;
  opacity: 0;
  transform: translateY(50rpx);
  transition: all 0.6s ease;
}

.icon-item.active {
  opacity: 1;
  transform: translateY(0);
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-30rpx);
  }
}

/* 按钮区域样式 */
.buttons-section {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 30rpx;
  margin-bottom: 60rpx;
}

.login-btn, .register-btn, .guest-btn {
  width: 100%;
  height: 90rpx;
  border-radius: 45rpx;
  font-size: 32rpx;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.login-btn {
  background-color: #ffffff;
  color: #136958;
  border: none;
  box-shadow: 0 6rpx 20rpx rgba(102, 126, 234, 0.3);
}

.register-btn {
  background-color: rgba(255, 255, 255, 0.2);
  color: #ffffff;
  border: 2rpx solid rgba(255, 255, 255, 0.3);
}

.guest-btn {
  background-color: transparent;
  color: rgba(255, 255, 255, 0.8);
  border: 2rpx solid rgba(255, 255, 255, 0.3);
}

.login-btn:active, .register-btn:active, .guest-btn:active {
  transform: scale(0.98);
}

/* 底部版权信息 */
.footer {
  width: 100%;
  text-align: center;
}

.copyright {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.7);
}
</style>
