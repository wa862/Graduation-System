<script setup>
import {ref,onMounted} from 'vue'
import {api} from '../recruiting/api'
import '../recruiting/style.css'
const token=ref(sessionStorage.getItem('employer')), data=ref(null), error=ref(''), busy=ref(false)
const login=ref({}), company=ref({}), job=ref({}), action=ref({}), page=ref(1)
function exit(){
  sessionStorage.removeItem('employer')
  token.value=null;data.value=null;job.value={};company.value={};action.value={};login.value={}
}
async function run(path,body){
  if(busy.value)return
  busy.value=true;error.value=''
  try{
    if(path==='login'){
      const r=await api('/users/login',null,login.value)
      token.value=r.data.token;sessionStorage.setItem('employer',token.value)
    }else if(path){
      await api('/recruit/'+path,token.value,body)
      if(path==='jobs')job.value={}
    }
    if(token.value)data.value=await api('/recruit/workspace',token.value)
  }catch(e){if(e.status===401)exit();error.value=e.message}
  finally{busy.value=false;login.value.password=''}
}
onMounted(()=>run())
</script>
<template>
<main class="hire">
<header><b>◈　智面未来　 /　企业工作台</b><div class="line"><a href="/screen.html">数据大屏 ↗</a><button class="soft" :disabled="busy" @click="run()">刷新</button><button v-if="token" :disabled="busy" @click="exit">退出</button></div></header>
<div class="welcome"><small>RECRUITING　 /　面试官中心</small><h1>{{data?.company?.name||'从发布岗位到面试反馈'}}</h1>
<span v-if="data?.jobs">在招 {{data.jobs.filter(j=>j.active).length}} 个岗位　 ·　收到 {{data.applications.length}} 份简历　 ·　待面试 {{data.applications.filter(a=>a.state==='已确认').length}} 人</span>
<span v-else>使用智面未来账号登录，完成企业审核后即可开始招聘。</span></div>
<p role="alert" class="warn">{{error}}</p>
<form class="card" v-if="!token" @submit.prevent="run('login')" style="max-width:460px;margin:36px auto">
<h2>面试官登录</h2><label>用户名<input required autocomplete="username" v-model="login.username"></label><label>密码<input type="password" autocomplete="current-password" required v-model="login.password"></label>
<div class="line"><button :disabled="busy">登录工作台</button><a href="http://localhost:5173/register">注册平台账号 ↗</a></div></form>
<template v-else-if="data">
<article v-if="data.company?.state==='待审核'">申请审核中，请稍后刷新查看结果。</article>
<form class="card" v-else-if="!data.jobs" @submit.prevent="run('company',company)">
<h2>{{data.company?'申请已退回，请核对后重新提交':'申请企业入驻'}}</h2>
<label>企业全称<input v-model.trim="company.name" maxlength="180" required></label>
<label>统一社会信用代码或注册编号<input v-model.trim="company.credential" maxlength="80" required></label>
<label>审核联系人及联系方式<input v-model.trim="company.contact" maxlength="120" required></label><button :disabled="busy">提交审核</button></form>
<div v-else class="cols"><section><h2>招聘岗位</h2>
<details class="card" :open="!data.jobs.length"><summary>＋ 发布岗位</summary>
<form @submit.prevent="run('jobs',job)"><label>岗位名称<input required v-model="job.title"></label><label>工作城市<input required v-model="job.city"></label><label>薪资范围<input required v-model="job.salary"></label><label>工作内容与要求<textarea required maxlength="5000" v-model="job.description"/></label><button :disabled="busy">确认发布</button></form></details>
<article v-for="j in data.jobs" :key="j.id"><b>{{j.title}}</b><p>{{j.city}} · {{j.salary}}</p>
<button class="soft" v-if="j.active" :disabled="busy" @click="run('jobs/'+j.id+'/close',{})">停止招聘</button><small v-else>已关闭</small></article></section>
<section><h2>候选人进度</h2><article v-if="!data.applications.length">收到简历后，可在这里安排面试。</article>
<article v-for="a in data.applications.slice((page-1)*6,page*6)" :key="a.id">
<div class="line"><b>{{a.applicant}} · {{a.title}}</b><span class="tag">{{a.state}}</span></div>
<details><summary>查看简历与联系方式</summary><p class="copy">{{a.contact}}<br>{{a.resume}}</p></details>
<p v-if="a.meeting">{{new Date(a.meeting).toLocaleString()}} · {{a.location}}</p>
<form v-if="a.state==='已投递'" @submit.prevent="run('applications/'+a.id,{state:'已邀约',meeting:a.time,location:a.place})">
<label>面试时间（北京时间）<input type="datetime-local" required v-model="a.time"></label>
<label>面试地点或会议链接<input required v-model="a.place"></label><button :disabled="busy">发送站内邀约</button></form>
<form v-if="a.state==='已确认'" @submit.prevent="run('applications/'+a.id,{state:a.result,score:a.mark,feedback:a.note})">
<label>面试评分<input type="number" min="0" max="100" required v-model="a.mark"></label><label>给候选人的反馈<textarea required v-model="a.note"/></label>
<select required v-model="a.result" aria-label="面试结果"><option>已通过</option><option>未通过</option></select><button :disabled="busy">提交评价</button></form>
<p v-if="a.feedback">{{a.score}} 分 · {{a.feedback}}</p></article>
<div class="line" v-if="data.applications.length>6"><button :disabled="page===1" @click="page--">上一页</button>{{page}}<button :disabled="page*6>=data.applications.length" @click="page++">下一页</button></div>
</section></div></template></main>
</template>
<style>body{background:#f2f7f6}</style>
