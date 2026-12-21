<template>
  <div class="dashboard-view">
    <div class="page-header">
      <div>
        <h1>仪表盘</h1>
        <p>欢迎回来，管理员！这是面试备考平台的运营概览。</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-outline"><i class="fas fa-rotate"></i> 刷新数据</button>
        <button class="btn btn-primary"><i class="fas fa-bolt"></i> 生成周报</button>
      </div>
    </div>
    
    <!-- 统计卡片 -->
    <div class="stats-section">
      <div class="card stats-card">
        <div class="card-body">
          <div class="stats-grid">
            <div class="stat-item">
              <div class="stat-icon bg-primary">
                <i class="fas fa-book"></i>
              </div>
              <div class="stat-content">
                <div class="stat-number">{{ stats.courses }}</div>
                <div class="stat-label">面试路径</div>
              </div>
            </div>
            <div class="stat-item">
              <div class="stat-icon bg-success">
                <i class="fas fa-question-circle"></i>
              </div>
              <div class="stat-content">
                <div class="stat-number">{{ stats.questions }}</div>
                <div class="stat-label">八股题目</div>
              </div>
            </div>
            <div class="stat-item">
              <div class="stat-icon bg-warning">
                <i class="fas fa-users"></i>
              </div>
              <div class="stat-content">
                <div class="stat-number">{{ stats.students }}</div>
                <div class="stat-label">备考用户</div>
              </div>
            </div>
            <div class="stat-item">
              <div class="stat-icon bg-info">
                <i class="fas fa-folder"></i>
              </div>
              <div class="stat-content">
                <div class="stat-number">{{ stats.resources }}</div>
                <div class="stat-label">面试资料</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 图表和列表区域 -->
    <div class="row">
      <!-- 活跃度图表 -->
      <div class="col-8">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">平台活跃度</h3>
          </div>
          <div class="card-body">
            <div class="chart-container">
              <div class="mock-chart">
                <div class="chart-title">
                  <span>最近7天访问量</span>
                  <strong>较上周 +14.8%</strong>
                </div>
                <div class="chart-bars">
                  <div class="chart-bar" v-for="(item, index) in chartData" :key="index">
                    <span class="bar-value">{{ item.count }}</span>
                    <div class="bar" :style="{ height: item.value + '%' }"></div>
                    <div class="bar-label">{{ item.label }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 最新面试路径 -->
      <div class="col-4">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">最新面试路径</h3>
            <router-link to="/courses" class="btn btn-sm btn-outline">查看全部</router-link>
          </div>
          <div class="card-body">
            <div class="recent-courses">
              <div class="course-item" v-for="course in recentCourses" :key="course.id">
                <div class="course-info">
                  <h4 class="course-title">{{ course.title }}</h4>
                  <div class="course-meta">
                    <span class="course-date">{{ formatDate(course.date) }}</span>
                    <span class="course-status" :class="course.status ? 'status-active' : 'status-inactive'">
                      {{ course.status ? '已发布' : '草稿' }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="row mt-4">
      <div class="col-8">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">面试训练漏斗</h3>
          </div>
          <div class="card-body">
            <div class="funnel-list">
              <div class="funnel-item" v-for="stage in funnelData" :key="stage.name">
                <div class="funnel-info">
                  <strong>{{ stage.name }}</strong>
                  <span>{{ stage.desc }}</span>
                </div>
                <div class="funnel-bar">
                  <div :style="{ width: stage.rate + '%' }"></div>
                </div>
                <em>{{ stage.rate }}%</em>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-4">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">高风险薄弱点</h3>
          </div>
          <div class="card-body">
            <div class="risk-list">
              <div v-for="risk in riskItems" :key="risk.name" class="risk-item">
                <i class="fas fa-triangle-exclamation"></i>
                <div>
                  <strong>{{ risk.name }}</strong>
                  <span>{{ risk.desc }}</span>
                </div>
                <b>{{ risk.count }}</b>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 快速操作和系统状态 -->
    <div class="row mt-4">
      <!-- 快速操作 -->
      <div class="col-6">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">快速操作</h3>
          </div>
          <div class="card-body">
            <div class="quick-actions">
              <button class="action-btn" @click="navigateTo('/courses/create')">
                <i class="fas fa-plus"></i>
                <span>添加面试路径</span>
              </button>
              <button class="action-btn" @click="navigateTo('/questions/create')">
                <i class="fas fa-question-circle"></i>
                <span>添加新题目</span>
              </button>
              <button class="action-btn" @click="navigateTo('/resources/create')">
                <i class="fas fa-folder-plus"></i>
                <span>上传新资源</span>
              </button>
              <button class="action-btn" @click="navigateTo('/students')">
                <i class="fas fa-user-plus"></i>
                <span>添加新学员</span>
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 系统状态 -->
      <div class="col-6">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">系统状态</h3>
          </div>
          <div class="card-body">
            <div class="system-status">
              <div class="status-item">
                <div class="status-label">服务器状态</div>
                <div class="status-value status-online">
                  <i class="fas fa-check-circle"></i> 正常运行
                </div>
              </div>
              <div class="status-item">
                <div class="status-label">数据库连接</div>
                <div class="status-value status-online">
                  <i class="fas fa-check-circle"></i> 已连接
                </div>
              </div>
              <div class="status-item">
                <div class="status-label">API服务</div>
                <div class="status-value status-online">
                  <i class="fas fa-check-circle"></i> 正常
                </div>
              </div>
              <div class="status-item">
                <div class="status-label">存储空间</div>
                <div class="status-value">
                  <div class="storage-bar">
                    <div class="storage-fill" :style="{ width: storageUsage + '%' }"></div>
                  </div>
                  <span>{{ storageUsage }}% 已使用</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'DashboardView',
  data() {
    return {
      stats: {
        courses: 50,
        questions: 2000,
        students: 10000,
        resources: 100
      },
      chartData: [
        { label: '周一', value: 65, count: 1280 },
        { label: '周二', value: 59, count: 1160 },
        { label: '周三', value: 80, count: 1580 },
        { label: '周四', value: 81, count: 1620 },
        { label: '周五', value: 56, count: 1090 },
        { label: '周六', value: 73, count: 1430 },
        { label: '周日', value: 60, count: 1210 }
      ],
      funnelData: [
        { name: '进入题库', desc: '访问八股题库用户', rate: 92 },
        { name: '完成刷题', desc: '完成至少10题训练', rate: 68 },
        { name: '进入实战舱', desc: '进行语音/双人模拟', rate: 41 },
        { name: '生成复盘', desc: '查看评分与改进建议', rate: 29 }
      ],
      riskItems: [
        { name: 'MySQL索引失效', desc: '近7天错误率最高', count: '28次' },
        { name: '线程池参数', desc: 'Java后端岗位高频追问', count: '22次' },
        { name: '项目压测表达', desc: '回答完整度偏低', count: '19次' }
      ],
      recentCourses: [
        { id: 1, title: '前端面试高频八股', date: '2024-01-15', status: true },
        { id: 2, title: 'Java后端面试冲刺', date: '2024-01-10', status: true },
        { id: 3, title: '数据库与SQL专题', date: '2024-01-05', status: false },
        { id: 4, title: '项目面试表达训练', date: '2024-01-01', status: true }
      ],
      storageUsage: 65
    }
  },
  methods: {
    formatDate(dateString) {
      const date = new Date(dateString)
      return date.toLocaleDateString('zh-CN')
    },
    navigateTo(path) {
      this.$router.push(path)
    }
  }
}
</script>

<style scoped>
.dashboard-view {
  padding: 20px;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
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

.header-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.stats-section {
  margin-bottom: 20px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
}

.stat-item {
  display: flex;
  align-items: center;
  background-color: white;
  padding: 20px;
  border-radius: var(--border-radius-md);
  box-shadow: var(--box-shadow);
}

.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  font-size: 20px;
  color: white;
}

.bg-primary {
  background-color: var(--primary-color);
}

.bg-success {
  background-color: var(--success-color);
}

.bg-warning {
  background-color: var(--warning-color);
}

.bg-info {
  background-color: var(--info-color);
}

.stat-content {
  flex: 1;
}

.stat-number {
  font-size: 24px;
  font-weight: bold;
  color: var(--secondary-color);
}

.stat-label {
  color: var(--text-light);
  font-size: 14px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  margin: 0;
  font-size: 18px;
  color: var(--secondary-color);
}

.chart-container {
  height: 260px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mock-chart {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 4px 2px 0;
}

.chart-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  font-weight: bold;
  color: var(--secondary-color);
}

.chart-title strong {
  color: var(--success-color);
  font-size: 14px;
}

.chart-bars {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  height: 188px;
  padding: 12px 14px 0;
  border-radius: 10px;
  background:
    linear-gradient(to top, rgba(226, 232, 240, 0.9) 1px, transparent 1px) 0 0 / 100% 46px,
    #fbfdff;
  border: 1px solid var(--border-color);
}

.chart-bar {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 30px;
  gap: 8px;
  height: 100%;
  justify-content: flex-end;
}

.bar-value {
  font-size: 12px;
  color: var(--text-secondary);
  white-space: nowrap;
}

.bar {
  width: 100%;
  min-height: 18px;
  background: linear-gradient(180deg, var(--primary-color), var(--info-color));
  border-radius: 6px 6px 0 0;
  transition: height 0.5s ease;
}

.bar-label {
  margin-top: 5px;
  font-size: 12px;
  color: var(--text-light);
}

.recent-courses {
  max-height: 300px;
  overflow-y: auto;
}

.course-item {
  padding: 15px 0;
  border-bottom: 1px solid var(--border-color);
}

.course-item:last-child {
  border-bottom: none;
}

.course-title {
  margin: 0 0 8px 0;
  font-size: 16px;
  color: var(--secondary-color);
}

.course-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
}

.course-date {
  color: var(--text-light);
}

.course-status {
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 10px;
  font-weight: 500;
}

.status-active {
  background-color: #d4edda;
  color: #155724;
}

.status-inactive {
  background-color: #f8d7da;
  color: #721c24;
}

.quick-actions {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 15px;
}

.action-btn {
  display: flex;
  align-items: center;
  padding: 15px;
  background-color: white;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-md);
  cursor: pointer;
  transition: var(--transition);
}

.action-btn:hover {
  background-color: #f8f9fa;
  box-shadow: var(--box-shadow);
}

.action-btn i {
  font-size: 20px;
  color: var(--primary-color);
  margin-right: 10px;
}

.action-btn span {
  font-weight: 500;
  color: var(--secondary-color);
}

.system-status {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.status-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid var(--border-color);
}

.status-item:last-child {
  border-bottom: none;
}

.status-label {
  font-weight: 500;
  color: var(--secondary-color);
}

.status-value {
  display: flex;
  align-items: center;
  color: var(--text-light);
}

.status-value i {
  margin-right: 5px;
}

.status-online i {
  color: var(--success-color);
}

.storage-bar {
  width: 100px;
  height: 8px;
  background-color: #e9ecef;
  border-radius: 4px;
  overflow: hidden;
  margin-right: 10px;
}

.storage-fill {
  height: 100%;
  background-color: var(--primary-color);
  border-radius: 4px;
}

.funnel-list,
.risk-list {
  display: grid;
  gap: 14px;
}

.funnel-item {
  display: grid;
  grid-template-columns: minmax(150px, 0.8fr) minmax(180px, 1fr) 48px;
  align-items: center;
  gap: 16px;
}

.funnel-info strong,
.risk-item strong {
  display: block;
  color: var(--secondary-color);
}

.funnel-info span,
.risk-item span {
  display: block;
  color: var(--text-light);
  font-size: 13px;
  margin-top: 3px;
}

.funnel-bar {
  height: 10px;
  background: #e2e8f0;
  border-radius: 999px;
  overflow: hidden;
}

.funnel-bar div {
  height: 100%;
  background: linear-gradient(90deg, var(--primary-color), var(--warning-color));
}

.funnel-item em {
  color: var(--primary-color);
  font-style: normal;
  font-weight: 800;
}

.risk-item {
  display: grid;
  grid-template-columns: 30px 1fr auto;
  gap: 10px;
  align-items: center;
  padding: 12px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: #f8fafc;
}

.risk-item i {
  color: var(--warning-color);
}

.risk-item b {
  color: var(--error-color);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-header,
  .funnel-item {
    grid-template-columns: 1fr;
    display: grid;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .quick-actions {
    grid-template-columns: 1fr;
  }
}
</style>
