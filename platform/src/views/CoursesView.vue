<template>
  <section class="courses-page py-8">
    <div class="container">
      <h2 class="section-title">面试路径</h2>
      <DirectionLibrary />
      <div class="courses-controls mb-6">
        <div class="search-bar">
          <input type="text" v-model="searchQuery" placeholder="搜索岗位、技术栈或专题..." class="search-input">
          <i class="fas fa-search search-icon"></i>
        </div>
        <div class="filter-controls">
          <select v-model="selectedCategory" class="filter-select">
            <option value="">全部方向</option>
            <option value="frontend">前端面试</option>
            <option value="backend">后端面试</option>
            <option value="database">数据库</option>
            <option value="project">项目复盘</option>
            <option value="ai">AI应用面试</option>
          </select>
          <select v-model="sortOption" class="filter-select">
            <option value="popular">热门程度</option>
            <option value="newest">最新上线</option>
            <option value="rating">评分最高</option>
            <option value="duration">冲刺周期</option>
          </select>
        </div>
      </div>
      <div class="courses-grid">
        <div v-if="loading" class="loading">
          <i class="fas fa-spinner fa-spin"></i>
          <span>加载面试路径中...</span>
        </div>
        <div v-else-if="filteredCourses.length === 0" class="no-results">
          <i class="fas fa-search"></i>
          <p>没有找到匹配的面试路径</p>
        </div>
        <div v-else class="course-card card" v-for="course in paginatedCourses" :key="course.id">
          <div class="course-image">
            <div class="course-visual">
              <i class="fas fa-route"></i>
            </div>
            <span class="course-badge" v-if="course.badge">{{ course.badge }}</span>
          </div>
          <div class="course-info">
            <div class="course-category">{{ getCategoryName(course.category) }}</div>
            <h3>{{ course.title }}</h3>
            <p class="course-description">{{ course.description }}</p>
            <div class="course-instructor">
              <span class="instructor-avatar"><i class="fas fa-user"></i></span>
              <span>{{ course.instructor.name }}</span>
            </div>
            <div class="course-meta">
              <span><i class="fas fa-star"></i> {{ course.rating }}</span>
              <span><i class="fas fa-users"></i> {{ course.students }}</span>
              <span><i class="fas fa-clock"></i> {{ course.duration }}</span>
            </div>
            <div class="course-price">
              <span v-if="course.price === 0" class="price-free">免费</span>
              <span v-else class="price-paid">{{ course.price }}元</span>
            </div>
          </div>
        </div>
      </div>
      <div class="pagination compact-pagination" v-if="filteredCourses.length > pageSize">
        <button class="btn btn-outline" @click="setPage(1)" :disabled="currentPage === 1">
          <i class="fas fa-angle-double-left"></i>
        </button>
        <button class="btn btn-outline" @click="setPage(currentPage - 1)" :disabled="currentPage === 1">
          <i class="fas fa-angle-left"></i>
        </button>
        <span class="page-info">第 {{ currentPage }} / {{ totalPages }} 页，共 {{ filteredCourses.length }} 条路径</span>
        <button class="btn btn-outline" @click="setPage(currentPage + 1)" :disabled="currentPage === totalPages">
          <i class="fas fa-angle-right"></i>
        </button>
        <button class="btn btn-outline" @click="setPage(totalPages)" :disabled="currentPage === totalPages">
          <i class="fas fa-angle-double-right"></i>
        </button>
      </div>
    </div>
  </section>
</template>

<script>
import DirectionLibrary from '../components/DirectionLibrary.vue'
export default {
  components: {DirectionLibrary},
  name: 'CoursesView',
  data() {
    return {
      courses: [
        {
          id: 1,
          title: '前端面试高频八股',
          description: '浏览器、JavaScript、Vue/React、工程化、性能优化和手写题集中突破',
          category: 'frontend',
          image: '/images/course1.jpg',
          instructor: {
            name: '张老师',
            avatar: '/images/avatar1.jpg'
          },
          rating: 4.9,
          students: 1234,
          duration: '30天',
          price: 0,
          badge: '热门'
        },
        {
          id: 2,
          title: 'Java后端面试冲刺',
          description: '集合、JVM、并发、Spring、MyBatis、Redis、消息队列和分布式基础',
          category: 'frontend',
          image: '/images/course2.jpg',
          instructor: {
            name: '李老师',
            avatar: '/images/avatar2.jpg'
          },
          rating: 4.8,
          students: 892,
          duration: '28天',
          price: 0
        },
        {
          id: 3,
          title: '数据库与SQL专题',
          description: '事务、索引、锁机制、SQL优化、MySQL架构和业务场景追问',
          category: 'database',
          image: '/images/course3.jpg',
          instructor: {
            name: '王老师',
            avatar: '/images/avatar3.jpg'
          },
          rating: 4.7,
          students: 654,
          duration: '14天',
          price: 0,
          badge: '高频'
        },
        {
          id: 4,
          title: '项目面试表达训练',
          description: '项目亮点、技术选型、性能优化、异常排查和业务价值表达模板',
          category: 'project',
          image: '/images/course4.jpg',
          instructor: {
            name: '刘老师',
            avatar: '/images/avatar4.jpg'
          },
          rating: 4.6,
          students: 532,
          duration: '10天',
          price: 0
        },
        {
          id: 5,
          title: '前端框架深挖追问',
          description: '围绕Vue、React、组件通信、响应式原理、Diff和状态管理组织追问链',
          category: 'frontend',
          image: '/images/course5.jpg',
          instructor: {
            name: '陈老师',
            avatar: '/images/avatar5.jpg'
          },
          rating: 4.8,
          students: 789,
          duration: '12天',
          price: 0
        },
        {
          id: 6,
          title: '后端场景题专项',
          description: '围绕接口设计、缓存击穿、限流、幂等、事务一致性和线上排障训练',
          category: 'backend',
          image: '/images/course6.jpg',
          instructor: {
            name: '赵老师',
            avatar: '/images/avatar6.jpg'
          },
          rating: 4.7,
          students: 456,
          duration: '16天',
          price: 0
        }
      ],
      searchQuery: '',
      selectedCategory: '',
      sortOption: 'popular',
      loading: false,
      currentPage: 1,
      pageSize: 6,
      categories: {
        frontend: '前端面试',
        backend: '后端面试',
        database: '数据库',
        project: '项目复盘',
        ai: 'AI应用面试'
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
          course.description.toLowerCase().includes(query) ||
          course.instructor.name.toLowerCase().includes(query)
        )
      }
      
      // 分类筛选
      if (this.selectedCategory) {
        result = result.filter(course => course.category === this.selectedCategory)
      }
      
      // 排序
      switch (this.sortOption) {
        case 'popular':
          result.sort((a, b) => b.students - a.students)
          break
        case 'newest':
          result.sort((a, b) => b.id - a.id)
          break
        case 'rating':
          result.sort((a, b) => b.rating - a.rating)
          break
        case 'duration':
          const parseDuration = (duration) => parseInt(duration)
          result.sort((a, b) => parseDuration(b.duration) - parseDuration(a.duration))
          break
      }
      
      return result
    },
    paginatedCourses() {
      const start = (this.currentPage - 1) * this.pageSize
      return this.filteredCourses.slice(start, start + this.pageSize)
    },
    totalPages() {
      return Math.max(1, Math.ceil(this.filteredCourses.length / this.pageSize))
    }
  },
  watch: {
    searchQuery() {
      this.currentPage = 1
    },
    selectedCategory() {
      this.currentPage = 1
    },
    sortOption() {
      this.currentPage = 1
    }
  },
  methods: {
    getCategoryName(category) {
      return this.categories[category] || category
    },
    setPage(page) {
      this.currentPage = Math.min(Math.max(page, 1), this.totalPages)
    }
  }
}
</script>

<style scoped>
.courses-page {
  background:
    linear-gradient(180deg, rgba(15, 159, 143, 0.07), transparent 260px),
    var(--background-color);
}

.mb-6 {
  margin-bottom: 30px;
}

.courses-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  padding: 14px;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: var(--shadow-sm);
}

.search-bar {
  position: relative;
  width: min(460px, 100%);
}

.search-input {
  width: 100%;
  padding: 12px 40px 12px 15px;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-sm);
  font-size: 16px;
  outline: none;
  transition: var(--transition);
}

.search-input:focus {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.2);
}

.search-icon {
  position: absolute;
  right: 15px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-light);
}

.filter-controls {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.filter-select {
  padding: 12px 15px;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-sm);
  font-size: 16px;
  outline: none;
  background-color: white;
  cursor: pointer;
  transition: var(--transition);
}

.filter-select:focus {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.2);
}

.courses-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(330px, 1fr));
  gap: 18px;
}

.course-card {
  display: grid;
  grid-template-columns: 132px minmax(0, 1fr);
  min-height: 190px;
}

.course-image {
  position: relative;
  min-height: 100%;
  overflow: hidden;
  background: linear-gradient(135deg, #e0f2fe, #ccfbf1);
}

.course-visual {
  width: 100%;
  height: 100%;
  min-height: 190px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary-color);
  font-size: 38px;
  background:
    radial-gradient(circle at 30% 25%, rgba(255, 255, 255, 0.9), transparent 28%),
    linear-gradient(135deg, #dbeafe, #ccfbf1);
}

.course-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 4px 8px;
  border-radius: 999px;
  background: var(--primary-color);
  color: white;
  font-size: 12px;
  font-weight: 800;
}

.course-info {
  display: flex;
  flex-direction: column;
  padding: 18px;
  min-width: 0;
}

.course-info h3 {
  margin: 8px 0;
  color: var(--secondary-color);
  font-size: 18px;
}

.course-description {
  flex: 1;
  color: var(--text-light);
  line-height: 1.55;
  font-size: 14px;
}

.course-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
  color: var(--text-light);
  font-size: 13px;
}

.course-meta i {
  color: var(--warning-color);
  margin-right: 4px;
}

.no-results {
  grid-column: 1 / -1;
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

.course-category {
  display: inline-block;
  padding: 3px 10px;
  background-color: #e8f5e8;
  color: var(--primary-color);
  font-size: 12px;
  border-radius: 10px;
  margin-bottom: 10px;
}

.course-instructor {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.instructor-avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  margin-right: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(15, 159, 143, 0.12);
  color: var(--primary-color);
  font-size: 12px;
}

.course-price {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid var(--border-color);
  text-align: right;
}

.price-free {
  color: var(--success-color);
  font-weight: bold;
}

.price-paid {
  color: var(--error-color);
  font-weight: bold;
}

/* 响应式设计 */
@media (max-width: 992px) {
  .courses-controls {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-bar {
    width: 100%;
  }
  
  .filter-controls {
    justify-content: center;
  }
}

@media (max-width: 768px) {
  .courses-grid {
    grid-template-columns: 1fr;
  }

  .course-card {
    grid-template-columns: 1fr;
  }

  .course-image {
    height: 170px;
  }
  
  .filter-controls {
    flex-direction: column;
  }
}
</style>
