<script setup>
import {ref,onMounted,computed} from 'vue'
const base='http://localhost:3000/api/'
const data=ref({topics:[],modules:[]}),form=ref({parents:[]}),message=ref(''),user=ref(''),password=ref(''),token=ref(sessionStorage.getItem('admin_token')||''),job=ref('')
function sessionLogout(){sessionStorage.removeItem('admin_token'); token.value='';message.value=''}
const jobs=computed(()=>[...new Set(data.value.topics.map(t=>t.job))])
async function load(){
 try{data.value=await (await fetch(base+'mind')).json()}catch{message.value='数据加载失败'}
}
onMounted(load)
async function post(path,body){
 const r=await fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token.value},body:JSON.stringify(body)})
 const json=await r.json()
 if(!r.ok||json.success===false)throw Error(json.message||'操作失败')
 return json
}
async function login(){
 try{
 const {data}=await post('users/login',{username:user.value,password:password.value})
 if(!['管理员','admin'].includes(data.user.role))throw Error('需要管理员账号')
 token.value=data.token
 sessionStorage.setItem('admin_token',data.token)
 message.value='已登录'
 }catch(e){message.value=e.message}finally{password.value=''}
}
async function save(){
 try{
 const {id,job,topic,module,keyword,parents}=form.value
 await post('mind',{id,job,topic,module,keyword,parents})
 message.value='已保存'
 form.value={parents:[]}
 await load()
 }catch(e){message.value=e.message}
}
</script>
<template>
<div class="editor">
<h2>岗位与知识图谱</h2>
<form v-if="!token" @submit.prevent="login"><input required placeholder="管理员用户名" v-model="user"><input required type="password" placeholder="密码" v-model="password"><button>登录管理</button></form>
<button v-else @click="sessionLogout">退出管理登录</button>
<p role="status">{{message}}</p>
<form @submit.prevent="save">
<input required list="jobs" placeholder="输入或选择岗位" v-model.trim="form.job" @input="form.parents=[]"><datalist id="jobs"><option v-for="j in jobs" :key="j">{{j}}</option></datalist>
<input required placeholder="知识点名称" v-model.trim="form.topic">
<select required v-model="form.module"><option disabled :value="undefined">题库模块</option><option v-for="m in data.modules" :key="m">{{m}}</option></select>
<input placeholder="题干包含关键词（可选）" v-model.trim="form.keyword">
<label>前置知识点（Ctrl 多选）<select multiple v-model="form.parents"><option v-for="t in data.topics.filter(x=>x.job===form.job&&(!form.id||x.id<form.id))" :key="t.id" :value="t.id">{{t.topic}}</option></select></label>
<button :disabled="!token">{{form.id?'保存修改':'新增节点'}}</button><button type="button" @click="form={parents:[]}">重置</button>
</form>
<select v-model="job"><option value="">全部岗位</option><option v-for="j in jobs" :key="j">{{j}}</option></select>
<div class="scroll"><table><thead><tr><th>岗位</th><th>前置知识</th><th>知识点</th><th>题库模块</th><th>题量</th><th>操作</th></tr></thead>
<tbody><tr v-for="t in data.topics.filter(x=>!job||x.job===job)" :key="t.id"><td>{{t.job}}</td><td>{{data.topics.filter(x=>t.parents?.includes(x.id)).map(x=>x.topic).join('、')||'无'}}</td><td>{{t.topic}}</td><td>{{t.module}}</td><td>{{t.total}}</td><td><button @click="form={...t}">编辑</button></td></tr></tbody></table></div>
</div>
</template>
<style scoped>
.editor{background:white;padding:24px;border-radius:8px;color:#19304c}
form{display:flex;flex-wrap:wrap;gap:10px;margin:20px 0}
input,select,button{border:1px solid #d4dfef;padding:10px;border-radius:6px;background:white;max-width:100%}
button{background:#2659ce;color:white;cursor:pointer}button:disabled{opacity:.5}
.scroll{overflow:auto}table{width:100%;text-align:left;margin-top:16px;border-collapse:collapse}
td,th{padding:12px;border-bottom:1px solid #edf1f7;white-space:nowrap}th{background:#f5f8fc}
</style>
