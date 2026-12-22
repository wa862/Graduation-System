<script setup>
import {ref,computed,onMounted} from 'vue'
const api='http://localhost:3000/api/'
const headers={'Content-Type':'application/json',Authorization:'Bearer '+localStorage.getItem('token')}
const jobKey='mind.job.'+(JSON.parse(localStorage.getItem('user')||'null')?.ID || 'guest')
const topics=ref([]),job=ref(localStorage.getItem(jobKey)),selected=ref(),logged=ref(false),error=ref('')
const jobs=computed(()=>[...new Set(topics.value.map(t=>t.job))])
const path=computed(()=>topics.value.filter(t=>t.job===job.value))
const active=computed(()=>path.value.find(t=>t.id===selected.value)||path.value[0])
const answer=ref(''),result=ref(),busy=ref(false),question=ref()
const colors=['#94a3b8','#ef4444','#e9a20c','#3478ed','#10b981']
function color(m){return colors[m==null?0:m<50?1:m<70?2:m<85?3:4]}
function choose(t,q=t.recommendations[0]){
 selected.value=t.id
 question.value=q
 result.value=null
 answer.value=''
}
function start(){
 localStorage.setItem(jobKey,job.value)
 const best=[...path.value].sort((a,b)=>(b.recommendations[0]?.rank||0)-(a.recommendations[0]?.rank||0))[0]
 if(best)choose(best)
}
async function load(){
 const r=await fetch(api+'mind',{headers})
 if(!r.ok)throw Error()
 const data=await r.json()
 topics.value=data.topics
 logged.value=data.loggedIn
 if(!jobs.value.includes(job.value))job.value=data.preferredJob||jobs.value[0]
}
onMounted(()=>load().then(()=>{
 const query=new URLSearchParams(location.search)
 const target=topics.value.find(t=>t.job===query.get('job') && t.topic===query.get('topic'))
 if(target){job.value=target.job;choose(target)}
 else start()
}).catch(()=>error.value='图谱加载失败，请检查服务后刷新'))
async function submit(){
 busy.value=true
 error.value=''
 try{
 const r=await fetch(api+'smart-interview/questions/'+question.value.id+'/score',{method:'POST',headers,body:JSON.stringify({answer:answer.value,kind:'practice'})})
 if(!r.ok)throw Error()
 result.value=await r.json()
 await load()
 }catch{error.value=result.value?'评分完成，图谱刷新失败':'提交失败，请检查连接'}
 finally{busy.value=false}
}
</script>
<template>
<main class="mind">
 <p>{{error}}</p>
 <div class="heading"><h1>我的知识图谱</h1><select v-model="job" :disabled="busy" @change="start"><option v-for="j in jobs" :key="j">{{j}}</option></select></div>
 <p v-if="!logged"><router-link to="/login">登录</router-link> 后保存练习成绩，更新个人路径。当前为访客试练。</p>
 <div class="layout" v-if="active">
 <aside><h3>学习路径</h3>
 <button v-for="(t,i) in path" :key="t.id" :disabled="busy" :class="{current:t===active}" @click="choose(t)">{{i+1}}　{{t.topic}}<small>已练 {{t.done}} / {{t.total}}</small></button>
 <router-link to="/interview-lab">进入模拟面试 →</router-link></aside>
 <section class="map"><h3>知识点关系</h3>
 <div class="root">{{job}}</div>
 <div v-for="t in path" :key="t.id" class="branch">
 <small>{{path.filter(p=>t.parents?.includes(p.id)).map(p=>p.topic).join('、') || '岗位基础'}} ↓</small>
 <button :disabled="busy" @click="choose(t)" :style="{borderColor:color(t.mastery)}">{{t.topic}} · {{t.mastery??'未测'}}{{t.mastery==null?'':'%'}}</button>
 </div>
 <p><span v-for="(label,i) in ['未测','薄弱','待提升','基本掌握','熟练']" :key="label" :style="{borderLeft:'5px solid '+colors[i]}">{{label}}</span></p>
 <small>掌握度综合历史正确率、面试分、最近五次表现与题目覆盖率。暂无面试分时采用近期表现。</small>
 </section>
 <section v-if="question"><h3>{{active.topic}} · 专项测评</h3>
 <button v-for="parent in path.filter(t=>active.missingPrerequisites?.includes(t.id))" :key="parent.id" :disabled="busy" @click="choose(parent)">建议先复习 · {{parent.topic}} →</button>
 <p>{{question.title}}</p>
 <textarea v-model="answer" :disabled="busy||!!result" placeholder="写下思路、原理和实际案例" maxlength="3000"/>
 <button v-if="!result" class="submit" :disabled="busy||!answer.trim()" @click="submit">{{busy?'评分中…':'提交测评'}}</button>
 <div v-else><strong>关键词评分 {{result.score}} 分 · {{result.level}}</strong><p>待补充 {{result.missedKeywords.join('、')||'无'}}</p><details><summary>参考答案</summary>{{result.reference}}</details>
 <button @click="start" :disabled="busy">继续推荐训练</button></div>
 <h3>推荐题目</h3><button v-for="q in active.recommendations" :key="q.id" :disabled="busy" @click="choose(active,q)">{{q.title}}<small>推荐分 {{q.rank}} · {{q.last==null?'未练习':'上次 '+q.last+' 分'}}</small></button>
 </section><section v-else>当前知识点暂无题目</section>
 </div>
</main>
</template>
<style scoped>
.mind{max-width:1440px;margin:auto;padding:32px 4%;color:#172a46;line-height:1.65}
.heading{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:20px}
h1{font-size:26px}h3{font-size:17px;margin:12px 0}
.layout{display:grid;grid-template-columns:220px 1fr 1.2fr;gap:18px;align-items:start}
section,aside{border:1px solid #dce5ef;background:white;border-radius:8px;padding:18px;min-width:0;overflow-wrap:anywhere}
button,select,textarea{font:inherit;font-size:14px;color:inherit;background:white;cursor:pointer;padding:12px;border:1px solid #dae3ed;border-radius:7px;max-width:100%}
button,textarea{display:block;width:100%;text-align:left;margin:10px 0;line-height:1.55}
textarea{height:130px;cursor:text;box-sizing:border-box}
.current,button:hover{background:#edf5ff;color:#2456c8}
small{display:block;color:#64748b;font-size:13px}
.map{text-align:center;background:radial-gradient(#dce7f6 1px,transparent 1px) 0 0/16px 16px,#f7faff}
.root,.submit,.submit:hover{background:#245bd5;color:white;padding:12px;text-align:center;border-radius:7px}
.branch{margin:16px auto;width:86%}.branch button{text-align:center;border-width:2px}
span{display:inline-block;padding:0 6px;font-size:12px;margin:6px 0}
button:disabled{opacity:.65}
@media(max-width:950px){.layout{grid-template-columns:1fr}}
</style>
