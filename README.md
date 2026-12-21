# 智面未来 InterviewMind

面试训练、知识图谱、岗位推荐与错题复盘。

| 目录 | 用途 |
| --- | --- |
| interview-server | Java 17、Spring Boot、MySQL 8、Neo4j 5 |
| platform | Vue 用户端，5173 |
| admin | Vue 管理端，5174 |
| app | uni-app 微信小程序 |
| API | 历史 Express 源码、题库 SQL 和数据整理脚本 |

## 本地开发

将 interview-server/.env.example 复制为同目录的 .env，填写本机连接信息及随机 JWT 密钥。云端追问可选，使用服务端 OPENAI_API_KEY 环境变量。

后端需要已有的 zhixuegongfang 数据库。题库增量 SQL 不能单独初始化空库。Neo4j 默认连接 bolt://127.0.0.1:7687。Windows 启动脚本依赖本机 JDK 路径和 runtime/neo4j-community-5.26.20 安装目录，其他环境可自行启动 Neo4j。

在 interview-server 中运行 `mvn spring-boot:run`。分别在 platform 和 admin 中运行 `npm ci` 和 `npm run dev`。小程序在 app 中运行 `npm ci` 和 `npm run build:mp-weixin`。

仓库不包含本机密钥、账户快照、数据库运行目录或构建产物。
