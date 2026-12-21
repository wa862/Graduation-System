SET NAMES utf8mb4;
USE zhixuegongfang;

INSERT INTO smart_interview_questions
(module, role, company_size, company_type, difficulty, question, answer, key_points, scoring_keywords, source_name, source_url, source_date, trend_year, created_time, updated_time)
WITH RECURSIVE seq AS (
  SELECT 1 AS n
  UNION ALL
  SELECT n + 1 FROM seq WHERE n < 200
),
module_templates AS (
  SELECT
    'Java后端' AS module,
    'Java后端开发工程师' AS role,
    '线程池,JVM GC,HashMap,Spring事务,AOP,MyBatis缓存,接口幂等,分布式锁,消息队列,服务降级' AS topics,
    'corePoolSize,maximumPoolSize,workQueue,GC Roots,可达性分析,HashMap,Spring事务,幂等,分布式锁,限流降级' AS keywords
  UNION ALL
  SELECT
    'MySQL数据库',
    '后端/数据库方向工程师',
    '联合索引,慢SQL,事务隔离,MVCC,锁机制,主从复制,分库分表,分页优化,执行计划,覆盖索引',
    'B+树,最左前缀,EXPLAIN,MVCC,Read View,间隙锁,回表,覆盖索引,慢查询日志,主从复制'
  UNION ALL
  SELECT
    'Redis与缓存',
    'Java后端开发工程师',
    '缓存穿透,缓存击穿,缓存雪崩,Redis持久化,主从哨兵,集群分片,热Key,大Key,分布式锁,延迟队列',
    '缓存穿透,布隆过滤器,缓存空值,逻辑过期,互斥锁,随机TTL,RDB,AOF,热Key,Redisson'
  UNION ALL
  SELECT
    '前端工程化',
    '前端开发工程师',
    '首屏优化,路由懒加载,组件通信,响应式原理,虚拟列表,打包优化,权限路由,错误监控,跨端适配,状态管理',
    'Vue3,React,TypeScript,Tree Shaking,代码分割,Lighthouse,虚拟列表,Pinia,Webpack,Vite'
  UNION ALL
  SELECT
    '操作系统与网络',
    '后端/基础架构工程师',
    '进程线程,死锁,TCP三次握手,TIME_WAIT,HTTP缓存,HTTPS,TCP拥塞控制,IO多路复用,内存管理,系统调用',
    '进程,线程,死锁,TCP,三次握手,TIME_WAIT,HTTPS,epoll,上下文切换,系统调用'
  UNION ALL
  SELECT
    '算法与数据结构',
    '研发工程师',
    'LRU缓存,二叉树层序遍历,最长递增子序列,两数之和,滑动窗口,堆排序,岛屿数量,链表反转,动态规划,TopK',
    '哈希表,双向链表,队列,二分,动态规划,滑动窗口,堆,DFS,BFS,时间复杂度'
  UNION ALL
  SELECT
    '项目与系统设计',
    '后端/全栈开发工程师',
    '项目亮点,高并发演进,权限系统,订单一致性,秒杀系统,日志追踪,监控告警,接口限流,灰度发布,数据治理',
    '业务背景,技术选型,个人贡献,量化指标,缓存,消息队列,读写分离,限流,压测,监控告警'
),
expanded AS (
  SELECT
    mt.module,
    mt.role,
    mt.topics,
    mt.keywords,
    s.n,
    1 + MOD(s.n, 5) AS difficulty,
    CASE MOD(s.n, 3)
      WHEN 0 THEN 'small'
      WHEN 1 THEN 'medium'
      ELSE 'large'
    END AS company_size,
    CASE MOD(FLOOR(s.n / 3), 3)
      WHEN 0 THEN 'state_owned'
      WHEN 1 THEN 'private'
      ELSE 'foreign'
    END AS company_type,
    SUBSTRING_INDEX(SUBSTRING_INDEX(mt.topics, ',', 1 + MOD(s.n - 1, 10)), ',', -1) AS topic_a,
    SUBSTRING_INDEX(SUBSTRING_INDEX(mt.topics, ',', 1 + MOD(s.n + 2, 10)), ',', -1) AS topic_b
  FROM module_templates mt
  JOIN seq s
)
SELECT
  module,
  role,
  company_size,
  company_type,
  difficulty,
  CONCAT(
    '[2026就业趋势-', n, '] ',
    CASE company_size WHEN 'small' THEN '小型公司' WHEN 'medium' THEN '中型公司' ELSE '大型公司/大厂' END,
    '/',
    CASE company_type WHEN 'state_owned' THEN '国企' WHEN 'private' THEN '私企' ELSE '外企' END,
    '面试中，围绕“', topic_a, '”和“', topic_b, '”可能会如何追问？请结合真实项目场景说明。'
  ) AS question,
  CONCAT(
    '回答应先说明“', topic_a, '”的核心概念和底层原理，再补充“', topic_b, '”在真实业务中的应用场景。建议按照“定义、原理、问题场景、解决方案、风险边界、项目落地、监控验证”的结构组织。对于',
    CASE company_size WHEN 'small' THEN '小型公司，重点突出独立落地、快速排障和成本意识' WHEN 'medium' THEN '中型公司，重点突出工程规范、团队协作和可维护性' ELSE '大型公司/大厂，重点突出高并发、稳定性、架构取舍和监控治理' END,
    '；对于',
    CASE company_type WHEN 'state_owned' THEN '国企，需强调安全合规、流程规范、数据准确性和长期稳定运行' WHEN 'private' THEN '私企，需强调业务结果、交付效率、线上复盘和投入产出比' ELSE '外企，需强调英文沟通、设计权衡、代码质量、文档和可测试性' END,
    '。最后要用一个项目例子说明自己做了什么、解决了什么问题、带来了什么量化结果。'
  ) AS answer,
  JSON_ARRAY(
    topic_a,
    topic_b,
    '核心概念',
    '底层原理',
    '真实项目',
    '风险边界',
    '监控验证',
    CASE company_size WHEN 'small' THEN '独立落地' WHEN 'medium' THEN '工程规范' ELSE '高并发稳定性' END,
    CASE company_type WHEN 'state_owned' THEN '合规稳定' WHEN 'private' THEN '业务结果' ELSE '英文沟通' END
  ) AS key_points,
  JSON_ARRAY(
    topic_a,
    topic_b,
    '原理',
    '场景',
    '项目',
    '风险',
    '优化',
    '监控',
    CASE company_size WHEN 'small' THEN '成本' WHEN 'medium' THEN '协作' ELSE '架构' END,
    CASE company_type WHEN 'state_owned' THEN '合规' WHEN 'private' THEN '业务' ELSE '可测试性' END
  ) AS scoring_keywords,
  '2026就业面试趋势结构化生成题库' AS source_name,
  'https://leetcode.com/discuss/interview-experience/' AS source_url,
  CURDATE() AS source_date,
  2026 AS trend_year,
  NOW() AS created_time,
  NOW() AS updated_time
FROM expanded;
