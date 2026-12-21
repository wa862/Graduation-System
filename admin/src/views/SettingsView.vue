<template>
  <div class="settings-view">
    <div class="page-header">
      <h1>系统设置</h1>
      <p>管理平台的系统参数和设置</p>
    </div>
    
    <!-- 设置卡片 -->
    <div class="settings-cards">
      <!-- 基本设置卡片 -->
      <div class="card">
        <div class="card-header">
          <h3>基本设置</h3>
        </div>
        <div class="card-body">
          <form @submit.prevent="saveSettings">
            <div class="form-group">
              <label for="siteName" class="form-label">网站名称</label>
              <input type="text" id="siteName" v-model="settings.siteName" class="form-control" placeholder="请输入网站名称...">
            </div>
            <div class="form-group">
              <label for="siteDescription" class="form-label">网站描述</label>
              <textarea id="siteDescription" v-model="settings.siteDescription" class="form-control" rows="3" placeholder="请输入网站描述..."></textarea>
            </div>
            <div class="form-group">
              <label for="contactEmail" class="form-label">联系邮箱</label>
              <input type="email" id="contactEmail" v-model="settings.contactEmail" class="form-control" placeholder="请输入联系邮箱...">
            </div>
            <div class="form-group">
              <label for="maxFileSize" class="form-label">最大上传文件大小 (MB)</label>
              <input type="number" id="maxFileSize" v-model="settings.maxFileSize" class="form-control" min="1" max="100" placeholder="请输入最大文件大小...">
            </div>
            <div class="form-group">
              <label class="form-label">功能开关</label>
              <div class="toggle-group">
                <label class="toggle-label">
                  <input type="checkbox" v-model="settings.allowNewRegistrations">
                  <span>允许新用户注册</span>
                </label>
                <label class="toggle-label">
                  <input type="checkbox" v-model="settings.enableCourseEnrollment">
                  <span>启用面试路径报名</span>
                </label>
                <label class="toggle-label">
                  <input type="checkbox" v-model="settings.enableQuestionPractice">
                  <span>启用题目练习</span>
                </label>
                <label class="toggle-label">
                  <input type="checkbox" v-model="settings.enableResourceDownload">
                  <span>启用资源下载</span>
                </label>
              </div>
            </div>
            <button type="submit" class="btn btn-primary">保存设置</button>
          </form>
        </div>
      </div>
      
      <!-- 安全设置卡片 -->
      <div class="card">
        <div class="card-header">
          <h3>安全设置</h3>
        </div>
        <div class="card-body">
          <form @submit.prevent="saveSecuritySettings">
            <div class="form-group">
              <label class="form-label">密码策略</label>
              <div class="toggle-group">
                <label class="toggle-label">
                  <input type="checkbox" v-model="securitySettings.requireStrongPasswords">
                  <span>要求强密码</span>
                </label>
                <label class="toggle-label">
                  <input type="checkbox" v-model="securitySettings.forcePasswordChange">
                  <span>强制定期密码更改</span>
                </label>
              </div>
            </div>
            <div class="form-group" v-if="securitySettings.forcePasswordChange">
              <label for="passwordExpiryDays" class="form-label">密码过期天数</label>
              <input type="number" id="passwordExpiryDays" v-model="securitySettings.passwordExpiryDays" class="form-control" min="7" max="365" placeholder="请输入密码过期天数...">
            </div>
            <div class="form-group">
              <label class="form-label">登录设置</label>
              <div class="toggle-group">
                <label class="toggle-label">
                  <input type="checkbox" v-model="securitySettings.enableTwoFactorAuth">
                  <span>启用双因素认证</span>
                </label>
                <label class="toggle-label">
                  <input type="checkbox" v-model="securitySettings.enableLoginAttemptsLimit">
                  <span>启用登录尝试限制</span>
                </label>
              </div>
            </div>
            <div class="form-group" v-if="securitySettings.enableLoginAttemptsLimit">
              <label for="maxLoginAttempts" class="form-label">最大登录尝试次数</label>
              <input type="number" id="maxLoginAttempts" v-model="securitySettings.maxLoginAttempts" class="form-control" min="3" max="10" placeholder="请输入最大登录尝试次数...">
            </div>
            <button type="submit" class="btn btn-primary">保存安全设置</button>
          </form>
        </div>
      </div>
      
      <!-- 系统状态卡片 -->
      <div class="card">
        <div class="card-header">
          <h3>系统状态</h3>
        </div>
        <div class="card-body">
          <div class="system-info">
            <div class="info-item">
              <strong>系统版本：</strong>{{ systemInfo.version }}
            </div>
            <div class="info-item">
              <strong>最后更新：</strong>{{ formatDate(systemInfo.lastUpdate) }}
            </div>
            <div class="info-item">
              <strong>当前在线用户：</strong>{{ systemInfo.onlineUsers }} 人
            </div>
            <div class="info-item">
              <strong>服务器时间：</strong>{{ currentServerTime }}
            </div>
          </div>
          
          <div class="system-actions">
            <h4>系统操作</h4>
            <button class="btn btn-secondary" @click="clearCache">
              <i class="fas fa-broom"></i> 清除缓存
            </button>
            <button class="btn btn-warning" @click="backupDatabase">
              <i class="fas fa-database"></i> 备份数据库
            </button>
            <button class="btn btn-danger" @click="restartServer">
              <i class="fas fa-sync"></i> 重启服务器
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 成功提示 -->
    <div class="toast" v-if="showToast">
      <div class="toast-content">
        <i class="fas fa-check-circle"></i>
        <span>{{ toastMessage }}</span>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'SettingsView',
  data() {
    return {
      // 基本设置
      settings: {
        siteName: '智学工坊',
        siteDescription: '一个面向就业面试的备考平台，提供技术八股、面试路径和项目复盘题库',
        contactEmail: 'contact@zhixuegongfang.com',
        maxFileSize: 10,
        allowNewRegistrations: true,
        enableCourseEnrollment: true,
        enableQuestionPractice: true,
        enableResourceDownload: true
      },
      
      // 安全设置
      securitySettings: {
        requireStrongPasswords: true,
        forcePasswordChange: false,
        passwordExpiryDays: 90,
        enableTwoFactorAuth: false,
        enableLoginAttemptsLimit: true,
        maxLoginAttempts: 5
      },
      
      // 系统信息
      systemInfo: {
        version: '1.0.0',
        lastUpdate: '2024-01-20T10:00:00',
        onlineUsers: 15,
        serverTime: new Date()
      },
      
      // UI 状态
      showToast: false,
      toastMessage: ''
    }
  },
  computed: {
    currentServerTime() {
      return new Date().toLocaleString('zh-CN')
    }
  },
  methods: {
    formatDate(dateString) {
      const date = new Date(dateString)
      return date.toLocaleString('zh-CN')
    },
    saveSettings() {
      // 保存基本设置
      console.log('保存基本设置:', this.settings)
      this.showSuccessToast('基本设置已保存成功！')
    },
    saveSecuritySettings() {
      // 保存安全设置
      console.log('保存安全设置:', this.securitySettings)
      this.showSuccessToast('安全设置已保存成功！')
    },
    clearCache() {
      // 清除缓存
      console.log('清除缓存')
      this.showSuccessToast('缓存已成功清除！')
    },
    backupDatabase() {
      // 备份数据库
      console.log('备份数据库')
      this.showSuccessToast('数据库备份已开始！')
    },
    restartServer() {
      // 重启服务器
      if (confirm('确定要重启服务器吗？这将会中断当前所有用户的连接。')) {
        console.log('重启服务器')
        this.showSuccessToast('服务器重启已开始！')
      }
    },
    showSuccessToast(message) {
      this.toastMessage = message
      this.showToast = true
      
      // 3秒后自动隐藏
      setTimeout(() => {
        this.showToast = false
      }, 3000)
    }
  },
  mounted() {
    // 这里可以从后端API获取设置数据
    // 暂时使用模拟数据
    console.log('系统设置页面已加载')
    
    // 更新服务器时间
    this.updateServerTimeInterval = setInterval(() => {
      this.systemInfo.serverTime = new Date()
    }, 1000)
  },
  beforeUnmount() {
    // 清除定时器
    if (this.updateServerTimeInterval) {
      clearInterval(this.updateServerTimeInterval)
    }
  }
}
</script>

<style scoped>
.settings-view {
  padding: 20px;
}

.page-header {
  margin-bottom: 30px;
}

.page-header h1 {
  margin-bottom: 5px;
  color: var(--secondary-color);
}

.page-header p {
  color: var(--text-light);
  font-size: 16px;
}

.settings-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
}

.card {
  margin-bottom: 20px;
}

.card-header {
  padding: 15px 20px;
  background-color: var(--background-light);
  border-bottom: 1px solid var(--border-color);
  border-radius: var(--border-radius-md) var(--border-radius-md) 0 0;
}

.card-header h3 {
  margin: 0;
  color: var(--secondary-color);
  font-size: 18px;
}

.card-body {
  padding: 20px;
}

.form-group {
  margin-bottom: 20px;
}

.form-label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: var(--text-primary);
}

.toggle-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.toggle-label {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 8px 0;
}

.toggle-label input[type="checkbox"] {
  width: 18px;
  height: 18px;
}

/* 系统信息样式 */
.system-info {
  background-color: var(--background-light);
  padding: 15px;
  border-radius: var(--border-radius-md);
  margin-bottom: 20px;
}

.info-item {
  margin-bottom: 10px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border-color);
}

.info-item:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.system-actions h4 {
  margin-bottom: 15px;
  color: var(--secondary-color);
}

.system-actions .btn {
  margin-right: 10px;
  margin-bottom: 10px;
}

/* 成功提示样式 */
.toast {
  position: fixed;
  bottom: 20px;
  right: 20px;
  background-color: var(--success-color);
  color: white;
  padding: 12px 20px;
  border-radius: var(--border-radius-md);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  animation: slideIn 0.3s ease-out;
}

.toast-content {
  display: flex;
  align-items: center;
  gap: 10px;
}

.toast-content i {
  font-size: 18px;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .settings-cards {
    grid-template-columns: 1fr;
  }
  
  .system-actions .btn {
    display: block;
    width: 100%;
    margin-right: 0;
  }
}
</style>
