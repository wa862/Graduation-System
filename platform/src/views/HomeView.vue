<script setup>
import {computed,onMounted,ref} from 'vue'
const jobKey='mind.job.'+(JSON.parse(localStorage.getItem('user')||'null')?.ID || 'guest')
const topics=ref([]), job=ref(localStorage.getItem(jobKey)), status=ref('加载训练数据中…')
const jobs=computed(()=>[...new Set(topics.value.map(t=>t.job))])
const path=computed(()=>topics.value.filter(t=>t.job===job.value))
const next=computed(()=>path.value.flatMap(t=>t.recommendations.map(q=>({...q,topic:t.topic}))).sort((a,b)=>b.rank-a.rank)[0])
function remember(){localStorage.setItem(jobKey,job.value)}
onMounted(async()=>{
 try{
 const response=await fetch('http://localhost:3000/api/mind',{headers:{Authorization:'Bearer '+localStorage.getItem('token')}})
 const data=await response.json()
 topics.value=data.topics
 if(!jobs.value.includes(job.value))job.value=data.preferredJob||jobs.value[0]
 status.value=data.loggedIn?'个人训练记录':'访客试练'
 }catch{status.value='训练数据暂不可用'}
})
const tools=[
 ['/questions','fa-layer-group','专项题库','按技术方向查漏补缺'],
 ['/interview-lab','fa-headset','模拟面试','语音作答与项目追问'],
 ['/error-collection','fa-bookmark','错题回顾','重新练习薄弱题目'],
 ['/courses','fa-route','面试路径','分阶段准备目标岗位']
]
</script>
<template>
<div class="desk">
<header><div><small>INTERVIEWMIND　/　{{status}}</small><h1>面试训练工作台</h1></div>
<select aria-label="目标岗位" v-model="job" @change="remember" v-if="jobs.length"><option v-for="j in jobs" :key="j">{{j}}</option></select></header>
<div class="workspace">
<section><small>优先训练　/　{{next?.topic || '知识图谱'}}</small>
<h2>{{next?.title || '从目标岗位开始，找到需要补强的知识点'}}</h2>
<router-link to="/graph" @click="remember">进入专项测评　→</router-link></section>
<aside><h3>知识掌握度</h3>
<div v-for="t in path" :key="t.id"><b>{{t.topic}}</b><span>{{t.mastery==null?'未测评':t.mastery+'%'}}</span>
<progress max="100" :value="t.mastery||0"/><small>已练 {{t.done}} / {{t.total}} 题</small></div>
<router-link to="/graph" @click="remember">查看知识图谱 →</router-link></aside>
</div>
<h3>训练与复盘</h3>
<nav><router-link v-for="[url,icon,title,desc] in tools" :key="url" :to="url"><i class="fas" :class="icon"/><b>{{title}}</b><small>{{desc}}</small></router-link></nav>
</div>
</template>
<style scoped>
.desk{max-width:1232px;margin:auto;padding:40px 24px 64px;color:#182b44}
header{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;margin-bottom:24px}
small{display:block;font-size:13px;color:#62758b}h1{font-size:28px;margin-top:6px}h3{font-size:19px;margin-bottom:16px}
select{background:white;border:1px solid #d9e2ee;padding:12px;border-radius:8px;max-width:100%}
.workspace,nav{display:grid;gap:18px;grid-template-columns:1.65fr 1fr;margin-bottom:32px}
section,aside,nav a{padding:26px;background:white;border:1px solid #dfe6ef;border-radius:8px}
section{background:#133e54;color:white;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;padding:36px;min-height:292px}
section small{color:#90e6d6}h2{font-size:24px;line-height:1.6;margin:20px 0 28px;overflow-wrap:anywhere}
section a{background:#a0efce;color:#103a38;font-weight:700;padding:11px 18px;border-radius:6px}
aside{max-height:350px;overflow:auto;font-size:14px}aside div{margin-bottom:16px}span{float:right;color:#177665}
progress{display:block;width:100%;height:10px;margin:6px 0;accent-color:#0e9983}
nav{grid-template-columns:repeat(4,1fr)}nav a{color:inherit}nav a:hover{border-color:#148473;transform:translateY(-2px)}
i{display:block;color:#09786d;font-size:22px;margin-bottom:22px}nav a:nth-child(even) i{color:#3561d9}nav small{margin-top:6px}
@media(max-width:850px){.workspace{grid-template-columns:1fr}nav{grid-template-columns:1fr 1fr}section,aside,nav a{padding:18px}.desk{padding:22px 14px}h2{font-size:20px}}
</style>
