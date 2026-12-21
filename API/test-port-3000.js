// 非常简单的测试脚本，使用端口3000，添加更多的错误处理和日志记录
const http = require('http');
const url = require('url');

const PORT = 3000;

console.log('开始启动测试服务器...');
console.log(`当前工作目录: ${process.cwd()}`);
console.log(`Node.js版本: ${process.version}`);

// 创建服务器
const server = http.createServer((req, res) => {
  try {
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
    
    console.log(`[${new Date().toISOString()}] 接收到请求: ${req.method} ${pathname}`);
    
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
      res.end(JSON.stringify({ status: 'ok', message: '测试服务器运行正常' }));
    } else {
      // 404处理
      console.log('404 - 未找到的接口:', pathname);
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        message: '接口不存在',
        requestedUrl: pathname
      }));
    }
  } catch (error) {
    console.error('处理请求时发生错误:', error);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      message: '服务器内部错误',
      error: error.message
    }));
  }
});

// 启动服务器
try {
  server.listen(PORT, () => {
    console.log(`[${new Date().toISOString()}] 测试服务器正在运行，端口：${PORT}`);
    console.log(`测试question-db路由：http://localhost:${PORT}/api/question-db`);
    console.log(`健康检查地址：http://localhost:${PORT}/health`);
    console.log('服务器启动成功，按Ctrl+C停止');
  });
  
  // 监听服务器错误
  server.on('error', (error) => {
    console.error('服务器错误:', error);
    if (error.code === 'EADDRINUSE') {
      console.error(`端口 ${PORT} 已被占用，请先停止占用该端口的进程，然后重试。`);
    }
  });
  
  // 监听服务器关闭
  server.on('close', () => {
    console.log('服务器已关闭');
  });
} catch (error) {
  console.error('启动服务器时发生错误:', error);
}

// 防止进程意外退出
process.on('uncaughtException', (err) => {
  console.error('[未捕获的异常]', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('[未处理的Promise拒绝]', reason);
});

process.on('SIGINT', () => {
  console.log('接收到中断信号，正在关闭服务器...');
  server.close(() => {
    console.log('服务器已关闭，进程退出');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('接收到终止信号，正在关闭服务器...');
  server.close(() => {
    console.log('服务器已关闭，进程退出');
    process.exit(0);
  });
});

// 防止进程因为空闲而被终止
setInterval(() => {
  console.log(`[${new Date().toISOString()}] 服务器运行正常，端口: ${PORT}`);
}, 30000); // 每30秒输出一次心跳日志

console.log('测试服务器启动脚本执行完毕，等待服务器启动...');
