const express = require('express');
const router = express.Router();
const { User } = require('../models');
const { hashPassword, verifyPassword, generateToken } = require('../utils/authUtils');
const { Sequelize } = require('sequelize');

/**
 * @route POST /api/users/register
 * @description 用户注册接口
 * @access 公开
 */
router.post('/register', async (req, res) => {
  try {
    const { username, password, email, role } = req.body;

    // 验证请求参数
    if (!username || !password || !email) {
      return res.status(400).json({
        success: false,
        message: '用户名、密码和邮箱是必需的'
      });
    }

    // 验证用户名是否已存在
    const existingUser = await User.findOne({
      where: {
        [Sequelize.Op.or]: [{ username }, { email }]
      }
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: '用户名或邮箱已存在'
      });
    }

    // 加密密码
    const hashedPassword = await hashPassword(password);

    // 创建新用户
    const newUser = await User.create({
      username,
      password_hash: hashedPassword,
      email,
      role: '学生'
    });

    // 返回用户信息（不包含密码）
    const userInfo = {
      ID: newUser.ID,
      username: newUser.username,
      email: newUser.email,
      role: newUser.role,
      created_at: newUser.created_at
    };

    res.status(201).json({
      success: true,
      message: '注册成功',
      data: userInfo
    });
  } catch (error) {
    console.error('用户注册失败:', error);
    res.status(500).json({
      success: false,
      message: '注册失败，请稍后再试',
      error: error.message
    });
  }
});

/**
 * @route POST /api/users/login
 * @description 用户登录接口
 * @access 公开
 */
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // 验证请求参数
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: '用户名和密码是必需的'
      });
    }

    // 查找用户
    const user = await User.findOne({
      where: {
        username
      }
    });

    // 验证用户是否存在
    if (!user) {
      return res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      });
    }

    // 验证密码
    const isPasswordValid = await verifyPassword(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      });
    }

    // 生成token
    const token = generateToken({
      ID: user.ID,
      username: user.username,
      role: user.role
    });

    // 返回用户信息和token
    const userInfo = {
      ID: user.ID,
      username: user.username,
      email: user.email,
      role: user.role,
      created_at: user.created_at
    };

    res.json({
      success: true,
      message: '登录成功',
      data: {
        user: userInfo,
        token
      }
    });
  } catch (error) {
    console.error('用户登录失败:', error);
    res.status(500).json({
      success: false,
      message: '登录失败，请稍后再试',
      error: error.message
    });
  }
});

module.exports = router;
