<script setup>
import {ref,onMounted,computed} from 'vue'
import {api} from '../../../recruiting/api'
import '../../../recruiting/style.css'
const token=localStorage.getItem('token'),jobs=ref([]),records=ref([]),msg=ref(''),busy=ref(false),page=ref(1),search=ref('')
const results=computed(()=>jobs.value.filter(j=>[j.title,j.city,j.company].join(' ').toLowerCase().includes(search.value.toLowerCase())))
async function load(path,body){
 if(!token||busy.value)return
 busy.value=true;msg.value=''
 try{
   if(path)await api('/recruit/'+path,token,body)
   const data=await api('/recruit/board',token)
   jobs.value=data.jobs;records.value=data.applications
   if(path)msg.value='已提交，请在投递进度中查看。'
 }catch(e){msg.value=e.message}
 finally{busy.value=false}
}
onMounted(()=>load())
</script>
<template><section class="hire">
<div class="welcome"><small>CAREERS　 /　企业直招</small><div class="line"><h1>岗位与面试邀约</h1><a href="http://localhost:5175/" target="_blank">我是面试官 ↗</a></div>投递后，只有对应企业的面试官能在工作台查看你的简历和联系方式。</div>
<router-link v-if="!token" to="/login">请先登录，查看岗位和投递进度 →</router-link>
<template v-else><div class="line"><p role="status">{{msg}}</p><button class="soft" :disabled="busy" @click="load()">刷新进度</button></div>
<div class="cols" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr))">
<div><h2>在招岗位</h2><input v-model.trim="search" @input="page=1" placeholder="搜索岗位、企业或城市" aria-label="搜索岗位">
<p v-if="!results.length&&!busy">暂无匹配岗位</p>
<article v-for="j in results.slice((page-1)*5,page*5)" :key="j.id"><div class="line"><b>{{j.title}}</b><small>{{j.salary}}</small></div>
<p>{{j.company}} · {{j.city}}</p><p class="copy">{{j.description}}</p>
<span class="tag" v-if="records.some(a=>a.job_id===j.id)">已投递</span>
<details v-else><summary>填写简历并投递</summary><form @submit.prevent="load('jobs/'+j.id+'/apply',{applicant:j.applicant,contact:j.contact,resume:j.resume})">
<label>姓名<input required maxlength="60" v-model="j.applicant"></label><label>联系邮箱或电话<input required maxlength="120" v-model="j.contact"></label>
<label>简历摘要<textarea required maxlength="5000" v-model="j.resume" placeholder="教育经历、技能和项目贡献"/></label><button :disabled="busy">确认投递给该企业</button></form></details></article>
<div v-if="results.length>5" class="line"><button :disabled="page<=1" @click="page--">上一页</button>{{page}}<button :disabled="page*5>=results.length" @click="page++">下一页</button></div></div>
<div><h2>我的投递</h2><p v-if="!records.length">暂无投递记录</p>
<article v-for="a in records" :key="a.id"><div class="line"><b>{{a.title}}</b><span class="tag">{{a.state}}</span></div><p>{{a.company}}</p>
<p v-if="a.meeting">{{a.meeting}}（北京时间）<br>{{a.location}}</p>
<div v-if="a.state==='已邀约'" class="line"><button v-for="state in ['已确认','已婉拒']" :key="state" :disabled="busy" @click="load('applications/'+a.id,{state})">{{state==='已确认'?'确认参加':'婉拒邀约'}}</button></div>
<p class="copy" v-if="a.feedback">{{a.score}} 分 · {{a.feedback}}</p></article></div></div></template></section></template>
