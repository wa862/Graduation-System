const express = require('express');
const cors = require('cors');
require('dotenv').config(); // 加载环境变量
const database = require('./database');
const routes = require('./routes');
const models = require('./models');
const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());

// 路由
app.use('/', routes);

// 健康检查路由
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    message: '服务器运行正常'
  });
});

// 同步数据库模型
const syncDatabase = async () => {
  try {
    await database.authenticate();
    console.log('数据库连接成功');
    
    // 自动创建或更新表结构
    await database.sync({ alter: process.env.DB_ALTER === 'true' });
    const migration = require('fs').readFileSync(require.resolve('./interviewmind.sql'), 'utf8');
    await database.transaction(async transaction => {
      for (const statement of migration.split(';')) {
        if (statement.trim()) await database.query(statement,{transaction});
      }
    });
    console.log('数据库同步完成');
  } catch (error) {
    console.error('数据库连接或同步失败:', error);
    process.exit(1);
  }
};

// 启动服务器
const startServer = async () => {
  try {
    // 同步数据库
    await syncDatabase();
    
    // 启动服务器
    app.listen(PORT, () => {
      console.log(`服务器已启动，监听端口 ${PORT}`);
      console.log(`API 基础路径: http://localhost:${PORT}`);
      console.log(`健康检查: http://localhost:${PORT}/health`);
      console.log(`用户注册: http://localhost:${PORT}/api/users/register`);
      console.log(`用户登录: http://localhost:${PORT}/api/users/login`);
    });
  } catch (error) {
    console.error('服务器启动失败:', error);
    process.exit(1);
  }
};

// 启动应用
startServer();

module.exports = app;
