<template>
  <div class="courses-view">
    <div class="page-header">
      <h1>面试路径管理</h1>
      <p>管理平台上的岗位冲刺路径和专题训练内容</p>
    </div>
    
    <!-- 操作栏 -->
    <div class="action-bar card">
      <div class="card-body">
        <div class="search-filters">
          <div class="search-box">
            <input type="text" v-model="searchQuery" placeholder="搜索路径名称、岗位方向或描述..." class="form-control">
          </div>
          <div class="filter-controls">
            <select v-model="statusFilter" class="form-control">
              <option value="">全部状态</option>
              <option value="true">已发布</option>
              <option value="false">草稿</option>
            </select>
            <button class="btn btn-primary" @click="openCreateCourseModal">
              <i class="fas fa-plus"></i> 添加路径
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 路径列表 -->
    <div class="courses-section">
      <div class="card">
        <div class="card-body">
          <div class="table-responsive">
            <table class="table">
              <thead>
                <tr>
                  <th>路径名称</th>
                  <th>分类</th>
                  <th>讲师</th>
                  <th>创建时间</th>
                  <th>状态</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="course in paginatedCourses" :key="course.id">
                  <td>{{ course.title }}</td>
                  <td>{{ course.category }}</td>
                  <td>{{ course.teacher }}</td>
                  <td>{{ formatDate(course.createdAt) }}</td>
                  <td>
                    <span class="badge" :class="course.status ? 'badge-success' : 'badge-warning'">
                      {{ course.status ? '已发布' : '草稿' }}
                    </span>
                  </td>
                  <td>
                    <div class="action-buttons">
                      <button class="btn btn-sm btn-primary" @click="editCourse(course)">
                        <i class="fas fa-edit"></i> 编辑
                      </button>
                      <button class="btn btn-sm btn-success" @click="toggleStatus(course)">
                        <i :class="course.status ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
                        {{ course.status ? '隐藏' : '发布' }}
                      </button>
                      <button class="btn btn-sm btn-error" @click="deleteCourse(course.id)">
                        <i class="fas fa-trash"></i> 删除
                      </button>
                    </div>
                  </td>
                </tr>
                <tr v-if="filteredCourses.length === 0">
                  <td colspan="6" class="text-center">
                    <div class="no-data">
                      <i class="fas fa-search"></i>
                      <p>没有找到匹配的面试路径</p>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <!-- 分页 -->
          <div class="pagination" v-if="filteredCourses.length > 0">
            <button class="btn btn-outline" @click="currentPage = 1" :disabled="currentPage === 1">
              <i class="fas fa-angle-double-left"></i>
            </button>
            <button class="btn btn-outline" @click="currentPage--" :disabled="currentPage === 1">
              <i class="fas fa-angle-left"></i>
            </button>
            <span class="page-info">第 {{ currentPage }} 页，共 {{ totalPages }} 页</span>
            <button class="btn btn-outline" @click="currentPage++" :disabled="currentPage === totalPages">
              <i class="fas fa-angle-right"></i>
            </button>
            <button class="btn btn-outline" @click="currentPage = totalPages" :disabled="currentPage === totalPages">
              <i class="fas fa-angle-double-right"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 创建/编辑面试路径模态框 -->
    <div class="modal" v-if="showCourseModal">
      <div class="modal-overlay" @click="closeCourseModal"></div>
      <div class="modal-content">
        <div class="modal-header">
          <h3>{{ isEditing ? '编辑面试路径' : '创建新面试路径' }}</h3>
          <button class="close-button" @click="closeCourseModal">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="saveCourse">
            <div class="form-group">
              <label for="courseTitle" class="form-label">路径名称</label>
              <input type="text" id="courseTitle" v-model="formData.title" class="form-control" required>
            </div>
            <div class="form-group">
              <label for="courseCategory" class="form-label">分类</label>
              <select id="courseCategory" v-model="formData.category" class="form-control" required>
                <option value="">选择分类</option>
                <option value="前端面试">前端面试</option>
                <option value="后端面试">后端面试</option>
                <option value="Java面试">Java面试</option>
                <option value="数据库">数据库</option>
                <option value="项目复盘">项目复盘</option>
              </select>
            </div>
            <div class="form-group">
              <label for="courseTeacher" class="form-label">维护人</label>
              <input type="text" id="courseTeacher" v-model="formData.teacher" class="form-control" required>
            </div>
            <div class="form-group">
              <label for="courseDescription" class="form-label">路径描述</label>
              <textarea id="courseDescription" v-model="formData.description" class="form-control" rows="4" required></textarea>
            </div>
            <div class="form-group">
              <label class="form-label">
                <input type="checkbox" v-model="formData.status"> 发布路径
              </label>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" @click="closeCourseModal">取消</button>
          <button class="btn btn-primary" @click="saveCourse">{{ isEditing ? '更新' : '创建' }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CoursesView',
  data() {
    return {
      courses: [
        {
          id: 1,
          title: '前端面试高频八股',
          category: '前端面试',
          teacher: '张老师',
          description: '覆盖浏览器、JavaScript、Vue/React、工程化和性能优化高频问题',
          createdAt: '2024-01-15T08:30:00',
          status: true
        },
        {
          id: 2,
          title: 'Java后端面试冲刺',
          category: 'Java面试',
          teacher: '李老师',
          description: '覆盖集合、JVM、并发、Spring、Redis和分布式基础',
          createdAt: '2024-01-10T10:15:00',
          status: true
        },
        {
          id: 3,
          title: '数据库与SQL专题',
          category: '数据库',
          teacher: '王老师',
          description: '整理事务、索引、锁机制、SQL优化和业务场景追问',
          createdAt: '2024-01-05T14:20:00',
          status: false
        },
        {
          id: 4,
          title: '项目面试表达训练',
          category: '项目复盘',
          teacher: '刘老师',
          description: '训练项目亮点、技术选型、性能优化和线上问题复盘表达',
          createdAt: '2024-01-01T09:00:00',
          status: true
        }
      ],
      searchQuery: '',
      statusFilter: '',
      currentPage: 1,
      itemsPerPage: 10,
      showCourseModal: false,
      isEditing: false,
      formData: {
        id: null,
        title: '',
        category: '',
        teacher: '',
        description: '',
        status: false
      }
    }
  },
  computed: {
    filteredCourses() {
      let result = this.courses
      
      // 搜索筛选
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase()
        result = result.filter(course => 
          course.title.toLowerCase().includes(query) ||
          course.description.toLowerCase().includes(query)
        )
      }
      
      // 状态筛选
      if (this.statusFilter !== '') {
        const status = this.statusFilter === 'true'
        result = result.filter(course => course.status === status)
      }
      
      return result
    },
    paginatedCourses() {
      const startIndex = (this.currentPage - 1) * this.itemsPerPage
      return this.filteredCourses.slice(startIndex, startIndex + this.itemsPerPage)
    },
    totalPages() {
      return Math.max(1, Math.ceil(this.filteredCourses.length / this.itemsPerPage))
    }
  },
  watch: {
    searchQuery() {
      this.currentPage = 1
    },
    statusFilter() {
      this.currentPage = 1
    }
  },
  methods: {
    formatDate(dateString) {
      const date = new Date(dateString)
      return date.toLocaleDateString('zh-CN')
    },
    openCreateCourseModal() {
      this.isEditing = false
      this.formData = {
        id: null,
        title: '',
        category: '',
        teacher: '',
        description: '',
        status: false
      }
      this.showCourseModal = true
    },
    editCourse(course) {
      this.isEditing = true
      this.formData = { ...course }
      this.showCourseModal = true
    },
    closeCourseModal() {
      this.showCourseModal = false
    },
    saveCourse() {
      if (this.isEditing) {
        // 更新现有课程
        const index = this.courses.findIndex(c => c.id === this.formData.id)
        if (index !== -1) {
          this.courses[index] = { ...this.formData }
        }
      } else {
        // 创建新课程
        const newCourse = {
          ...this.formData,
          id: this.courses.length + 1,
          createdAt: new Date().toISOString()
        }
        this.courses.unshift(newCourse)
      }
      this.closeCourseModal()
    },
    toggleStatus(course) {
      course.status = !course.status
    },
    deleteCourse(id) {
      if (confirm('确定要删除这条面试路径吗？此操作不可撤销。')) {
        this.courses = this.courses.filter(course => course.id !== id)
      }
    }
  }
}
</script>

<style scoped>
.courses-view {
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

.action-bar {
  margin-bottom: 20px;
}

.search-filters {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
}

.search-box {
  flex: 1;
  max-width: 400px;
}

.filter-controls {
  display: flex;
  gap: 10px;
  align-items: center;
}

.filter-controls select {
  width: 150px;
}

.table-responsive {
  overflow-x: auto;
}

.table {
  width: 100%;
}

.action-buttons {
  display: flex;
  gap: 5px;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 20px;
  gap: 10px;
}

.page-info {
  margin: 0 10px;
  color: var(--text-secondary);
}

.no-data {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px;
  color: var(--text-light);
}

.no-data i {
  font-size: 48px;
  margin-bottom: 15px;
  opacity: 0.5;
}

/* 模态框样式 */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
}

.modal-content {
  background-color: white;
  border-radius: var(--border-radius-md);
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  position: relative;
  z-index: 1001;
}

.modal-header {
  padding: 20px;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h3 {
  margin: 0;
  color: var(--secondary-color);
}

.close-button {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: var(--text-light);
}

.modal-body {
  padding: 20px;
}

.modal-footer {
  padding: 20px;
  border-top: 1px solid var(--border-color);
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .search-filters {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-box,
  .filter-controls select {
    width: 100%;
    max-width: none;
  }
  
  .filter-controls {
    flex-direction: column;
  }
  
  .table {
    font-size: 14px;
  }
  
  .table th,
  .table td {
    padding: 8px;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .action-buttons .btn {
    margin-bottom: 5px;
  }
}
</style>
