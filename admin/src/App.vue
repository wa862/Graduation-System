<template>
  <div class="app-container">
    <aside class="sidebar" :class="{ 'sidebar-collapsed': isSidebarCollapsed }">
      <div class="sidebar-header">
        <div class="logo" @click="isSidebarCollapsed = !isSidebarCollapsed">
          <i class="fas fa-graduation-cap"></i>
          <span v-if="!isSidebarCollapsed">智面未来</span>
        </div>
      </div>
      <nav class="sidebar-nav">
        <ul>
          <li class="nav-item" :class="{active:currentRoute==='/companies'}"><router-link to="/companies"><i class="fas fa-building"></i><span v-if="!isSidebarCollapsed">企业审核</span></router-link></li>
          <li class="nav-item" :class="{active:currentRoute==='/showcase'}"><router-link to="/showcase" title="专项演示"><i class="fas fa-chart-column"></i><span v-if="!isSidebarCollapsed">专项演示</span></router-link></li>
          <li class="nav-item" :class="{active:currentRoute==='/graph'}"><router-link to="/graph"><i class="fas fa-project-diagram"></i><span v-if="!isSidebarCollapsed">岗位与知识图谱</span></router-link></li>
          <li class="nav-item" :class="{ active: currentRoute === '/dashboard' }">
            <router-link to="/dashboard">
              <i class="fas fa-tachometer-alt"></i>
              <span v-if="!isSidebarCollapsed">仪表盘</span>
            </router-link>
          </li>
          <li class="nav-item" :class="{ active: currentRoute === '/courses' }">
            <router-link to="/courses">
              <i class="fas fa-book"></i>
              <span v-if="!isSidebarCollapsed">路径管理</span>
            </router-link>
          </li>
          <li class="nav-item" :class="{ active: currentRoute === '/questions' }">
            <router-link to="/questions">
              <i class="fas fa-question-circle"></i>
              <span v-if="!isSidebarCollapsed">八股题库</span>
            </router-link>
          </li>
          <li class="nav-item" :class="{ active: currentRoute === '/error-management' }">
            <router-link to="/error-management">
              <i class="fas fa-exclamation-circle"></i>
              <span v-if="!isSidebarCollapsed">错误管理</span>
            </router-link>
          </li>
          <li class="nav-item" :class="{ active: currentRoute === '/error-records' }">
            <router-link to="/error-records">
              <i class="fas fa-clipboard-list"></i>
              <span v-if="!isSidebarCollapsed">错题记录</span>
            </router-link>
          </li>
          <li class="nav-item" :class="{ active: currentRoute === '/resources' }">
            <router-link to="/resources">
              <i class="fas fa-folder"></i>
              <span v-if="!isSidebarCollapsed">面试资料</span>
            </router-link>
          </li>
          <li class="nav-item" :class="{ active: currentRoute === '/students' }">
            <router-link to="/students">
              <i class="fas fa-users"></i>
              <span v-if="!isSidebarCollapsed">学员管理</span>
            </router-link>
          </li>
          <li class="nav-item" :class="{ active: currentRoute === '/interview-questions' }">
            <router-link to="/interview-questions">
              <i class="fas fa-clipboard-list"></i>
              <span v-if="!isSidebarCollapsed">面试题目</span>
            </router-link>
          </li>
          <li class="nav-item" :class="{ active: currentRoute === '/settings' }">
            <router-link to="/settings">
              <i class="fas fa-cog"></i>
              <span v-if="!isSidebarCollapsed">系统设置</span>
            </router-link>
          </li>
        </ul>
      </nav>
    </aside>
    <main class="main-content">
      <header class="main-header">
        <div class="header-left">
          <button class="toggle-sidebar" @click="isSidebarCollapsed = !isSidebarCollapsed">
            <i class="fas fa-bars"></i>
          </button>
          <h1 class="page-title">{{ pageTitle }}</h1>
        </div>
        <div class="header-right">
          <div class="search-box">
            <input type="text" placeholder="搜索...">
            <i class="fas fa-search"></i>
          </div>
          <div class="user-info">
            <span class="user-name">管理员</span>
            <div class="user-avatar">
              <i class="fas fa-user"></i>
            </div>
          </div>
        </div>
      </header>
      <div class="content-wrapper">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </main>
  </div>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      isSidebarCollapsed: false,
      pageTitles: {
        '/dashboard': '仪表盘',
        '/courses': '面试路径管理',
        '/showcase': '专项演示',
        '/companies':'企业审核',
        '/graph': '岗位与知识图谱',
        '/questions': '八股题库管理',
        '/error-management': '错题管理',
        '/resources': '面试资料管理',
        '/students': '学员管理',
        '/interview-questions': '面试题目管理',
        '/settings': '系统设置'
      }
    }
  },
  computed: {
    currentRoute() {
      return this.$route.path
    },
    pageTitle() {
      return this.pageTitles[this.currentRoute] || '管理后台'
    }
  }
}
</script>

<style>
/* 全局样式重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background-color: #eef3f8;
  color: #1f2937;
  line-height: 1.6;
}

/* 应用容器 */
.app-container {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

/* 侧边栏样式 */
.sidebar {
  width: 216px;
  background: linear-gradient(180deg, #0f172a, #111827);
  color: white;
  transition: width 0.3s ease;
  overflow-y: auto;
  flex-shrink: 0;
}

.sidebar-collapsed {
  width: 64px;
}

.sidebar-header {
  padding: 18px 16px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.16);
}

.logo {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.logo i {
  width: 38px;
  height: 38px;
  border-radius: 8px;
  background: #0f9f8f;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  margin-right: 10px;
  color: white;
}

.logo span {
  font-size: 18px;
  font-weight: bold;
}

.sidebar-nav ul {
  list-style: none;
  padding: 12px 10px;
}

.nav-item {
  margin-bottom: 5px;
}

.nav-item a {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  color: #cbd5e1;
  text-decoration: none;
  transition: all 0.22s ease;
  border-radius: 8px;
}

.nav-item a:hover {
  background-color: rgba(255, 255, 255, 0.08);
  color: white;
}

.nav-item.active a {
  background-color: #0f9f8f;
  color: white;
  box-shadow: 0 10px 24px rgba(15, 159, 143, 0.26);
}

.nav-item i {
  width: 20px;
  margin-right: 10px;
  text-align: center;
}

/* 主内容区域 */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-width: 0;
}

.main-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 22px;
  height: 58px;
  background-color: rgba(255, 255, 255, 0.92);
  border-bottom: 1px solid #dce6f0;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.05);
  backdrop-filter: blur(14px);
}

.header-left {
  display: flex;
  align-items: center;
}

.toggle-sidebar {
  width: 38px;
  height: 38px;
  border-radius: 8px;
  background: #f8fafc;
  border: 1px solid #dce6f0;
  font-size: 16px;
  cursor: pointer;
  padding: 5px;
  margin-right: 15px;
  color: #475569;
}

.page-title {
  font-size: 21px;
  font-weight: 800;
  color: #172033;
}

.header-right {
  display: flex;
  align-items: center;
}

.search-box {
  position: relative;
  margin-right: 20px;
}

.search-box input {
  padding: 9px 34px 9px 12px;
  border: 1px solid #dce6f0;
  border-radius: 8px;
  font-size: 14px;
  background: #f8fafc;
}

.search-box i {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: #95a5a6;
}

.user-info {
  display: flex;
  align-items: center;
}

.user-name {
  margin-right: 10px;
  font-weight: 500;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: #0f9f8f;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.content-wrapper {
  flex: 1;
  padding: 18px 22px;
  overflow-y: auto;
  min-width: 0;
}

/* 页面切换动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
