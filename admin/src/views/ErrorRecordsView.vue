<template>
  <div class="error-records-container">
    <h2 class="page-title">错题管理</h2>
    <router-link v-if="!authorized" to="/graph">请先登录管理员账号</router-link>
    <template v-else>
    
    <!-- 搜索筛选区域 -->
    <div class="search-filters">
      <input 
        v-model="searchQuery" 
        type="text" 
        placeholder="搜索用户名或题目ID" 
        class="search-input"
        @input="handleSearch"
      />
      <button class="refresh-btn" @click="fetchErrorRecords">
        <i class="el-icon-refresh"></i> 刷新
      </button>
    </div>
    
    <!-- 统计卡片区域 -->
    <div class="statistics-cards">
      <div class="stat-card">
        <div class="stat-value">{{ errorStatistics.totalErrors || 0 }}</div>
        <div class="stat-label">总错题数</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ errorStatistics.userCount || 0 }}</div>
        <div class="stat-label">涉及用户</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ errorStatistics.avgErrorsPerUser || errorStatistics.averageErrorsPerUser || 0 }}</div>
        <div class="stat-label">人均错题</div>
      </div>
    </div>
    
    <!-- 错题列表表格 -->
    <div class="table-card">
      <div v-if="loading" class="loading-state">加载中...</div>
      <table v-else class="records-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>用户名</th>
            <th>题目ID</th>
            <th>用户答案</th>
            <th>错误时间</th>
            <th>AI解释</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="record in paginatedRecords" :key="record.id">
            <td>{{ record.id }}</td>
            <td>{{ record.userName }}</td>
            <td>{{ record.questionId }}</td>
            <td class="text-ellipsis">{{ record.userAnswer || record.wrongAnswer }}</td>
            <td>{{ formatDate(record.errorTime || record.addTime) }}</td>
            <td class="text-ellipsis">{{ record.aiExplanation || '暂无解释' }}</td>
            <td>
              <button class="delete-btn" @click="deleteErrorRecord(record.id)">删除</button>
            </td>
          </tr>
          <tr v-if="paginatedRecords.length === 0">
            <td colspan="7" class="empty-cell">暂无错题记录</td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <!-- 分页控件 -->
    <div class="pagination">
      <span>共 {{ total }} 条</span>
      <select v-model.number="pageSize" @change="handleSizeChange(pageSize)">
        <option :value="10">10条/页</option>
        <option :value="20">20条/页</option>
        <option :value="50">50条/页</option>
      </select>
      <button :disabled="currentPage === 1" @click="handleCurrentChange(currentPage - 1)">上一页</button>
      <span>第 {{ currentPage }} / {{ totalPages || 1 }} 页</span>
      <button :disabled="currentPage >= totalPages" @click="handleCurrentChange(currentPage + 1)">下一页</button>
    </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { apiService } from '../services/ApiService'

// 响应式数据
const errorRecords = ref([])
const authorized=ref(!!sessionStorage.getItem('admin_token'))
const errorStatistics = ref({})
const searchQuery = ref('')
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)

// 计算属性
const paginatedRecords=errorRecords
const total=ref(0)
const totalPages=computed(()=>Math.ceil(total.value/pageSize.value))
let sequence=0, timer

// 方法
const fetchErrorRecords = async () => {
  const ticket=++sequence
  loading.value = true
  try {
    const params=new URLSearchParams({page:currentPage.value,limit:pageSize.value,search:searchQuery.value.trim()})
    const response = await apiService.get('/api/admin/error-records?'+params)
    if(ticket!==sequence)return
    total.value=response.total
    const records = response.data || response.records || response.list || []
    errorRecords.value = records.map(normalizeRecord)
  } catch (error) {
    console.error('获取错题记录失败:', error)
    authorized.value=!!sessionStorage.getItem('admin_token')
    if(authorized.value)alert(error.message)
  } finally {
    loading.value = false
  }
}

const fetchErrorStatistics = async () => {
  try {
    const response = await apiService.get('/api/admin/error-records/statistics')
    errorStatistics.value = response.data || response || {}
  } catch (error) {
    console.error('获取错题统计失败:', error)
  }
}

const deleteErrorRecord = async (id) => {
  try {
    if (!confirm('确定要删除这条错题记录吗？')) return
    
    await apiService.delete(`/api/admin/error-records/${id}`)
    if(errorRecords.value.length===1&&currentPage.value>1)currentPage.value--
    await Promise.all([fetchErrorRecords(),fetchErrorStatistics()])
  } catch (error) {
    console.error('删除错题记录失败:', error)
    alert('删除失败，请重试')
  }
}

const normalizeRecord = (record) => ({
  ...record,
  userName: record.userName || record.user_id || record.userId || '-',
  questionId: record.questionId || record.question_id || '-',
  userAnswer: record.userAnswer || record.user_answer || record.wrongAnswer || '',
  errorTime: record.errorTime || record.error_time || record.addTime || '',
  aiExplanation: record.aiExplanation || record.ai_explanation || ''
})

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

const handleSearch = () => {
  currentPage.value = 1
  clearTimeout(timer)
  timer=setTimeout(fetchErrorRecords,250)
}

const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  fetchErrorRecords()
}

const handleCurrentChange = (current) => {
  currentPage.value = current
  fetchErrorRecords()
}

// 生命周期钩子
onMounted(() => {
  if(!authorized.value)return
  fetchErrorRecords()
  fetchErrorStatistics()
})
</script>

<style scoped>
.error-records-container {
  padding: 20px;
}

.page-title {
  margin-bottom: 20px;
  color: #333;
}

.search-filters {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.search-input {
  flex: 1;
  max-width: 300px;
  padding: 8px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
}

.statistics-cards {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  flex: 1;
  background: #f5f7fa;
  padding: 20px;
  border-radius: 8px;
  text-align: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #409eff;
}

.stat-label {
  margin-top: 8px;
  color: #606266;
}

.table-card {
  background: #fff;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  overflow-x: auto;
}

.loading-state,
.empty-cell {
  padding: 32px;
  text-align: center;
  color: #909399;
}

.records-table {
  width: 100%;
  border-collapse: collapse;
}

.records-table th,
.records-table td {
  padding: 12px 14px;
  border-bottom: 1px solid #ebeef5;
  text-align: left;
  font-size: 14px;
}

.records-table th {
  background: #f5f7fa;
  color: #303133;
  font-weight: 600;
}

.text-ellipsis {
  max-width: 220px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.delete-btn {
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  background: #f56c6c;
  color: white;
  cursor: pointer;
}

.delete-btn:hover {
  background: #e45656;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
}

.pagination button,
.pagination select {
  padding: 7px 10px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background: white;
}

.pagination button:not(:disabled) {
  cursor: pointer;
}

.pagination button:disabled {
  color: #c0c4cc;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .statistics-cards {
    flex-direction: column;
  }
  
  .search-filters {
    flex-direction: column;
  }
  
  .search-input {
    max-width: none;
  }
}
</style>
