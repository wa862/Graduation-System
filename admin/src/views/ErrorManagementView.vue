<template>
  <div class="error-management-view">
    <header class="page-header">
      <h1>错题管理</h1>
    </header>
    
    <!-- 统计卡片区域 -->
    <div class="stats-cards">
      <div class="stat-card">
        <div class="stat-icon error-icon">
          <i class="fas fa-exclamation-triangle"></i>
        </div>
        <div class="stat-content">
          <h3>总错题数</h3>
          <div class="stat-value">{{ statistics.totalErrors }}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon user-icon">
          <i class="fas fa-users"></i>
        </div>
        <div class="stat-content">
          <h3>涉及用户数</h3>
          <div class="stat-value">{{ statistics.userCount }}</div>
        </div>
      </div>
    </div>
    
    <!-- 搜索筛选区域 -->
    <div class="search-filter-bar">
      <input 
        v-model="searchKeyword" 
        type="text" 
        placeholder="搜索题目内容或用户名..."
        class="search-input"
      />
      <input 
        v-model="userId" 
        type="text" 
        placeholder="用户ID..."
        class="search-input small"
      />
      <button @click="refreshList" class="refresh-btn">刷新列表</button>
    </div>
    
    <!-- 错题记录列表 -->
    <div class="error-list-container">
      <div v-if="isLoading" class="loading-state">
        <div class="loading-spinner"></div>
        <span>加载中...</span>
      </div>
      <div v-else-if="error" class="error-state">
        <p>加载失败: {{ error }}</p>
        <button @click="fetchErrors" class="retry-btn">重试</button>
      </div>
      <div v-else-if="filteredErrors.length === 0" class="empty-state">
        <p>暂无错题记录</p>
      </div>
      <table v-else class="error-table">
        <thead>
          <tr>
            <th class="checkbox-col">
              <input 
                type="checkbox" 
                v-model="selectAll" 
                @change="toggleSelectAll"
              />
            </th>
            <th>题目内容</th>
            <th>用户信息</th>
            <th>添加时间</th>
            <th>复习次数</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="errorItem in filteredErrors" :key="errorItem.id">
            <td class="checkbox-col">
              <input 
                type="checkbox" 
                v-model="selectedErrors" 
                :value="errorItem.id"
              />
            </td>
            <td class="question-content">
              {{ truncateText(errorItem.questionContent, 50) }}
            </td>
            <td class="user-info">
              <div class="user-name">{{ errorItem.userName }}</div>
              <div class="user-id">ID: {{ errorItem.userId }}</div>
            </td>
            <td>{{ formatDate(errorItem.addTime) }}</td>
            <td class="review-count">{{ errorItem.reviewCount }}</td>
            <td class="actions">
              <button 
                @click="viewErrorDetail(errorItem.id)" 
                class="btn btn-view"
                title="查看详情"
              >
                <i class="fas fa-eye"></i>
              </button>
              <button 
                @click="confirmRemove(errorItem.id)" 
                class="btn btn-delete"
                title="删除"
              >
                <i class="fas fa-trash"></i>
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <!-- 批量操作区域 -->
    <div v-if="filteredErrors.length > 0" class="batch-actions">
      <div class="selected-count">
        已选择 {{ selectedErrors.length }} 项
      </div>
      <button 
        @click="confirmBatchDelete" 
        class="btn btn-batch-delete"
        :disabled="selectedErrors.length === 0"
      >
        批量删除
      </button>
    </div>
    
    <!-- 分页组件 -->
    <div v-if="filteredErrors.length > 0" class="pagination">
      <button 
        @click="changePage(1)" 
        :disabled="pagination.page === 1"
      >
        首页
      </button>
      <button 
        @click="changePage(pagination.page - 1)" 
        :disabled="pagination.page === 1"
      >
        上一页
      </button>
      <span class="page-info">
        {{ pagination.page }} / {{ totalPages }} 页
      </span>
      <button 
        @click="changePage(pagination.page + 1)" 
        :disabled="pagination.page === totalPages"
      >
        下一页
      </button>
      <button 
        @click="changePage(totalPages)" 
        :disabled="pagination.page === totalPages"
      >
        末页
      </button>
    </div>
    
    <!-- 确认删除弹窗 -->
    <div v-if="removingId" class="modal-overlay" @click="cancelRemove">
      <div class="modal-content confirm-modal" @click.stop>
        <h3>确认删除</h3>
        <p>确定要删除这条错题记录吗？</p>
        <div class="modal-actions">
          <button @click="removeErrorItem" class="btn btn-confirm-delete">确认删除</button>
          <button @click="cancelRemove" class="btn btn-cancel">取消</button>
        </div>
      </div>
    </div>
    
    <!-- 批量删除确认弹窗 -->
    <div v-if="showBatchDeleteConfirm" class="modal-overlay" @click="cancelBatchDelete">
      <div class="modal-content confirm-modal" @click.stop>
        <h3>确认批量删除</h3>
        <p>确定要删除选中的 {{ selectedErrors.length }} 条错题记录吗？</p>
        <div class="modal-actions">
          <button @click="batchDeleteErrors" class="btn btn-confirm-delete">确认删除</button>
          <button @click="cancelBatchDelete" class="btn btn-cancel">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue';
import useStore from '../store';
import errorManagementService from '../services/ErrorManagementService';

export default {
  name: 'ErrorManagementView',
  setup() {
    const { getters, actions } = useStore();
    
    // 本地状态
    const searchKeyword = ref('');
    const userId = ref('');
    const selectedErrors = ref([]);
    const selectAll = ref(false);
    const removingId = ref(null);
    const showBatchDeleteConfirm = ref(false);
    
    // 从store获取状态
    const errors = computed(() => getters.errorList.value || []);
    const isLoading = computed(() => getters.isErrorsLoading.value);
    const error = computed(() => getters.errorError.value);
    const pagination = computed(() => getters.errorPagination.value);
    const statistics = computed(() => getters.statisticsData.value);
    
    // 计算属性：筛选后的错题列表
    const filteredErrors = computed(() => {
      return (Array.isArray(errors.value) ? errors.value : []).filter(errorItem => {
        const matchesKeyword = searchKeyword.value === '' ||
          errorItem.questionContent.toLowerCase().includes(searchKeyword.value.toLowerCase()) ||
          errorItem.userName.toLowerCase().includes(searchKeyword.value.toLowerCase());
        const matchesUserId = userId.value === '' || errorItem.userId === userId.value;
        return matchesKeyword && matchesUserId;
      });
    });
    
    // 计算属性：总页数
    const totalPages = computed(() => {
      return Math.ceil(pagination.value.total / pagination.value.pageSize);
    });
    
    // 监听选择状态，同步selectAll
    watch(selectedErrors, () => {
      if (selectedErrors.value.length === 0) {
        selectAll.value = false;
      } else if (selectedErrors.value.length === filteredErrors.value.length) {
        selectAll.value = true;
      } else {
        selectAll.value = false;
      }
    }, { deep: true });
    
    // 方法：获取错题列表
    const fetchErrors = async () => {
      actions.setErrorsLoading(true);
      actions.setErrorsError(null);
      
      try {
        const params = {
          page: pagination.value.page,
          pageSize: pagination.value.pageSize
        };
        
        if (userId.value) {
          params.userId = userId.value;
        }
        
        const response = await errorManagementService.getAllErrors(params);
        actions.setErrors(response.list, {
          page: params.page,
          pageSize: params.pageSize,
          total: response.total
        });
      } catch (err) {
        actions.setErrorsError(err.message);
      } finally {
        actions.setErrorsLoading(false);
      }
    };
    
    // 方法：获取统计数据
    const fetchStatistics = async () => {
      actions.setStatisticsLoading(true);
      
      try {
        const stats = await errorManagementService.getErrorStatistics();
        actions.setStatistics(stats);
      } catch (err) {
        actions.setStatisticsError(err.message);
      } finally {
        actions.setStatisticsLoading(false);
      }
    };
    
    // 方法：刷新列表
    const refreshList = () => {
      fetchErrors();
      fetchStatistics();
    };
    
    // 方法：切换页码
    const changePage = (page) => {
      if (page > 0 && page <= totalPages.value) {
        actions.setErrors(errors.value, {
          ...pagination.value,
          page
        });
        fetchErrors();
      }
    };
    
    // 方法：切换全选状态
    const toggleSelectAll = () => {
      if (selectAll.value) {
        selectedErrors.value = filteredErrors.value.map(item => item.id);
      } else {
        selectedErrors.value = [];
      }
    };
    
    // 方法：查看错题详情
    const viewErrorDetail = async (id) => {
      const detail = await errorManagementService.getErrorDetail(id);
      // 这里可以显示详情弹窗或跳转到详情页面
      alert(`错题详情\n\nID: ${detail.id}\n题目: ${detail.questionContent}\n用户: ${detail.userName}\n添加时间: ${formatDate(detail.addTime)}`);
    };
    
    // 方法：确认删除
    const confirmRemove = (id) => {
      removingId.value = id;
    };
    
    // 方法：取消删除
    const cancelRemove = () => {
      removingId.value = null;
    };
    
    // 方法：移除错题
    const removeErrorItem = async () => {
      if (removingId.value) {
        await errorManagementService.deleteError(removingId.value);
        actions.removeError(removingId.value);
        removingId.value = null;
        // 更新统计数据
        fetchStatistics();
      }
    };
    
    // 方法：确认批量删除
    const confirmBatchDelete = () => {
      showBatchDeleteConfirm.value = true;
    };
    
    // 方法：取消批量删除
    const cancelBatchDelete = () => {
      showBatchDeleteConfirm.value = false;
    };
    
    // 方法：批量删除错题
    const batchDeleteErrors = async () => {
      if (selectedErrors.value.length > 0) {
        await errorManagementService.batchDeleteErrors(selectedErrors.value);
        actions.batchRemoveErrors(selectedErrors.value);
        showBatchDeleteConfirm.value = false;
        selectedErrors.value = [];
        // 更新统计数据
        fetchStatistics();
      }
    };
    
    // 辅助方法：截取文本
    const truncateText = (text, maxLength) => {
      if (!text) return '';
      return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
    };
    
    // 辅助方法：格式化日期
    const formatDate = (dateString) => {
      const date = new Date(dateString);
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    };
    
    // 组件挂载时获取数据
    onMounted(() => {
      fetchErrors();
      fetchStatistics();
    });
    
    return {
      // 数据
      searchKeyword,
      userId,
      selectedErrors,
      selectAll,
      removingId,
      showBatchDeleteConfirm,
      
      // 计算属性
      filteredErrors,
      isLoading,
      error,
      pagination,
      totalPages,
      statistics,
      
      // 方法
      fetchErrors,
      fetchStatistics,
      refreshList,
      changePage,
      toggleSelectAll,
      viewErrorDetail,
      confirmRemove,
      cancelRemove,
      removeErrorItem,
      confirmBatchDelete,
      cancelBatchDelete,
      batchDeleteErrors,
      truncateText,
      formatDate
    };
  }
};
</script>

<style scoped>
.error-management-view {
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
  font-size: 28px;
  color: var(--secondary-color);
  margin: 0;
}

.stats-cards {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.stat-card {
  flex: 1;
  background-color: #fff;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  box-shadow: var(--box-shadow);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  font-size: 24px;
  color: white;
}

.error-icon {
  background-color: var(--error-color);
}

.user-icon {
  background-color: var(--info-color);
}

.stat-content h3 {
  margin: 0 0 8px 0;
  color: var(--text-secondary);
  font-size: 16px;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: var(--secondary-color);
}

.search-filter-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  padding: 16px;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  background: white;
  box-shadow: var(--box-shadow);
}

.search-input {
  padding: 8px 12px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  flex: 1;
}

.search-input.small {
  flex: 0.3;
}

.refresh-btn {
  padding: 8px 16px;
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

.error-list-container {
  background-color: white;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: var(--box-shadow);
}

.loading-state, .empty-state, .error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  color: var(--text-light);
}

.loading-spinner {
  border: 4px solid #f3f3f3;
  border-top: 4px solid var(--primary-color);
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin-bottom: 10px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-table {
  width: 100%;
  border-collapse: collapse;
}

.error-table th, .error-table td {
  padding: 12px 15px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.error-table th {
  background-color: #f8fafc;
  font-weight: 600;
  color: #555;
}

.checkbox-col {
  width: 40px;
  text-align: center;
}

.question-content {
  max-width: 300px;
}

.user-name {
  font-weight: 500;
}

.user-id {
  font-size: 12px;
  color: #999;
}

.review-count {
  text-align: center;
  font-weight: 500;
}

.actions {
  display: flex;
  gap: 8px;
}

.btn {
  padding: 6px 10px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.btn-view {
  background-color: var(--info-color);
  color: white;
}

.btn-delete {
  background-color: var(--error-color);
  color: white;
}

.batch-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.selected-count {
  color: var(--text-secondary);
}

.btn-batch-delete {
  padding: 8px 16px;
  background-color: var(--error-color);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

.btn-batch-delete:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.pagination {
  display: flex;
  justify-content: center;
  gap: 10px;
}

.pagination button {
  padding: 6px 12px;
  border: 1px solid var(--border-color);
  background-color: white;
  border-radius: 8px;
  cursor: pointer;
}

.pagination button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  display: flex;
  align-items: center;
  padding: 0 10px;
}

/* 弹窗样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background-color: white;
  padding: 20px;
  border-radius: 12px;
  width: 90%;
  max-width: 400px;
}

.modal-content h3 {
  margin-top: 0;
  margin-bottom: 20px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

.btn-confirm-delete {
  padding: 8px 16px;
  background-color: var(--error-color);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

.btn-cancel {
  padding: 8px 16px;
  background-color: #e2e8f0;
  border: none;
  border-radius: 8px;
  cursor: pointer;
}

@media (max-width: 820px) {
  .stats-cards,
  .search-filter-bar {
    flex-direction: column;
  }
}
</style>
