const db=require('./database')
const fs=require('fs')
async function run(){
 const read=sql=>db.query(sql,{type:'SELECT',logging:false})
 const filter="u.email REGEXP '^(learner[0-9]+@demo|profile[0-9]+@showcase)[.]interviewmind[.]invalid$'"
 const users=await read('SELECT u.ID,u.username,u.email,u.password_hash,UNIX_TIMESTAMP(u.created_at) created,UNIX_TIMESTAMP(u.updated_at) updated FROM users u WHERE '+filter)
 if(users.length!==72)throw Error('演示用户数量异常')
 const attempts=await read('SELECT a.uid,a.question_id,q.question,a.score,a.kind,UNIX_TIMESTAMP(a.created_at) stamp FROM mind_attempt a JOIN users u ON u.ID=a.uid JOIN smart_interview_questions q ON q.id=a.question_id WHERE '+filter)
 const errors=await read('SELECT e.user_id,e.question_id,q.content,e.user_answer,e.ai_explanation,UNIX_TIMESTAMP(e.error_time) stamp FROM user_error_questions e JOIN users u ON u.ID=e.user_id JOIN questions q ON q.id=e.question_id WHERE '+filter)
 const sql=['USE zhixuegongfang','SET NAMES utf8mb4','START TRANSACTION']
 function stage(table,definition,rows){
  sql.push('DROP TEMPORARY TABLE IF EXISTS '+table,'CREATE TEMPORARY TABLE '+table+' ('+definition+') DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci')
  for(let i=0;i<rows.length;i+=100)sql.push('INSERT INTO '+table+' VALUES\n'+rows.slice(i,i+100).map(row=>'('+Object.values(row).map(v=>db.escape(v)).join(',')+')').join(',\n'))
 }
 stage('im_accounts','uid INT PRIMARY KEY,uname VARCHAR(50),email VARCHAR(100),pw VARCHAR(255),created BIGINT,updated BIGINT',users)
 stage('im_attempts','uid INT,qid INT,stem TEXT,score INT,kind VARCHAR(20),stamp BIGINT',attempts)
 stage('im_errors','uid INT,qid VARCHAR(50),stem TEXT,ans TEXT,note TEXT,stamp BIGINT',errors)
 sql.push(
 "INSERT INTO users(ID,username,email,password_hash,role,created_at,updated_at) SELECT uid,uname,email,pw,'学生',FROM_UNIXTIME(created),FROM_UNIXTIME(updated) FROM im_accounts a WHERE NOT EXISTS(SELECT 1 FROM users u WHERE u.ID=a.uid OR u.username=a.uname OR u.email=a.email) AND NOT EXISTS(SELECT 1 FROM user l WHERE l.ID=a.uid OR l.用户名=a.uname OR l.电子邮件=a.email)",
 "INSERT INTO user(ID,用户名,电子邮件,密码哈希,角色,创建于,更新于) SELECT uid,uname,a.email,pw,'学生',FROM_UNIXTIME(created),FROM_UNIXTIME(updated) FROM im_accounts a JOIN users u ON u.ID=a.uid AND u.email=a.email AND u.username=a.uname WHERE NOT EXISTS(SELECT 1 FROM user l WHERE l.ID=a.uid OR l.用户名=a.uname OR l.电子邮件=a.email)",
 "INSERT INTO mind_attempt(uid,question_id,score,kind,created_at) SELECT x.uid,q.id,x.score,x.kind,FROM_UNIXTIME(x.stamp) FROM im_attempts x JOIN im_accounts a ON a.uid=x.uid JOIN users u ON u.ID=a.uid AND u.username=a.uname AND u.email=a.email JOIN smart_interview_questions q ON q.id=x.qid AND q.question=x.stem WHERE NOT EXISTS(SELECT 1 FROM mind_attempt m WHERE m.uid=x.uid AND m.question_id=x.qid AND m.created_at=FROM_UNIXTIME(x.stamp))",
 "INSERT INTO user_error_questions(user_id,question_id,user_answer,ai_explanation,error_time) SELECT x.uid,x.qid,x.ans,x.note,FROM_UNIXTIME(x.stamp) FROM im_errors x JOIN im_accounts a ON a.uid=x.uid JOIN users u ON u.ID=a.uid AND u.username=a.uname AND u.email=a.email JOIN questions q ON q.id=x.qid AND q.content=x.stem WHERE NOT EXISTS(SELECT 1 FROM user_error_questions e WHERE e.user_id=x.uid AND e.question_id=x.qid)",
 'COMMIT','DROP TEMPORARY TABLE im_accounts,im_attempts,im_errors',
 'SELECT COUNT(*) AS demo_users FROM users u WHERE '+filter)
 fs.writeFileSync('demo-accounts-and-history.sql','-- MySQL 8.0 / 仅本项目现有题库。重复导入跳过冲突账号、缺失或不匹配的题目。仅限本地演示。\n'+sql.join(';\n')+';\n')
 const c=await db.connectionManager.getConnection()
 try{
 for(const s of sql){
 const r=await new Promise((ok,fail)=>c.query(s==='COMMIT'?'ROLLBACK':s,(e,r)=>e?fail(e):ok(r)))
 if(/^INSERT INTO (users?|mind_attempt|user_error_questions)\b/.test(s))console.log(s.split('(')[0],r.affectedRows)
 }
 console.log(users.length,attempts.length,errors.length)
 }finally{await db.connectionManager.releaseConnection(c)}
}
run().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>db.close())
