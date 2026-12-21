const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const SALT_ROUNDS = 10;

// JWT密钥，在生产环境应该从环境变量中获取
const JWT_SECRET = process.env.JWT_SECRET;

/**
 * 对密码进行加密
 * @param {string} password - 原始密码
 * @returns {Promise<string>} 加密后的密码
 */
async function hashPassword(password) {
  try {
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    const hashedPassword = await bcrypt.hash(password, salt);
    return hashedPassword;
  } catch (error) {
    console.error('密码加密失败:', error);
    throw new Error('密码加密失败');
  }
}

/**
 * 验证密码
 * @param {string} password - 原始密码
 * @param {string} hashedPassword - 加密后的密码
 * @returns {Promise<boolean>} 密码是否匹配
 */
async function verifyPassword(password, hashedPassword) {
  try {
    return await bcrypt.compare(password, hashedPassword);
  } catch (error) {
    console.error('密码验证失败:', error);
    throw new Error('密码验证失败');
  }
}

/**
 * 生成JWT Token
 * @param {Object} payload - 要包含在token中的用户信息
 * @returns {string} 生成的JWT token
 */
function generateToken(payload) {
  try {
    // 设置token过期时间为24小时
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
    return token;
  } catch (error) {
    console.error('Token生成失败:', error);
    throw new Error('Token生成失败');
  }
}

module.exports = {
  hashPassword,
  verifyPassword,
  generateToken
};
