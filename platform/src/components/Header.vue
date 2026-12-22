<template>
  <header class="header" :class="{ scrolled: isScrolled }">
    <nav class="navbar">
      <div class="logo">
        <i class="fas fa-cube"></i>
        <span>智面未来</span>
      </div>
      <ul class="nav-menu">
        <li><router-link to="/" class="nav-link"><i class="fas fa-home"></i> 首页</router-link></li>
        <li><router-link to="/courses" class="nav-link"><i class="fas fa-route"></i> 面试路径</router-link></li>
        <li><router-link to="/questions" class="nav-link"><i class="fas fa-question-circle"></i> 八股题库</router-link></li>
        <li><router-link to="/interview-lab" class="nav-link"><i class="fas fa-video"></i> 实战舱</router-link></li>
        <li><router-link to="/error-collection" class="nav-link"><i class="fas fa-exclamation-triangle"></i> 错题集</router-link></li>
        <li><router-link to="/resources" class="nav-link"><i class="fas fa-folder"></i> 面试资料</router-link></li>
        <li><router-link to="/recruit" class="nav-link"><i class="fas fa-briefcase"></i> 企业直招</router-link></li>
        <li><router-link to="/graph" class="nav-link"><i class="fas fa-project-diagram"></i> 知识图谱</router-link></li>
      </ul>
      <div class="auth-buttons">
        <template v-if="!isAuthenticated">
          <router-link to="/login" class="btn btn-outline">登录</router-link>
          <router-link to="/register" class="btn btn-primary">注册</router-link>
        </template>
        <template v-else-if="currentUser">
          <div class="user-info">
            <span class="username">{{ currentUser.username }}</span>
            <button class="btn btn-outline" @click="handleLogout">登出</button>
          </div>
        </template>
      </div>
    </nav>
  </header>
</template>

<script>
import { ref, onMounted, onBeforeUnmount, computed } from 'vue';
import { useRouter } from 'vue-router';
import authService from '../services/authService';

export default {
  name: 'Header',
  setup() {
    const isScrolled = ref(false);
    const currentUser = ref(null);
    const router = useRouter();
    
    // 计算属性：检查用户是否已登录
    const isAuthenticated = computed(() => {
      return authService.isAuthenticated();
    });
    
    // 处理滚动事件
    const handleScroll = () => {
      isScrolled.value = window.scrollY > 10;
    };
    
    // 处理登出
    const handleLogout = () => {
      authService.logout();
      currentUser.value = null;
      // 刷新页面以更新状态
      router.push('/');
    };
    
    // 加载当前用户信息
    const loadUserInfo = () => {
      if (isAuthenticated.value) {
        currentUser.value = authService.getCurrentUser();
      }
    };
    
    // 生命周期钩子
    onMounted(() => {
      window.addEventListener('scroll', handleScroll);
      loadUserInfo();
      
      // 监听路由变化，重新加载用户信息
      router.beforeEach(() => {
        loadUserInfo();
      });
    });
    
    onBeforeUnmount(() => {
      window.removeEventListener('scroll', handleScroll);
    });
    
    return {
      isScrolled,
      currentUser,
      isAuthenticated,
      handleScroll,
      handleLogout
    };
  }
};
</script>

<style scoped>
.header {
  background: rgba(255, 255, 255, 0.94);
  border-bottom: 1px solid rgba(220, 230, 240, 0.92);
  backdrop-filter: blur(16px);
  position: sticky;
  top: 0;
  z-index: 1000;
  transition: var(--transition);
}

.header.scrolled {
  box-shadow: var(--shadow-md);
}

.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 18px;
  min-height: 64px;
  padding: 10px 24px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  font-size: 18px;
  font-weight: 900;
  color: var(--secondary-color);
}

.logo i {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background: linear-gradient(135deg, var(--primary-color), #14b8a6);
  color: white;
  font-size: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.nav-menu {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
  flex: 1;
  list-style: none;
}

.nav-menu li {
  margin-left: 0;
}

.nav-link {
  text-decoration: none;
  color: var(--text-secondary);
  font-weight: 700;
  transition: var(--transition);
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  padding: 9px 10px;
  border-radius: 8px;
  font-size: 13px;
}

.nav-link i {
  width: 16px;
  margin-right: 0;
  text-align: center;
}

.nav-link:hover,
.nav-link.router-link-active {
  color: var(--primary-color);
  background: rgba(15, 159, 143, 0.09);
}

.auth-buttons {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.btn {
  padding: 8px 10px;
  border-radius: 4px;
  font-weight: 700;
  text-decoration: none;
  display: inline-flex;
  justify-content: center;
  cursor: pointer;
  transition: var(--transition);
  margin-left: 0;
  font-size: 13px;
}

.btn:first-child {
  margin-left: 0;
}

.btn-outline {
  background-color: transparent;
  border: 1px solid var(--primary-color);
  color: var(--primary-color);
}

.btn-outline:hover {
  background-color: var(--primary-color);
  color: white;
}

.btn-primary {
  background-color: var(--primary-color);
  border: 1px solid var(--primary-color);
  color: white;
}

.btn-primary:hover {
  background-color: var(--primary-hover);
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.username {
  max-width: 100%;
  font-weight: 500;
  color: var(--text-light);
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

:deep(.btn) {
  margin-left: 0;
}

:deep(.btn:first-child) {
  margin-left: 0;
}

@media (max-width: 992px) {
  .header {
    width: 100%;
    height: auto;
    position: sticky;
    border-bottom: 1px solid rgba(220, 230, 240, 0.92);
  }

  .navbar {
    align-items: center;
    height: auto;
    padding: 12px 15px;
    flex-wrap: wrap;
  }

  .logo {
    width: auto;
    font-size: 16px;
  }

  .nav-menu {
    order: 3;
    width: 100%;
    justify-content: flex-start;
    overflow-x: auto;
    padding-top: 0;
  }

  .nav-link {
    width: auto;
    white-space: nowrap;
  }

  .auth-buttons {
    width: auto;
    flex-direction: row;
  }
}

@media (max-width: 576px) {
  .navbar {
    flex-wrap: wrap;
  }

  .auth-buttons {
    width: 100%;
    flex-direction: row;
  }

  .auth-buttons .btn {
    flex: 1;
  }
}
</style>
