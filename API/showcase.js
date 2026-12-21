const db=require('./database')
const {hashPassword}=require('./utils/authUtils')
const fs=require('fs')
const {randomBytes}=require('crypto')
const file=require('path').join(require('os').homedir(),'InterviewMind-showcase.txt')
async function run(){
 const lines=['专项演示账号（模拟记录）\t密码\t方向\t目标岗位']
 const profiles=[]
 for(let i=0;i<12;i++){
  const password=randomBytes(12).toString('base64url')
  profiles.push({password,hash:await hashPassword(password)})
 }
 let written=false
 try{
 await db.transaction(async transaction=>{
  const read=sql=>db.query(sql,{type:'SELECT',logging:false,transaction})
  const insert=(table,data)=>db.getQueryInterface().bulkInsert(table,data,{transaction,logging:false})
  const [state]=await read("SELECT DATABASE() db,(SELECT COUNT(*) FROM users WHERE email LIKE '%@showcase.interviewmind.invalid') n,GREATEST((SELECT MAX(ID) FROM users),(SELECT MAX(ID) FROM user),(SELECT MAX(uid) FROM mind_attempt),(SELECT MAX(CAST(user_id AS UNSIGNED)) FROM user_error_questions)) lastId")
  if(state.db!=='zhixuegongfang'||Number(state.n))throw Error('库名不符或专项账号已存在')
  const topics=await read("SELECT * FROM mind_topic WHERE keyword<>'' ORDER BY id")
  const bank=await read('SELECT id,module,question FROM smart_interview_questions ORDER BY id')
  const mistakes=await read("SELECT q.id,q.explanation,MIN(o.option_text) wrong FROM questions q JOIN question_options o ON q.id=o.question_id AND o.is_correct=0 WHERE q.id LIKE 'IM-KB-%' OR q.id LIKE 'IM-LEG-%' GROUP BY q.id ORDER BY q.id")
  const modules=[...new Set(topics.map(t=>t.module))]
  if(modules.length!==12)throw Error('缺少专项知识点')
  const attempts=[],errors=[]
  const now=Date.now()
  for(const [i,mod] of modules.entries()){
   const group=topics.filter(t=>t.module===mod)
   const ID=Number(state.lastId)+i+1,username='专项演示_'+mod
   const email='profile'+i+'@showcase.interviewmind.invalid'
   const {password,hash}=profiles[i]
   const start=new Date(now-45*86400000)
   await insert('users',[{ID,username,email,password_hash:hash,role:'学生',created_at:start,updated_at:new Date(now-3600000)}])
   await insert('user',[{ID,用户名:username,电子邮件:email,密码哈希:hash,角色:'学生',创建于:start,更新于:new Date(now-3600000)}])
   lines.push([username,password,mod,group[0].job].join('\t'))
   const own=[]
   for(const [k,t] of group.slice(0,-1).entries()){
    const pool=bank.filter(q=>q.module===mod&&q.question.includes(t.keyword))
    const level=k%4
    const count=[36,18,10,6][level]
    for(let j=0;j<count&&pool.length;j++){
     const q=pool[j%pool.length]
     const score=[87,72,51,27][level]+Math.floor(8*j/count)+(j+i)%6+(level===2&&j%2?21:0)
     own.push({uid:ID,question_id:q.id,kind:j%3===2?'interview':'practice',score,created_at:new Date(now-((count-j-1)*24+1+k)*3600000)})
    }
   }
   attempts.push(...own.sort((a,b)=>a.created_at-b.created_at))
   for(let j=0;j<14+i;j++){
    const q=mistakes[(i*19+j*11)%mistakes.length]
    errors.push({user_id:String(ID),question_id:q.id,user_answer:q.wrong,ai_explanation:q.explanation,error_time:new Date(now-(j*25+3)*3600000)})
   }
  }
  await insert('mind_attempt',attempts)
  await insert('user_error_questions',errors)
  fs.writeFileSync(file,lines.join('\r\n'),{flag:'wx',mode:0o600})
  written=true
  console.log(modules,attempts.length,errors.length)
 })
 }catch(e){if(written)fs.unlinkSync(file);throw e}
}
run().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>db.close())
