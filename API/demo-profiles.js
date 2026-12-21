const db = require('./database')
const {hashPassword}=require('./utils/authUtils')
const {randomBytes}=require('crypto')
const fs=require('fs')
const path=require('path')
const file=path.join(require('os').homedir(),'InterviewMind-demo-accounts.txt')
const read=(sql,transaction)=>db.query(sql,{type:'SELECT',transaction,logging:false})
const bulk=(table,records,transaction)=>db.getQueryInterface().bulkInsert(table,records,{transaction,logging:false})
async function seed(){
 const [info]=await read("SELECT DATABASE() db, (SELECT COUNT(*) FROM users WHERE email LIKE '%@demo.interviewmind.invalid') n")
 if(info.db!=='zhixuegongfang'||Number(info.n))throw Error('数据库不匹配或已导入')
 const questions=await read("SELECT id,module FROM smart_interview_questions ORDER BY id")
 const pools=[...new Set(questions.map(q=>q.module))].map(m=>questions.filter(q=>q.module===m))
 const errors=await read("SELECT q.id,q.explanation,MIN(o.option_text) wrong FROM questions q JOIN question_options o ON o.question_id=q.id AND o.is_correct=0 WHERE q.id LIKE 'IM-KB-%' GROUP BY q.id ORDER BY q.id")
 const [ids]=await read("SELECT GREATEST((SELECT COALESCE(MAX(ID),0) FROM users),(SELECT COALESCE(MAX(ID),0) FROM user),(SELECT COALESCE(MAX(uid),0) FROM mind_attempt),(SELECT COALESCE(MAX(CAST(user_id AS UNSIGNED)),0) FROM user_error_questions WHERE user_id REGEXP '^[0-9]+$')) topId")
 const users=[],legacy=[],attempts=[],mistakes=[],accounts=['演示账号（虚构）\t密码\t主练模块']
 const now=Date.now()
 for(let i=0;i<60;i++){
  const ID=Number(ids.topId)+1+i
  const username='演示_'+['林','沈','陈','吴','周','苏','许','方','谢','杨'][i%10]+['知远','若宁','星河','思齐','一帆','明悦'][Math.floor(i/10)]
  const email='learner'+ID+'@demo.interviewmind.invalid'
  const password=randomBytes(12).toString('base64url')
  const hash=await hashPassword(password)
  const pool=pools[i%pools.length]
  const start=now-(32+i%24)*86400000
  const count=36+i%25
  accounts.push([username,password,pool[0].module].join('\t'))
  const created=new Date(start),updated=new Date(now-3600000)
  users.push({ID,username,email,password_hash:hash,role:'学生',created_at:created,updated_at:updated})
  legacy.push({ID,用户名:username,电子邮件:email,密码哈希:hash,角色:'学生',创建于:created,更新于:updated})
  for(let j=0;j<count;j++){
   const q=pool[(i*17+j*7)%pool.length]
   const score=Math.min(100,32+i%5*10+Math.floor(21*j/count)+(j*13+i)%19)
   attempts.push({uid:ID,question_id:q.id,kind:j%4===3?'interview':'practice',score,created_at:new Date(start+(now-start-3600000)*(j+1)/count)})
  }
  for(let j=0;j<12+i%8;j++){
   const q=errors[(i*11+j*7)%errors.length]
   mistakes.push({user_id:String(ID),question_id:q.id,user_answer:q.wrong,ai_explanation:q.explanation,error_time:new Date(now-(j*26+i+2)*3600000)})
  }
 }
 fs.writeFileSync(file,accounts.join('\r\n'),{flag:'wx',mode:0o600})
 try{
  await db.transaction(async tx=>{
   await bulk('users',users,tx)
   await bulk('user',legacy,tx)
   await bulk('mind_attempt',attempts,tx)
   await bulk('user_error_questions',mistakes,tx)
  })
 }catch(e){fs.unlinkSync(file);throw e}
 console.log(file,users.length,attempts.length,mistakes.length)
}
seed().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>db.close())
