const db = require('./database')
const fs = require('node:fs')
const groups = `Python开发|Python开发工程师
生成器|批量读取日志时内存暴涨|用 yield 按需产出记录，避免一次性构造列表|逐条消费并观察峰值内存|yield
上下文管理|异常后文件句柄泄漏|使用 with 管理文件，让退出逻辑负责关闭句柄|主动抛出异常后检查文件关闭状态|with
可变默认参数|多次调用共享了上次的列表|默认值改为 None，在函数内部新建列表|连续两次省略参数并比较返回对象|None
深浅拷贝|修改副本中的嵌套字典影响原数据|对需要隔离的嵌套结构使用 deepcopy|修改副本后断言原始字段不变|deepcopy
协程调度|异步接口因同步等待而阻塞|把阻塞的文件操作交给 asyncio.to_thread|并发执行心跳任务并记录调度延迟|to_thread
进程池|纯 Python 计算占满单个核心|将独立计算分块交给进程池，控制序列化成本|对比不同分块大小的总耗时|进程池
类型检查|接口意外接收字符串金额|边界处做运行时校验，类型注解仅辅助静态分析|传入非法字符串并确认明确拒绝|运行时校验
依赖隔离|两个项目需要不兼容的包版本|按项目创建虚拟环境，锁定依赖版本|在干净环境中重装并执行冒烟测试|虚拟环境
异常处理|程序把解析失败当作正常空数据|捕获具体异常并保留异常链，区分失败与空结果|分别输入空数组和损坏的文档|异常链
缓存装饰器|重复纯函数计算拖慢接口|使用有容量限制的 lru_cache，参数保持可哈希|重复请求并检查命中数和淘汰情况|lru_cache

Go开发|Go开发工程师
上下文取消|调用方断开后下游仍在工作|逐层传递 context 并在阻塞点监听取消信号|取消请求后检查下游是否及时退出|context
通道关闭|消费者提前关闭通道导致发送崩溃|让发送方在全部发送结束后统一关闭通道|模拟多个发送者并确认只关闭一次|发送方
协程泄漏|消费者退出后发送者永久等待|用 select 同时等待发送和取消事件|反复中止请求后观察协程数量|select
并发映射|多个协程同时写同一个 map|使用互斥锁保护全部共享读写|以竞态检测模式运行并发用例|互斥锁
切片别名|修改子切片污染原数组|使用 copy 将元素复制到独立底层数组|修改副本的基本类型元素并核对原值|copy
错误包装|上层无法区分底层错误|用 %w 包装错误并以 errors.Is 判断原因|对多层包装后的已知错误进行断言|errors.Is
空接口值|接口中的指针为空但接口不等于 nil|区分动态类型和值，成功时直接返回 nil 接口|分别传入空接口和带类型的空指针|动态类型
资源释放|长循环积累大量待关闭文件|将单次处理拆成函数，在函数内 defer 关闭资源|持续处理文件并监测句柄数|defer
任务同步|主函数在后台任务完成前返回|使用 WaitGroup，启动前计数并在退出时递减|延迟最后一个任务并核对结果完整性|WaitGroup
对象复用|高频临时缓冲区导致分配过多|通过 sync.Pool 复用缓冲区，归还前清理状态|用基准测试比较每次操作分配量|sync.Pool

软件测试|测试开发工程师
边界值|最大允许长度附近出现校验偏差|覆盖上限减一、上限和上限加一|断言临界合法值通过且超限被拒绝|上限
等价类|输入组合太多且大量用例重复|按处理规则划分有效和无效等价类|核对每个分区都有代表样本|等价类
状态迁移|已取消订单仍可发货|建立状态迁移表并覆盖非法跳转|检查拒绝后订单与库存均未改变|状态迁移
接口契约|后端字段改名造成客户端失败|将必填字段与类型纳入契约测试|删除必填字段并确认持续集成失败|契约测试
幂等验证|重复提交产生两笔交易|使用同一业务标识并发重放请求|核查最终记录及扣款次数均为一|业务标识
测试隔离|单独通过的用例整套运行失败|为每个用例准备独立数据并清理副作用|随机打乱顺序多轮执行|独立数据
自动化等待|页面偶发因加载缓慢而失败|以元素可交互状态替代固定休眠并设置超时|注入不同延迟检查失败率|超时
性能回归|平均响应正常但部分用户等待过久|固定压力模型并比较 P99 与错误率|重复同一负载并与基线对比|P99
故障恢复|依赖短暂不可用后服务无法恢复|模拟依赖超时与恢复，检查降级和恢复机制|恢复后验证成功率与积压变化|降级
缺陷定位|同一缺陷只在特定环境出现|记录版本和配置差异并逐项控制变量|在最小复现环境中验证修复前后行为|控制变量

数据分析|数据分析师
指标口径|两张报表的活跃人数不一致|统一时间窗口、时区和用户去重规则|抽取同一天的用户集合做差集|去重
漏斗分析|购买转化率异常偏高|按用户和事件顺序匹配完整路径，限定转化窗口|排除先支付后浏览的逆序样本|事件顺序
留存分析|新用户次日留存被近期样本拉低|按首次日期分群并排除观察期不完整的样本|单独复算已满一天的用户群|观察期
实验分流|实验组和对照组比例异常|检查随机分流单位及埋点丢失，进行样本比例检验|按渠道拆分排查异常分流来源|分流
混杂因素|总体转化改善但各渠道都下降|按渠道分层并用固定权重计算标准化结果|比较固定权重与原始汇总趋势|固定权重
缺失数据|未填收入被错误计为零|保留缺失标记并分析缺失机制|比较剔除与合理插补下的估计差异|缺失标记
异常值|少量大额订单扭曲平均客单价|核实订单真实性并同时报告中位数和分位数|比较极端订单纳入前后的统计结果|中位数
关联膨胀|连接订单明细后总金额翻倍|先按订单粒度聚合再连接|对比连接前后的订单数与金额|粒度
时间泄漏|预测效果离线很好上线很差|按预测时点截断特征并按时间划分数据|回放历史时点确认特征当时可用|预测时点
季节性|周末流量规律性下降触发误报|使用同星期基线并单独处理节假日|回测多个完整周期的误报率|基线

AI应用开发|AI应用开发工程师
文档切分|检索结果缺少完整上下文|按标题和段落切分并保留适度重叠|用跨段问题检查证据完整性|重叠
向量索引|更换嵌入模型后召回下降|使用同一模型重新编码文档与查询并隔离索引版本|对固定样本比较召回率|索引版本
混合检索|精确产品编号无法被语义检索召回|融合关键词和向量检索的排名|分别测试编号查询与自然语言查询|关键词
重排序|候选包含答案但排名靠后|用重排序模型联合评估查询与候选段落|对比前五条结果的相关性|重排序
引用核验|答案引用的资料没有支持结论|逐条关联证据，证据不足时明确拒答|抽样核对结论与引用原文的一致性|证据
上下文预算|长文档挤掉用户当前问题|为问题与输出预留令牌，按相关度裁剪资料|测试最大输入下是否保留关键约束|令牌
结构化输出|模型返回的字段类型不稳定|使用 JSON 模式约束并在服务端校验字段|输入缺字段和错误类型的结果检查拒绝逻辑|校验
工具调用|模型重复执行有副作用的动作|执行前检查授权并通过幂等标识去重|重复发送同一调用并核对实际执行次数|幂等
模型评测|更换提示词后部分任务退化|构建分层评测集并固定版本做对照|按任务类别比较质量和延迟|评测集
推理成本|重复问题消耗大量推理预算|按权限范围和知识版本隔离缓存并设置失效条件|比较缓存命中率和每请求成本|缓存`.split('\n\n')
const rows=[], nodes=[]
const prompts=[
 ['如何分别处理这两个问题？','先确认两个问题各自的触发条件，再分别处理。'],
 ['如何为两个现象设计回归验证？','先保留修复前样本，再在相同条件下比较修复结果。'],
 ['如何分阶段上线修复，避免混淆效果？','分批发布并保留对照组，每批只调整一个因素，出现退化即回退。'],
 ['复盘时如何证明两项改动有效？','记录基线、改动与复测结果，分别报告两项指标，避免仅凭总体结果判断。']
]
for(const group of groups){
 const [header,...lines]=group.split('\n')
 const [mod,role]=header.split('|')
 const items=lines.map(l=>l.split('|'))
 function add(list,prompt,intro,difficulty){
  const title=list.map(x=>'【'+x[0]+'】').join('')+list.map(x=>x[1]).join('，同时')+'。'+prompt
  const points=list.flatMap(x=>[x[2],x[3]])
  const answer=intro+list.map(x=>x[2]+'。验证方法为'+x[3]+'。').join('')
  const keywords=list.flatMap(x=>[x[4],x[3].slice(-4)])
  if(keywords.some(k=>!answer.includes(k))) throw Error(title)
  const n=rows.length
  rows.push([mod,role,['small','medium','large'][n%3],['private','foreign','state_owned'][Math.floor(n/3)%3],difficulty,title,answer,JSON.stringify(points),JSON.stringify(keywords),'智面未来·原创组合训练 v1',2026])
 }
 for(const x of items){
  nodes.push([role,x[0],mod,'【'+x[0]+'】'])
  add([x],'可能的处理方案是什么？','',1)
  add([x],'怎样建立最小验证用例并判断修复是否有效？','固定环境与输入，保留修复前结果作为对照。',2)
 }
 for(const [i,x] of items.entries())for(const y of items.slice(i+1))
  prompts.forEach(([p,a],j)=>add([x,y],p,a,3+Math.min(j,2)))
}
if(rows.length!==1000||new Set(rows.map(x=>x[5])).size!==1000)throw Error('数量异常')
const tuples=a=>a.map(r=>'('+r.map(x=>db.escape(x)).join(',')+')').join(',\n')
const cols='module,role,company_size,company_type,difficulty,question,answer,key_points,scoring_keywords,source_name,trend_year'
const sql=['USE zhixuegongfang','SET NAMES utf8mb4','DROP TEMPORARY TABLE IF EXISTS tmp_direction_seed','CREATE TEMPORARY TABLE tmp_direction_seed LIKE smart_interview_questions']
for(let i=0;i<rows.length;i+=50)sql.push('INSERT INTO tmp_direction_seed ('+cols+') VALUES\n'+tuples(rows.slice(i,i+50)))
sql.push('START TRANSACTION','INSERT INTO smart_interview_questions ('+cols+',created_time,updated_time) SELECT '+cols+',NOW(),NOW() FROM tmp_direction_seed t WHERE NOT EXISTS (SELECT 1 FROM smart_interview_questions q WHERE q.module=t.module AND q.question=t.question)',
'INSERT INTO mind_topic(job,topic,module,keyword) VALUES\n'+tuples(nodes)+' ON DUPLICATE KEY UPDATE id=id','COMMIT','DROP TEMPORARY TABLE tmp_direction_seed')
fs.writeFileSync('directions_1000.sql','-- 自编模拟题，企业分类为模拟标签。\n'+sql.join(';\n')+';\n')
async function run(){
 if(!process.argv.includes('--import'))return
 const c=await db.connectionManager.getConnection()
 const query=s=>new Promise((resolve,reject)=>c.query(s,(e,r)=>e?reject(e):resolve(r)))
 try{
 for(const s of sql)await query(s)
 console.log(await query("SELECT module,COUNT(DISTINCT question) n, SUM(JSON_VALID(key_points) AND JSON_VALID(scoring_keywords)) valid_rows FROM smart_interview_questions WHERE source_name='智面未来·原创组合训练 v1' GROUP BY module"))
 console.log(await query('SELECT (SELECT count(*) FROM smart_interview_questions) questions,(SELECT count(*) FROM mind_topic) topics'))
 }catch(e){await query('ROLLBACK');throw e}finally{await db.connectionManager.releaseConnection(c)}
}
run().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>db.close())
