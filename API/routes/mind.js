const router = require('express').Router()
const db = require('../database')
const {optionalAuthMiddleware,authMiddleware} = require('../middleware/authMiddleware')
const select = (sql,replacements=[]) => db.query(sql,{type:'SELECT',replacements})
router.get('/showcase',async(req,res,next)=>{
 try{
  res.json(await select(`SELECT u.username, q.module, COUNT(*) attempts,
    SUM(a.kind='interview') interviews, ROUND(AVG(IF(a.kind='interview',a.score,NULL)),1) average,
    (SELECT COUNT(*) FROM user_error_questions e WHERE e.user_id=CAST(u.ID AS CHAR CHARACTER SET utf8mb4) COLLATE utf8mb4_0900_ai_ci) errors
    FROM users u JOIN mind_attempt a ON a.uid=u.ID JOIN smart_interview_questions q ON q.id=a.question_id
    WHERE u.email REGEXP '^profile[0-9]+@showcase[.]interviewmind[.]invalid$'
    AND u.username=CONCAT('专项演示_',q.module)
    GROUP BY u.ID,u.username,q.module ORDER BY u.ID`))
 }catch(e){next(e)}
})

router.get('/',optionalAuthMiddleware,async(req,res,next)=>{
 try {
  const topics = await select('SELECT * FROM mind_topic ORDER BY id')
  const questions = await select('SELECT id,module,role,question, difficulty FROM smart_interview_questions ORDER BY id')
  const history = req.user?.ID ? await select('SELECT question_id,score,kind,created_at FROM mind_attempt WHERE uid=? ORDER BY id DESC',[req.user.ID]) : []
  const mean = a => a.reduce((s,r)=>s+r.score,0)/(a.length||1)
  const latest = new Map(history.slice().reverse().map(r=>[r.question_id,r]))
  for(const t of topics){
   const pool = questions.filter(q=>q.module===t.module && q.question.toLowerCase().includes(t.keyword.toLowerCase()))
   const ids = new Set(pool.map(q=>q.id))
   const rows = history.filter(r=>ids.has(r.question_id))
   const interviews = rows.filter(r=>r.kind==='interview')
   t.done = new Set(rows.map(r=>r.question_id)).size
   t.total = pool.length
   const accuracy = 100*rows.filter(r=>r.score>=70).length/(rows.length||1)
   const recent = mean(rows.slice(0,5))
   // 尚未模拟面试时以近期练习表现估计面试分。
   t.mastery = rows.length ? Math.round(.35*accuracy+.25*(interviews.length?mean(interviews):recent)+.25*recent+15*t.done/pool.length) : null
   t.pool = pool
  }
  for(const t of topics){
   const parent = topics.find(p=>p.id===t.prerequisite)
   const ready = !parent || parent.mastery>=70
   const level = 1+Math.round((t.mastery||0)/25)
   t.recommendations = t.pool.map(q=>{
    const last = latest.get(q.id)
    const urgency = last? Math.min(1,(Date.now()-new Date(last.created_at).getTime())/604800000):1
    const rank = 35*(1-(t.mastery||0)/100)+25*(q.role===t.job?1:.6)+20*Number(ready)+10*(1-Math.abs(level-q.difficulty)/4)+10*urgency
    return {id:q.id,title:q.question,rank:Math.round(rank*100)/100,last:last?.score}
   }).sort((a,b)=>b.rank-a.rank).slice(0,5)
   delete t.pool
  }
  const preferred=topics.find(t=>'专项演示_'+t.module===req.user?.username) ||
    topics.filter(t=>t.done).sort((a,b)=>b.done-a.done)[0]
  res.json({topics,preferredJob:preferred?.job,loggedIn:!!req.user?.ID,modules:[...new Set(questions.map(q=>q.module))]})
 } catch(e){next(e)}
})

router.post('/',authMiddleware,async(req,res,next)=>{
 try{
  if(!['admin','管理员'].includes(req.user.role)) return res.status(403).json({message:'需要管理员账号'})
  const {id,job,topic,module,keyword='',prerequisite=null}=req.body
  if(![job,topic,module,keyword].every(x=>typeof x==='string'&&x.length<=60)||!job.trim()||!topic.trim()) return res.status(400).json({message:'请检查名称和长度'})
  const [match]=await select('SELECT id FROM smart_interview_questions WHERE module=? AND LOCATE(?,question)>0 LIMIT 1',[module,keyword])
  if(!match) return res.status(400).json({message:'没有匹配的题目'})
  if(prerequisite && !(await select('SELECT id FROM mind_topic WHERE id=? AND job=? AND id<?',[prerequisite,job,id||2147483647])).length) return res.status(400).json({message:'请选择同岗位更早建立的前置节点'})
  if(id && (await select('SELECT id FROM mind_topic WHERE prerequisite=? AND job<>?',[id,job])).length) return res.status(400).json({message:'请先调整后续节点'})
  await db.query(id?'UPDATE mind_topic SET job=?,topic=?,module=?,keyword=?,prerequisite=? WHERE id=?':'INSERT INTO mind_topic(job,topic,module,keyword,prerequisite) VALUES(?,?,?,?,?)',{replacements:[job.trim(),topic.trim(),module,keyword,prerequisite,...(id?[id]:[])]})
  res.json({success:true})
 } catch(e){if(e.name==='SequelizeUniqueConstraintError')return res.status(409).json({message:'该岗位已有同名节点'});next(e)}
})
module.exports=router
