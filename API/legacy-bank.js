const db=require('./database')
const fs=require('node:fs')
async function run(){
 const read=sql=>db.query(sql,{type:'SELECT',logging:false})
 const seen=new Set((await read("SELECT content FROM questions WHERE id NOT LIKE 'IM-LEG-%'")).map(r=>r.content.trim()))
 const rows=[]
 for(const [table,group,subject] of [['question-db','NET','计算机网络'],['questions-os','OS','操作系统']]){
  for(const r of await read('SELECT * FROM `'+table+'` WHERE answer REGEXP "^[A-E]$" ORDER BY id')){
   let stem=r.question_content.trim(),choices
   if(group==='NET'){
    try{choices=JSON.parse(r.options)}catch{continue}
   }else{
    const parts=stem.split(/(?=[A-E]、)/)
    stem=parts.shift().trim()
    choices=parts
   }
   if(!Array.isArray(choices)||choices.length<2||choices.length>5||!choices.every((v,i)=>v.startsWith('ABCDE'[i]+'、')))continue
   const opts=choices.map(x=>x.slice(2).trim())
   const key='ABCDE'.indexOf(r.answer)
   if(!opts[key]||opts.includes('')||new Set(opts).size!==opts.length||!stem||seen.has(stem)||/测试数据|示例题|占位/.test(stem))continue
   seen.add(stem)
   rows.push(['IM-LEG-'+group+'-'+r.id,subject,stem,JSON.stringify(opts),key+1,'参考答案为'+opts[key]+'。'])
  }
 }
 const sql=['USE zhixuegongfang','SET NAMES utf8mb4','DROP TEMPORARY TABLE IF EXISTS im_legacy','CREATE TEMPORARY TABLE im_legacy(qid VARCHAR(50) PRIMARY KEY,subject VARCHAR(100),stem TEXT,opts JSON,correct INT,solution TEXT) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci',
 'INSERT INTO im_legacy VALUES\n'+rows.map(r=>'('+r.map(v=>db.escape(v)).join(',')+')').join(',\n'),
 'START TRANSACTION',
 'INSERT INTO question_tags(name,created_at) SELECT DISTINCT subject,NOW() FROM im_legacy l WHERE NOT EXISTS(SELECT 1 FROM question_tags t WHERE t.name=l.subject)',
 "INSERT INTO questions(id,content,type,category_id,difficulty,score,explanation,created_at,updated_at) SELECT qid,stem,'single',(SELECT MIN(id) FROM question_categories WHERE name=l.subject),'medium',5,solution,NOW(),NOW() FROM im_legacy l WHERE NOT EXISTS(SELECT 1 FROM questions q WHERE q.id=l.qid OR q.content=l.stem)",
 "INSERT INTO question_options(question_id,option_text,is_correct,created_at) SELECT qid,j.label,j.n=l.correct,NOW() FROM im_legacy l JOIN questions q ON q.id=l.qid AND q.content=l.stem CROSS JOIN JSON_TABLE(l.opts,'$[*]' COLUMNS(n FOR ORDINALITY,label TEXT PATH '$')) j WHERE NOT EXISTS(SELECT 1 FROM question_options o WHERE o.question_id=l.qid)",
 'INSERT INTO question_tag_mapping(question_id,tag_id) SELECT qid,t.id FROM im_legacy l JOIN questions q ON q.id=l.qid AND q.content=l.stem JOIN question_tags t ON t.name=l.subject WHERE NOT EXISTS(SELECT 1 FROM question_tag_mapping m WHERE m.question_id=l.qid AND m.tag_id=t.id)',
 'COMMIT','DROP TEMPORARY TABLE im_legacy']
 fs.writeFileSync('legacy-bank.sql',sql.join(';\n')+';\n')
 if(process.argv.includes('--import'))await db.transaction(async transaction=>{
 for(const s of sql)if(!['START TRANSACTION','COMMIT'].includes(s))await db.query(s,{transaction,logging:false})
 const [check]=await db.query("SELECT COUNT(*) n FROM questions q WHERE id LIKE 'IM-LEG-%' AND (SELECT SUM(is_correct) FROM question_options WHERE question_id=q.id)=1",{transaction,logging:false,type:'SELECT'})
 console.log(rows.length,check)
 if(Number(check.n)<rows.length)throw Error('校验未通过')
 })
}
run().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>db.close())
