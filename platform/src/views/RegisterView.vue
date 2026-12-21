<template>
  <div class="register-container">
    <aside class="auth-aside">
      <span>Join Interview Lab</span>
      <h1>建立你的面试训练档案</h1>
      <p>注册后可保存错题、评分记录、模拟面试进度和岗位匹配结果。</p>
      <div class="auth-stats">
        <div><strong>4步</strong><em>冲刺闭环</em></div>
        <div><strong>实时</strong><em>岗位推荐</em></div>
      </div>
    </aside>
    <div class="register-form">
      <h2>用户注册</h2>
      <form @submit.prevent="handleRegister">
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
          <label for="email">邮箱</label>
          <input 
            type="email" 
            id="email" 
            v-model="form.email" 
            required 
            placeholder="请输入邮箱"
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
        
        <button type="submit" class="register-button" :disabled="isLoading">
          {{ isLoading ? '注册中...' : '注册' }}
        </button>
      </form>
      <p class="login-link">
        已有账号？<router-link to="/login">立即登录</router-link>
      </p>
      <div v-if="error" class="error-message">
        {{ error }}
      </div>
      <div v-if="success" class="success-message">
        {{ success }}
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import authService from '../services/authService';

export default {
  name: 'RegisterView',
  setup() {
    const router = useRouter();
    const form = ref({
      username: '',
      email: '',
      password: ''
    });
    const isLoading = ref(false);
    const error = ref('');
    const success = ref('');

    const handleRegister = async () => {
      // 重置消息
      error.value = '';
      success.value = '';
      
      try {
        isLoading.value = true;
        
        // 调用注册API
        const response = await authService.register(form.value);
        
        if (response.success) {
          // 注册成功提示
          success.value = '注册成功，请登录！';
          
          // 清空表单
          form.value = {
            username: '',
            email: '',
            password: ''
          };
          
          // 2秒后跳转到登录页面
          setTimeout(() => {
            router.push('/login');
          }, 2000);
        } else {
          error.value = response.message || '注册失败';
        }
      } catch (err) {
        console.error('注册错误:', err);
        error.value = err.message || '服务器错误，请稍后再试';
      } finally {
        isLoading.value = false;
      }
    };

    return {
      form,
      isLoading,
      error,
      success,
      handleRegister
    };
  }
};
</script>

<style scoped>
.register-container {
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
  min-height: 450px;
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

.register-form {
  background-color: rgba(255, 255, 255, 0.94);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  box-shadow: var(--shadow-lg);
  padding: 34px;
  width: 100%;
  max-width: 400px;
}

.register-form h2 {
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

.register-button {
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

.register-button:hover:not(:disabled) {
  background-color: var(--primary-hover);
}

.register-button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.login-link {
  text-align: center;
  margin-top: 20px;
  color: var(--text-secondary);
}

.login-link a {
  color: var(--primary-color);
  text-decoration: none;
  font-weight: 500;
}

.login-link a:hover {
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

.success-message {
  margin-top: 16px;
  padding: 10px;
  background-color: #efe;
  border: 1px solid #cfc;
  border-radius: 4px;
  color: #3a3;
  text-align: center;
}

@media (max-width: 820px) {
  .register-container {
    grid-template-columns: 1fr;
  }
}
</style>
