<template>
  <section class="resources-page py-8">
    <div class="container">
      <h2 class="section-title">资源中心</h2>
      <DirectionLibrary reading />
      <div class="resources-controls mb-6">
        <div class="search-bar">
          <input type="text" v-model="searchQuery" placeholder="搜索资源..." class="search-input">
          <i class="fas fa-search search-icon"></i>
        </div>
        <div class="filter-controls">
          <select v-model="selectedType" class="filter-select">
            <option value="">全部类型</option>
            <option value="document">文档</option>
            <option value="video">视频</option>
            <option value="project">项目案例</option>
            <option value="code">代码示例</option>
          </select>
        </div>
      </div>
      <div class="resources-grid">
        <div class="resource-card card" v-for="resource in paginatedResources" :key="resource.id">
          <div class="resource-icon" :class="getResourceIconClass(resource.type)">
            <i :class="getResourceIcon(resource.type)"></i>
          </div>
          <div class="resource-info">
            <div class="resource-type">{{ getTypeName(resource.type) }}</div>
            <h3>{{ resource.title }}</h3>
            <p class="resource-description">{{ resource.description }}</p>
            <div class="resource-meta">
              <span class="resource-date">{{ formatDate(resource.date) }}</span>
              <span class="resource-downloads"><i class="fas fa-download"></i> {{ resource.downloads }}</span>
            </div>
            <button class="btn btn-primary btn-sm">下载资源</button>
          </div>
        </div>
        <div v-if="filteredResources.length === 0" class="no-results">
          <i class="fas fa-search"></i>
          <p>没有找到匹配的资源</p>
        </div>
      </div>
      <div class="pagination compact-pagination" v-if="filteredResources.length > pageSize">
        <button class="btn btn-outline" @click="setPage(1)" :disabled="currentPage === 1">
          <i class="fas fa-angle-double-left"></i>
        </button>
        <button class="btn btn-outline" @click="setPage(currentPage - 1)" :disabled="currentPage === 1">
          <i class="fas fa-angle-left"></i>
        </button>
        <span class="page-info">第 {{ currentPage }} / {{ totalPages }} 页，共 {{ filteredResources.length }} 个资源</span>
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
  name: 'ResourcesView',
  data() {
    return {
      resources: [
        {
          id: 1,
          title: 'JavaScript高级编程指南',
          description: '深入理解JavaScript的高级特性和设计模式',
          type: 'document',
          date: '2024-01-01',
          downloads: 1245
        },
        {
          id: 2,
          title: 'Vue.js实战教程',
          description: '从入门到精通Vue.js框架开发',
          type: 'video',
          date: '2024-01-02',
          downloads: 892
        },
        {
          id: 3,
          title: '电商网站项目案例',
          description: '完整的电商网站前后端开发代码',
          type: 'project',
          date: '2024-01-03',
          downloads: 654
        },
        {
          id: 4,
          title: '数据库优化代码示例',
          description: '数据库查询优化和索引设计的代码示例',
          type: 'code',
          date: '2024-01-04',
          downloads: 532
        },
        {
          id: 5,
          title: 'React组件库开发',
          description: '如何开发自己的React组件库',
          type: 'document',
          date: '2024-01-05',
          downloads: 789
        },
        {
          id: 6,
          title: 'Node.js性能调优',
          description: '提升Node.js应用性能的最佳实践',
          type: 'video',
          date: '2024-01-06',
          downloads: 456
        }
      ],
      searchQuery: '',
      selectedType: '',
      currentPage: 1,
      pageSize: 8,
      resourceTypes: {
        document: '文档',
        video: '视频',
        project: '项目案例',
        code: '代码示例'
      },
      resourceIcons: {
        document: 'fas fa-file-pdf',
        video: 'fas fa-video',
        project: 'fas fa-project-diagram',
        code: 'fas fa-code'
      },
      resourceIconClasses: {
        document: 'icon-document',
        video: 'icon-video',
        project: 'icon-project',
        code: 'icon-code'
      }
    }
  },
  computed: {
    filteredResources() {
      let result = this.resources
      
      // 搜索筛选
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase()
        result = result.filter(resource => 
          resource.title.toLowerCase().includes(query) ||
          resource.description.toLowerCase().includes(query)
        )
      }
      
      // 类型筛选
      if (this.selectedType) {
        result = result.filter(resource => resource.type === this.selectedType)
      }
      
      return result
    },
    paginatedResources() {
      const start = (this.currentPage - 1) * this.pageSize
      return this.filteredResources.slice(start, start + this.pageSize)
    },
    totalPages() {
      return Math.max(1, Math.ceil(this.filteredResources.length / this.pageSize))
    }
  },
  watch: {
    searchQuery() {
      this.currentPage = 1
    },
    selectedType() {
      this.currentPage = 1
    }
  },
  methods: {
    getTypeName(type) {
      return this.resourceTypes[type] || type
    },
    getResourceIcon(type) {
      return this.resourceIcons[type] || 'fas fa-file'
    },
    getResourceIconClass(type) {
      return this.resourceIconClasses[type] || ''
    },
    formatDate(dateString) {
      const date = new Date(dateString)
      return date.toLocaleDateString('zh-CN')
    },
    setPage(page) {
      this.currentPage = Math.min(Math.max(page, 1), this.totalPages)
    }
  }
}
</script>

<style scoped>
.resources-page {
  background:
    linear-gradient(180deg, rgba(37, 99, 235, 0.06), transparent 260px),
    var(--background-color);
}

.resources-controls {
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
  margin-bottom: 30px;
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

.resources-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(330px, 1fr));
  gap: 18px;
}

.resource-card {
  display: flex;
  min-height: 168px;
  padding: 18px;
  gap: 16px;
}

.resource-icon {
  width: 52px;
  height: 52px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.resource-icon i {
  font-size: 24px;
  color: white;
}

.icon-document {
  background-color: var(--error-color);
}

.icon-video {
  background-color: var(--warning-color);
}

.icon-project {
  background-color: var(--primary-color);
}

.icon-code {
  background-color: var(--secondary-color);
}

.resource-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.resource-type {
  display: inline-block;
  padding: 3px 10px;
  background-color: #e8f5e8;
  color: var(--primary-color);
  font-size: 12px;
  border-radius: 10px;
  margin-bottom: 10px;
}

.resource-info h3 {
  margin-bottom: 10px;
  color: var(--secondary-color);
  font-size: 17px;
}

.resource-description {
  margin-bottom: 15px;
  color: var(--text-light);
  font-size: 14px;
  height: 48px;
  overflow: hidden;
}

.resource-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  font-size: 12px;
  color: var(--text-lighter);
}

.resource-date {
  color: var(--text-light);
}

.resource-downloads {
  display: flex;
  align-items: center;
}

.resource-downloads i {
  margin-right: 5px;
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

/* 响应式设计 */
@media (max-width: 992px) {
  .resources-controls {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-bar {
    width: 100%;
  }
}

@media (max-width: 768px) {
  .resources-grid {
    grid-template-columns: 1fr;
  }
  
  .resource-card {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  
  .resource-icon {
    margin-right: 0;
    margin-bottom: 15px;
  }
}
</style>
