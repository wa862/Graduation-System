<template>
  <view class="login-container">
    <view class="login-header">
      <text class="app-title">智学工坊</text>
      <text class="app-slogan">让学习更高效，让知识更扎实</text>
    </view>

    <view class="login-form">
      <view class="form-item">
        <text class="label">用户名</text>
        <input
          v-model="username"
          class="input"
          placeholder="请输入用户名"
          type="text"
          @input="validateForm"
        />
      </view>

      <view class="form-item">
        <text class="label">密码</text>
        <input
          v-model="password"
          class="input"
          placeholder="请输入密码"
          type="password"
          password="true"
          @input="validateForm"
        />
      </view>

      <view class="form-options">
        <view class="option-item">
          <checkbox-group @change="onRememberChange">
            <label class="checkbox-label">
              <checkbox value="remember" :checked="rememberPassword" /> 记住密码
            </label>
          </checkbox-group>
        </view>
        <text class="forgot-password">忘记密码？</text>
      </view>

      <button
        class="login-btn"
        :disabled="!isFormValid"
        @click="handleLogin"
      >
        登录
      </button>

      <view class="register-link">
        还没有账号？<text @click="goToRegister">立即注册</text>
      </view>
    </view>

    <view class="login-footer">
      <text class="footer-text">其他登录方式</text>
      <view class="third-party-login">
        <view class="login-icon">🔔</view>
        <view class="login-icon">💬</view>
        <view class="login-icon">📱</view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

// 表单数据
const username = ref('');
const password = ref('');
const rememberPassword = ref(false);

// 表单验证
const isFormValid = computed(() => {
  return username.value.trim().length > 0 && password.value.trim().length > 0;
});

// 表单验证函数
const validateForm = () => {
  console.log('表单验证');
};

// 处理"记住密码"选择事件
const onRememberChange = (e: any) => {
  rememberPassword.value = e.detail.value.includes('remember');
};

// 登录逻辑
const handleLogin = async () => {
  try {
    uni.showLoading({ title: '登录中...' });

    // 模拟异步登录请求
    await new Promise(resolve => setTimeout(resolve, 1500));

    const mockUserInfo = {
      id: '1',
      username: username.value,
      name: '学习达人',
      level: 3,
      avatar: '../../static/user-avatar.png'
    };

    // 保存登录信息
    if (rememberPassword.value) {
      uni.setStorageSync('username', username.value);
      uni.setStorageSync('password', password.value);
    } else {
      uni.removeStorageSync('username');
      uni.removeStorageSync('password');
    }

    uni.setStorageSync('token', 'mock_token_' + Date.now());
    uni.setStorageSync('userInfo', JSON.stringify(mockUserInfo));

    uni.showToast({ title: '登录成功', icon: 'success' });

    // 使用 uni-app 的路由跳转
    uni.switchTab({
      url: '/pages/dashboard/index'
    });
  } catch (error) {
    console.error('登录失败:', error);
    uni.showToast({ title: '登录失败，请检查用户名和密码', icon: 'none' });
  } finally {
    uni.hideLoading();
  }
};

// 跳转注册页面
const goToRegister = () => {
  uni.navigateTo({
    url: '/pages/register/index'
  });
};

// 初始化表单
const initForm = () => {
  const savedUsername = uni.getStorageSync('username');
  const savedPassword = uni.getStorageSync('password');

  if (savedUsername && savedPassword) {
    username.value = savedUsername;
    password.value = savedPassword;
    rememberPassword.value = true;
  }
};

initForm();
</script>

<style scoped>
.login-container {
  height: 100vh;
  background-color: #f5f7fa;
  display: flex;
  flex-direction: column;
  padding: 60rpx 40rpx;
  box-sizing: border-box;
}

.login-header {
  text-align: center;
  margin-bottom: 80rpx;
  margin-top: 60rpx;
}

.app-title {
  display: block;
  font-size: 64rpx;
  font-weight: bold;
  color: #007AFF;
  margin-bottom: 20rpx;
}

.app-slogan {
  display: block;
  font-size: 28rpx;
  color: #666;
}

.login-form {
  flex: 1;
  background-color: #fff;
  border-radius: 20rpx;
  padding: 40rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.form-item {
  margin-bottom: 30rpx;
}

.label {
  display: block;
  font-size: 28rpx;
  color: #333;
  margin-bottom: 15rpx;
  font-weight: bold;
}

.input {
  width: 100%;
  height: 80rpx;
  border: 2rpx solid #e0e0e0;
  border-radius: 10rpx;
  padding: 0 20rpx;
  font-size: 28rpx;
  box-sizing: border-box;
}

.input:focus {
  border-color: #007AFF;
  outline: none;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40rpx;
  font-size: 26rpx;
  color: #666;
}

.option-item {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.forgot-password {
  color: #007AFF;
}

.login-btn {
  width: 100%;
  height: 90rpx;
  background-color: #007AFF;
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
  border-radius: 15rpx;
  margin-bottom: 30rpx;
}

.login-btn:disabled {
  background-color: #ccc;
}

.register-link {
  text-align: center;
  font-size: 28rpx;
  color: #666;
}

.register-link text {
  color: #007AFF;
  font-weight: bold;
}

.login-footer {
  margin-top: 60rpx;
  text-align: center;
}

.footer-text {
  display: block;
  font-size: 26rpx;
  color: #999;
  margin-bottom: 30rpx;
}

.third-party-login {
  display: flex;
  justify-content: center;
  gap: 60rpx;
}

.login-icon {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  background-color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
}
</style>