// 使用Node.js核心http模块创建极简服务器（端口8080）
const http = require('http');
const PORT = 8080;

const server = http.createServer((req, res) => {
  console.log(`接收到请求: ${req.method} ${req.url}`);
  
  // 设置响应头
  res.setHeader('Content-Type', 'application/json');
  
  // 路由处理
  if (req.method === 'GET' && req.url === '/api/question-os') {
    res.statusCode = 200;
    res.end(JSON.stringify({
      message: '操作系统题目API',
      success: true,
      questions: []
    }));
  } else if (req.method === 'GET' && req.url === '/health') {
    res.statusCode = 200;
    res.end(JSON.stringify({ status: 'ok', message: '服务器运行正常' }));
  } else {
    res.statusCode = 404;
    res.end(JSON.stringify({
      message: '接口不存在',
      requestedUrl: req.url
    }));
  }
});

// 启动服务器
server.listen(PORT, () => {
  console.log(`极简服务器正在运行，端口：${PORT}`);
  console.log(`测试地址：http://localhost:${PORT}/api/question-os`);
  console.log(`健康检查：http://localhost:${PORT}/health`);
});

// 捕获错误
server.on('error', (err) => {
  console.error('服务器错误:', err);
});

console.log('服务器启动中...');
