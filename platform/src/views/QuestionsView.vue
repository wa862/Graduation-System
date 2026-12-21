<template>
  <section class="questions-page py-8">
    <div class="container">
      <div class="question-hero">
        <div>
          <span class="eyebrow">Interview Question Bank</span>
          <h2>八股面试题库</h2>
          <p>按岗位方向刷高频题，随机抽问、薄弱题复盘和答案关键点集中训练。</p>
        </div>
        <div class="hero-metrics">
          <div><strong>{{ questions.length }}</strong><span>当前题量</span></div>
          <div><strong>{{ categories.length }}</strong><span>题目类型</span></div>
          <div><strong>{{ questions.length ? totalPages : 0 }}</strong><span>总页数</span></div>
        </div>
      </div>
      <div class="questions-container card">
        <div class="questions-sidebar">
          <h3>题目类型</h3>
          <ul class="category-list">
            <li class="category-item" :class="{ active: selectedCategory === 'all' }" @click="selectCategory('all')">全部八股</li>
            <li class="category-item" :class="{ active: selectedCategory === category }" v-for="category in categories" :key="category" @click="selectCategory(category)">{{ category }}</li>
          </ul>
        </div>
        <div class="questions-main">
          <div class="questions-header">
            <h3>{{ selectedCategory === 'all' ? '全部八股' : selectedCategory }}</h3>
            <div class="questions-controls">
              <button class="btn btn-primary" @click="loadRandomQuestion"><i class="fas fa-random"></i> 随机抽问</button>
              <router-link to="/error-collection" class="btn btn-outline"><i class="fas fa-chart-line"></i> 薄弱题</router-link>
            </div>
          </div>
          <div class="questions-list" v-if="loading">
            <div class="loading">
              <i class="fas fa-spinner fa-spin"></i>
              <span>加载面试题中...</span>
            </div>
          </div>
          <div class="questions-list" v-else-if="questions.length === 0">
            <div class="no-results">
              <i class="fas fa-search"></i>
              <p>没有找到面试题</p>
            </div>
          </div>
          <div class="questions-list" v-else>
            <div class="question-item" v-for="question in paginatedQuestions" :key="question.id">
              <h4>{{ question.content }}</h4>
              <p class="question-answer" v-if="question.answer">{{ question.answer }}</p>
              <div class="question-meta">
                <span class="question-type">{{ question.type }}</span>
                <span class="question-chapter" v-if="question.chapter">章节：{{ question.chapter }}</span>
              </div>
            </div>
          </div>
          <div class="pagination compact-pagination" v-if="questions.length > pageSize">
            <button class="btn btn-outline" @click="setPage(1)" :disabled="currentPage === 1">
              <i class="fas fa-angle-double-left"></i>
            </button>
            <button class="btn btn-outline" @click="setPage(currentPage - 1)" :disabled="currentPage === 1">
              <i class="fas fa-angle-left"></i>
            </button>
            <span class="page-info">第 {{ currentPage }} / {{ totalPages }} 页，共 {{ questions.length }} 题</span>
            <button class="btn btn-outline" @click="setPage(currentPage + 1)" :disabled="currentPage === totalPages">
              <i class="fas fa-angle-right"></i>
            </button>
            <button class="btn btn-outline" @click="setPage(totalPages)" :disabled="currentPage === totalPages">
              <i class="fas fa-angle-double-right"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script>
export default {
  name: 'QuestionsView',
  data() {
    return {
      questions: [],
      categories: [],
      selectedCategory: 'all',
      loading: false,
      error: null,
      currentPage: 1,
      pageSize: 8
    }
  },
  mounted() {
    this.loadCategories()
    this.loadQuestions()
  },
  computed: {
    paginatedQuestions() {
      const start = (this.currentPage - 1) * this.pageSize
      return this.questions.slice(start, start + this.pageSize)
    },
    totalPages() {
      return Math.max(1, Math.ceil(this.questions.length / this.pageSize))
    }
  },
  methods: {
    async loadCategories() {
      try {
        const response = await fetch('http://localhost:3000/api/interview/questions/categories')
        if (!response.ok) {
          throw new Error('Failed to load categories')
        }
        const data = await response.json()
        if (data.success) {
          this.categories = data.categories
        }
      } catch (error) {
        console.error('Error loading categories:', error)
        this.error = '加载分类失败'
        // 使用默认分类
        this.categories = ['Java基础', 'JVM', '并发编程', '数据库', '操作系统', '计算机网络', '项目追问']
      }
    },
    async loadQuestions() {
      this.loading = true
      this.error = null
      try {
        const url = this.selectedCategory === 'all' 
          ? 'http://localhost:3000/api/interview/questions/type/all' 
          : `http://localhost:3000/api/interview/questions/type/${encodeURIComponent(this.selectedCategory)}`
        
        const response = await fetch(url)
        if (!response.ok) {
          throw new Error('Failed to load questions')
        }
        const data = await response.json()
        if (data.success) {
          this.questions = data.questions.map(this.normalizeQuestion)
          this.currentPage = 1
        }
      } catch (error) {
        console.error('Error loading questions:', error)
        this.error = '加载题目失败'
        // 使用模拟数据
        this.questions = this.getMockQuestions()
        this.currentPage = 1
      } finally {
        this.loading = false
      }
    },
    async loadRandomQuestion() {
      this.loading = true
      this.error = null
      try {
        const response = await fetch('http://localhost:3000/api/interview/questions/random')
        if (!response.ok) {
          throw new Error('Failed to load random question')
        }
        const data = await response.json()
        const randomQuestion = data.question || data.questions?.[0]
        if (data.success && randomQuestion) {
          const normalizedQuestion = this.normalizeQuestion(randomQuestion)
          this.questions = [normalizedQuestion]
          this.selectedCategory = normalizedQuestion.type
          this.currentPage = 1
        }
      } catch (error) {
        console.error('Error loading random question:', error)
        this.error = '加载随机题目失败'
      } finally {
        this.loading = false
      }
    },
    selectCategory(category) {
      this.selectedCategory = category
      this.currentPage = 1
      this.loadQuestions()
    },
    setPage(page) {
      this.currentPage = Math.min(Math.max(page, 1), this.totalPages)
    },
    normalizeQuestion(question) {
      return {
        ...question,
        type: question.type || question.question_type || question.category || '面试题',
        content: question.content || question.question_content || question.title || '暂无题干',
        answer: question.answer || question.answer_content || question.key_points || '',
        chapter: question.chapter || question.category || question.question_number || ''
      }
    },
    getMockQuestions() {
      return [
        {
          id: 1,
          type: '前端面试',
          content: 'Vue响应式原理是什么？面试中如何从数据劫持讲到依赖收集？',
          answer: '回答要点：Vue2基于Object.defineProperty，Vue3基于Proxy；核心链路是数据读取时收集副作用，数据更新时触发对应更新；可继续追问数组、对象新增属性和性能差异。',
          chapter: '框架原理',
          created_time: '2024-01-01T00:00:00Z'
        },
        {
          id: 2,
          type: 'Java基础',
          content: 'HashMap为什么线程不安全？JDK 1.8之后底层结构有什么变化？',
          answer: '回答要点：并发put可能导致数据覆盖、链表/树结构异常和可见性问题；JDK 1.8使用数组、链表、红黑树，链表长度达到阈值且容量足够时树化。',
          chapter: '集合框架',
          created_time: '2024-01-01T00:00:00Z'
        },
        {
          id: 3,
          type: '数据库',
          content: 'MySQL索引为什么能提升查询效率？什么情况下索引会失效？',
          answer: '回答要点：B+树降低磁盘IO并支持范围查询；函数计算、隐式类型转换、最左前缀不满足、前置模糊匹配和低选择性字段都可能导致索引效果下降。',
          chapter: '索引优化',
          created_time: '2024-01-01T00:00:00Z'
        }
      ]
    }
  }
}
</script>

<style scoped>
.questions-page {
  background:
    linear-gradient(180deg, rgba(15, 159, 143, 0.08), transparent 260px),
    var(--background-color);
}

.question-hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 24px;
  align-items: end;
  margin-bottom: 24px;
}

.eyebrow {
  display: inline-flex;
  margin-bottom: 8px;
  color: var(--primary-color);
  font-weight: 800;
  font-size: 13px;
}

.question-hero h2 {
  margin: 0 0 10px;
  color: var(--secondary-color);
  font-size: 38px;
  line-height: 1.15;
}

.question-hero p {
  color: var(--text-secondary);
  font-size: 16px;
}

.hero-metrics {
  display: grid;
  grid-template-columns: repeat(3, 118px);
  gap: 10px;
}

.hero-metrics div {
  padding: 14px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: var(--shadow-sm);
}

.hero-metrics strong {
  display: block;
  color: var(--secondary-color);
  font-size: 24px;
}

.hero-metrics span {
  color: var(--text-light);
  font-size: 12px;
}

.questions-container {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  min-height: 560px;
  overflow: hidden;
  border: 1px solid var(--border-color);
}

.questions-sidebar {
  background: #ffffff;
  padding: 18px;
  border-right: 1px solid var(--border-color);
}

.questions-sidebar h3 {
  margin-bottom: 15px;
  color: var(--secondary-color);
}

.category-list {
  list-style: none;
}

.category-item {
  padding: 10px 12px;
  margin-bottom: 7px;
  border-radius: 8px;
  cursor: pointer;
  transition: var(--transition);
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 700;
}

.category-item:hover {
  background-color: rgba(15, 159, 143, 0.08);
  color: var(--primary-color);
}

.category-item.active {
  background-color: rgba(15, 159, 143, 0.12);
  color: var(--primary-color);
}

.questions-main {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.questions-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 18px;
  border-bottom: 1px solid var(--border-color);
  background: white;
}

.questions-header h3 {
  color: var(--secondary-color);
  margin: 0;
}

.questions-controls {
  display: flex;
  gap: 10px;
}

.questions-list {
  flex: 1;
  padding: 16px 18px;
  overflow-y: auto;
  max-height: calc(100vh - 330px);
  background: #f8fafc;
}

.question-item {
  padding: 16px 18px;
  margin-bottom: 12px;
  background-color: white;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  cursor: pointer;
  transition: var(--transition);
  border-left: 3px solid transparent;
}

.question-item:hover {
  background-color: #ffffff;
  border-left-color: var(--primary-color);
  box-shadow: var(--shadow-md);
  transform: translateY(-1px);
}

.question-item h4 {
  margin-bottom: 10px;
  color: var(--secondary-color);
  line-height: 1.4;
  font-size: 16px;
}

.question-answer {
  margin: 10px 0 14px;
  padding: 12px 14px;
  background-color: #f8fafc;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  color: var(--text-secondary);
  line-height: 1.6;
}

.question-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

.question-type {
  background-color: var(--primary-color);
  color: white;
  padding: 3px 10px;
  border-radius: 6px;
  font-size: 12px;
}

.question-chapter {
  color: var(--text-light);
}

.no-results {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px;
  color: var(--text-light);
}

.no-results i {
  font-size: 48px;
  margin-bottom: 15px;
  opacity: 0.5;
}

/* 响应式设计 */
@media (max-width: 992px) {
  .question-hero {
    grid-template-columns: 1fr;
  }

  .hero-metrics {
    grid-template-columns: repeat(3, 1fr);
  }

  .questions-container {
    grid-template-columns: 1fr;
  }
  
  .questions-sidebar {
    width: 100%;
    border-right: none;
    border-bottom: 1px solid var(--border-color);
    background: #111827;
  }
  
  .category-list {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }
  
  .category-item {
    margin-bottom: 0;
    padding: 8px 12px;
    font-size: 14px;
  }
}

@media (max-width: 768px) {
  .questions-header {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }
  
  .questions-controls {
    width: 100%;
    justify-content: space-between;
  }
}
</style>
