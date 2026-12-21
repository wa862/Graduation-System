<template>
  <view class="register-container">
    <view class="register-header">
      <view class="back-button" @click="goBack">
        <text>← 返回</text>
      </view>
      <text class="page-title">用户注册</text>
      <view class="header-placeholder"></view>
    </view>
    
    <view class="register-form">
      <view class="form-item">
        <text class="label">用户名</text>
        <input 
          v-model="username" 
          class="input" 
          placeholder="请设置用户名"
          type="text"
          @input="validateForm"
        />
        <text v-if="usernameError" class="error-msg">{{ usernameError }}</text>
      </view>
      
      <view class="form-item">
        <text class="label">密码</text>
        <input 
          v-model="password" 
          class="input" 
          placeholder="请设置密码（不少于6位）"
          type="password"
          password="true"
          @input="validateForm"
        />
        <text v-if="passwordError" class="error-msg">{{ passwordError }}</text>
      </view>
      
      <view class="form-item">
        <text class="label">确认密码</text>
        <input 
          v-model="confirmPassword" 
          class="input" 
          placeholder="请再次输入密码"
          type="password"
          password="true"
          @input="validateForm"
        />
        <text v-if="confirmPasswordError" class="error-msg">{{ confirmPasswordError }}</text>
      </view>
      
      <view class="form-item">
        <text class="label">邮箱</text>
        <input 
          v-model="email" 
          class="input" 
          placeholder="请输入邮箱地址"
          type="email"
          @input="validateForm"
        />
        <text v-if="emailError" class="error-msg">{{ emailError }}</text>
      </view>
      
      <view class="form-options">
        <view class="option-item">
          <checkbox-group @change="onAgreeTermsChange">
            <label class="checkbox-label">
              <checkbox value="agree" :checked="agreeTerms" /> 
              <text>我已阅读并同意</text> 
              <text class="link-text">用户协议</text> 和 
              <text class="link-text">隐私政策</text>
            </label>
          </checkbox-group>
        </view>
      </view>
      
      <button 
        class="register-btn" 
        :disabled="!isFormValid || isRegistering"
        @click="handleRegister"
      >
        {{ isRegistering ? '注册中...' : '立即注册' }}
      </button>
      
      <view class="login-link">
        已有账号？<text @click="goToLogin">立即登录</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

// 表单数据
const username = ref('');
const password = ref('');
const confirmPassword = ref('');
const email = ref('');
const agreeTerms = ref(false);
const isRegistering = ref(false);

// 表单错误信息
const usernameError = ref('');
const passwordError = ref('');
const confirmPasswordError = ref('');
const emailError = ref('');

// 表单验证
const isFormValid = computed(() => {
  return username.value.trim().length >= 3 &&
         password.value.length >= 6 &&
         password.value === confirmPassword.value &&
         validateEmail(email.value) &&
         agreeTerms.value &&
         !usernameError.value &&
         !passwordError.value &&
         !confirmPasswordError.value &&
         !emailError.value;
});

// 邮箱验证函数
const validateEmail = (email: string) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// 处理协议勾选
const onAgreeTermsChange = (e: any) => {
  agreeTerms.value = e.detail.value.includes('agree');
  validateForm();
};

// 表单验证函数
const validateForm = () => {
  // 重置错误信息
  usernameError.value = '';
  passwordError.value = '';
  confirmPasswordError.value = '';
  emailError.value = '';
  
  // 验证用户名
  if (username.value.trim().length < 3) {
    usernameError.value = '用户名至少需要3个字符';
  }
  
  // 验证密码
  if (password.value.length < 6) {
    passwordError.value = '密码至少需要6个字符';
  }
  
  // 验证确认密码
  if (confirmPassword.value && password.value !== confirmPassword.value) {
    confirmPasswordError.value = '两次输入的密码不一致';
  }
  
  // 验证邮箱
  if (email.value && !validateEmail(email.value)) {
    emailError.value = '请输入有效的邮箱地址';
  }
};

// 处理注册
const handleRegister = async () => {
  try {
    // 最终验证
    validateForm();
    
    if (!isFormValid.value) {
      uni.showToast({
        title: '请检查并修正表单错误',
        icon: 'none'
      });
      return;
    }
    
    // 设置注册状态
    isRegistering.value = true;
    
    // 显示加载状态
    uni.showLoading({
      title: '注册中...'
    });
    
    // 模拟注册请求
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // 模拟注册成功
    uni.showToast({
      title: '注册成功',
      icon: 'success'
    });
    
    // 注册成功后跳转到登录页面
    setTimeout(() => {
      uni.redirectTo({
        url: '/pages/login/login'
      });
    }, 1500);
    
  } catch (error) {
    console.error('注册失败:', error);
    uni.showToast({
      title: '注册失败，请稍后重试',
      icon: 'none'
    });
  } finally {
    isRegistering.value = false;
    uni.hideLoading();
  }
};

// 返回上一页
const goBack = () => {
  uni.navigateBack();
};

// 跳转到登录页面
const goToLogin = () => {
  uni.redirectTo({
    url: '/pages/login/login'
  });
};
</script>

<style scoped>
.register-container {
  height: 100vh;
  background-color: #f5f7fa;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}

.register-header {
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

.register-form {
  flex: 1;
  background-color: #fff;
  margin: 20rpx;
  border-radius: 15rpx;
  padding: 40rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
  overflow-y: auto;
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

.error-msg {
  display: block;
  font-size: 24rpx;
  color: #f44336;
  margin-top: 10rpx;
}

.form-options {
  margin: 30rpx 0 40rpx;
}

.option-item {
  display: flex;
  align-items: center;
  font-size: 26rpx;
  color: #666;
  line-height: 1.5;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 10rpx;
}

.link-text {
  color: #007AFF;
}

.register-btn {
  width: 100%;
  height: 90rpx;
  background-color: #007AFF;
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
  border-radius: 15rpx;
  margin-bottom: 30rpx;
}

.register-btn:disabled {
  background-color: #ccc;
}

.login-link {
  text-align: center;
  font-size: 28rpx;
  color: #666;
}

.login-link text {
  color: #007AFF;
  font-weight: bold;
}
</style>