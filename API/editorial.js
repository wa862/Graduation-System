const db=require('./database')
const fs=require('node:fs')
const topics=`算法与数据结构|研发工程师
滑动窗口|连续子数组中的最大值需要随窗口移动而更新|单调队列|队尾移除不大于新值的元素，队首移除过期下标，每个位置最多入队出队一次|摊还复杂度
最短路径|非负边权图需要从单源按当前最小距离逐点确定最短路|Dijkstra|通过优先队列选取距离最小的未确定节点并松弛邻边，负权边会破坏贪心前提|松弛
连通性|无向图不断加入边并查询两点是否连通|并查集|按秩合并集合并压缩查找路径，查询时比较根节点，普通实现不支持任意删边|路径压缩
依赖调度|构建系统需要按依赖顺序执行任务并发现环|拓扑排序|依次取入度为零的点，删除其出边并更新入度，若未输出全部节点则存在环|入度
范围求和|静态数组需要常数时间计算任意区间总和|前缀和|定义前 i 项之和为 S[i]，闭区间 l 到 r 的和是 S[r+1] 减 S[l]，注意整数溢出|区间查询
频繁更新|单点加值后仍需对数时间计算前缀和且希望实现紧凑|树状数组|以 lowbit 确定每个位置负责的区间，更新沿父区间累加，查询逐段向前跳跃|lowbit
字符串检索|单模式串匹配要求失配时文本指针不回退|KMP|预处理模式串的最长相等真前后缀，失配时复用已匹配部分，整体时间线性|前缀函数
前缀检索|词典需要按字符逐层检索所有共同前缀的单词|字典树|沿字符边定位前缀节点，再遍历子树，结束标记区分完整单词与普通前缀|前缀匹配
顺序统计|数据流需要用两个堆在线维护中位数|对顶堆|大顶堆存较小一半，小顶堆存较大一半，两侧大小差至多一，偶数时取两个堆顶均值|堆顶
最小生成树|连通无向图需要按边权升序选边并跳过成环边|Kruskal|先排序，再用并查集判断端点是否连通，选满顶点数减一条边后结束|边权
排序稳定性|外部排序需要稳定地合并多个有序段|多路归并|维护各段当前元素的小顶堆，相等时按原始顺序裁决，弹出后补入同段下一项|稳定排序
缓存淘汰|要求均摊常数时间按最近访问顺序淘汰键|哈希表与双向链表|哈希表定位节点，访问后移到链表头，容量不足时删除尾节点并同步删除索引|LRU

Java后端|Java后端开发工程师
内存可见性|一个线程写停止标志，其他线程仅轮询读取该标志|volatile|对同一变量的写先行发生于后续读，但不能保证复合自增的原子性|可见性
原子计数|多个线程要原子递增并立即获得精确递增结果|AtomicInteger|调用 incrementAndGet 完成原子读改写，计数范围可能超过整型时改用长整型方案|原子性
热点统计|高并发指标计数允许读取时不是原子快照|LongAdder|把更新分散到多个槽位以减少竞争，求和时并发更新可能尚未计入|分段累加
线程隔离|线程池内为每个线程暂存请求上下文|ThreadLocal|数据跟随线程而非请求，需在 finally 中调用 remove，避免线程复用导致串值|线程复用
同步协作|主线程需要一次性等待一批工作线程全部完成|CountDownLatch|工作线程在 finally 中递减计数，等待端使用带超时的 await，计数归零后不能重置|倒计时
并发限流|要限制同时访问某个稀缺资源的线程数|Semaphore|进入前获取许可，成功获取后在 finally 中释放，限制的是并发数而非每秒请求数|许可
异步组合|第二个异步操作依赖第一个结果且需要展平嵌套阶段|thenCompose|函数返回新的完成阶段，组合后的阶段直接提供最终结果，异常可沿链传播|异步编排
资源关闭|多个实现 AutoCloseable 的对象需要在退出作用域时自动关闭|try-with-resources|资源按声明逆序关闭，主体异常优先，关闭异常可从被抑制异常列表查看|异常处理
金额运算|用十进制表示金额并显式规定舍入规则|BigDecimal|优先从十进制字符串构造，除法明确精度及舍入模式，数值比较使用 compareTo|舍入模式
引用比较|需要对两个可能为空的对象做空安全的逻辑相等判断|Objects.equals|引用相同直接为真，否则首个对象非空时调用其 equals，数组内容比较需要专门方法|逻辑相等
集合遍历|读远多于写的监听器列表要求迭代期间保持旧快照|CopyOnWriteArrayList|写操作复制底层数组，已有迭代器仍读取原数组，频繁修改会增加内存开销|快照迭代
虚拟机诊断|需排查 Java 线程阻塞位置及锁等待关系|线程转储|连续获取多份调用栈，结合线程状态和锁持有者判断是否持续阻塞，单次快照不足以证明长期卡死|锁等待

MySQL数据库|后端/数据库方向工程师
索引覆盖|查询所需列全部能从一个二级索引取得|覆盖索引|一般可以避免为获取列值回查聚簇索引，但遇到可见性判断仍可能访问聚簇记录|回表
索引过滤|范围扫描中要在取完整行前用索引列筛掉记录|索引条件下推|存储引擎先判断可下推的索引条件，减少不必要的整行读取，不能替代合理的索引顺序|ICP
执行计划|需要实际执行查询并观察各迭代器真实行数和耗时|EXPLAIN ANALYZE|会实际运行语句，应控制开销，对比估计行数与实际行数定位统计偏差|行数估计
并发读取|普通一致性读需要从历史版本中选择可见记录|MVCC|通过读视图判断事务版本可见性，当前版本不可见时沿回滚记录寻找可见版本|读视图
并发控制|事务读取库存后要阻止其他事务同时修改选中记录|SELECT FOR UPDATE|显式事务内使用锁定读并尽快提交，索引和隔离级别会影响锁定范围|锁定读
事务恢复|InnoDB 崩溃后需要重放尚未落入数据页的持久化修改|redo log|遵循预写日志原则，恢复时重做已记录的页修改，未提交事务还需要回滚|预写日志
事务回滚|需要撤销未提交更新并支持读取历史行版本|undo log|保留恢复旧版本所需的信息，活跃读视图可能延迟历史版本清理|历史版本
增量恢复|已有全量备份，需要回放后续变更到误操作之前|binlog|从备份对应位点恢复增量，在误操作事务前停止，需确保日志连续且备份可恢复|日志位点
分页检索|深分页希望从上一页末尾继续有序查找|游标分页|按时间和唯一主键组成稳定排序键，下一页用同方向边界条件并配套联合索引|稳定排序
唯一性约束|同一租户内的业务流水号必须唯一而不同租户可重复|联合唯一索引|把租户编号与流水号设为非空并共同建立唯一约束，由数据库裁决并发冲突|唯一约束
分组排名|每组只保留按时间排序后唯一的一条最新记录|ROW_NUMBER|按组分区，时间降序并用唯一主键打破并列，在外层查询筛选序号一|窗口函数
慢查询排查|需要持续记录超过指定耗时阈值的 SQL|慢查询日志|启用后配置 long_query_time，结合扫描行数、调用频率与执行计划判断优化优先级|耗时阈值

前端工程化|前端开发工程师
渲染调度|动画更新需要与浏览器下一次重绘对齐|requestAnimationFrame|在回调中用时间戳计算位移，下一帧需再次注册，后台页面可能暂停调度|重绘
图片懒加载|希望异步判断图片是否接近视口|IntersectionObserver|设置根边距提前触发加载，加载后取消观察，避免在每次滚动中读取全部位置|视口
容器适配|组件需要响应父容器尺寸改变而非窗口改变|ResizeObserver|观察目标盒子尺寸变化，写入布局前比较新旧值，避免回调反复触发|布局
异步取消|切换搜索条件时需要终止旧的 fetch 请求|AbortController|传递 signal 并在切换时调用 abort，另用请求序号防止过期响应覆盖当前结果|取消请求
资源缓存|静态文件内容不变时希望跨版本长期缓存，变化时立即换地址|内容哈希文件名|构建时生成带内容指纹的地址，静态资源设置长缓存，入口文档采用重新验证策略|缓存失效
代码分割|首屏无需加载低频页面的全部逻辑|动态导入|在路由边界使用 import()，构建时拆分独立代码块，并处理加载失败与版本切换|按需加载
构建优化|打包时移除没有被引用且没有副作用的模块导出|Tree Shaking|依赖静态模块关系及正确的副作用声明，错误标记可能误删样式或初始化逻辑|静态分析
事件处理|大量动态列表项需要共享同一点击监听器|事件委托|在父节点监听冒泡事件，用 closest 找到目标项并检查所属范围，注意不冒泡的事件|冒泡
跨线程计算|大规模数据处理阻塞界面且无需直接操作 DOM|Web Worker|把计算放到独立线程，通过消息传输结果，大块数据可转移所有权以降低复制成本|消息传递
响应式数据|Vue 派生值需要按依赖缓存并在变化后重新计算|computed|读取时收集响应式依赖，依赖改变使缓存失效，计算过程应避免副作用|响应式依赖
状态同步|Vue 更新状态后需要等待本轮 DOM 刷新完成再测量|nextTick|状态修改后等待刷新队列完成再读布局，它不保证图片加载或浏览器绘制结束|更新队列
表单体验|中文输入法拼写过程中不应提前触发搜索|组合输入事件|在 compositionstart 与 compositionend 之间暂缓查询，结束时读取最终文本并去重|输入法

操作系统与网络|后端/基础架构工程师
地址转换|CPU 需要缓存近期虚拟页到物理页的映射|TLB|命中可减少页表访问，未命中时需要查页表，未命中并不必然产生缺页异常|页表
进程创建|父子进程初始共享内存页，直到某方首次修改|写时复制|初始共享只读页，发生写入时按需复制并调整映射，减少不必要的数据复制|共享页
文件访问|进程需要把文件区间映射到虚拟地址空间|mmap|建立文件映射后按需调页，共享写入与私有修改语义不同，必须注意文件生命周期|文件映射
进程通信|同机多个进程需要直接访问同一片数据区域|共享内存|不同进程映射同一底层区域，需要自行处理同步、可见性及生命周期|进程同步
事件通知|Linux 服务需高效等待大量套接字就绪|epoll|内核维护关注集合并返回就绪事件，边缘触发下通常使用非阻塞并读到暂不可读|边缘触发
调度公平|希望长期等待的低优先级任务逐渐获得执行机会|优先级老化|随等待时间提升有效优先级，缓解饥饿，需控制调整幅度避免影响紧急任务|饥饿
锁竞争|所有线程需按同一顺序获取多把锁以避免循环等待|锁顺序约束|给资源规定全局次序并保持一致，破坏循环等待条件，异常退出时也要释放已持有的锁|循环等待
线程协作|线程等待共享谓词成立时需要原子释放互斥锁并休眠|条件变量|持锁检查谓词，在循环中等待，唤醒并重新获取锁后复查谓词以应对虚假唤醒|虚假唤醒
传输控制|TCP 接收端希望限制对方发送量以避免自身缓冲区溢出|流量控制|接收端通告可用窗口，发送端还需遵守拥塞窗口限制，二者保护目标不同|接收窗口
网络拥塞|TCP 发送端需要根据网络反馈限制在途数据量|拥塞控制|通过拥塞窗口调节发送规模，丢包或显式拥塞信号可触发降速，具体策略取决于算法|拥塞窗口
域名解析|域名变更后递归解析器仍返回旧地址|DNS 缓存|旧记录在原有 TTL 到期前可能继续使用，计划迁移时应提前降低 TTL 并预留传播时间|TTL
协议复用|HTTP/2 希望在单条连接上交错传输多个请求和响应|多路复用|帧通过流标识归属到不同请求，但底层 TCP 丢包仍可能影响同一连接的其他流|流标识
缓存协商|HTTP 客户端希望通过实体标签验证本地副本是否过期|If-None-Match|发送已保存的 ETag，GET 请求在资源未变化时可以收到 304 并复用缓存实体|ETag
连接管理|TCP 主动关闭的一端需保留状态以重新确认重复的 FIN|TIME_WAIT|等待期间能够重发最后的 ACK，并降低旧报文干扰新连接的风险，典型时长为两倍最大报文生存时间|FIN
链路寻址|IPv4 主机需要在本地以太网上获得下一跳的硬件地址|ARP|先查邻居缓存，必要时广播查询，跨网段通信解析的是网关而非远端主机的硬件地址|下一跳
地址配置|终端接入网络后需自动租用 IPv4 地址并获取网关配置|DHCP|客户端发现服务、接收提议、请求租约并获得确认，到期前需续租|租约`
const rows=[]
for(const [g,block] of topics.split('\n\n').entries()){
 const [head,...lines]=block.split('\n')
 const [mod,job]=head.split('|')
 const items=lines.map(line=>line.split('|'))
 items.forEach(([topic,scene,term,detail,tag],i)=>{
  const options=[0,1,3,5].map(n=>items[(i+n)%items.length][2])
  for(let j=0;j<i%4;j++)options.push(options.shift())
  const answer=term+'。'+detail+'。'
  const name='【'+topic+'】'
  const points=JSON.stringify([term,detail])
  const keywords=JSON.stringify([term,...detail.split('，').slice(0,2)])
  rows.push(['IM-KB-'+g+'-'+i,g,mod,job,topic,term,tag,name+scene+'，应如何处理？请说明原理和限制。',scene+'。以下哪项最符合这一需求或现象？',answer,points,keywords,JSON.stringify(options)])
 })
}
const statements=[
'USE zhixuegongfang','SET NAMES utf8mb4',
"ALTER TABLE smart_interview_questions MODIFY company_size ENUM('small','medium','large') NULL, MODIFY company_type ENUM('state_owned','private','foreign') NULL",
'DROP TEMPORARY TABLE IF EXISTS im_editorial',
'CREATE TEMPORARY TABLE im_editorial (qid VARCHAR(50) PRIMARY KEY,g INT,modname VARCHAR(50),job VARCHAR(80),topic VARCHAR(80),term VARCHAR(100),tag VARCHAR(100),stem TEXT,choice TEXT,solution TEXT,points JSON,words JSON,opts JSON) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci',
'INSERT INTO im_editorial VALUES\n'+rows.map(r=>'('+r.map(v=>db.escape(v)).join(',')+')').join(',\n'),
'START TRANSACTION'
]
function insert(table,cols,values,match,filter='1'){
 const t=String.fromCharCode(96)+table+String.fromCharCode(96)
 statements.push('INSERT INTO '+t+' ('+cols+') SELECT '+values+' FROM im_editorial s WHERE '+filter+' AND NOT EXISTS (SELECT 1 FROM '+t+' d WHERE '+match+')')
}
insert('smart_interview_questions','module,role,difficulty,question,answer,key_points,scoring_keywords,source_name,trend_year,created_time,updated_time',"modname,job,3,stem,solution,points,words,'智面未来·通用技术问答',2026,NOW(),NOW()",'d.question=s.stem')
insert('mind_topic','job,topic,module,keyword',"job,topic,modname,CONCAT('【',topic,'】')",'d.job=s.job AND d.topic=s.topic')
for(const [i,t] of ['algorithm','java','database'].entries()){
 insert(t+'_interview_questions','question_number,star_level,category,question_content,answer_content,created_time'+(i?',key_points':',updated_time'),'qid,3,topic,stem,solution,NOW()'+(i?',points':',NOW()'),'d.question_content=s.stem','g='+i)
}
insert('question-offer-qianduan','star_level,question_content,answer,category,sub_category,created_time','3,stem,solution,modname,topic,NOW()','d.question_content=s.stem','g=3')
insert('questions-os','question_type,question_content,answer,chapter,created_time',"'问答题',stem,solution,topic,NOW()",'d.question_content=s.stem','g=4')
for(const t of ['question-db','question_db'])insert(t,'question_type,question_content,answer,chapter,created_time',"'问答题',stem,solution,topic,NOW()",'d.question_content=s.stem',t==='question-db'?"g=4 AND topic IN (\'传输控制\',\'网络拥塞\',\'域名解析\',\'协议复用\',\'缓存协商\',\'连接管理\',\'链路寻址\',\'地址配置\')":'g=2')
insert('question_categories','name,created_at','DISTINCT topic,NOW()','d.name=s.topic')
for(const field of ['term','tag']) insert('question_tags','name,created_at','DISTINCT '+field+',NOW()','d.name=s.'+field)
insert('questions','id,content,type,category_id,difficulty,score,explanation,created_at,updated_at',"qid,choice,'single',(SELECT MIN(id) FROM question_categories c WHERE c.name=s.topic),'medium',5,solution,NOW(),NOW()",'d.id=s.qid')
statements.push(
"INSERT INTO question_options(question_id,option_text,is_correct,created_at) SELECT s.qid,j.label,j.label=s.term,NOW() FROM im_editorial s JOIN questions q ON q.id=s.qid AND q.content=s.choice CROSS JOIN JSON_TABLE(s.opts,'$[*]' COLUMNS(label VARCHAR(100) PATH '$')) j WHERE NOT EXISTS(SELECT 1 FROM question_options o WHERE o.question_id=s.qid AND o.option_text=j.label)",
"INSERT INTO question_tag_mapping(question_id,tag_id) SELECT s.qid,t.id FROM im_editorial s JOIN questions q ON q.id=s.qid AND q.content=s.choice JOIN question_tags t ON t.name IN (s.term,s.tag) WHERE NOT EXISTS (SELECT 1 FROM question_tag_mapping m WHERE m.question_id=s.qid AND m.tag_id=t.id)",
'COMMIT','DROP TEMPORARY TABLE im_editorial')
fs.writeFileSync('editorial.sql','-- 通用技术知识，企业信息未知。ALTER 独立提交。\n'+statements.join(';\n')+';\n')
async function run(){
 if(!process.argv.includes('--import'))return
 const c=await db.connectionManager.getConnection()
 const query=s=>new Promise((resolve,reject)=>c.query(s,(e,r)=>e?reject(e):resolve(r)))
 try{
 for(const sql of statements){
 if(sql==='COMMIT'){
 const [check]=await query("SELECT COUNT(*) n FROM im_editorial s JOIN questions q ON q.id=s.qid AND q.content=s.choice WHERE (SELECT COUNT(*) FROM question_options o WHERE o.question_id=s.qid)=4 AND (SELECT SUM(is_correct) FROM question_options o WHERE o.question_id=s.qid)=1 AND (SELECT COUNT(*) FROM question_tag_mapping m WHERE m.question_id=s.qid)=2")
 if(Number(check.n)!==rows.length)throw Error('选项或标签不一致')
 }
 const r=await query(sql)
 if(sql.startsWith('INSERT'))console.log(sql.split(' ')[2],r.affectedRows)
 }
 }catch(e){await query('ROLLBACK');throw e}finally{await db.connectionManager.releaseConnection(c)}
}
run().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>db.close())
