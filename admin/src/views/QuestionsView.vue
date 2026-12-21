<template>
  <div class="questions-view">
    <div class="page-header">
      <h1>题库管理</h1>
      <p>管理平台上的所有面试题目</p>
    </div>
    
    <!-- 操作栏 -->
    <div class="action-bar card">
      <div class="card-body">
        <div class="search-filters">
          <div class="search-box">
            <input type="text" v-model="searchQuery" placeholder="搜索题目内容..." class="form-control">
          </div>
          <div class="filter-controls">
            <select v-model="typeFilter" class="form-control">
              <option value="">全部类型</option>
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
                  <th>创建时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="question in paginatedQuestions" :key="question.id">
                  <td>
                    <span class="badge badge-info">{{ question.type }}</span>
                  </td>
                  <td class="question-content">{{ question.question }}</td>
                  <td class="answer-content">
                    <span v-if="showAnswers[question.id]">{{ question.answer }}</span>
                    <button class="btn btn-sm btn-outline" @click="toggleAnswer(question.id)">
                      {{ showAnswers[question.id] ? '隐藏' : '显示' }}答案
                    </button>
                  </td>
                  <td>{{ formatDate(question.createdAt) }}</td>
                  <td>
                    <div class="action-buttons">
                      <button class="btn btn-sm btn-primary" @click="editQuestion(question)">
                        <i class="fas fa-edit"></i> 编辑
                      </button>
                      <button class="btn btn-sm btn-error" @click="deleteQuestion(question.id)">
                        <i class="fas fa-trash"></i> 删除
                      </button>
                    </div>
                  </td>
                </tr>
                <tr v-if="filteredQuestions.length === 0">
                  <td colspan="5" class="text-center">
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
      <div class="modal-content modal-lg">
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
                <option v-for="category in categories" :key="category" :value="category">
                  {{ category }}
                </option>
              </select>
            </div>
            <div class="form-group">
              <label for="questionContent" class="form-label">题目内容</label>
              <textarea id="questionContent" v-model="formData.question" class="form-control" rows="4" required placeholder="请输入题目内容..."></textarea>
            </div>
            <div class="form-group">
              <label for="questionAnswer" class="form-label">答案</label>
              <textarea id="questionAnswer" v-model="formData.answer" class="form-control" rows="6" required placeholder="请输入题目答案..."></textarea>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" @click="closeQuestionModal">取消</button>
          <button class="btn btn-primary" @click="saveQuestion">{{ isEditing ? '更新' : '创建' }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'QuestionsView',
  data() {
    return {
      questions: [
        {
          id: 1,
          type: 'database',
          question: '什么是数据库索引？它有什么作用？',
          answer: '数据库索引是对数据库表中一列或多列的值进行排序的一种结构，使用索引可以快速访问数据库表中的特定信息。索引的主要作用是提高查询效率，减少数据库在查询过程中需要扫描的数据量。',
          createdAt: '2024-01-15T08:30:00'
        },
        {
          id: 2,
          type: 'os',
          question: '进程和线程的区别是什么？',
          answer: '进程是操作系统进行资源分配和调度的基本单位，线程是CPU调度的基本单位。一个进程可以包含多个线程，线程共享进程的资源（如内存空间、文件句柄等），但每个线程有自己独立的程序计数器、寄存器集合和栈空间。',
          createdAt: '2024-01-10T10:15:00'
        },
        {
          id: 3,
          type: '选择题',
          question: '以下哪个不是JavaScript的基本数据类型？',
          answer: 'A. String B. Number C. Boolean D. Object\n答案：D（Object是引用类型）',
          createdAt: '2024-01-05T14:20:00'
        },
        {
          id: 4,
          type: '计算题',
          question: '计算1+2+3+...+100的和',
          answer: '等差数列求和公式：S = n(a1 + an)/2，其中n=100，a1=1，an=100，所以S=100×(1+100)/2=5050',
          createdAt: '2024-01-01T09:00:00'
        }
      ],
      categories: ['database', 'os', '选择题', '计算题', '问答题'],
      searchQuery: '',
      typeFilter: '',
      currentPage: 1,
      itemsPerPage: 10,
      showQuestionModal: false,
      isEditing: false,
      formData: {
        id: null,
        type: '',
        question: '',
        answer: ''
      },
      showAnswers: {}
    }
  },
  computed: {
    filteredQuestions() {
      let result = this.questions
      
      // 搜索筛选
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase()
        result = result.filter(question => 
          question.question.toLowerCase().includes(query) ||
          question.answer.toLowerCase().includes(query)
        )
      }
      
      // 类型筛选
      if (this.typeFilter) {
        result = result.filter(question => question.type === this.typeFilter)
      }
      
      return result
    },
    paginatedQuestions() {
      const startIndex = (this.currentPage - 1) * this.itemsPerPage
      return this.filteredQuestions.slice(startIndex, startIndex + this.itemsPerPage)
    },
    totalPages() {
      return Math.max(1, Math.ceil(this.filteredQuestions.length / this.itemsPerPage))
    }
  },
  watch: {
    searchQuery() {
      this.currentPage = 1
    },
    typeFilter() {
      this.currentPage = 1
    }
  },
  methods: {
    formatDate(dateString) {
      const date = new Date(dateString)
      return date.toLocaleDateString('zh-CN')
    },
    toggleAnswer(id) {
      this.showAnswers[id] = !this.showAnswers[id]
    },
    openCreateQuestionModal() {
      this.isEditing = false
      this.formData = {
        id: null,
        type: '',
        question: '',
        answer: ''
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
          createdAt: new Date().toISOString()
        }
        this.questions.unshift(newQuestion)
      }
      this.closeQuestionModal()
    },
    deleteQuestion(id) {
      if (confirm('确定要删除这道题目吗？此操作不可撤销。')) {
        this.questions = this.questions.filter(question => question.id !== id)
      }
    }
  },
  mounted() {
    // 这里可以从后端API获取题目数据
    // 暂时使用模拟数据
    console.log('题库页面已加载')
  }
}
</script>

<style scoped>
.questions-view {
  padding: 8px 4px 28px;
}

.page-header {
  margin-bottom: 22px;
  padding: 22px;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  background: white;
  box-shadow: var(--box-shadow);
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
  border-radius: 12px;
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
.answer-content {
  max-width: 380px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.answer-content {
  display: flex;
  align-items: center;
  gap: 10px;
}

.answer-content span {
  white-space: normal;
  max-width: 200px;
}

.action-buttons {
  display: flex;
  gap: 8px;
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

.modal-lg {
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
  .answer-content {
    max-width: 150px;
  }
}
</style>
