<script setup>
import {ref,onMounted,computed} from 'vue'
const rows=ref([]),message=ref(''),filter=ref('')
const visible=computed(()=>rows.value.filter(r=>r.module.toLowerCase().includes(filter.value.trim().toLowerCase())))
async function refresh(){
 message.value='加载中…'
 try{
  const response=await fetch('http://localhost:3000/api/mind/showcase')
  if(!response.ok)throw Error()
  rows.value=await response.json()
  message.value=''
 }catch{message.value='暂时无法读取训练记录'}
}
onMounted(refresh)
</script>
<template>
<section class="showcase">
 <header><h2>专项训练总览</h2><input v-model="filter" placeholder="筛选训练方向"><button @click="refresh">刷新</button></header>
 <p>{{message || '演示账号 · 模拟训练记录'}}　{{visible.length}} 个方向</p>
 <div><table><thead><tr><th>方向</th><th>登录账号</th><th>本方向训练</th><th>其中面试</th><th>面试均分</th><th>账号错题</th></tr></thead>
 <tbody><tr v-for="r in visible" :key="r.username"><td>{{r.module}}</td><td>{{r.username}}</td><td>{{r.attempts}}</td><td>{{r.interviews}}</td><td><meter :value="r.average" max="100"/> {{r.average}}</td><td>{{r.errors}}</td></tr></tbody></table></div>
</section>
</template>
<style scoped>
.showcase{padding:20px;background:white;border-radius:8px}
header{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
h2{margin-right:auto;font-size:21px}
input,button{border:1px solid #dce5ef;padding:10px;border-radius:6px}
button{background:#087e72;color:white;cursor:pointer}
p{margin:14px 0;color:#607289}table{width:100%;text-align:left;border-collapse:collapse}
td{border-bottom:1px solid #edf1f6}meter{width:70px}
</style>
