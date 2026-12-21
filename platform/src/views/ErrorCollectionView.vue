<template>
  <div class="error-collection-view">
    <!-- 页面标题 -->
    <header class="page-header">
      <h1>错题集</h1>
    </header>
    
    <!-- 搜索筛选区域 -->
    <div class="search-filter-bar">
      <input 
        v-model="searchKeyword" 
        type="text" 
        placeholder="搜索题目内容..."
        class="search-input"
      />
      <select v-model="categoryFilter" class="category-select">
        <option value="">全部分类</option>
        <option v-for="cat in questionCategories" :key="cat.value" :value="cat.value">
          {{ cat.label }}
        </option>
      </select>
      <button @click="refreshList" class="refresh-btn">刷新</button>
    </div>
    
    <!-- 错题列表 -->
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
      
      <ul v-else class="error-list">
        <li v-for="errorItem in filteredErrors" :key="errorItem.id" class="error-item">
          <div class="error-header">
            <div class="question-type-tag" :class="`tag-${errorItem.question.type}`">
              {{ getQuestionTypeName(errorItem.question.type) }}
            </div>
            <div class="difficulty-indicator">
              <span v-for="i in 5" :key="i" class="difficulty-dot" :class="{ active: i <= errorItem.question.difficulty }"></span>
            </div>
          </div>
          
          <div class="question-content">
            {{ errorItem.question.content }}
          </div>
          
          <div class="error-info">
            <div class="error-reason">
              <strong>我的回答：</strong> {{ errorItem.errorReason || '未记录' }}
            </div>
            <div class="note" v-if="errorItem.note">
              <strong>笔记:</strong> {{ errorItem.note }}
            </div>
            <div class="error-time">
              添加时间: {{ formatDate(errorItem.addTime) }}
            </div>
          </div>
          
          <div class="action-buttons">
            <button @click="expanded=expanded===errorItem.id?null:errorItem.id" class="btn-view">{{expanded===errorItem.id?'收起解析':'查看解析'}}</button>
            <button @click="editErrorItem(errorItem)" class="btn-edit">编辑</button>
            <button @click="confirmRemoveError(errorItem.id)" class="btn-remove">移除</button>
            <button 
              @click="markAsResolved(errorItem)"
              class="btn-resolve"
            >
              {{errorItem.isResolved?'已解决 · 撤销':'标记已解决'}}
            </button>
          </div>
          <div v-if="expanded===errorItem.id" class="review">
            <p v-for="option in errorItem.question.options" :key="option.option_text" :class="{correct:option.is_correct}">{{option.is_correct?'正确选项 · ':''}}{{option.option_text}}</p>
            <p>{{errorItem.question.explanation || errorItem.note || '暂无解析'}}</p>
          </div>
        </li>
      </ul>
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
    
    <!-- 编辑错题弹窗 -->
    <div v-if="editingItem" class="modal-overlay" @click="closeEditModal">
      <div class="modal-content" @click.stop>
        <h3>编辑错题记录</h3>
        <div class="form-group">
          <label>我的回答</label>
          <textarea v-model="editingItem.errorReason" rows="3" placeholder="请输入错误原因"></textarea>
        </div>
        <div class="form-group">
          <label>笔记:</label>
          <textarea v-model="editingItem.note" rows="3" placeholder="请输入笔记内容"></textarea>
        </div>
        <div class="modal-actions">
          <button @click="saveErrorItem" class="btn-save">保存</button>
          <button @click="closeEditModal" class="btn-cancel">取消</button>
        </div>
      </div>
    </div>
    
    <!-- 确认删除弹窗 -->
    <div v-if="removingId" class="modal-overlay" @click="cancelRemove">
      <div class="modal-content confirm-modal" @click.stop>
        <h3>确认删除</h3>
        <p>确定要从错题集中移除该题目吗？</p>
        <div class="modal-actions">
          <button @click="removeErrorItem" class="btn-confirm-remove">确认删除</button>
          <button @click="cancelRemove" class="btn-cancel">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import useStore from '../store';
import { QuestionCategories, QuestionTypes } from '../types';

export default {
  name: 'ErrorCollectionView',
  setup() {
    const router = useRouter();
    const { getters, actions } = useStore();
    
    // 本地状态
    const searchKeyword = ref('');
    const categoryFilter = ref('');
    const editingItem = ref(null);
    const removingId = ref(null);
    const auth = () => ({Authorization:'Bearer '+localStorage.getItem('token')});
    const questionCategories = computed(()=>[...new Set(errors.value.map(e=>e.question.category))].map(value=>({value,label:value})));
    
    // 从store获取状态
    const errors = computed(() => getters.errorList.value);
    const isLoading = computed(() => getters.isErrorsLoading.value);
    const error = computed(() => getters.errorError.value);
    const pagination = ref({page:1,pageSize:6});
    watch([searchKeyword,categoryFilter],()=>pagination.value.page=1);
    
    // 计算属性：筛选后的错题列表
    const matches = computed(() => {
      const errorList = Array.isArray(errors.value) ? errors.value : [];
      return errorList.filter(errorItem => {
        if (!errorItem.question) return false;
        const matchesKeyword = searchKeyword.value === '' ||
          errorItem.question.content.toLowerCase().includes(searchKeyword.value.toLowerCase());
        const matchesCategory = categoryFilter.value === '' ||
          errorItem.question.category === categoryFilter.value;
        return matchesKeyword && matchesCategory;
      });
    });
    
    // 计算属性：总页数
    const totalPages = computed(() => {
      return Math.max(1, Math.ceil(matches.value.length / pagination.value.pageSize));
    });
    watch(totalPages,n=>pagination.value.page=Math.min(n,pagination.value.page));
    const filteredErrors=computed(()=>matches.value.slice((pagination.value.page-1)*6,pagination.value.page*6));
    
    // 方法：获取错题列表
    const fetchErrors = async () => {
      actions.setErrorsLoading(true);
      actions.setErrorsError(null);
      const params = {
        page: pagination.value.page,
        pageSize: pagination.value.pageSize,
        type: categoryFilter.value || undefined
      };
      
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 3000);
        const uid=JSON.parse(localStorage.getItem('user')||'null')?.ID;
        if(!uid)throw Error('请登录后查看错题');
        const httpResponse = await fetch('http://localhost:3000/api/user-error-questions/user/'+uid, {
          headers:auth(),
          signal: controller.signal
        });
        clearTimeout(timeoutId);
        if (!httpResponse.ok) {
          throw new Error('获取错题集失败');
        }
        const records = await httpResponse.json();
        const list = Array.isArray(records) ? records.map(normalizeErrorRecord) : [];
        actions.setErrors(list, {
          page: params.page,
          pageSize: params.pageSize,
          total: list.length
        });
      } catch (err) {
        actions.setErrors([], {
          page: params.page,
          pageSize: params.pageSize,
          total: 0
        });
        actions.setErrorsError(err.message);
      } finally {
        actions.setErrorsLoading(false);
      }
    };
    
    // 方法：刷新列表
    const refreshList = () => {
      fetchErrors();
    };
    
    // 方法：切换页码
    const changePage = (page) => {
      if (page > 0 && page <= totalPages.value) {
        pagination.value.page=page;
      }
    };
    
    // 方法：获取题型名称
    const getQuestionTypeName = (type) => {
      const typeMap = {
        [QuestionTypes.JAVASCRIPT]: 'JavaScript',
        [QuestionTypes.VUE]: 'Vue',
        [QuestionTypes.REACT]: 'React',
        [QuestionTypes.CODE]: '编程',
        [QuestionTypes.SINGLE_CHOICE]: '单选',
        [QuestionTypes.MULTIPLE_CHOICE]: '多选',
        [QuestionTypes.TRUE_FALSE]: '判断',
        [QuestionTypes.FILL_BLANK]: '填空',
        [QuestionTypes.SHORT_ANSWER]: '简答'
      };
      return typeMap[type] || type;
    };
    
    // 方法：格式化日期
    const formatDate = (dateString) => {
      const date = new Date(dateString);
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    };
    
    // 方法：查看题目详情
    const expanded=ref(null);
    const write=async(id,body)=>{
      try{
        const response=await fetch('http://localhost:3000/api/user-error-questions/'+id+(body?'/explanation':''),{
          method:body?'PUT':'DELETE',headers:{...auth(),'Content-Type':'application/json'},body:JSON.stringify(body)
        });
        if(response.ok)return true;
      }catch{}
      window.alert('未能保存更改，请检查登录状态和网络后重试');
      return false;
    };
    
    // 方法：编辑错题项
    const editErrorItem = (errorItem) => {
      editingItem.value = JSON.parse(JSON.stringify(errorItem));
    };
    
    // 方法：关闭编辑弹窗
    const closeEditModal = () => {
      editingItem.value = null;
    };
    
    // 方法：保存错题编辑
    const saveErrorItem = async () => {
      const item=editingItem.value;
      if(!item.errorReason.trim())return window.alert('请填写回答');
      if(!await write(item.id,{ai_explanation:item.note,user_answer:item.errorReason}))return;
      actions.updateError(item.id, {
        errorReason: item.errorReason,
        note: item.note
      });
      closeEditModal();
    };
    
    // 方法：确认删除
    const confirmRemoveError = (id) => {
      removingId.value = id;
    };
    
    // 方法：取消删除
    const cancelRemove = () => {
      removingId.value = null;
    };
    
    // 方法：移除错题
    const removeErrorItem = async () => {
      if (removingId.value) {
        const id=removingId.value;
        if(!await write(id))return;
        actions.removeError(id);
        removingId.value = null;
      }
    };
    
    // 方法：标记为已解决
    const markAsResolved = async (item) => {
      const resolved=!item.isResolved;
      if(await write(item.id,{resolved}))actions.updateError(item.id,{isResolved:resolved});
    };

    const normalizeErrorRecord = (record) => ({
      id: record.id,
      question: {
        id: record.question_id,
        options:record.question?.options||[],
        explanation:record.question?.explanation,
        type: record.question?'单选':'面试',
        category: record.question?.name || '面试',
        difficulty: 3,
        content: record.question?.content || `题目ID：${record.question_id}`
      },
      errorReason: record.user_answer || '未记录',
      note: record.ai_explanation || '',
      addTime: record.error_time,
      isResolved: !!record.resolved
    });
    
    // 组件挂载时获取数据
    onMounted(() => {
      fetchErrors();
      setTimeout(() => {
        if (isLoading.value) {
          actions.setErrors([], {
            page: pagination.value.page,
            pageSize: pagination.value.pageSize,
            total: 0
          });
          actions.setErrorsError(null);
          actions.setErrorsLoading(false);
        }
      }, 3500);
    });
    
    return {
      // 数据
      searchKeyword,
      categoryFilter,
      editingItem,
      removingId,
      questionCategories,
      
      // 计算属性
      filteredErrors,
      isLoading,
      error,
      pagination,
      totalPages,
      
      // 方法
      fetchErrors,
      refreshList,
      changePage,
      getQuestionTypeName,
      formatDate,
      expanded,
      editErrorItem,
      closeEditModal,
      saveErrorItem,
      confirmRemoveError,
      cancelRemove,
      removeErrorItem,
      markAsResolved
    };
  }
};
</script>

<style scoped>
.review{padding:14px;background:#f3f7fa;line-height:1.8;overflow-wrap:anywhere}
.correct{color:#066958;font-weight:700}
.error-item .action-buttons{flex-wrap:wrap;gap:8px}
.error-collection-view {
  max-width: 1200px;
  margin: 0 auto;
  padding: 42px 20px 64px;
}

.page-header {
  margin-bottom: 20px;
  padding: 24px;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: var(--shadow-sm);
}

.page-header h1 {
  font-size: 34px;
  color: var(--secondary-color);
  margin: 0;
}

.search-filter-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  padding: 16px;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  background: white;
  box-shadow: var(--shadow-sm);
}

.search-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
}

.category-select {
  padding: 8px 12px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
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
  min-height: 400px;
  padding: 4px;
}

.loading-state, .empty-state, .error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  color: var(--text-light);
  border: 1px dashed var(--border-color);
  border-radius: 12px;
  background: white;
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

.error-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.error-item {
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 18px;
  margin-bottom: 16px;
  background: white;
  box-shadow: var(--shadow-sm);
  transition: var(--transition);
}

.error-item:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.error-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.question-type-tag {
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: bold;
}

.tag-javascript { background-color: #f8f0ff; color: #6f42c1; }
.tag-vue { background-color: #f0f9ff; color: #4fc08d; }
.tag-react { background-color: #fff0f0; color: #61dafb; }
.tag-code { background-color: #eef2f7; color: var(--secondary-color); }

.difficulty-indicator {
  display: flex;
  gap: 2px;
}

.difficulty-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: #dbe4ee;
}

.difficulty-dot.active {
  background-color: var(--warning-color);
}

.question-content {
  font-size: 16px;
  margin-bottom: 12px;
  line-height: 1.5;
}

.error-info {
  background-color: #f8fafc;
  padding: 10px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  margin-bottom: 12px;
}

.error-reason, .note {
  margin-bottom: 8px;
}

.error-time {
  font-size: 12px;
  color: #999;
}

.action-buttons {
  display: flex;
  gap: 10px;
}

.action-buttons button {
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.btn-view { background-color: var(--info-color); color: white; }
.btn-edit { background-color: var(--warning-color); color: white; }
.btn-remove { background-color: var(--error-color); color: white; }
.btn-resolve { background-color: var(--primary-color); color: white; }

.pagination {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 20px;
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
  max-width: 500px;
}

.modal-content h3 {
  margin-top: 0;
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 6px;
  font-weight: bold;
}

.form-group textarea {
  width: 100%;
  padding: 8px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  resize: vertical;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

.btn-save, .btn-confirm-remove {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.btn-save { background-color: var(--primary-color); color: white; }
.btn-cancel { background-color: #e2e8f0; border: none; padding: 8px 16px; border-radius: 8px; cursor: pointer; }
.btn-confirm-remove { background-color: var(--error-color); color: white; }

@media (max-width: 720px) {
  .search-filter-bar,
  .action-buttons {
    flex-direction: column;
  }
}
</style>
