<script setup>
import {ref,onMounted,onUnmounted} from 'vue'
import {api} from '../recruiting/api'
const data=ref(null),status=ref('正在读取统计数据…'),loading=ref(false)
const cards={usersCount:'注册用户',questions:'面试题目',topics:'知识节点',attempts:'累计训练'}
const funnel={applications:'收到投递',invites:'发出邀约',reviews:'完成评价',passed:'面试通过'}
const peak=arr=>Math.max(1,...arr.map(i=>i.n))
async function load(){
 if(loading.value)return
 loading.value=true
 try{data.value=await api('/recruit/metrics');status.value='更新于 '+new Date().toLocaleTimeString()+' · 每 30 秒刷新'}
 catch{status.value='更新失败，请检查服务连接'}
 finally{loading.value=false}
}
let timer
onMounted(()=>{load();timer=setInterval(load,30000)})
onUnmounted(()=>clearInterval(timer))
</script>
<template>
<main><header><div><small>◈　智面未来　 /　运营概览</small><h1>面试训练与企业招聘</h1></div><button @click="load" :disabled="loading">{{status}}　↻</button></header>
<template v-if="data"><section><article v-for="(label,key) in cards" :key="key">{{label}}<strong>{{Number(data.counts[key]).toLocaleString()}}</strong></article></section>
<div class="grid">
<article><h2>近七日训练次数</h2><div class="bars"><div v-for="d in data.trend" :key="d.label"><b>{{d.n}}</b><i :style="{height:65*d.n/peak(data.trend)+'%'}"></i>{{d.label}}</div></div></article>
<article><h2>热门训练模块</h2><div class="row" v-for="m in data.modules" :key="m.label"><span>{{m.label}}</span><div><i :style="{width:m.n*100/peak(data.modules)+'%'}"></i></div><b>{{m.n}}</b></div><p v-if="!data.modules.length">暂无训练记录</p></article></div>
<header><h2>企业招聘进度</h2><span>{{data.counts.companies}} 家已审核企业　 /　{{data.counts.jobs}} 个在招岗位</span></header>
<section><article v-for="(label,key) in funnel" :key="key">{{label}}<strong>{{data.counts[key]}}</strong></article></section>
<p>按投递记录累计统计，同一候选人投递不同岗位分别计数。训练统计包含历史演示记录。</p></template></main>
</template>
<style>
body{background:radial-gradient(ellipse at top left,#123c47,transparent 60%),#091a28;color:#adcad6;font:15px system-ui;font-variant-numeric:tabular-nums}
main{max-width:1480px;margin:auto;padding:3vh 4vw}
header{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:14px 0}
h1,h2,b{color:white;margin:6px 0}h1{font-size:clamp(24px,3vw,40px)}h2{font-size:19px}
button,small{color:#7df3d5;font-size:14px}button{background:#102f3c;border:1px solid #30606a;border-radius:24px;padding:12px;cursor:pointer}
section,.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
article{padding:20px 24px;border-radius:16px;border:1px solid #28505f;background:#102a3adc;min-width:0}
strong{display:block;color:#85f4cf;font-size:clamp(28px,3vw,46px);padding-top:8px}
.grid{grid-template-columns:1.2fr 1fr;margin:20px 0}
.bars{display:flex;height:clamp(220px,28vh,380px);justify-content:space-around;font-size:13px}
.bars div{width:13%;display:flex;flex-direction:column;align-items:center;justify-content:end}
i{display:block;background:linear-gradient(#71f1c9,#289795);min-height:2px;border-radius:6px;width:54%;margin:8px 0}
.row{display:grid;grid-template-columns:36% 1fr 46px;align-items:center;gap:10px;margin-top:8px}
.row span{overflow-wrap:anywhere}.row b{text-align:right}.row i{background:#80baff;height:8px}.row div{background:#203d51;border-radius:6px}
p{font-size:13px}
@media(max-width:800px){section{grid-template-columns:1fr 1fr}.grid{grid-template-columns:1fr}article{padding:14px}.bars{font-size:11px}}
</style>
