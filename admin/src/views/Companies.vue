<script setup>
import {ref,onMounted} from 'vue'
import {api} from '../../../recruiting/api'
import '../../../recruiting/style.css'
const token=ref(sessionStorage.getItem('admin_token')),login=ref({}),list=ref([]),msg=ref(''),busy=ref(false)
async function load(owner,state){
 if(busy.value)return
 busy.value=true;msg.value=''
 try{
   if(!token.value){
     const r=await api('/users/login',null,login.value)
     if(!['admin','管理员'].includes(r.data.user.role))throw Error('请使用管理员账号')
     token.value=r.data.token;sessionStorage.setItem('admin_token',token.value)
   }
   if(owner)await api('/recruit/companies/'+owner,token.value,{state})
   list.value=await api('/recruit/companies',token.value)
 }catch(e){
   msg.value=e.message
   if([401,403].includes(e.status)){sessionStorage.removeItem('admin_token');token.value=null;list.value=[]}
 }finally{busy.value=false;login.value.password=''}
}
onMounted(()=>{if(token.value)load()})
</script>
<template><div class="hire"><div class="line"><h1>企业审核</h1><a href="http://localhost:5175/screen.html" target="_blank">数据大屏 ↗</a></div>
<p class="warn" role="alert">{{msg}}</p>
<form v-if="!token" class="card" @submit.prevent="load()"><label>管理员账号<input v-model="login.username" required></label><label>密码<input type="password" v-model="login.password" required></label><button :disabled="busy">登录审核</button></form>
<template v-else><button class="soft" :disabled="busy" @click="load()">刷新列表</button>
<p v-if="!list.length&&!busy">暂无企业申请</p>
<article v-for="c in list" :key="c.owner_id"><div class="line"><b>{{c.name}}</b><span class="tag">{{c.state}}</span></div>
<p>注册编号　{{c.credential}}<br>联系信息　{{c.contact}}</p>
<div class="line" v-if="c.state==='待审核'"><button :disabled="busy" @click="load(c.owner_id,'已通过')">已核实，通过审核</button><button class="soft" :disabled="busy" @click="load(c.owner_id,'已退回')">退回申请</button></div></article></template></div></template>
