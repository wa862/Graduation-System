const jwt = require('jsonwebtoken');

// JWT密钥，应该从环境变量中读取
const JWT_SECRET = process.env.JWT_SECRET;

/**
 * 验证JWT Token的中间件
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 * @param {Function} next - 下一个中间件函数
 */
const authMiddleware = (req, res, next) => {
  try {
    // 从Authorization头获取token
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: '未提供认证token'
      });
    }

    // Bearer token格式
    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({
        success: false,
        message: '无效的认证格式'
      });
    }

    // 验证token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // 将用户信息存储到请求对象中
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: '无效的token'
      });
    } else if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'token已过期'
      });
    } else {
      console.error('认证失败:', error);
      return res.status(500).json({
        success: false,
        message: '认证过程中发生错误'
      });
    }
  }
};

/**
 * 可选的认证中间件，不强制要求token
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 * @param {Function} next - 下一个中间件函数
 */
const optionalAuthMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader) {
      const token = authHeader.split(' ')[1];
      if (token) {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
      }
    }
    next();
  } catch (error) {
    // token验证失败时不阻止请求，只是不设置req.user
    next();
  }
};

module.exports = {
  authMiddleware,
  optionalAuthMiddleware
};
