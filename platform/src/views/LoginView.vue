<template>
  <div class="login-container">
    <aside class="auth-aside">
      <span>Interview Prep</span>
      <h1>回到你的面试冲刺台</h1>
      <p>继续刷高频八股、语音模拟面试和岗位匹配推荐。</p>
      <div class="auth-stats">
        <div><strong>2,000+</strong><em>高频题</em></div>
        <div><strong>86</strong><em>平均评分</em></div>
      </div>
    </aside>
    <div class="login-form">
      <h2>用户登录</h2>
      <form @submit.prevent="handleLogin">
        <div class="form-group">
          <label for="username">用户名</label>
          <input 
            type="text" 
            id="username" 
            v-model="form.username" 
            required 
            placeholder="请输入用户名"
          />
        </div>
        
        <div class="form-group">
          <label for="password">密码</label>
          <input 
            type="password" 
            id="password" 
            v-model="form.password" 
            required 
            placeholder="请输入密码"
          />
        </div>
        
        <button type="submit" class="login-button" :disabled="isLoading">
          {{ isLoading ? '登录中...' : '登录' }}
        </button>
      </form>
      
      <p class="register-link">
        还没有账号？<router-link to="/register">立即注册</router-link>
      </p>
      
      <div v-if="error" class="error-message">
        {{ error }}
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import authService from '../services/authService';

export default {
  name: 'LoginView',
  setup() {
    const router = useRouter();
    const form = ref({
      username: '',
      password: ''
    });
    const isLoading = ref(false);
    const error = ref('');

    const handleLogin = async () => {
      // 重置错误信息
      error.value = '';
      
      try {
        isLoading.value = true;
        
        // 调用登录API
        const response = await authService.login(form.value);
        
        if (response.success) {
          // 保存用户信息和token
          localStorage.setItem('user', JSON.stringify(response.data.user));
          localStorage.setItem('token', response.data.token);
          
          // 登录成功后跳转到首页
          router.push('/');
        } else {
          error.value = response.message || '登录失败';
        }
      } catch (err) {
        console.error('登录错误:', err);
        error.value = err.message || '服务器错误，请稍后再试';
      } finally {
        isLoading.value = false;
      }
    };

    return {
      form,
      isLoading,
      error,
      handleLogin
    };
  }
};
</script>

<style scoped>
.login-container {
  display: grid;
  grid-template-columns: minmax(320px, 0.85fr) minmax(360px, 0.65fr);
  gap: 28px;
  max-width: 1040px;
  margin: 0 auto;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 170px);
  padding: 48px 20px;
}

.auth-aside {
  min-height: 420px;
  padding: 42px;
  border-radius: 12px;
  background: #111827;
  color: white;
  display: flex;
  flex-direction: column;
  justify-content: center;
  box-shadow: var(--shadow-lg);
}

.auth-aside span {
  color: var(--primary-color);
  font-weight: 800;
  margin-bottom: 14px;
}

.auth-aside h1 {
  font-size: 38px;
  line-height: 1.18;
  margin-bottom: 16px;
}

.auth-aside p {
  color: #cbd5e1;
  font-size: 16px;
}

.auth-stats {
  display: flex;
  gap: 12px;
  margin-top: 32px;
}

.auth-stats div {
  flex: 1;
  padding: 16px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.08);
}

.auth-stats strong,
.auth-stats em {
  display: block;
}

.auth-stats em {
  color: #cbd5e1;
  font-style: normal;
  margin-top: 4px;
}

.login-form {
  background-color: rgba(255, 255, 255, 0.94);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  box-shadow: var(--shadow-lg);
  padding: 34px;
  width: 100%;
  max-width: 400px;
}

.login-form h2 {
  text-align: center;
  margin-bottom: 24px;
  color: var(--secondary-color);
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 6px;
  color: var(--text-secondary);
  font-weight: 500;
}

.form-group input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 0.3s;
}

.form-group input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(15, 159, 143, 0.12);
}

.login-button {
  width: 100%;
  padding: 12px;
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.3s;
}

.login-button:hover:not(:disabled) {
  background-color: var(--primary-hover);
}

.login-button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.register-link {
  text-align: center;
  margin-top: 20px;
  color: var(--text-secondary);
}

.register-link a {
  color: var(--primary-color);
  text-decoration: none;
  font-weight: 500;
}

.register-link a:hover {
  text-decoration: underline;
}

.error-message {
  margin-top: 16px;
  padding: 10px;
  background-color: #fee;
  border: 1px solid #fcc;
  border-radius: 4px;
  color: #c33;
  text-align: center;
}

@media (max-width: 820px) {
  .login-container {
    grid-template-columns: 1fr;
  }
}
</style>
