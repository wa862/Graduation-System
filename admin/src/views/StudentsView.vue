<template>
  <div class="students-view">
    <div class="page-header">
      <h1>学员管理</h1>
      <p>管理平台上的所有学员</p>
    </div>
    
    <!-- 操作栏 -->
    <div class="action-bar card">
      <div class="card-body">
        <div class="search-filters">
          <div class="search-box">
            <input type="text" v-model="searchQuery" placeholder="搜索学员姓名或邮箱..." class="form-control">
          </div>
          <div class="filter-controls">
            <select v-model="statusFilter" class="form-control">
              <option value="">全部状态</option>
              <option value="active">活跃</option>
              <option value="inactive">非活跃</option>
            </select>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 学员列表 -->
    <div class="students-section">
      <div class="card">
        <div class="card-body">
          <div class="table-responsive">
            <table class="table">
              <thead>
                <tr>
                  <th>学员ID</th>
                  <th>姓名</th>
                  <th>邮箱</th>
                  <th>注册时间</th>
                  <th>最后登录</th>
                  <th>状态</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="student in paginatedStudents" :key="student.id">
                  <td>{{ student.id }}</td>
                  <td>{{ student.name }}</td>
                  <td>{{ student.email }}</td>
                  <td>{{ formatDate(student.registrationDate) }}</td>
                  <td>{{ student.lastLogin ? formatDate(student.lastLogin) : '从未登录' }}</td>
                  <td>
                    <span :class="['badge', student.status === 'active' ? 'badge-success' : 'badge-warning']">
                      {{ student.status === 'active' ? '活跃' : '非活跃' }}
                    </span>
                  </td>
                  <td>
                    <div class="action-buttons">
                      <button class="btn btn-sm btn-primary" @click="viewStudentDetails(student)">
                        <i class="fas fa-eye"></i> 查看
                      </button>
                      <button class="btn btn-sm" :class="student.status === 'active' ? 'btn-warning' : 'btn-success'" @click="toggleStudentStatus(student)">
                        <i class="fas fa-toggle-on"></i> {{ student.status === 'active' ? '禁用' : '启用' }}
                      </button>
                      <button class="btn btn-sm btn-error" @click="deleteStudent(student.id)">
                        <i class="fas fa-trash"></i> 删除
                      </button>
                    </div>
                  </td>
                </tr>
                <tr v-if="filteredStudents.length === 0">
                  <td colspan="7" class="text-center">
                    <div class="no-data">
                      <i class="fas fa-search"></i>
                      <p>没有找到匹配的学员</p>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <!-- 分页 -->
          <div class="pagination" v-if="filteredStudents.length > 0">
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
    
    <!-- 学员详情模态框 -->
    <div class="modal" v-if="showStudentDetails">
      <div class="modal-overlay" @click="closeStudentDetails"></div>
      <div class="modal-content">
        <div class="modal-header">
          <h3>学员详情</h3>
          <button class="close-button" @click="closeStudentDetails">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="student-details">
            <div class="detail-section">
              <h4>基本信息</h4>
              <div class="detail-item">
                <strong>姓名：</strong>{{ selectedStudent.name }}
              </div>
              <div class="detail-item">
                <strong>邮箱：</strong>{{ selectedStudent.email }}
              </div>
              <div class="detail-item">
                <strong>学员ID：</strong>{{ selectedStudent.id }}
              </div>
              <div class="detail-item">
                <strong>注册时间：</strong>{{ formatDate(selectedStudent.registrationDate) }}
              </div>
              <div class="detail-item">
                <strong>最后登录：</strong>{{ selectedStudent.lastLogin ? formatDate(selectedStudent.lastLogin) : '从未登录' }}
              </div>
              <div class="detail-item">
                <strong>状态：</strong>
                <span :class="['badge', selectedStudent.status === 'active' ? 'badge-success' : 'badge-warning']">
                  {{ selectedStudent.status === 'active' ? '活跃' : '非活跃' }}
                </span>
              </div>
            </div>
            
            <div class="detail-section">
              <h4>学习统计</h4>
              <div class="detail-item">
                <strong>学习课程数：</strong>{{ selectedStudent.coursesEnrolled }} 门
              </div>
              <div class="detail-item">
                <strong>完成课程数：</strong>{{ selectedStudent.coursesCompleted }} 门
              </div>
              <div class="detail-item">
                <strong>练习题目数：</strong>{{ selectedStudent.questionsPracticed }} 道
              </div>
              <div class="detail-item">
                <strong>正确题目数：</strong>{{ selectedStudent.questionsCorrect }} 道
              </div>
              <div class="detail-item">
                <strong>学习时长：</strong>{{ selectedStudent.totalStudyTime }} 小时
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-primary" @click="closeStudentDetails">关闭</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'StudentsView',
  data() {
    return {
      students: [
        {
          id: 1,
          name: '张三',
          email: 'zhangsan@example.com',
          registrationDate: '2024-01-10T08:30:00',
          lastLogin: '2024-01-25T14:20:00',
          status: 'active',
          coursesEnrolled: 5,
          coursesCompleted: 2,
          questionsPracticed: 120,
          questionsCorrect: 95,
          totalStudyTime: 18.5
        },
        {
          id: 2,
          name: '李四',
          email: 'lisi@example.com',
          registrationDate: '2024-01-12T10:15:00',
          lastLogin: '2024-01-24T09:45:00',
          status: 'active',
          coursesEnrolled: 3,
          coursesCompleted: 1,
          questionsPracticed: 80,
          questionsCorrect: 65,
          totalStudyTime: 12.3
        },
        {
          id: 3,
          name: '王五',
          email: 'wangwu@example.com',
          registrationDate: '2024-01-08T16:20:00',
          lastLogin: '2024-01-20T11:30:00',
          status: 'active',
          coursesEnrolled: 7,
          coursesCompleted: 3,
          questionsPracticed: 150,
          questionsCorrect: 120,
          totalStudyTime: 25.7
        },
        {
          id: 4,
          name: '赵六',
          email: 'zhaoliu@example.com',
          registrationDate: '2024-01-05T13:45:00',
          lastLogin: null,
          status: 'inactive',
          coursesEnrolled: 2,
          coursesCompleted: 0,
          questionsPracticed: 10,
          questionsCorrect: 5,
          totalStudyTime: 3.2
        },
        {
          id: 5,
          name: '钱七',
          email: 'qianqi@example.com',
          registrationDate: '2024-01-15T09:10:00',
          lastLogin: '2024-01-26T15:50:00',
          status: 'active',
          coursesEnrolled: 4,
          coursesCompleted: 2,
          questionsPracticed: 95,
          questionsCorrect: 78,
          totalStudyTime: 15.8
        }
      ],
      searchQuery: '',
      statusFilter: '',
      currentPage: 1,
      itemsPerPage: 10,
      showStudentDetails: false,
      selectedStudent: null
    }
  },
  computed: {
    filteredStudents() {
      let result = this.students
      
      // 搜索筛选
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase()
        result = result.filter(student => 
          student.name.toLowerCase().includes(query) ||
          student.email.toLowerCase().includes(query)
        )
      }
      
      // 状态筛选
      if (this.statusFilter) {
        result = result.filter(student => student.status === this.statusFilter)
      }
      
      return result
    },
    paginatedStudents() {
      const startIndex = (this.currentPage - 1) * this.itemsPerPage
      return this.filteredStudents.slice(startIndex, startIndex + this.itemsPerPage)
    },
    totalPages() {
      return Math.max(1, Math.ceil(this.filteredStudents.length / this.itemsPerPage))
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
    viewStudentDetails(student) {
      this.selectedStudent = { ...student }
      this.showStudentDetails = true
    },
    closeStudentDetails() {
      this.showStudentDetails = false
      this.selectedStudent = null
    },
    toggleStudentStatus(student) {
      const newStatus = student.status === 'active' ? 'inactive' : 'active'
      const index = this.students.findIndex(s => s.id === student.id)
      if (index !== -1) {
        this.students[index].status = newStatus
        if (this.selectedStudent && this.selectedStudent.id === student.id) {
          this.selectedStudent.status = newStatus
        }
      }
    },
    deleteStudent(id) {
      if (confirm('确定要删除这个学员吗？此操作不可撤销，将删除学员的所有学习记录。')) {
        this.students = this.students.filter(student => student.id !== id)
        if (this.selectedStudent && this.selectedStudent.id === id) {
          this.closeStudentDetails()
        }
      }
    }
  },
  mounted() {
    // 这里可以从后端API获取学员数据
    // 暂时使用模拟数据
    console.log('学员管理页面已加载')
  }
}
</script>

<style scoped>
.students-view {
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

/* 学员详情样式 */
.student-details {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-section {
  background-color: var(--background-light);
  padding: 15px;
  border-radius: var(--border-radius-md);
}

.detail-section h4 {
  margin-top: 0;
  margin-bottom: 15px;
  color: var(--secondary-color);
  border-bottom: 1px solid var(--border-color);
  padding-bottom: 8px;
}

.detail-item {
  margin-bottom: 10px;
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
  max-width: 500px;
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
