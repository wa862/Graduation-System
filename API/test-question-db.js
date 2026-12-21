// 简单的测试服务器，只包含question-db路由
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

// 配置中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 添加请求调试中间件
app.use((req, res, next) => {
  console.log(`接收到请求: ${req.method} ${req.originalUrl}`);
  console.log('请求路径:', req.path);
  console.log('请求基路径:', req.baseUrl);
  next();
});

// 直接定义question-db路由
app.get('/api/question-db', (req, res) => {
  console.log('接收到数据库题目API请求');
  res.json({
    message: "数据库题目API",
    success: true,
    questions: []
  });
});

// 健康检查路由
app.get('/health', (req, res) => {
  console.log('接收到健康检查请求');
  res.json({ status: 'ok', message: '测试服务器运行正常' });
});

// 404处理
app.use((req, res) => {
  console.log('404 - 未找到的接口:', req.originalUrl);
  res.status(404).json({
    message: '接口不存在',
    requestedUrl: req.originalUrl
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`测试服务器正在运行，端口：${PORT}`);
  console.log(`测试question-db路由：http://localhost:${PORT}/api/question-db`);
  console.log(`健康检查地址：http://localhost:${PORT}/health`);
});
