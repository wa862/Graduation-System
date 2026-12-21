<script setup>
import {ref,computed,watch} from 'vue'
defineProps({reading:Boolean})
const modules=['Python开发','Go开发','软件测试','数据分析','AI应用开发']
const selected=ref(modules[0]), items=ref([]), message=ref(''), index=ref(0)
const visible=computed(()=>items.value.slice(index.value*5,index.value*5+5))
watch(selected,async (module,_,cleanup)=>{
 const controller=new AbortController()
 cleanup(()=>controller.abort())
 index.value=0
 items.value=[]
 message.value='正在读取专题…'
 try{
  const rows=[]
  for(let page=1;page<=20;page++){
   const r=await fetch('http://localhost:3000/api/smart-interview/questions?limit=100&module='+encodeURIComponent(module)+'&page='+page,{signal:controller.signal})
   if(!r.ok)throw Error()
   const data=await r.json()
   rows.push(...data.questions)
   if(rows.length>=data.total)break
  }
  items.value=rows.filter(x=>x.sourceName==='智面未来·原创组合训练 v1'&&x.difficulty===1).sort((a,b)=>a.id-b.id)
  message.value=items.value.length?'':'暂无专题'
 }catch{if(!controller.signal.aborted)message.value='专题读取失败，请刷新重试'}
},{immediate:true})
</script>
<template>
 <section class="library">
  <header><strong>{{reading?'面试复习卡':'岗位专项路径'}}</strong><select v-model="selected" aria-label="训练方向"><option v-for="m in modules" :key="m">{{m}}</option></select></header>
  <p v-if="message">{{message}}</p>
  <details v-for="(q,i) in visible" :key="q.id">
   <summary>{{index*5+i+1}}　{{q.question}}</summary>
   <p v-if="reading">{{q.answer}}</p>
   <ol v-else><li v-for="step in q.keyPoints" :key="step">{{step}}</li></ol>
   <router-link :to="{path:'/graph',query:{job:q.role,topic:q.question.split('】')[0].slice(1)}}">练习本知识点 →</router-link>
  </details>
  <footer v-if="items.length>5"><button :disabled="!index" @click="index--">上一页</button>{{index+1}} / {{Math.ceil(items.length/5)}}<button :disabled="(index+1)*5>=items.length" @click="index++">下一页</button></footer>
 </section>
</template>
<style scoped>
.library{background:white;border:1px solid #dce6ef;border-radius:8px;padding:18px;margin-bottom:24px;line-height:1.7}
header,footer{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
select,button{border:1px solid #cbdce4;border-radius:6px;padding:8px 12px;background:white;cursor:pointer}
details{border-top:1px solid #edf1f5;padding:10px 0;font-size:14px}
summary{cursor:pointer}p,ol{margin:10px 20px;color:#486177}
footer{justify-content:center;font-size:13px}header{margin-bottom:12px}
</style>
