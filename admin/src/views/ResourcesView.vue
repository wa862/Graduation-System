<template>
  <div class="resources-view">
    <div class="page-header">
      <h1>资源管理</h1>
      <p>管理平台上的面试资料、复盘模板和八股文档</p>
    </div>
    
    <!-- 操作栏 -->
    <div class="action-bar card">
      <div class="card-body">
        <div class="search-filters">
          <div class="search-box">
            <input type="text" v-model="searchQuery" placeholder="搜索资源标题或描述..." class="form-control">
          </div>
          <div class="filter-controls">
            <select v-model="typeFilter" class="form-control">
              <option value="">全部类型</option>
              <option v-for="type in resourceTypes" :key="type" :value="type">
                {{ type }}
              </option>
            </select>
            <button class="btn btn-primary" @click="openCreateResourceModal">
              <i class="fas fa-plus"></i> 添加资源
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 资源列表 -->
    <div class="resources-section">
      <div class="card">
        <div class="card-body">
          <div class="table-responsive">
            <table class="table">
              <thead>
                <tr>
                  <th>类型</th>
                  <th>标题</th>
                  <th>描述</th>
                  <th>链接</th>
                  <th>上传日期</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="resource in paginatedResources" :key="resource.id">
                  <td>
                    <span class="badge badge-success">{{ resource.type }}</span>
                  </td>
                  <td class="resource-title">{{ resource.title }}</td>
                  <td class="resource-description">{{ resource.description }}</td>
                  <td>
                    <a :href="resource.link" target="_blank" rel="noopener noreferrer" class="resource-link">
                      查看链接
                    </a>
                  </td>
                  <td>{{ formatDate(resource.uploadDate) }}</td>
                  <td>
                    <div class="action-buttons">
                      <button class="btn btn-sm btn-primary" @click="editResource(resource)">
                        <i class="fas fa-edit"></i> 编辑
                      </button>
                      <button class="btn btn-sm btn-error" @click="deleteResource(resource.id)">
                        <i class="fas fa-trash"></i> 删除
                      </button>
                    </div>
                  </td>
                </tr>
                <tr v-if="filteredResources.length === 0">
                  <td colspan="6" class="text-center">
                    <div class="no-data">
                      <i class="fas fa-search"></i>
                      <p>没有找到匹配的资源</p>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <!-- 分页 -->
          <div class="pagination" v-if="filteredResources.length > 0">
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
    
    <!-- 创建/编辑资源模态框 -->
    <div class="modal" v-if="showResourceModal">
      <div class="modal-overlay" @click="closeResourceModal"></div>
      <div class="modal-content">
        <div class="modal-header">
          <h3>{{ isEditing ? '编辑资源' : '创建新资源' }}</h3>
          <button class="close-button" @click="closeResourceModal">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="saveResource">
            <div class="form-group">
              <label for="resourceType" class="form-label">资源类型</label>
              <select id="resourceType" v-model="formData.type" class="form-control" required>
                <option value="">选择类型</option>
                <option v-for="type in resourceTypes" :key="type" :value="type">
                  {{ type }}
                </option>
              </select>
            </div>
            <div class="form-group">
              <label for="resourceTitle" class="form-label">标题</label>
              <input type="text" id="resourceTitle" v-model="formData.title" class="form-control" required placeholder="请输入资源标题...">
            </div>
            <div class="form-group">
              <label for="resourceDescription" class="form-label">描述</label>
              <textarea id="resourceDescription" v-model="formData.description" class="form-control" rows="3" required placeholder="请输入资源描述..."></textarea>
            </div>
            <div class="form-group">
              <label for="resourceLink" class="form-label">链接</label>
              <input type="url" id="resourceLink" v-model="formData.link" class="form-control" required placeholder="请输入资源链接...">
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" @click="closeResourceModal">取消</button>
          <button class="btn btn-primary" @click="saveResource">{{ isEditing ? '更新' : '创建' }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'

// 响应式数据
const resources = ref([
  {
    id: 1,
    type: '文档',
    title: 'JavaScript高频面试题整理',
    description: '整理闭包、原型链、事件循环、异步编程等前端高频八股。',
    link: 'https://example.com/javascript-basics',
    uploadDate: '2024-01-20T10:00:00'
  },
  {
    id: 2,
    type: '视频',
    title: 'Vue框架原理追问清单',
    description: '围绕响应式、虚拟DOM、组件通信和性能优化整理面试追问。',
    link: 'https://example.com/vue-js-intro',
    uploadDate: '2024-01-18T14:20:00'
  },
  {
    id: 3,
    type: '代码',
    title: 'React面试场景题',
    description: '沉淀状态管理、Hooks、组件拆分和项目优化相关面试素材。',
    link: 'https://example.com/react-project',
    uploadDate: '2024-01-15T09:15:00'
  },
  {
    id: 4,
    type: '电子书',
    title: '后端项目复盘模板',
    description: '用于梳理项目背景、技术选型、性能优化和线上问题处理。',
    link: 'https://example.com/python-data-analysis',
    uploadDate: '2024-01-10T16:45:00'
  },
  {
    id: 5,
    type: '教程',
    title: '面试自我介绍模板',
    description: '整理技术亮点、项目经历和岗位匹配度表达模板。',
    link: 'https://example.com/git-tutorial',
    uploadDate: '2024-01-05T11:30:00'
  }
])

const resourceTypes = ref(['文档', '视频', '代码', '电子书', '教程', '工具'])
const searchQuery = ref('')
const typeFilter = ref('')
const currentPage = ref(1)
const itemsPerPage = ref(10)
const showResourceModal = ref(false)
const isEditing = ref(false)
const formData = ref({
  id: null,
  type: '',
  title: '',
  description: '',
  link: ''
})

// 计算属性
const filteredResources = computed(() => {
  let result = resources.value
  
  // 搜索筛选
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(resource => 
      resource.title.toLowerCase().includes(query) ||
      resource.description.toLowerCase().includes(query)
    )
  }
  
  // 类型筛选
  if (typeFilter.value) {
    result = result.filter(resource => resource.type === typeFilter.value)
  }
  
  return result
})

const totalPages = computed(() => {
  return Math.max(1, Math.ceil(filteredResources.value.length / itemsPerPage.value))
})

const paginatedResources = computed(() => {
  const startIndex = (currentPage.value - 1) * itemsPerPage.value
  return filteredResources.value.slice(startIndex, startIndex + itemsPerPage.value)
})

watch([searchQuery, typeFilter], () => {
  currentPage.value = 1
})

// 方法
const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN')
}

const openCreateResourceModal = () => {
  isEditing.value = false
  formData.value = {
    id: null,
    type: '',
    title: '',
    description: '',
    link: ''
  }
  showResourceModal.value = true
}

const editResource = (resource) => {
  isEditing.value = true
  formData.value = { ...resource }
  showResourceModal.value = true
}

const closeResourceModal = () => {
  showResourceModal.value = false
}

const saveResource = () => {
  if (isEditing.value) {
    // 更新现有资源
    const index = resources.value.findIndex(r => r.id === formData.value.id)
    if (index !== -1) {
      resources.value[index] = { ...formData.value }
    }
  } else {
    // 创建新资源
    const newResource = {
      ...formData.value,
      id: resources.value.length + 1,
      uploadDate: new Date().toISOString()
    }
    resources.value.unshift(newResource)
  }
  closeResourceModal()
}

const deleteResource = (id) => {
  if (confirm('确定要删除这个资源吗？此操作不可撤销。')) {
    resources.value = resources.value.filter(resource => resource.id !== id)
  }
}

// 生命周期钩子
onMounted(() => {
  // 这里可以从后端API获取资源数据
  // 暂时使用模拟数据
  console.log('资源管理页面已加载')
})
</script>

<style scoped>
.resources-view {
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

.resource-title,
.resource-description {
  max-width: 300px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.resource-link {
  color: var(--primary-color);
  text-decoration: none;
  font-weight: 500;
}

.resource-link:hover {
  text-decoration: underline;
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
  
  .resource-title,
  .resource-description {
    max-width: 150px;
  }
}
</style>
