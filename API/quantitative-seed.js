const fs = require('node:fs')
const path = require('node:path')
const db = require('./database')
const source = '智面未来·原创定量场景训练 v1'
const rows = [], topics = []
let moduleName, job
function group(name, role) { moduleName=name; job=role }
function exercise(topic, generate) {
  topics.push([job,topic,moduleName,'【'+topic+'】'])
  for(let i=0;i<40;i++){
    const [question,formula,value,unit,reason,terms] = generate(i)
    const result=Number(value.toFixed(4))+unit
    const points=[formula,result,reason]
    const answer=formula+'，结果为 '+result+'。'+reason
    const keywords=[result,...terms.split(' ')]
    if(keywords.some(k=>!answer.includes(k)))throw Error(answer+' '+terms)
    const n=rows.length
    rows.push([moduleName,job,['small','medium','large'][n%3],['private','state_owned','foreign'][Math.floor(n/3)%3],Math.min(5,1+terms.split(' ').length),'【'+topic+'】'+question+' 请给出计算过程并解释前提。',answer,JSON.stringify(points),JSON.stringify(keywords),source,null,null,2026])
  }
}
group('Java后端','Java后端开发工程师')
exercise('线程池排队',i=>{
 const n=5+i,q=20+i*2
 return ['线程池核心线程数为 '+n+'，最大线程数为 '+2*n+'，队列容量为 '+q+'。空池瞬间提交 '+(2*n+q+3+i)+' 个长任务，无任务完成，AbortPolicy 触发多少次？假设逐次捕获异常继续提交。','提交数减去最大线程数和队列容量，即 '+(2*n+q+3+i)+'−'+2*n+'−'+q,3+i,'次','核心线程占满后优先入队，队列满后才能扩容，达到上限再拒绝。','队列 扩容 拒绝']
})
exercise('堆内存预算',i=>['堆上限 '+(512+i*64)+' MiB，已用 256 MiB，预留 128 MiB，每批对象精确占 4 MiB，不回收时还能装多少批？','可用空间除以单批占用，即 ('+(512+i*64)+'−256−128)÷4',32+i*16,'批','实际要考虑对象头、对齐和垃圾回收波动。','对齐 对象头'])
exercise('连接池吞吐',i=>['Java 服务有 '+(12+i)+' 个数据库连接，每次请求独占连接 25 ms，理论吞吐上限是多少？','连接数除以持有时间，即 '+(12+i)+'×1000÷25',(12+i)*40,'次/秒','假设连接持续繁忙，无切换开销，数据库自身不是瓶颈。','持有时间 瓶颈'])
exercise('批量提交',i=>['JDBC 导入 '+(1051+i*137)+' 行，每批最多 100 行，每批独立提交，需要多少次提交？','行数除以批大小向上取整，即 ceil('+(1051+i*137)+'/100)',Math.ceil((1051+i*137)/100),'次','尾批也要提交，独立事务意味着失败时已提交批次不会回滚。','向上取整 尾批 回滚'])
exercise('垃圾回收占比',i=>['观察 Java 进程 100 秒，发生 '+(10+i)+' 次互不重叠的停顿，每次 20 ms，停顿占比多少？','累计停顿除以观察时长，即 '+(10+i)+'×20÷100000×100%',(10+i)*.02,'%','平均占比无法反映单次最长停顿，还应看尾延迟。','累计停顿 尾延迟'])
group('MySQL数据库','后端/数据库方向工程师')
exercise('索引叶页',i=>['二级索引有 '+(30001+i*901)+' 条记录，假设叶页装满时容纳 300 条，至少需要多少叶页？','记录数除以每页容量向上取整，即 ceil('+(30001+i*901)+'/300)',Math.ceil((30001+i*901)/300),'页','这里只统计叶页，不含内部节点，页分裂可能降低填充率。','向上取整 填充率'])
exercise('深分页',i=>['有序覆盖索引扫描 LIMIT '+(1000+i*500)+', 20，数据充足且没有额外过滤，需要读取多少索引条目？','偏移量加返回量，即 '+(1000+i*500)+'＋20',1020+i*500,'条','跳过的条目也要扫描，可利用上次末尾的唯一排序键做游标分页。','偏移量 游标分页'])
exercise('连接基数',i=>['左表 '+(100+i*10)+' 行，其中 '+(10+i)+' 行没有匹配，其余每行恰好匹配右表三行，LEFT JOIN 输出多少行？','匹配行数乘三再加未匹配行，即 '+(90+i*9)+'×3＋'+(10+i),280+i*28,'行','左连接保留未匹配行，右侧列填充 NULL，假设没有后置过滤。','左连接 NULL'])
exercise('复制积压',i=>['从库积压 '+(2400+i*240)+' 条日志，每秒回放 600 条，主库每秒新增 480 条，多久追平？','积压除以净消化速度，即 '+(2400+i*240)+'÷(600−480)',20+i*2,'秒','回放速率必须超过新增速率，并假设两者恒定。','净消化速度 回放速率'])
exercise('索引选择性',i=>['10000 行订单中渠道列有 '+(50+i*25)+' 个不同值，以不同值数除以总行数定义选择性，百分比是多少？','不同值数除以总行数，即 '+(50+i*25)+'÷10000×100%',(50+i*25)/100,'%','数据倾斜会让具体取值的命中行数差别很大，应结合执行计划。','数据倾斜 执行计划'])
group('Redis与缓存','Java后端开发工程师')
exercise('缓存命中率',i=>['10000 次独立查询中 '+(50+i*20)+' 次未命中，命中率是多少？','一减未命中比例，即 (10000−'+(50+i*20)+')÷10000×100%',99.5-i*.2,'%','按请求次数统计，不等同于按字节统计的命中率。','未命中 请求次数'])
exercise('缓存回源',i=>['每秒 '+(2000+i*200)+' 次查询，缓存命中率 95%，每次未命中回源一次，数据库每秒承接多少次？','请求量乘未命中率，即 '+(2000+i*200)+'×5%',100+i*10,'次/秒','假设没有请求合并和重试，热点失效时瞬时压力可能更高。','未命中率 请求合并'])
exercise('缓存容量',i=>['Redis 存 '+(i+2)*1024+' 个键值对，每对含元数据占 2 KiB，总计多少 MiB？','键数乘单键占用再换算，即 '+(i+2)*1024+'×2÷1024',(i+2)*2,'MiB','还需为内存碎片和复制缓冲区留余量。','内存碎片 缓冲区'])
exercise('管道批次',i=>['客户端发送 '+(101+i*53)+' 条命令，每 50 条组成一批 Pipeline，逐批等待响应，共几轮往返？','命令数除以批大小向上取整，即 ceil('+(101+i*53)+'/50)',Math.ceil((101+i*53)/50),'轮','管道减少网络往返，但不保证事务原子性。','网络往返 原子性'])
exercise('布隆过滤器',i=>['每分钟 '+(10000+i*500)+' 个不存在的键经过误判率 1% 的布隆过滤器，预计多少个被误放行？','负样本量乘误判率，即 '+(10000+i*500)+'×1%',100+i*5,'个','这是期望值，放行后仍需查询实际存储确认。','误判率 期望值'])

group('前端工程化','前端开发工程师')
exercise('首屏传输',i=>['首屏资源共 '+(500+i*50)+' KiB，有效速度 2500 KiB/s，纯传输需多少毫秒？','体积除以速度，即 '+(500+i*50)+'÷2500×1000',200+i*20,'毫秒','不含握手、排队、解析和渲染时间。','速度 渲染'])
exercise('资源压缩',i=>['JS 原包 1000 KiB，压缩后 '+(200+i*10)+' KiB，节省百分之多少？','节省量除以原体积，即 (1000−'+(200+i*10)+')÷1000×100%',80-i,'%','传输压缩不等于减少解压后的解析成本。','节省量 解析成本'])
exercise('虚拟列表',i=>['视口高 '+(401+i*20)+' px，固定行高 40 px，顶部恰好对齐行边界，上下各预渲染 5 行，列表中段要挂载几行？','可见行数向上取整再加缓冲，即 ceil('+(401+i*20)+'/40)＋10',Math.ceil((401+i*20)/40)+10,'行','部分可见行也要挂载，靠近列表端点要裁剪缓冲区。','向上取整 缓冲区'])
exercise('长任务阻塞',i=>['统计窗口内完整包含 '+(3+i)+' 个 80 ms 主线程任务，其他任务均短于 50 ms，TBT 是多少？','累加超过阈值的部分，即 '+(3+i)+'×(80−50)',90+i*30,'毫秒','逐个长任务扣除阈值，拆分任务可改善交互响应。','阈值 拆分'])
exercise('防抖触发',i=>['从 0 ms 起每隔 50 ms 输入一次，共 '+(6+i)+' 次，尾沿防抖 300 ms，理想情况下何时触发？','最后输入时刻加等待时间，即 '+(5+i)+'×50＋300',550+i*50,'毫秒','每次输入重置定时器，主线程繁忙会推迟回调。','重置 定时器'])
group('算法与数据结构','研发工程师')
exercise('无向完全图',i=>['有 '+(6+i)+' 个顶点的简单无向完全图有多少条边？','每对不同顶点只连一次，即 '+(6+i)+'×'+(5+i)+'÷2',(6+i)*(5+i)/2,'条','按度数求和时每条边被两个端点重复计数。','度数 重复计数'])
exercise('堆的父节点',i=>['数组从 0 编号，完全二叉堆中下标 '+(17+i*3)+' 的父节点下标是多少？','下标减一除以二向下取整，即 floor('+(16+i*3)+'/2)',Math.floor((16+i*3)/2),'','左右孩子的下标分别是 2p+1 和 2p+2，根节点无父节点。','向下取整 根节点'])
exercise('滑动窗口',i=>['长度 '+(40+i*7)+' 的数组，窗口长 8，步长 3，不补齐，有多少完整窗口？','合法起点数量为 floor('+(32+i*7)+'/3)＋1',Math.floor((32+i*7)/3)+1,'个','首个起点为零，末尾不足一个窗口的部分舍弃。','起点 舍弃'])
exercise('插入排序',i=>['严格逆序的 '+(10+i)+' 个不同元素，直接插入排序共需右移多少次已有元素？','逆序对总数为 '+(10+i)+'×'+(9+i)+'÷2',(10+i)*(9+i)/2,'次','每次插入都要移动全部前缀，不计写回待插入元素。','逆序对 前缀'])
exercise('树的边数',i=>['森林包含 '+(110+i*11)+' 个顶点、'+(3+i)+' 个连通分量，共多少条边？','顶点数减分量数，即 '+(110+i*11)+'−'+(3+i),107+i*10,'条','每个连通分量都是树，含 n 个顶点的树恰有 n−1 条边。','连通分量 顶点'])
group('操作系统与网络','后端/基础架构工程师')
exercise('分页寻址',i=>['页大小 4096 字节，从零编号，虚拟地址 '+(4096*(i+2)+37+i)+' 对应页号是多少？','虚拟地址除以页大小向下取整，即 floor('+(4096*(i+2)+37+i)+'/4096)',i+2,'','余数是页内偏移，物理页框需要查页表。','页内偏移 页表'])
exercise('带宽时延积',i=>['带宽 '+(100+i*20)+' Mbps，RTT 为 40 ms，带宽时延积是多少十进制 KB？','带宽乘往返时间再转换字节，即 '+(100+i*20)+'×40÷8',500+i*100,'KB','理想情况下需要相应的在途数据量才能充分利用链路。','往返时间 在途数据'])
exercise('时间片轮转',i=>['单核上 '+(4+i)+' 个进程同时就绪，每个至少运行一个完整的 10 ms 时间片，队尾进程首次获得 CPU 要等多久？','前方进程数乘时间片，即 '+(3+i)+'×10',30+i*10,'毫秒','忽略上下文切换，假设没有进程提前阻塞。','上下文切换 阻塞'])
exercise('报文分段',i=>['TCP 发送 '+(15000+i*2011)+' 字节，MSS 为 1460 字节，最少需要多少数据段？','有效载荷除以 MSS 向上取整，即 ceil('+(15000+i*2011)+'/1460)',Math.ceil((15000+i*2011)/1460),'段','不计重传与纯确认段，假设尽量填满每段。','向上取整 重传'])
exercise('缺页次数',i=>['空内存分配三个页框，循环访问四个不同页面 '+(5+i)+' 轮，LRU 下缺页多少次？','每轮四次缺页，即 '+(5+i)+'×4',20+i*4,'次','重用前已经访问另外三页，目标页已被淘汰。','重用 淘汰'])
group('项目与系统设计','后端/全栈开发工程师')
exercise('服务扩容',i=>['峰值 '+(2010+i*321)+' QPS，每台安全容量 300 QPS，允许一台故障，最少部署几台？','容量向上取整加一，即 ceil('+(2010+i*321)+'/300)＋1',Math.ceil((2010+i*321)/300)+1,'台','假设负载均衡且无共享瓶颈，额外一台提供冗余。','负载均衡 冗余'])
exercise('消息积压',i=>['生产速率 '+(1200+i*50)+' 条/秒，消费速率 1000 条/秒，从空队列持续 60 秒，积压多少条？','速率差乘时间，即 '+(200+i*50)+'×60',(200+i*50)*60,'条','假设没有丢弃或重试，持续积压需要扩充消费能力。','速率差 消费能力'])
exercise('日志存储',i=>['每天写入 '+(5+i)+' GiB 日志，保留 14 天，共三份副本，稳态需要多少 GiB？','日增量乘保留天数和副本数，即 '+(5+i)+'×14×3',(5+i)*42,'GiB','未计压缩和索引开销，滚动清理期间要预留空间。','副本数 索引'])
exercise('并发估算',i=>['稳定系统平均吞吐 '+(100+i*50)+' 次/秒，平均响应时间 200 ms，平均在途请求有多少？','根据 Little 定律，吞吐乘平均响应时间，即 '+(100+i*50)+'×0.2',20+i*10,'个','时间单位要一致，平均并发不能直接替代峰值。','Little 峰值'])
exercise('错误预算',i=>['统计期总请求 '+(100000+i*10000)+' 次，成功率目标至少 99.9%，最多允许失败几次？','请求数乘允许失败比例，即 '+(100000+i*10000)+'×0.001',100+i*10,'次','这是按请求计算的错误预算，不能直接等同于停机时间。','错误预算 停机时间'])

const columns='module,role,company_size,company_type,difficulty,question,answer,key_points,scoring_keywords,source_name,source_url,source_date,trend_year'
const tuples = list=>list.map(row=>'('+row.map(v=>db.escape(v)).join(',')+')').join(',\n')
const statements=['USE zhixuegongfang','SET NAMES utf8mb4','DROP TEMPORARY TABLE IF EXISTS tmp_mind_quant','CREATE TEMPORARY TABLE tmp_mind_quant LIKE smart_interview_questions']
for(let i=0;i<rows.length;i+=50) statements.push('INSERT INTO tmp_mind_quant ('+columns+') VALUES\n'+tuples(rows.slice(i,i+50)))
statements.push('START TRANSACTION',
 'INSERT INTO smart_interview_questions ('+columns+',created_time,updated_time) SELECT '+columns+',NOW(),NOW() FROM tmp_mind_quant t WHERE NOT EXISTS (SELECT 1 FROM smart_interview_questions q WHERE q.module=t.module AND q.question=t.question)',
 'INSERT INTO mind_topic(job,topic,module,keyword) VALUES\n'+tuples(topics)+' ON DUPLICATE KEY UPDATE id=id',
 'COMMIT','DROP TEMPORARY TABLE tmp_mind_quant')
if(rows.length!==1400||new Set(rows.map(r=>r[5])).size!==1400) throw Error('题目数量异常')
const file=path.join(__dirname,'zhixuegongfang_1400.sql')
fs.writeFileSync(file,'-- 自编定量场景题，企业标签为模拟分类。需已建 smart_interview_questions 和 mind_topic 表。\n'+statements.join(';\n')+';\n')
async function run(){
 if(!process.argv.includes('--import'))return
 const connection=await db.connectionManager.getConnection()
 const query=sql=>new Promise((resolve,reject)=>connection.query(sql,(e,r)=>e?reject(e):resolve(r)))
 try{
  for(const sql of statements)await query(sql)
  console.table(await query("SELECT module,COUNT(*) total,COUNT(DISTINCT question) distinct_questions,COUNT(DISTINCT company_type,company_size) combos,SUM(JSON_VALID(key_points) AND JSON_VALID(scoring_keywords)) valid_json FROM smart_interview_questions WHERE source_name="+db.escape(source)+" GROUP BY module"))
  console.log(await query("SELECT (SELECT COUNT(*) FROM smart_interview_questions) questions,(SELECT COUNT(*) FROM mind_topic) topics"))
 }catch(e){await query('ROLLBACK');throw e}
 finally{await db.connectionManager.releaseConnection(connection)}
}
run().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>db.close())
