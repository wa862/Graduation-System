<template>
  <div class="interview-questions-view">
    <div class="page-header">
      <h1>面试题目管理</h1>
      <p>管理平台上的面试题目资源</p>
    </div>
    
    <!-- 操作栏 -->
    <div class="action-bar card">
      <div class="card-body">
        <div class="search-filters">
          <div class="search-box">
            <input type="text" v-model="searchQuery" placeholder="搜索题目内容或答案..." class="form-control">
          </div>
          <div class="filter-controls">
            <select v-model="categoryFilter" class="form-control">
              <option value="">全部类别</option>
              <option v-for="category in categories" :key="category" :value="category">
                {{ category }}
              </option>
            </select>
            <button class="btn btn-primary" @click="openCreateQuestionModal">
              <i class="fas fa-plus"></i> 添加题目
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 题目列表 -->
    <div class="questions-section">
      <div class="card">
        <div class="card-body">
          <div class="table-responsive">
            <table class="table">
              <thead>
                <tr>
                  <th>题目类型</th>
                  <th>题目内容</th>
                  <th>答案</th>
                  <th>章节</th>
                  <th>创建时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="question in paginatedQuestions" :key="question.id">
                  <td>
                    <span class="badge badge-success">{{ question.type }}</span>
                  </td>
                  <td class="question-content">{{ question.content }}</td>
                  <td class="question-answer">{{ truncateText(question.answer, 50) }}</td>
                  <td>{{ question.chapter }}</td>
                  <td>{{ formatDate(question.createdTime) }}</td>
                  <td>
                    <div class="action-buttons">
                      <button class="btn btn-sm btn-primary" @click="editQuestion(question)">
                        <i class="fas fa-edit"></i> 编辑
                      </button>
                      <button class="btn btn-sm btn-danger" @click="deleteQuestion(question.id)">
                        <i class="fas fa-trash"></i> 删除
                      </button>
                      <button class="btn btn-sm btn-info" @click="viewQuestionDetails(question)">
                        <i class="fas fa-eye"></i> 查看详情
                      </button>
                    </div>
                  </td>
                </tr>
                <tr v-if="filteredQuestions.length === 0">
                  <td colspan="6" class="text-center">
                    <div class="no-data">
                      <i class="fas fa-search"></i>
                      <p>没有找到匹配的题目</p>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <!-- 分页 -->
          <div class="pagination" v-if="filteredQuestions.length > 0">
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
    
    <!-- 创建/编辑题目模态框 -->
    <div class="modal" v-if="showQuestionModal">
      <div class="modal-overlay" @click="closeQuestionModal"></div>
      <div class="modal-content">
        <div class="modal-header">
          <h3>{{ isEditing ? '编辑题目' : '创建新题目' }}</h3>
          <button class="close-button" @click="closeQuestionModal">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="saveQuestion">
            <div class="form-group">
              <label for="questionType" class="form-label">题目类型</label>
              <select id="questionType" v-model="formData.type" class="form-control" required>
                <option value="">选择类型</option>
                <option v-for="type in questionTypes" :key="type" :value="type">
                  {{ type }}
                </option>
              </select>
            </div>
            <div class="form-group">
              <label for="questionContent" class="form-label">题目内容</label>
              <textarea id="questionContent" v-model="formData.content" class="form-control" rows="4" required placeholder="请输入题目内容..."></textarea>
            </div>
            <div class="form-group">
              <label for="questionAnswer" class="form-label">答案</label>
              <textarea id="questionAnswer" v-model="formData.answer" class="form-control" rows="4" required placeholder="请输入答案..."></textarea>
            </div>
            <div class="form-group">
              <label for="questionChapter" class="form-label">章节</label>
              <input type="text" id="questionChapter" v-model="formData.chapter" class="form-control" required placeholder="请输入章节...">
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" @click="closeQuestionModal">取消</button>
          <button class="btn btn-primary" @click="saveQuestion">{{ isEditing ? '更新' : '创建' }}</button>
        </div>
      </div>
    </div>

    <!-- 题目详情模态框 -->
    <div class="modal" v-if="showDetailsModal">
      <div class="modal-overlay" @click="closeDetailsModal"></div>
      <div class="modal-content modal-lg">
        <div class="modal-header">
          <h3>题目详情</h3>
          <button class="close-button" @click="closeDetailsModal">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="detail-section">
            <div class="detail-item">
              <span class="detail-label">题目类型：</span>
              <span class="badge badge-success">{{ selectedQuestion.type }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">题目内容：</span>
              <div class="detail-content">{{ selectedQuestion.content }}</div>
            </div>
            <div class="detail-item">
              <span class="detail-label">答案：</span>
              <div class="detail-content">{{ selectedQuestion.answer }}</div>
            </div>
            <div class="detail-item">
              <span class="detail-label">章节：</span>
              <span class="detail-value">{{ selectedQuestion.chapter }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">创建时间：</span>
              <span class="detail-value">{{ formatDate(selectedQuestion.createdTime) }}</span>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-primary" @click="closeDetailsModal">关闭</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'InterviewQuestionsView',
  data() {
    return {
      questions: [
        {
          id: 1,
          type: '算法',
          content: '请实现快速排序算法',
          answer: '快速排序的基本思想是选择一个基准元素，将数组分成两部分，小于基准的放左边，大于基准的放右边，然后递归地对这两部分进行排序。',
          chapter: '排序算法',
          createdTime: '2024-01-20T10:00:00'
        },
        {
          id: 2,
          type: 'JavaScript',
          content: '解释JavaScript中的闭包概念',
          answer: '闭包是指有权访问另一个函数作用域中的变量的函数。创建闭包的常见方式是在一个函数内部创建另一个函数。',
          chapter: 'JavaScript基础',
          createdTime: '2024-01-18T14:20:00'
        },
        {
          id: 3,
          type: 'Vue',
          content: 'Vue中的生命周期钩子有哪些？',
          answer: 'Vue的生命周期钩子包括：beforeCreate, created, beforeMount, mounted, beforeUpdate, updated, beforeUnmount, unmounted等。',
          chapter: 'Vue框架',
          createdTime: '2024-01-15T09:15:00'
        },
        {
          id: 4,
          type: '计算机网络',
          content: '解释HTTP状态码301和302的区别',
          answer: '301表示永久重定向，302表示临时重定向。搜索引擎会缓存301重定向，但不会缓存302重定向。',
          chapter: '网络协议',
          createdTime: '2024-01-10T16:45:00'
        },
        {
          id: 5,
          type: '数据库',
          content: '什么是事务？事务的ACID特性是什么？',
          answer: '事务是一个不可分割的数据库操作序列，也是数据库并发控制的基本单位。ACID特性包括：原子性(Atomicity)、一致性(Consistency)、隔离性(Isolation)、持久性(Durability)。',
          chapter: '数据库基础',
          createdTime: '2024-01-05T11:30:00'
        }
      ],
      questionTypes: ['算法', 'JavaScript', 'Vue', 'React', '计算机网络', '数据库', '操作系统', '设计模式'],
      categories: ['排序算法', 'JavaScript基础', 'Vue框架', 'React框架', '网络协议', '数据库基础', '操作系统原理', '设计模式应用'],
      searchQuery: '',
      categoryFilter: '',
      currentPage: 1,
      itemsPerPage: 10,
      showQuestionModal: false,
      showDetailsModal: false,
      isEditing: false,
      selectedQuestion: {},
      formData: {
        id: null,
        type: '',
        content: '',
        answer: '',
        chapter: ''
      }
    }
  },
  computed: {
    filteredQuestions() {
      let result = this.questions
      
      // 搜索筛选
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase()
        result = result.filter(question => 
          question.content.toLowerCase().includes(query) ||
          question.answer.toLowerCase().includes(query)
        )
      }
      
      // 类别筛选
      if (this.categoryFilter) {
        result = result.filter(question => question.chapter === this.categoryFilter)
      }
      
      return result
    },
    paginatedQuestions() {
      const startIndex = (this.currentPage - 1) * this.itemsPerPage
      return this.filteredQuestions.slice(startIndex, startIndex + this.itemsPerPage)
    },
    totalPages() {
      return Math.ceil(this.filteredQuestions.length / this.itemsPerPage)
    }
  },
  methods: {
    formatDate(dateString) {
      if (!dateString) return ''
      const date = new Date(dateString)
      return date.toLocaleDateString('zh-CN')
    },
    truncateText(text, maxLength) {
      if (!text) return ''
      return text.length > maxLength ? text.substring(0, maxLength) + '...' : text
    },
    openCreateQuestionModal() {
      this.isEditing = false
      this.formData = {
        id: null,
        type: '',
        content: '',
        answer: '',
        chapter: ''
      }
      this.showQuestionModal = true
    },
    editQuestion(question) {
      this.isEditing = true
      this.formData = { ...question }
      this.showQuestionModal = true
    },
    closeQuestionModal() {
      this.showQuestionModal = false
    },
    saveQuestion() {
      if (this.isEditing) {
        // 更新现有题目
        const index = this.questions.findIndex(q => q.id === this.formData.id)
        if (index !== -1) {
          this.questions[index] = { ...this.formData }
        }
      } else {
        // 创建新题目
        const newQuestion = {
          ...this.formData,
          id: this.questions.length + 1,
          createdTime: new Date().toISOString()
        }
        this.questions.unshift(newQuestion)
      }
      this.closeQuestionModal()
    },
    deleteQuestion(id) {
      if (confirm('确定要删除这个题目吗？此操作不可撤销。')) {
        this.questions = this.questions.filter(question => question.id !== id)
      }
    },
    viewQuestionDetails(question) {
      this.selectedQuestion = { ...question }
      this.showDetailsModal = true
    },
    closeDetailsModal() {
      this.showDetailsModal = false
    }
  },
  mounted() {
    // 这里可以从后端API获取题目数据
    // 暂时使用模拟数据
    console.log('面试题目管理页面已加载')
  }
}
</script>

<style scoped>
.interview-questions-view {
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

.question-content,
.question-answer {
  max-width: 300px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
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
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  position: relative;
  z-index: 1001;
}

.modal-content.modal-lg {
  max-width: 800px;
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

/* 详情页面样式 */
.detail-section {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-item {
  margin-bottom: 15px;
}

.detail-label {
  font-weight: bold;
  display: inline-block;
  width: 100px;
  color: var(--text-secondary);
}

.detail-content {
  margin-top: 5px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}

.detail-value {
  color: var(--text-primary);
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
  
  .question-content,
  .question-answer {
    max-width: 150px;
  }
  
  .modal-content.modal-lg {
    width: 95%;
  }
  
  .detail-label {
    width: auto;
    display: block;
    margin-bottom: 5px;
  }
}
</style>