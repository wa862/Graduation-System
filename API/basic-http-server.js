// 使用Node.js内置的http模块创建一个非常基础的服务器
const http = require('http');
const url = require('url');

const PORT = 8080;

// 创建服务器
const server = http.createServer((req, res) => {
  // 设置CORS头
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  // 处理OPTIONS请求（预检请求）
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }
  
  // 解析URL
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  
  console.log(`接收到请求: ${req.method} ${pathname}`);
  
  // 处理路由
  if (pathname === '/api/question-db' && req.method === 'GET') {
    console.log('接收到数据库题目API请求');
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      message: "数据库题目API",
      success: true,
      questions: []
    }));
  } else if (pathname === '/health' && req.method === 'GET') {
    console.log('接收到健康检查请求');
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', message: '基础HTTP服务器运行正常' }));
  } else {
    // 404处理
    console.log('404 - 未找到的接口:', pathname);
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      message: '接口不存在',
      requestedUrl: pathname
    }));
  }
});

// 启动服务器
server.listen(PORT, () => {
  console.log(`基础HTTP服务器正在运行，端口：${PORT}`);
  console.log(`测试question-db路由：http://localhost:${PORT}/api/question-db`);
  console.log(`健康检查地址：http://localhost:${PORT}/health`);
});

// 防止进程意外退出
process.on('uncaughtException', (err) => {
  console.error('未捕获的异常:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('未处理的Promise拒绝:', reason);
});
