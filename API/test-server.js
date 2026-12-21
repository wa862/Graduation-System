const express = require('express');
const app = express();
const PORT = 3000;

// 健康检查路由
app.get('/health', (req, res) => {
  console.log('健康检查请求');
  res.json({ status: 'ok', message: '测试服务器运行正常' });
});

// question-os路由
app.get('/api/question-os', (req, res) => {
  console.log('操作系统题目API请求');
  res.json({
    message: "操作系统题目API",
    success: true,
    questions: []
  });
});

// 404处理
app.use((req, res) => {
  console.log('404 - 未找到的接口:', req.originalUrl);
  res.status(404).json({ message: '接口不存在' });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`测试服务器正在运行，端口：${PORT}`);
  console.log(`健康检查地址：http://localhost:${PORT}/health`);
  console.log(`question-os测试地址：http://localhost:${PORT}/api/question-os`);
});

// 防止进程意外关闭
process.on('uncaughtException', (err) => {
  console.error('未捕获的异常:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('未处理的Promise拒绝:', reason);
});
