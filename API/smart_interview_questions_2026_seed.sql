SET NAMES utf8mb4;
USE zhixuegongfang;

CREATE TABLE IF NOT EXISTS smart_interview_questions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  module VARCHAR(50) NOT NULL,
  role VARCHAR(80) NOT NULL,
  company_size ENUM('small', 'medium', 'large') NOT NULL,
  company_type ENUM('state_owned', 'private', 'foreign') NOT NULL,
  difficulty INT NOT NULL DEFAULT 3,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  key_points TEXT NOT NULL,
  scoring_keywords TEXT NOT NULL,
  source_name VARCHAR(120),
  source_url VARCHAR(500),
  source_date DATE,
  trend_year INT NOT NULL DEFAULT 2026,
  created_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_smart_module (module),
  INDEX idx_smart_role (role),
  INDEX idx_smart_company_size (company_size),
  INDEX idx_smart_company_type (company_type),
  INDEX idx_smart_trend_year (trend_year)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO smart_interview_questions
(module, role, company_size, company_type, difficulty, question, answer, key_points, scoring_keywords, source_name, source_url, source_date, trend_year, created_time, updated_time)
WITH company_segments AS (
  SELECT 'small' company_size, 'state_owned' company_type, '小型国企' company_label, 3 difficulty UNION ALL
  SELECT 'medium', 'state_owned', '中型国企', 4 UNION ALL
  SELECT 'large', 'state_owned', '大型国企', 5 UNION ALL
  SELECT 'small', 'private', '小型私企', 3 UNION ALL
  SELECT 'medium', 'private', '中型私企', 4 UNION ALL
  SELECT 'large', 'private', '大型私企/互联网大厂', 5 UNION ALL
  SELECT 'small', 'foreign', '小型外企', 3 UNION ALL
  SELECT 'medium', 'foreign', '中型外企', 4 UNION ALL
  SELECT 'large', 'foreign', '大型外企', 5
),
module_questions AS (
  SELECT
    'Java后端' module,
    'Java后端开发工程师' role,
    '请结合近一年面试趋势，说明线程池核心参数如何设置，并分析线上任务堆积时如何排查？' base_question,
    '回答应先讲线程池核心参数：corePoolSize、maximumPoolSize、keepAliveTime、workQueue、threadFactory、handler。参数设置要结合CPU密集或IO密集、任务耗时、QPS、下游容量和机器核数。线上任务堆积时先看队列长度、活跃线程数、拒绝次数、任务耗时、下游接口或数据库慢查询，再通过隔离线程池、限流、降级、扩容、拆分慢任务和完善监控告警处理。' base_answer,
    JSON_ARRAY('核心线程数','最大线程数','阻塞队列','拒绝策略','任务耗时','下游瓶颈','监控告警','限流降级') key_points,
    JSON_ARRAY('corePoolSize','maximumPoolSize','workQueue','拒绝策略','任务堆积','QPS','下游','限流','降级') scoring_keywords,
    'LeetCode Discuss / 牛客面经趋势归纳' source_name,
    'https://leetcode.com/discuss/interview-experience/' source_url
  UNION ALL
  SELECT
    'MySQL数据库',
    '后端/数据库方向工程师',
    'MySQL联合索引在什么情况下会失效？如果线上慢SQL突然增多，你如何定位和优化？',
    '联合索引要遵守最左前缀原则。常见失效包括对索引列做函数或计算、隐式类型转换、like前置通配符、范围条件后续列利用受限、or条件索引不完整、选择性过低。慢SQL排查应从慢查询日志、EXPLAIN、索引命中、回表、filesort、临时表、锁等待、数据量变化和执行计划变化入手，再用覆盖索引、改写SQL、分页优化、冷热拆分或缓存降低压力。',
    JSON_ARRAY('B+树','最左前缀','隐式转换','函数计算','EXPLAIN','回表','覆盖索引','慢查询日志'),
    JSON_ARRAY('联合索引','最左前缀','EXPLAIN','回表','filesort','慢查询','覆盖索引','隐式转换'),
    '牛客面经 / MySQL官方文档趋势归纳',
    'https://dev.mysql.com/doc/'
  UNION ALL
  SELECT
    'Redis与缓存',
    'Java后端开发工程师',
    '请说明缓存穿透、缓存击穿、缓存雪崩的区别，并给出真实业务中的治理方案。',
    '缓存穿透是请求不存在的数据绕过缓存打到数据库，可用缓存空值、布隆过滤器、参数校验解决。缓存击穿是热点key过期导致大量请求打到数据库，可用互斥锁、逻辑过期、热点key续期解决。缓存雪崩是大量key同时失效或Redis不可用，可用随机过期时间、多级缓存、限流降级、熔断和高可用集群治理。回答应结合业务峰值、监控和压测。',
    JSON_ARRAY('缓存穿透','缓存击穿','缓存雪崩','布隆过滤器','互斥锁','逻辑过期','随机TTL','限流降级'),
    JSON_ARRAY('穿透','击穿','雪崩','布隆过滤器','缓存空值','互斥锁','逻辑过期','随机过期','高可用'),
    'Redis官方文档 / 后端面经趋势归纳',
    'https://redis.io/docs/latest/'
  UNION ALL
  SELECT
    '前端工程化',
    '前端开发工程师',
    'Vue3或React项目首屏变慢，你会如何从工程化和运行时两个角度优化？',
    '工程化角度包括代码分割、路由懒加载、Tree Shaking、依赖体积分析、CDN、HTTP缓存、图片压缩和现代格式。运行时角度包括减少无效渲染、虚拟列表、组件拆分、缓存计算结果、SSR/SSG或骨架屏。排查时用Lighthouse、Performance、Network、包体积分析和真实用户监控定位瓶颈。',
    JSON_ARRAY('代码分割','懒加载','Tree Shaking','Lighthouse','性能面板','缓存','虚拟列表','SSR'),
    JSON_ARRAY('首屏','代码分割','路由懒加载','Tree Shaking','Lighthouse','Performance','虚拟列表','SSR','缓存'),
    'Web.dev / 前端面经趋势归纳',
    'https://web.dev/learn/performance/'
  UNION ALL
  SELECT
    '操作系统与网络',
    '后端/基础架构工程师',
    '一次接口响应很慢，你如何从网络、操作系统和应用层逐层定位？',
    '应按链路分层排查：客户端DNS、TCP连接、TLS握手、网关、应用服务、线程池、数据库和缓存。操作系统层关注CPU、内存、磁盘IO、网络IO、连接数、TIME_WAIT、上下文切换。应用层关注日志traceId、慢接口、线程池堆积、锁等待、GC和下游耗时。最终用监控、链路追踪和压测复现定位。',
    JSON_ARRAY('DNS','TCP','TLS','网关','线程池','GC','磁盘IO','链路追踪'),
    JSON_ARRAY('DNS','TCP','TLS','CPU','内存','IO','TIME_WAIT','traceId','GC','线程池'),
    '系统设计面试趋势归纳',
    'https://interviewing.io/'
  UNION ALL
  SELECT
    '算法与数据结构',
    '研发工程师',
    '请设计一个LRU缓存，并说明为什么哈希表加双向链表可以做到O(1)？',
    'LRU需要快速查询、快速移动到最新位置、快速淘汰最久未使用数据。哈希表负责通过key在O(1)时间定位节点，双向链表维护访问顺序。get命中后把节点移动到头部，put存在则更新并移动，不存在则插入头部；容量超限时删除尾部节点并同步删除哈希表记录。要注意伪头尾节点、容量边界和并发安全。',
    JSON_ARRAY('哈希表','双向链表','O(1)','get','put','淘汰尾节点','伪头尾节点','并发安全'),
    JSON_ARRAY('LRU','HashMap','双向链表','O(1)','头部','尾部','淘汰','get','put'),
    'LeetCode经典题 / 近年研发面试趋势',
    'https://leetcode.com/problems/lru-cache/'
  UNION ALL
  SELECT
    '项目与系统设计',
    '后端/全栈开发工程师',
    '请介绍你做过的一个项目亮点，并说明如果并发量提升10倍，架构上如何演进？',
    '项目回答要按业务背景、技术选型、核心难点、个人贡献、量化结果组织。并发提升10倍时，要从缓存、数据库索引、读写分离、消息队列、异步化、限流降级、服务拆分、水平扩容、监控告警和压测容量评估展开。回答要避免只说技术名词，应说明为什么这么做、代价是什么、如何验证效果。',
    JSON_ARRAY('业务背景','技术选型','个人贡献','量化结果','缓存','消息队列','读写分离','限流降级','压测'),
    JSON_ARRAY('项目亮点','业务背景','技术选型','个人贡献','并发','缓存','消息队列','读写分离','限流','压测'),
    'interviewing.io / 项目面试趋势归纳',
    'https://interviewing.io/'
)
SELECT
  mq.module,
  mq.role,
  cs.company_size,
  cs.company_type,
  cs.difficulty,
  CONCAT('[', cs.company_label, '] ', mq.base_question) AS question,
  CONCAT(
    mq.base_answer,
    ' 面向', cs.company_label,
    '时，回答侧重点应调整：',
    CASE cs.company_size
      WHEN 'small' THEN '强调能独立落地、快速排障和一人多岗的实践能力。'
      WHEN 'medium' THEN '强调规范化协作、稳定交付、可维护性和团队工程实践。'
      ELSE '强调高并发、稳定性、架构取舍、监控治理和跨团队协作。'
    END,
    CASE cs.company_type
      WHEN 'state_owned' THEN ' 国企面试还应补充安全合规、数据准确性、流程规范和长期稳定运行。'
      WHEN 'private' THEN ' 私企面试还应补充业务结果、迭代效率、成本控制和线上问题复盘。'
      ELSE ' 外企面试还应补充英文表达、代码质量、设计权衡、文档沟通和可测试性。'
    END
  ) AS answer,
  JSON_ARRAY_APPEND(
    JSON_ARRAY_APPEND(mq.key_points, '$', cs.company_label),
    '$',
    CASE cs.company_type
      WHEN 'state_owned' THEN '合规稳定'
      WHEN 'private' THEN '业务结果'
      ELSE '英文沟通'
    END
  ) AS key_points,
  JSON_ARRAY_APPEND(mq.scoring_keywords, '$', cs.company_label) AS scoring_keywords,
  mq.source_name,
  mq.source_url,
  CURDATE(),
  2026,
  NOW(),
  NOW()
FROM module_questions mq
CROSS JOIN company_segments cs;
